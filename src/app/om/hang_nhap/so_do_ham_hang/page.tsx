/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import {
  dtoAddSoDoHamHang,
  dtoCntrDetails,
} from "@/model/om/hang_nhap/cntrDetail";
import { getCntrSztpMap, getStateMode } from "@/services/ca/api";
import {
  addListCntrDetailsExport,
  deleteListCntrDetailsExport,
  getCntrDetails,
  getLkhh,
  updateCntrDetailsExport,
} from "@/services/om/api";
import {
  getCargoTypeTable,
  getDeliveryMethod,
  getFPODTable,
  getLocalSZPT,
  getModeTable,
  getOPR,
  getPODTable,
  getPORTCDTable,
  getTransitMode,
} from "@/services/selectTableApi";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Modal, Row } from "antd";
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
import { SearchableSelectCellEditor } from "../../../../utils/client/selectTable";
import "@/app/globals.css";

interface FormValues {
  cargoTypeCD?: string;
  oprCD?: string;
  fPod?: string;
  dMethodCD?: string;
}

const StowageBayPlan: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("StowageBayPlan");
  // State
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrDetails[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<any[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrDetails[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [selectedValue, setSelectedValue] = useState<string>("");
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const gridRef = useRef<AgGridReact<any>>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<dtoVesselSchedule>();
  const [form] = Form.useForm();
  const [fe] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [stateMode, setstateMode] = useState<
    { label: string; value: string }[]
  >([]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [localSZPTOptions, setLocalSZPTOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [modeOptions, setModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [transitMode, setTransitModes] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const fetchAllOptions = useCallback(async () => {
    try {
      const oprCd = await getOPR();
      const options = oprCd.data.data
        .filter((item: any) => item.isOpr === true)
        .map((item: any) => item.cusCD);
      // Ensure the special item is always included
      // const enhancedOptions = ["", ...options];
      setOprOptions(options);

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

      const stateModes = await getStateMode();
      const stateModess = stateModes.data.data.map((item: any) => ({
        label: item.stateName, // Hiển thị tên
        value: item.stateCode, // Lưu mã
      }));
      const enhancedStateModes = [{ value: null, lable: "" }, ...stateModess];
      setstateMode(enhancedStateModes);

      const cargoType = await getCargoTypeTable();
      const cargoTypes = cargoType.data.data.map((item: any) => ({
        label: item.description, // Hiển thị tên
        value: item.code, // Lưu mã
      }));
      const enhancedCargoTypess = [{ value: null, lable: "" }, ...cargoTypes];
      setCargoOptions(enhancedCargoTypess);
      const mode = await getModeTable();
      const modes = mode.data.data.map((item: any) => ({
        label: item.cjModeName, // Hiển thị tên
        value: item.cjModeCD, // Lưu mã
      }));
      setModeOptions(modes);
      const method = await getDeliveryMethod();
      const methods = method.data.data.map((item: any) => ({
        label: item.dMethodName, // Hiển thị tên
        value: item.dMethodCD, // Lưu mã
      }));
      // const enhancedMethods = [{ value: null, lable: "" }, ...methods];
      setMethodOptions(methods);

      const transitMode = await getTransitMode();
      setTransitModes(
        transitMode.data.data.map((item: any) => ({
          label: item.transitName, // Hiển thị tên
          value: item.transitCD, // Lưu mã
        }))
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  const fetchOptions = useCallback(
    async (selectedValue: string) => {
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
        const localSZPTs = localSztp.data.data.map(
          (item: any) => item.localSztp
        );
        // Ensure the special item is always included
        const enhancedOptions = [...localSZPTs];
        setLocalSZPTOptions(enhancedOptions);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
    [selectedValue]
  );
  useEffect(() => {
    fetchOptions(selectedValue); // Gọi lại hàm fetchOptions khi selectedValue thay đổi
  }, [selectedValue, fetchOptions]); // Đặt fetchOptions và selectedValue làm dependencies

  // Fetch data
  const fetchDataCus = useCallback(
    async (
      cargoTypeCD?: string,
      oprCD?: string,
      fPod?: string,
      dMethodCD?: string
    ) => {
      if (!selectedShipKey?.shipKey) {
        if (!toast.isActive("selectShipFirst")) {
          toast.warning(mes("warning.selectShipFirst"), {
            toastId: "selectShipFirst",
          });
        }
        return;
      }
      try {
        // Filter data based on search term if provided
        const searchFilter: any = [];
        if (selectedShipKey?.shipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: selectedShipKey?.shipKey,
          });
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (fPod)
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.IContains,
            value: fPod,
          });
        if (dMethodCD)
          searchFilter.push({
            key: "dMethodCD",
            type: FilterOperationType.IContains,
            value: dMethodCD,
          });
        const res = await getCntrDetails(searchFilter);
        const allData = res.data.data.data;
        const blNoCounts: Record<string, number> = {};
        allData.forEach((item: dtoCntrDetails) => {
          if (item.blNo) {
            blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
          }
        });

        // Map data to include quantity based on blNo counts
        const dataWithQuantity = allData.map((item: dtoCntrDetails) => ({
          ...item,
          quantity: item.blNo ? blNoCounts[item.blNo] : 0,
        }));
        if (allData.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
        setrowDataTemp(dataWithQuantity);
        setRowData(dataWithQuantity);
        fetchAllOptions();
      } catch (error: any) {
        toast.error(error.response.data);
      }
    },
    [selectedShipKey?.shipKey, mes]
  );

  const onFinish = (values: FormValues) => {
    fetchDataCus(
      values.cargoTypeCD,
      values.oprCD,
      values.fPod,
      values.dMethodCD
    );
  };

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip);
  };
  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  // Validate row data
  const validateRowData = useCallback(
    (data: dtoCntrDetails): boolean => {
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
      if (!validateField(t("containerNumber"), data.cntrNo, true, "cntrNo")) {
        newErrors.push("cntrNo");
        isValid = false;
      }
      setValidationErrors(newErrors);
      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo || "", {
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
      const regex = /^\d{2}-\d{2}-\d{2}$/;
      let isoSztp: any;

      // Kiểm tra và cập nhật selectedValue với giá trị `oprCD` hiện tại
      if (event.data.oprCD) {
        setSelectedValue(event.data.oprCD);
      } else {
        setSelectedValue(""); // Nếu không có giá trị thì xóa selectedValue
      }
      if (fieldName === "vPos") {
        const value = newValue;
        // Kiểm tra nếu giá trị không hợp lệ
        if (value && !regex.test(value)) {
          // Kiểm tra trạng thái đã hiện thông báo (gắn cờ warningShown vào node)
          if (!(event.node as any).warningShown) {
            toast.warning("Phải đúng dạng XX-XX-XX"); // Hiện thông báo
            (event.node as any).warningShown = true; // Gắn cờ để không hiện lại
          }
        } else {
          // Nếu giá trị hợp lệ, reset trạng thái cảnh báo
          (event.node as any).warningShown = false;
        }
        const isDuplicate = rowData.some(
          (row) => row.vPos === newValue && row.id !== id
        );
        if (isDuplicate) {
          toast.warning("Giá trị vPos bị trùng lặp. Vui lòng nhập lại!");
          // Reset giá trị về giá trị cũ nếu trùng
          const updatedRowData = rowData.map((row) =>
            row.id === id ? { ...row, vPos: event.oldValue } : row
          );
          setRowData(updatedRowData);
          return;
        }
      }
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
            isoSztp = "";
            return;
          } else if (res.data.data.length === 1) {
            // Xóa lỗi "localSztp" nếu kích cỡ nội bộ tồn tại
            setValidationErrors((prev) =>
              prev.filter((error) => error !== "localSztp")
            );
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
            // Cập nhật changedValues
            setChangedValues((prevChangedValues) => {
              if (!id || newValue === null || newValue === "") {
                return prevChangedValues;
              }
              const existingIndex = prevChangedValues.findIndex(
                (item) => item.id === id
              );

              if (existingIndex !== -1) {
                const updatedChangedValues = [...prevChangedValues];
                updatedChangedValues[existingIndex] = {
                  id,
                  data: {
                    ...updatedChangedValues[existingIndex].data,
                    isoSztp,
                  },
                };
                return updatedChangedValues;
              } else {
                return [
                  ...prevChangedValues,
                  {
                    id,
                    data: { isoSztp },
                  },
                ];
              }
            });
          }
        } catch (error) {
          console.error("Error validating localSztp:", error);
        }
      }

      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        // Nếu không có id, trả về mảng hiện tại mà không thay đổi
        if (!id || newValue === null || newValue === "") {
          return prevChangedValues;
        }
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
        const updatedRows = prev.filter((row) => row.id !== event.data.id);
        updatedRows.push(event.data);

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData, selectedValue]
  );

  // Column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "vPos",
        headerClass: "header-with-asterisk",
        headerName: t("isShipside"),
        cellStyle: (params) => {
          const value = params.value;
          if (value) {
            const regex = /^\d{2}-\d{2}-\d{2}$/;
            if (!regex.test(value)) {
              return { border: "1px solid orange", backgroundColor: "#ffebe8" };
            }
            return null;
          }
        },
        editable: true,
        filter: true,
      },
      {
        field: "quantity",
        headerName: t("quantity"),
        editable: false,
        filter: true,
      },
      {
        field: "blNo",
        headerName: t("blNo"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName:
          t("cntrNo") + (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        editable: (params) => !params.data.id,
        filter: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("cntrNo")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },
      {
        field: "oprCD",
        headerClass: "header-with-asterisk",
        headerName: t("oprCD"),
        editable: (params) => !params.data.id,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          // allowAddOption: true, // Cho phép thêm option mới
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
        field: "localSztp",
        headerName: t("localSztp"),
        editable: (params) => !params.data.id,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: localSZPTOptions,
        },
        filter: true,
      },
      {
        field: "isoSztp",
        headerName: t("isoSztp"),
        editable: false,
        filter: true,
      },
      {
        field: "cmStatus",
        headerName: t("cmStatus"),
        editable: false,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: stateMode.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = stateMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        filter: true,
      },
      {
        field: "status",
        headerName: t("status"),
        editable: (params) => !params.data.id,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fe.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.code === params.value);
          return found ? found.value : params.value;
        },
        filter: true,
      },
      {
        field: "cmdWeight",
        headerName: t("cmdWeight"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "vgm",
        headerName: t("vgm"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "sealNo",
        headerName: t("sealNo"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "sealNo1",
        headerName: t("sealNo1"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "pol",
        headerClass: "header-with-asterisk",
        headerName: t("portCD"),
        editable: (params) => !params.data.id,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: portCDOptions,
        },
        filter: true,
      },
      {
        field: "pod",
        headerClass: "header-with-asterisk",
        headerName: t("pod"),
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: podOptions,
        },
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "fpod",
        headerClass: "header-with-asterisk",
        headerName: t("fPod"),
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fPodOptions,
        },
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "note",
        headerName: t("note"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "cjModeCD",
        headerName: t("cjModeCD"),
        editable: (params) => !params.data.id,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
          // allowAddOption: true, // Cho phép thêm option mới
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        filter: true,
      },
      {
        field: "dMethodCD",
        headerName: t("dMethodCD"),
        editable: (params) => !params.data.id,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: methodOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = methodOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        filter: true,
      },
      {
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        headerName: t("cargoTypeCD"),
        editable: (params) => !params.data.id,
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
        filter: true,
      },
      {
        field: "class",
        headerName: "Class",
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "unno",
        headerName: t("unno"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "temperature",
        headerName: t("temperature"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "oogTop",
        headerName: t("oogTop"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "oogLeft",
        headerName: t("oogLeft"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "oogRight",
        headerName: t("oogRight"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "oogBack",
        headerName: t("oogBack"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "oogFront",
        headerName: t("oogFront"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "cusCD",
        headerName: t("cusCD"),
        editable: (params) => !params.data.id,
        filter: true,
      },
      {
        field: "isLocal",
        headerName: t("isLocal"),
        editable: (params) => !params.data.id,
        filter: true,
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
      {
        field: "transistCD",
        headerName: t("transistCD"),
        editable: (params) => !params.data.id,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: transitMode.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        filter: true,
      },
    ],
    [
      t,
      localSZPTOptions,
      hangNoiNgoaiOptions,
      podOptions,
      portCDOptions,
      fPodOptions,
      cargoOptions,
      transitMode,
      modeOptions,
      methodOptions,
      fe,
      validationErrors,
      oprOptions,
      stateMode,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  const handlePaste = useCallback(
    async (event: ClipboardEvent) => {
      if (!selectedShipKey?.shipKey) return; // Kiểm tra nếu chưa chọn shipKey

      const clipboardData = event.clipboardData;
      if (!clipboardData) return;
      const pastedData = clipboardData.getData("Text"); // Lấy dữ liệu từ clipboard
      const cntrNoList = pastedData
        .split("\n")
        .map((row) => row.trim())
        .filter((row) => row); // Tạo danh sách cntrNo từ clipboard
      try {
        const searchFilter: any = [];
        if (selectedShipKey?.shipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: selectedShipKey?.shipKey,
          });
        const res = await getLkhh(searchFilter);

        const matchedData = res.data.data.filter((item: any) =>
          cntrNoList.includes(item.cntrNo)
        ); // Lọc kết quả theo cntrNo từ clipboard

        const newItems = matchedData.filter(
          (item: any) =>
            !rowData.some((existing) => existing.cntrNo === item.cntrNo)
        ); // Loại bỏ các mục trùng lặp

        const updatedData = newItems.map((item: any) => ({
          ...item,
          shipKey: selectedShipKey?.shipKey || "",
          shipCD: selectedShipKey?.shipCD || "",
          shipYear: selectedShipKey?.shipYear || "",
          shipVoy: selectedShipKey?.shipVoy || "",
          etb: selectedShipKey?.etb || null,
          cmStatus: "B",
        }));
        console.log("aaaa", updatedData);
        setRowData((prev) => [...prev, ...updatedData]); // Thêm các dòng tìm thấy vào bảng
        setEditedRows((prev) => [...prev, ...updatedData]); // Thêm vào editedRows

        if (updatedData.length > 0) {
          toast.success(`Tìm thấy ${updatedData.length} Container`);
        } else {
          toast.warning("Không tìm thấy container nào phù hợp.");
        }
      } catch (error) {
        console.error("Error fetching data for pasted cntrNo:", error);
        toast.error("Lỗi khi tìm kiếm container từ clipboard.");
      }
    },
    [
      selectedShipKey?.shipKey,
      rowData,
      selectedShipKey?.etb,
      selectedShipKey?.shipCD,
      selectedShipKey?.shipVoy,
      selectedShipKey?.shipYear,
    ]
  );

  React.useEffect(() => {
    const handlePasteGlobal = (event: ClipboardEvent) => {
      if (!selectedShipKey?.shipKey) return;
      handlePaste(event);
    };

    document.addEventListener("paste", handlePasteGlobal);
    return () => {
      document.removeEventListener("paste", handlePasteGlobal);
    };
  }, [selectedShipKey?.shipKey, handlePaste]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    // Kiểm tra trùng lặp vPos
    const duplicateVPos = rowData.reduce((acc, row, index, array) => {
      if (
        row.vPos &&
        array.filter((item) => item.vPos === row.vPos).length > 1
      ) {
        acc.add(row.vPos); // Thêm giá trị vPos trùng lặp vào tập hợp
      }
      return acc;
    }, new Set<string>());

    if (duplicateVPos.size > 0) {
      // Nếu tồn tại vPos trùng lặp, hiển thị thông báo và dừng
      toast.warning(
        `Có giá trị vPos trùng lặp: ${[...duplicateVPos].join(
          ", "
        )}. Vui lòng chỉnh sửa trước khi lưu!`
      );
      return;
    }
    if (editedRows.length > 0) {
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.id === row.id);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoCntrDetails[]);

      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) => existingRow.id === row.id && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.id }))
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
        if (isUpdated && !updatedRowIds.has(row.cntrNo ?? "")) {
          updatedRowIds.add(row.cntrNo ?? "");
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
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
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([_, value]) => value !== "")
              ) as dtoCntrDetails;
              await addListCntrDetailsExport(filteredRow);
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
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateCntrDetailsExport(
                row.id,
                updateData as dtoCntrDetails
              );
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
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [
    editedRows,
    rowDataTemp,
    rowData,
    validateRowData,
    mes,
    changedValues,
    fetchDataCus,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoAddSoDoHamHang[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipKey: selectedShipKey?.shipKey || "",
          shipCD: selectedShipKey?.shipCD || "",
          shipYear: selectedShipKey?.shipKey || "",
          shipVoy: selectedShipKey?.shipVoy || "",
          etb: selectedShipKey?.etb || null,
          vPos: "",
          blNo: null,
          cntrNo: "",
          oprCD: null,
          localSztp: null,
          isoSztp: null,
          cmStatus: "B",
          status: null,
          cmdWeight: null,
          vgm: false,
          sealNo: null,
          sealNo1: null,
          pol: "",
          pod: "",
          fpod: "",
          note: null,
          cjModeCD: null,
          dMethodCD: null,
          cargoTypeCD: "",
          class: null,
          unno: null,
          temperature: null,
          oogTop: "0",
          oogLeft: "0",
          oogRight: "0",
          oogBack: "0",
          oogFront: "0",
          cusCD: null,
          isLocal: null,
          terminalCD: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, selectedShipKey?.shipKey]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);
  // Xóa từng hàng dựa trên id
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteListCntrDetailsExport(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex((row) => row.id === data.id);
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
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
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={3}
        content1={
          <Form form={form} onFinish={onFinish}>
            <Row gutter={12}>
              <Col className="gutter-row" span={5}>
                <InputShip onSelectShip={handleSelectShip} />
              </Col>
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ height: 0 }} name="oprCD">
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("kt")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item style={{ height: 0 }} name="cargoTypeCD">
                  <CcargoTypeSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("protype")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item style={{ height: 0 }} name="fPod">
                  <CportFpodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("target")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item style={{ height: 0 }} name="dMethodCD">
                  <DeliveryMethodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("method")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={2}>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  type="default"
                  style={{
                    width: "100%",
                    padding: "17px",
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
              </Col>
            </Row>
          </Form>
        }
        content2={
          <>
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
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                  rowSelected={rowSelected}
                />
              </div>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={14}
            />
          </>
        }
      />
    </div>
  );
};

export default StowageBayPlan;
