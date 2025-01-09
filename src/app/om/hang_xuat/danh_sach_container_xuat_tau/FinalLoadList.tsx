/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dataTotal, TotalComponent } from "@/components/basicUI/Ctotal";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import { getCntrSztpMap, getStateMode } from "@/services/ca/api";
import {
  addListCntrDetailsExport2,
  deleteListCntrDetailsExport,
  getCntrDetails,
  updateListContTab3,
} from "@/services/om/api";
import {
  getCargoTypeTable,
  getDMGTable,
  getFPODTable,
  getLocalSZPT,
  getOPR,
  getPODTable,
  getPORTCDTable,
  getTransitMode,
} from "@/services/selectTableApi";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, InputNumber, Modal, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { toast } from "react-toastify";

interface FinalLoadListProps {
  shipKey: string;
}

interface FormValues {
  shipKey?: string;
  contType?: string;
  contSize?: string;
  statusSelected?: number;
  cjMode?: string;
  cntrNo?: string;
  pod?: string;
  cargoTypeCD?: string;
  oprCD?: string;
  isLocal?: string;
  status?: string;
}

const FinalLoadList: React.FC<FinalLoadListProps> = ({ shipKey }) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("FinalLoadList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrDetails[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrDetails[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [selectedValue, setSelectedValue] = useState<string>("");
  const [localSZPTOptions, setLocalSZPTOptions] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [data] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [contCount, setContCount] = useState<dataTotal | undefined>();
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [transitMode, setTransitModes] = useState<
    { label: string; value: string }[]
  >([]);
  const [dmgOptions, setDmgOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [stateMode, setstateMode] = useState<
    { label: string; value: string }[]
  >([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const fetchAllOptions = useCallback(async () => {
    try {
      const oprCd = await getOPR();
      const options = oprCd.data.data
        .filter((item: any) => item.isOpr === true)
        .map((item: any) => item.cusCD);
      // Ensure the special item is always included
      const enhancedOptions = ["", ...options];
      setOprOptions(enhancedOptions);
      const cargoType = await getCargoTypeTable();
      const cargoTypes = cargoType.data.data.map((item: any) => ({
        label: item.description, // Hiển thị tên
        value: item.code, // Lưu mã
      }));
      const enhancedCargoTypess = [{ value: null, lable: "" }, ...cargoTypes];
      setCargoOptions(enhancedCargoTypess);
      const transitMode = await getTransitMode();
      setTransitModes(
        transitMode.data.data.map((item: any) => ({
          label: item.transitName, // Hiển thị tên
          value: item.transitCD, // Lưu mã
        }))
      );
      const dmg = await getDMGTable();
      const dmgs = dmg.data.data.map((item: any) => ({
        label: item.gnrlNm, // Hiển thị tên
        value: item.gnrlCode, // Lưu mã
      }));
      const enhancedDmgs = [{ value: null, label: "" }, ...dmgs];
      setDmgOptions(enhancedDmgs);
      const stateModes = await getStateMode();
      const stateModess = stateModes.data.data.map((item: any) => ({
        label: item.stateName, // Hiển thị tên
        value: item.stateCode, // Lưu mã
      }));
      const enhancedStateModes = [{ value: null, lable: "" }, ...stateModess];
      setstateMode(enhancedStateModes);

      const portCd = await getPORTCDTable();
      const ports = portCd.data.map((item: any) => item.portCD);
      const enhancedPort = ["", ...ports];
      setPortCDOptions(enhancedPort);

      const pod = await getPODTable();
      const pods = pod.data.map((item: any) => item.portCD);
      const enhancedPod = ["", ...pods];
      setPodOptions(enhancedPod);

      const fPod = await getFPODTable();
      const fPods = fPod.data.map((item: any) => item.portCD);
      const enhancedfPod = ["", ...fPods];
      setFPodOptions(enhancedfPod);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const fetchOptions = useCallback(async (selectedValue: string) => {
    try {
      if (!selectedValue) {
        setLocalSZPTOptions([]);
        return;
      }
      const searchFilter: any = [];
      if (selectedValue)
        searchFilter.push({
          key: "oprCD",
          type: FilterOperationType.IContains,
          value: selectedValue,
        });
      const localSztp = await getLocalSZPT(searchFilter);
      const localSZPTs = localSztp.data.data.map((item: any) => item.localSztp);
      // Ensure the special item is always included
      const enhancedOptions = ["", ...localSZPTs];
      setLocalSZPTOptions(enhancedOptions);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    fetchOptions(selectedValue); // Gọi lại hàm fetchOptions khi selectedValue thay đổi
  }, [selectedValue, fetchOptions]);

  // Search function
  const fetchData = async (
    shipKey?: string,
    contType?: string,
    contSize?: string,
    statusSelected?: number,
    cjMode?: string,
    cntrNo?: string,
    pod?: string,
    cargoTypeCD?: string,
    oprCD?: string,
    isLocal?: string,
    status?: string
  ) => {
    if (!shipKey) {
      toast.warning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const searchFilter: any = [];
      if (shipKey)
        searchFilter.push({
          key: "shipKey",
          type: "ilike",
          value: shipKey,
        });
      if (cntrNo) {
        searchFilter.push({
          key: "cntrNo",
          type: FilterOperationType.IContains,
          value: cntrNo,
        });
      }
      if (pod) {
        searchFilter.push({
          key: "pod",
          type: FilterOperationType.IContains,
          value: pod,
        });
      }
      if (cargoTypeCD) {
        searchFilter.push({
          key: "cargoTypeCD",
          type: FilterOperationType.IContains,
          value: cargoTypeCD,
        });
      }
      if (oprCD) {
        searchFilter.push({
          key: "oprCD",
          type: FilterOperationType.IContains,
          value: oprCD,
        });
      }
      if (isLocal) {
        searchFilter.push({
          key: "isLocal",
          type: FilterOperationType.IContains,
          value: isLocal,
        });
      }
      if (status) {
        searchFilter.push({
          key: "status",
          type: FilterOperationType.IContains,
          value: status,
        });
      }
      if (statusSelected) {
        searchFilter.push({
          key: "statusSelected",
          type: FilterOperationType.IContains,
          value: statusSelected,
        });
      }
      const res = await getCntrDetails(
        searchFilter,
        contSize,
        cjMode,
        contType
      );
      const data = res.data.data.data;
      if (data.length <= 0) {
        toast.warning(mes("nofind"));
      } else {
        toast.success(mes("successs"));
      }
      setRowData(data);
      setrowDataTemp(data);
      setContCount(res.data.sumCont);
    } catch (error: any) {
      toast.error("Error fetching data" + error);
    }
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = shipKey;
    fetchData(
      shipKeyFromForm,
      values.contType,
      values.contSize,
      values.statusSelected,
      values.cjMode,
      values.cntrNo,
      values.pod,
      values.cargoTypeCD,
      values.oprCD,
      values.isLocal,
      values.status
    );
    fetchAllOptions();
  };

  const validateRowData = useCallback(
    (data: dtoCntrDetails): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cntrNo || "") || {
        isSaved: false,
        isError: false,
      };

      // Skip validation if the row is already saved
      if (currentStatus.isSaved) {
        return true;
      }

      let isValid = true;
      const newErrors: string[] = [];

      // Apply validation checks
      if (!validateField(t("containerNumber"), data.cntrNo, true)) {
        newErrors.push("cntrNo");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo ?? "", {
          isSaved: isValid,
          isError: !isValid,
        })
      );
      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.cntrNo === data.cntrNo
            ? { ...row, isError: !isValid, isSaved: isValid }
            : row
        )
      );

      return isValid;
    },
    [t, rowStatus]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  // Track value changes
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const fieldName: any = event.colDef.field; // Tên trường
      const newValue = event.newValue; // Giá trị mới
      let isoSztp: any;
      if (fieldName === "localSztp") {
        const searchFilter: any = [];
        if (event.data.oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: event.data.oprCD,
          });
        }

        if (newValue) {
          searchFilter.push({
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: newValue,
          });
        }

        try {
          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            if (!validationErrors.includes("localSztp")) {
              setValidationErrors((prev) => [...prev, "localSztp"]);
            }
            toast.warning("Kích cỡ nội bộ không tồn tại");
            return;
          } else {
            // Xóa lỗi "localSztp" nếu kích cỡ nội bộ tồn tại
            setValidationErrors((prev) =>
              prev.filter((error) => error !== "localSztp")
            );
            console.log(res.data.data);
            isoSztp = res.data.data[0].isoSztp || ""; // Cập nhật giá trị isoSztp trực tiếp trên bảng
            const updatedRowData = rowData.map((row) => {
              if (row.id === event.data.id) {
                // Kiểm tra dựa trên ID hoặc một khóa xác định duy nhất
                return {
                  ...row,
                  isoSztp,
                };
              }
              return row;
            });

            // Cập nhật dữ liệu vào bảng
            setRowData(updatedRowData);
          }
        } catch (error) {
          console.error("Error validating localSztp:", error);
        }
      }

      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );

        if (existingItemIndex !== -1) {
          const updatedChangedValues = [...prevChangedValues];
          updatedChangedValues[existingItemIndex] = {
            ...updatedChangedValues[existingItemIndex],
            data: {
              ...updatedChangedValues[existingItemIndex].data,
              [fieldName]: newValue,
            },
          };
          return updatedChangedValues;
        } else {
          return [
            ...prevChangedValues,
            { id, data: { [fieldName]: newValue } },
          ];
        }
      });

      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => row.code !== event.data.code);
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.code);
        const duplicates = allCusIDs
          .filter((id, index) => allCusIDs.indexOf(id) !== index)
          .map(String);

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("cancel"), field: "isCancelLKH", editable: true },
      {
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        editable: false,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "cntrNo",
      },
      {
        headerName: t("containerStatus"),
        field: "cmStatus",
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: stateMode.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = stateMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        headerName: t("operator"),
        field: "oprCD",
        editable: false,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          onValueChange: (newValue: string) => {
            setSelectedValue(newValue); // Lưu giá trị mới vào state
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        filter: true,
      },
      {
        headerName: t("size"),
        field: "localSztp",
        editable: false,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: localSZPTOptions,
        },
        filter: true,
      },
      { headerName: t("isoSize"), field: "isoSztp", editable: false },
      {
        headerName: t("feType"),
        field: "status",
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: data.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = data.find((item) => item.code === params.value);
          return found ? found.value : params.value;
        },
      },
      {
        field: "vPos",
        headerName: t("yardPosition"),
        editable: false,
      },
      { headerName: t("returnStatus"), field: "bTraLai", editable: true },
      {
        headerName: t("bookingNumber"),
        field: "bookingNo",
        editable: false,
      },
      { headerName: t("orderNumber"), field: "eirNo", editable: false },
      {
        headerName: t("portOfLoading"),
        field: "portCD",
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        headerName: t("dischargePort"),
        field: "pod",
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        headerName: t("destinationPort"),
        field: "fPod",
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      { headerName: t("cargoWeight"), field: "cmdWeight", editable: false },
      { headerName: t("vgm"), field: "vgm", editable: false },
      { headerName: "CLASS", field: "class", editable: false },
      { headerName: t("unno"), field: "unno", editable: false },
      {
        headerName: t("temperature"),
        field: "currentTemperature",
        editable: false,
      },
      { headerName: t("sealNumber"), field: "sealNo", editable: false },
      {
        headerName: t("secondarySealNumber"),
        field: "sealNo1",
        editable: false,
      },
      { headerName: t("owner"), field: "cusCD", editable: false },
      {
        headerName: t("cargoType"),
        field: "cargoTypeCD",
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = cargoOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        headerName: t("direction"),
        field: "cntrClassCD",
        editable: false,
      },
      {
        headerName: t("domesticOrForeign"),
        field: "isLocal",
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: hangNoiNgoaiOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = hangNoiNgoaiOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { headerName: t("notes"), field: "note", editable: true },
      {
        headerName: t("customsDeclaration"),
        field: "cTLHQ",
        editable: false,
      },
      {
        headerName: t("transitPort"),
        field: "transistCD",
        editable: false,
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: transitMode.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        headerName: t("deliveryPort"),
        field: "terminalCD",
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: dmgOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = dmgOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
    ],
    [
      t,
      data,
      cargoOptions,
      transitMode,
      dmgOptions,
      stateMode,
      hangNoiNgoaiOptions,
      portCDOptions,
      podOptions,
      fPodOptions,
    ]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      // Remove duplicates by cusCDwithin editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.cntrNo === row.cntrNo);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoCntrDetails[]);

      // Check if there are any duplicate cusCDentries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cntrNo === row.cntrNo && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.cntrNo }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.cntrNo === row.cntrNo)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.cntrNo === row.cntrNo
        );
        if (isUpdated && !updatedRowIds.has(row.cntrNo || "")) {
          updatedRowIds.add(row.cntrNo || "");
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
          toast.error(mes("error.invalidData"));

          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some((invalidRow) => invalidRow.cntrNo === row.cntrNo)
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              // Filter out empty or undefined values from the row
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== undefined && value !== ""
                )
              ) as dtoCntrDetails;
              filteredRow.shipKey = shipKey;
              await addListCntrDetailsExport2(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data,
                shipKey: shipKey,
                cntrClassCD: updatedRows[0]?.cntrClassCD,
                cntrNo: updatedRows[0]?.cntrNo,
              };
              await updateListContTab3(row.id, updateData);
            })
          );
          setChangedValues([]);
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cntrNo === row.cntrNo)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setDuplicateCusIDs([]);
        fetchData(shipKey);
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, rowDataTemp, validateRowData, mes, fetchData]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: any[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        const yardPosition = ""; // Initialize yardPosition as an empty string or any default value
        const [cBlock, cBay, cRow, cTier] = yardPosition.split("-");
        newRows.push({
          isCancelLKH: false,
          cntrNo: "",
          cmStatus: "",
          oprCD: "",
          localSztp: "",
          isoSztp: "",
          status: "",
          cBlock: cBlock || "",
          cBay: cBay || "",
          cRow: cRow || "",
          cTier: cTier || "",
          bTraLai: false,
          bookingNo: "",
          cjModeOutCD: "",
          portCD: "",
          pod: "",
          fPod: "",
          cWeight: "",
          vgm: false,
          cntrClassCD: "",
          unno: "",
          currentTemperature: "",
          sealNo: "",
          sealNo1: "",
          cusCD: "",
          cargoTypeCD: "",
          isLocal: "",
          note: "",
          cTLHQ: "",
          transistCD: "",
          terminalCD: "",
        });
      }
      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, rowData]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deleteListCntrDetailsExport(data.id); // Xóa từng khách hàng dựa trên cusID
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.cntrNo === row.cntrNo)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchData();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={4}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className=""
            >
              {/* Select */}
              <Form
                form={form}
                onFinish={onFinish}
                className="from-quey"
                layout="vertical"
              >
                {/* Select */}
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: "12px",
                  }}
                  gutter={12}
                >
                  <Col className="gutter-row" span={5}>
                    <Form.Item name="statusSelected" style={{ margin: 0 }}>
                      <Cselect
                        label={t("status")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        options={[
                          { value: "1", label: t("all") },
                          { value: "2", label: t("inYard") },
                          { value: "3", label: t("notReturn") },
                          { value: "4", label: t("notRegister") },
                          { value: "5", label: t("exported") },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={5}>
                    <Form.Item name="cntrNo" style={{ margin: 0 }}>
                      <CInputLabel
                        label={t("containernumber")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={5}>
                    <Form.Item name="pod" style={{ margin: 0 }}>
                      <CPodSelect
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        label={t("dischargePort")}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={4}>
                    <Form.Item name="cargoTypeCD" style={{ margin: 0 }}>
                      <CcargoTypeSelect
                        label={t("protype")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={5}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <CoperatorSelect
                        isOpr
                        label={t("operator")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                {/* Radio checkbox */}
                <Row
                  style={{
                    marginTop: "12px",
                  }}
                  gutter={12}
                >
                  {[
                    {
                      span: 5,
                      title: t("size"),
                      name: "contSize",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "20", label: "20" },
                        { value: "40", label: "40" },
                        { value: "45", label: "45" },
                      ],
                    },
                    {
                      span: 6,
                      title: t("method"),
                      name: "cjMode",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "XTAU", label: t("exportport") },
                        { value: "XGTH", label: t("exportstraight") },
                      ],
                    },
                    {
                      span: 5,
                      title: t("domesticForeign"),
                      name: "isLocal",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "L", label: t("domestic") },
                        { value: "F", label: t("foreign") },
                      ],
                    },
                    {
                      span: 5,
                      title: t("full/empty"),
                      name: "status",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "F", label: "F" },
                        { value: "E", label: "E" },
                      ],
                    },
                  ].map((item, index) => (
                    <Col key={index} className="gutter-row" span={item.span}>
                      <div
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "10px",
                          height: "85%",
                          borderRadius: "4px",
                        }}
                      >
                        <h4>{item.title}</h4>
                        <Form.Item name={item.name} style={{ margin: 0 }}>
                          <Radio.Group style={{ display: "flex", gap: "12px" }}>
                            {item.options.map((option, idx) => (
                              <Radio key={idx} value={option.value}>
                                {option.label}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </Form.Item>
                      </div>
                    </Col>
                  ))}
                  <Col className="gutter-row" span={3}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        marginBottom: "12px",
                        marginTop: "35px",
                      }}
                      className=""
                    >
                      <Button
                        htmlType="submit"
                        className="btn-query"
                        type="default"
                        style={{
                          padding: "18px",
                          border: "1px solid #EFB008",
                          borderRadius: "4px",
                          fontWeight: "bold",
                          backgroundColor: "white",
                          color: "#EFB008",
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                      </Button>
                    </div>
                  </Col>
                </Row>
                {/* Query */}
              </Form>

              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch
                  placeholder={t("search")}
                  id="filter-text-box"
                  onInput={onFilterTextBoxChanged}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                  className=""
                >
                  <Button
                    className="btn-add"
                    type="primary"
                    style={{
                      padding: "18px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      backgroundColor: "white",
                      color: "#5DC9EF",
                    }}
                    onMouseEnter={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "white";
                    }}
                    onMouseLeave={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "#EFB008";
                    }}
                  >
                    <AiOutlineExport color="#EFB008" size={20} />{" "}
                    {t("exportExcel")}
                  </Button>

                  <Button
                    className="btn-add"
                    type="primary"
                    style={{
                      padding: "18px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      backgroundColor: "white",
                      color: "#5DC9EF",
                    }}
                    onMouseEnter={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "white";
                    }}
                    onMouseLeave={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "#39BF2D";
                    }}
                  >
                    <AiOutlineImport color="#39BF2D" size={20} />{" "}
                    {t("importExcel")}
                  </Button>

                  <div
                    style={{ height: "37px" }}
                    className="vertical-divider"
                  ></div>

                  <ActionButtons
                    hideAdd={true}
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                    rowSelected={rowSelected}
                  />
                </div>
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                onSelectionChanged={onSelectionChanged}
                gridRef={gridRef}
                maxRowsVisible={6}
                columnFlex={0}
              />
            </div>
          </>
        }
        content2={<TotalComponent data={contCount || {}} />}
      />
    </div>
  );
};

export default FinalLoadList;
