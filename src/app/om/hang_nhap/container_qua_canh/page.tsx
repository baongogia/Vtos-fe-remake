/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { dtoCntrThru } from "@/model/om/hang_nhap/cntrThru";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  addCntrThru,
  deleteCntrThru,
  getCntrThru,
  updateCntrThru,
} from "@/services/om/api";
import {
  getAreaTable,
  getBlockBayRowTier,
  getCargoTypeTable,
  getDeliveryMethod,
  getFPODTable,
  getLocalSZPT,
  getModeTable,
  getOPR,
  getPODTable,
  getPORTCDTable,
} from "@/services/selectTableApi";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Form, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "@/app/globals.css";

const TransitContainer: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("TransitContainer");
  const isActionRef = useRef("");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrThru[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCntrThru[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrThru[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  // const [blockValueChange, setBlockValueChange] = useState("");
  // const [localSZTPValueChange, setlocalSZTPValueChange] = useState<string>("");
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [rowSelected, setRowSelected] = useState<number>(0);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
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
  const [cBlockOptions, setcBlockOptions] = useState<string[]>([]);
  const [cBayOptions, setCBayOptions] = useState<string[]>([]);
  const [cRowOptions, setCRowOptions] = useState<string[]>([]);
  const [cTierOptions, setCTierOptions] = useState<string[]>([]);
  const [cAreaOptions, setCAreaOptions] = useState<string[]>([]);
  // console.log(blockValueChange, localSZTPValueChange);
  const [selectedShipKey, setSelectedShipKey] = useState<dtoVesselSchedule>();
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Handle selected rows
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
      setOprOptions(options);
      const searchOwnweFilter: any = [];
      searchOwnweFilter.push({
        key: "isOwner",
        type: "=",
        value: true,
      });
      const ownerOptions = await getOPR(searchOwnweFilter);
      const ownerOptionss = ownerOptions.data.data.map((item: any) => ({
        label: `${item.cusCD}:${item.cusName}`, // Hiển thị tên
        value: item.cusCD, // Lưu mã
      }));
      setOwnerOptions(ownerOptionss);
      const portCd = await getPORTCDTable();
      const ports = portCd.data.map((item: any) => item.portCD);
      setPortCDOptions(ports);

      const pod = await getPODTable();
      const pods = pod.data.map((item: any) => item.portCD);
      setPodOptions(pods);

      const fPod = await getFPODTable();
      const fPods = fPod.data.map((item: any) => item.portCD);
      setFPodOptions(fPods);

      const cargoType = await getCargoTypeTable();
      const cargoTypes = cargoType.data.data.map((item: any) => ({
        label: item.description, // Hiển thị tên
        value: item.code, // Lưu mã
      }));
      setCargoOptions(cargoTypes);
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
      setMethodOptions(methods);
      const cBlock = await getBlockBayRowTier();
      setcBlockOptions(cBlock.data.data.map((item: any) => item.block));
      const cBay = await getBlockBayRowTier();
      setCBayOptions(cBay.data.data.map((item: any) => item.mxbay));
      const cRow = await getBlockBayRowTier();
      setCRowOptions(cRow.data.data.map((item: any) => item.mxrow));
      const cTier = await getBlockBayRowTier();
      setCTierOptions(cTier.data.data.map((item: any) => item.mxtier));
      const cArea = await getAreaTable();
      setCAreaOptions(cArea.data.data.map((item: any) => item.area));
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  // Fetch data with search term
  const fetchDataCus = useCallback(async () => {
    if (!selectedShipKey?.shipKey) {
      if (!toast.isActive("selectShipFirst")) {
        toast.warning(mes("warning.selectShipFirst"), {
          toastId: "selectShipFirst",
        });
      }
      return;
    }
    try {
      const searchFilter: any = [];
      if (selectedShipKey?.shipKey)
        searchFilter.push({
          key: "shipKey",
          type: "ilike",
          value: selectedShipKey?.shipKey,
        });
      const res = await getCntrThru(searchFilter);
      const allData = res.data.data;
      setrowDataTemp(allData);
      setRowData(allData);
      setEditedRows([]);
      setDuplicateCusIDs([]);
      setChangedValues([]);
      if (isActionRef.current !== "action") {
        if (allData.length <= 0) {
          toast.warning(mes("nofind")); // Không tìm thấy
        } else {
          toast.success(mes("successs")); // Tải dữ liệu thành công
        }
      }
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, [selectedShipKey?.shipKey, mes]);

  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng

  useEffect(() => {
    const fetchInitialLocalSztp = async () => {
      try {
        const response = await getLocalSZPT(); // Gọi API chỉ một lần
        setLocalSztpOptions(response.data.data); // Lưu danh sách vào state
      } catch (error) {
        console.error("Error fetching initial localSztp data:", error);
      }
    };

    fetchAllOptions();
    fetchInitialLocalSztp();
  }, []); // Chỉ gọi một lần khi component được mount
  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip);
  };

  const validateRowData = useCallback(
    (data: dtoCntrThru): boolean => {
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
      if (!validateField(t("containerNumber"), data.cntrNo, true, "cntrNo")) {
        newErrors.push("cntrNo");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("size"), data.localSztp, true)) {
        newErrors.push("localSztp");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("cargoWeight"), data.cWeight, true)) {
        newErrors.push("cWeight");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("dMethodCD"), data.dMethodCD, true)) {
        newErrors.push("dMethodCD");
        isValid = false;
      } // Apply validation checks
      if (!validateField(t("feType"), data.status, true)) {
        newErrors.push("status");
        isValid = false;
      }
      if (!validateField(t("cjModeCD"), data.cjModeCD, true)) {
        newErrors.push("cjModeCD");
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
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
              }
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

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string) => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD) // Lọc theo oprCD
        .map((item) => item.localSztp); // Trả về danh sách localSztp
    },
    [localSztpOptions]
  );
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const regex = /^\d{2}-\d{2}-\d{2}$/;
      const id = event.data.id; // Lấy id của dòng
      const unitKey = event.data.unitKey; // Lấy unitKey của dòng
      const { newValue, api, node } = event;
      const fieldName: any = event.colDef.field; // Tên trường
      // Update function to modify `changedValues` and `editedRows`
      const updateRowChanges = (updatedData: Partial<any>) => {
        // Update rowData
        setRowData((prev) =>
          prev.map((row) =>
            row.cntrNo === event.data.cntrNo ? { ...row, ...updatedData } : row
          )
        );
        // Update changedValues
        setChangedValues((prev: any) => {
          if (!id) {
            return prev;
          }
          const index = prev.findIndex((item: any) => item.id === id);
          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index].data = {
              ...updatedChanges[index].data,
              ...updatedData,
            };
            return updatedChanges;
          } else {
            return [...prev, { id, data: updatedData }];
          }
        });

        setEditedRows((prev) => {
          // Kiểm tra hàng đã tồn tại bằng cách so sánh unitKey
          const existingRowIndex = prev.findIndex(
            (row) => row.unitKey === event.data.unitKey
          );

          // Cập nhật giá trị mới cho hàng hiện tại
          const updatedRow = { ...event.data, ...updatedData };

          if (existingRowIndex !== -1) {
            // Nếu đã tồn tại, cập nhật hàng hiện có
            const updatedRows = [...prev];
            updatedRows[existingRowIndex] = updatedRow;
            return updatedRows;
          }

          // Nếu chưa tồn tại, thêm hàng mới vào danh sách
          return [...prev, updatedRow];
        });
        // Refresh grid cells to reflect changes
        api.refreshCells({
          rowNodes: [node],
          columns: Object.keys(updatedData),
        });
      };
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
      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          // Lấy danh sách localSztp dựa trên giá trị mới của oprCD
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null; // Take the first localSztp as default

          if (options.length === 0) {
            updateRowChanges({ oprCD: newValue, localSztp });
            // Thêm "localSztp" vào danh sách lỗi
            if (!localSztp) {
              toast.warning(
                "Không có kích cỡ nội bộ nào phù hợp với OPR được chọn"
              );
              return;
            }
            setValidationErrors((prev) => {
              if (!prev.includes("localSztp")) {
                return [...prev, "localSztp"];
              }
              return prev;
            });
            toast.warning(
              "Không có kích cỡ nội bộ nào phù hợp với OPR được chọn"
            );
            return;
          }
          const rowIndex = event.rowIndex ?? -1; // Default to -1 if rowIndex is null
          if (rowIndex !== -1) {
            setRowOptions((prev) => ({
              ...prev,
              [rowIndex]: options,
            }));
          }
          // Xóa lỗi "localSztp" nếu trước đó có lỗi
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
          toast.success("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          toast.error("Có lỗi xảy ra khi lấy kích cỡ nội bộ");
        }
      }

      // }
      if (fieldName === "localSztp" && newValue) {
        const searchFilter = [
          {
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: event.data.oprCD,
          },
          {
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: newValue,
          },
        ];

        try {
          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            updateRowChanges({ isoSztp: null });
            setValidationErrors((prev) => [...prev, "localSztp"]);
            toast.warning("Kích cỡ nội bộ không tồn tại");
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowChanges({ isoSztp });
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
        } catch (error) {
          console.error("Error validating localSztp:", error);
          toast.error("Có lỗi xảy ra khi xác thực kích cỡ nội bộ");
        }
      }
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        if (!id) {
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
        const updatedRows = prev.filter((row) => row.unitKey !== unitKey);
        updatedRows.push({ ...event.data, [fieldName]: newValue });

        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData.map((row) => row.cntrNo);
        const duplicates: any = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [fetchFilteredLocalSZPTOptions, rowData]
  );

  useEffect(() => {
    const loadRowOptions = () => {
      const newRowOptions: Record<number, string[]> = {}; // Khởi tạo đối tượng chứa các tùy chọn cho từng hàng
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.oprCD) {
          // Lọc cục bộ dựa trên dữ liệu đã tải
          const options = fetchFilteredLocalSZPTOptions(row.oprCD);
          newRowOptions[i] = options; // Lưu các tùy chọn vào newRowOptions
        } else {
          newRowOptions[i] = []; // Nếu không có oprCD, sử dụng mảng rỗng
        }
      }
      setRowOptions(newRowOptions); // Cập nhật trạng thái rowOptions
    };

    if (rowData.length > 0) {
      loadRowOptions(); // Chỉ chạy khi có dữ liệu trong `rowData`
    }
  }, [rowData, fetchFilteredLocalSZPTOptions]); // Gồm cả rowData và hàm lọc trong dependencies

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "vPos",
        headerName: t("position"),
        editable: true,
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
      },
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("cntrNo")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
      },
      {
        field: "oprCD",
        headerName: t("operator"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          // allowAddOption: true, // Cho phép thêm option mới
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      {
        field: "localSztp",
        headerName: t("size"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: (params: any) => {
          // Lấy tùy chọn của hàng hiện tại
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [], // Nếu chưa có tùy chọn, trả về mảng rỗng
            onValueChange: () => {
              // setSelectedValue(newValue); // Lưu giá trị mới vào state
              // Dừng chế độ chỉnh sửa khi giá trị được chọn
              const focusedCell = gridRef.current?.api.getFocusedCell();
              if (focusedCell) {
                gridRef.current?.api.stopEditing();
              }
            },
          };
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("localSztp")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "isoSztp",
        headerName: t("isoSize"),
        editable: false,
        valueGetter: (params: any) => {
          // Tự động cập nhật isoSztp dựa trên localSztp
          return params.data.localSztp ? params.data.isoSztp : null;
        },
      },
      {
        field: "status",
        headerName: t("feType"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: fe,
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("status")
            ? { border: "1px solid orange" }
            : null,
      },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "pol",
        headerName: t("portOfLoading"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "fpod",
        headerName: t("destinationPort"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      {
        field: "cusCD",
        headerName: t("owner"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: ownerOptions,
        },
        valueFormatter: (params) => {
          const found = ownerOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cjModeCD",
        headerName: t("planCode"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "dMethodCD",
        headerClass: "header-with-asterisk",
        headerName: t("ptgn"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: methodOptions,
        },
        valueFormatter: (params) => {
          const found = methodOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cWeight",
        headerName:
          t("cargoWeight") +
          (validationErrors.includes("cWeight") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("cWeight")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "cargoTypeCD",
        headerName: t("cargoType"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cargoOptions,
        },
        valueFormatter: (params) => {
          const found = cargoOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "class", headerName: "Class", editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "shiftTime", headerName: t("shifting"), editable: true },
      { field: "cVBayNext", headerName: t("newPosition"), editable: true },
      {
        field: "tractor",
        headerName: t("towingVehicle"),
        editable: true,
      },
      {
        field: "cBlock",
        headerName: "Block",
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cBlockOptions,
          onChange: (event: any) => {
            console.log("Dropdown value changed:", event.target.value);
          },
        },
      },
      {
        field: "cBay",
        headerName: "Bay",
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cBayOptions,
        },
      },
      {
        field: "cRow",
        headerName: "Row",
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cRowOptions,
        },
      },
      {
        field: "cTier",
        headerName: "Tier",
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cTierOptions,
        },
      },
      {
        field: "cArea",
        headerName: t("region"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cAreaOptions,
        },
      },
      { field: "term", headerName: t("tag"), editable: true },
      { field: "note", headerName: t("notes"), editable: true },
    ],
    [
      t,
      cAreaOptions,
      cBayOptions,
      cBlockOptions,
      cRowOptions,
      cTierOptions,
      validationErrors,
      podOptions,
      portCDOptions,
      fPodOptions,
      cargoOptions,
      rowOptions,
      modeOptions,
      methodOptions,
      fe,
      oprOptions,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);
  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onSave = useCallback(async () => {
    // Kiểm tra trùng lặp vPos
    const duplicateVPos: any = rowData.reduce((acc, row, index, array) => {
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
        const exists = acc.some(
          (r) => r.cntrNo === row.cntrNo // So sánh theo cntrNo
        );
        if (!exists) acc.push(row); // Thêm vào nếu chưa tồn tại
        return acc;
      }, [] as dtoCntrThru[]);

      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cntrNo === row.cntrNo && // So sánh cntrNo
            !row.id &&
            existingRow !== row // Đảm bảo không phải cùng tham chiếu
        )
      );
      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.cntrNo }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }

      // Bước 3: Phân loại các hàng cần thêm mới và các hàng cần cập nhật
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.cntrNo === row.cntrNo)
      );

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
          return;
        }

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== null && value !== ""
                )
              ) as dtoCntrThru;
              await addCntrThru(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }
        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateCntrThru(row.id, updateData);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.shipKey === row.shipKey)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        isActionRef.current = "action";
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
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
    validateRowData,
    mes,
    fetchDataCus,
    changedValues,
    rowData,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCntrThru[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
          shipKey: selectedShipKey?.shipKey || "",
          shipCD: selectedShipKey?.shipCD || "",
          shipYear: selectedShipKey?.shipYear || "",
          shipVoy: selectedShipKey?.shipVoy || "",
          cntrClass: "1",
          vPos: null,
          cntrNo: null,
          oprCD: null,
          localSztp: null,
          isoSztp: null,
          status: null,
          sealNo: null,
          portCD: null,
          pod: null,
          fpod: null,
          cusCD: null,
          cjModeCD: null,
          dMethodCD: null,
          cWeight: null,
          cargoTypeCD: null,
          temperature: null,
          unno: null,
          class: null,
          oogTop: "0",
          oogLeft: "0",
          oogRight: "0",
          oogBack: "0",
          oogFront: "0",
          shiftTime: null,
          cVBayNext: null,
          tractor: null,
          cBlock: null,
          cBay: null,
          cRow: null,
          cTier: null,
          cArea: null,
          term: null,
          note: null,
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [
    newRowsCount,
    mes,
    selectedShipKey?.shipKey,
    selectedShipKey?.shipCD,
    selectedShipKey?.shipVoy,
  ]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteCntrThru(data.id);
          }
          // Remove from `rowData` by `unitKey`
          const index = remainingRows.findIndex(
            (row) => row.unitKey === data.unitKey
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          // Remove from `editedRows` by `unitKey`
          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => row.unitKey !== data.unitKey)
          );
        }
        isActionRef.current = "action";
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
    return null; // Tránh render trên server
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
          title="newRowsCount"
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
          <Form
            style={{ display: "flex", justifyContent: "space-between" }}
            layout="inline"
          >
            <Form.Item style={{ flexGrow: 0.15 }}>
              <InputShip onSelectShip={handleSelectShip} />
            </Form.Item>

            <Button
              className="btn-query"
              htmlType="submit"
              type="default"
              style={{
                padding: "17px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={() => {
                fetchDataCus();
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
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
                >
                  {t("print")}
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
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default TransitContainer;
