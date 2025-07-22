/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import BookingNoSelect from "@/components/basicUI/CapiSelect/BookingNoSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrTypeSelect from "@/components/basicUI/CapiSelect/ContTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dataTotal, TotalComponent } from "@/components/basicUI/Ctotal";
import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";
import LayoutContent from "@/components/layoutContent";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import {
  selectAllItemErrors,
  clearAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { store } from "@/lib/store";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  deleteListContainerExport,
  getListContainerExportParams2,
  updateListContainerExport,
} from "@/services/om/api";
import {
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { excelUtils } from "@/utils/client/importExport/excelUtils";
import { isValidISOContainerNo } from "@/utils/client/validateTable/validateCntrNoISO6346";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineExport, AiOutlineLoading3Quarters } from "react-icons/ai";
import { useSelector } from "react-redux";
import "./PreBooked.scss";

interface PreBookedProps {
  shipKey: string;
}

interface FormValues {
  searchTerm: string;
  shipKey?: string;
  bookingNo?: string;
  oprCD?: string;
  contType?: string;
  cargoTypeCD?: string;
  fpod?: string;
  contSize?: string;
  cjMode?: string;
  isLocal?: string;
  status?: string;
}

const PreBooked: React.FC<PreBookedProps> = ({ shipKey }) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("PreBooked");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  console.log(duplicateCusIDs);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [cntrClassOptions] = useState([
    { value: "3", label: "Export" },
    { value: "5", label: "Export Storage" },
  ]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [commodityOptions, setCommodityOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]);
  const [contCount, setContCount] = useState<dataTotal | undefined>();
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const isActionRef = useRef("");
  const offsetRef = useRef<number>(0);

  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setCargoOptions,
          setCommodityOptions,
        },
        offsetRef,
        {
          cargo: true,
          commodity: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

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
  }, [fetchAllOptions]); // Chỉ gọi một lần khi component được mount

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string) => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD) // Lọc theo oprCD
        .map((item) => item.localSztp); // Trả về danh sách localSztp
    },
    [localSztpOptions]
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
  }, [rowData, fetchFilteredLocalSZPTOptions]);

  // Search function
  const fetchData = useCallback(
    async (
      shipKey?: string,
      bookingNo?: string,
      oprCD?: string,
      contType?: string,
      cargoTypeCD?: string,
      fpodFilter?: string,
      contSize?: string,
      isLocal?: string,
      status?: string
    ) => {
      if (!shipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (bookingNo) {
          searchFilter.push({
            key: "bookingNo",
            type: FilterOperationType.Eq,
            value: bookingNo,
          });
        }
        if (fpodFilter) {
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.Eq,
            value: fpodFilter,
          });
        }
        if (cargoTypeCD) {
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.Eq,
            value: cargoTypeCD,
          });
        }
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.Eq,
            value: oprCD,
          });
        }
        if (isLocal) {
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.Eq,
            value: isLocal,
          });
        }
        if (status) {
          searchFilter.push({
            key: "status",
            type: FilterOperationType.Eq,
            value: status,
          });
        }
        const res = await getListContainerExportParams2(
          searchFilter,
          contType,
          contSize,
          shipKey
        );
        const data = res.data.data.data;
        const oprCd = await getOPRShipKey(shipKey);
        setOprOptions(oprCd.data.data);
        const portCd = await getPORTTableByShipKey(shipKey, "POL", "2");
        setPortCDOptions(portCd.data.data);
        const pod = await getPORTTableByShipKey(shipKey, "POD", "2");
        setPodOptions(pod.data.data);
        const fpod = await getPORTTableByShipKey(shipKey, "FPOD", "2");
        setFPodOptions(fpod.data.data);
        setRowData(data);
        if (isActionRef.current !== "action") {
          if (data.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        setContCount(res.data.sumCont);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = shipKey;
    fetchData(
      shipKeyFromForm,
      values.bookingNo,
      values.oprCD,
      values.contType,
      values.cargoTypeCD,
      values.fpod,
      values.contSize,
      values.cjMode,
      values.isLocal
    );
    fetchAllOptions();
  };

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    // Update the rowData to include error messages for tooltips
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        return {
          ...row,
          errorMessages: errorMessages,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-boxs") as HTMLInputElement).value
    );
  }, []);

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const newErrors: string[] = [];

      const requiredFields: Array<{
        field: keyof dtoMnfLd;
        label: string;
      }> = [
        { field: "cntrNo", label: t("containerNumber") },
        { field: "cntrClass", label: t("containerClass") },
        { field: "oprCD", label: t("operator") },
        { field: "localSztp", label: t("size") },
        { field: "status", label: t("feType") },
        { field: "isLocal", label: t("domesticForeign") },
        { field: "cCangXD", label: t("loadingPort") },
        { field: "pod", label: t("dischargePort") },
        { field: "cjModeCD", label: t("solution") },
        { field: "dMethodCD", label: t("deliveryMethod") },
        { field: "cargoTypeCD", label: t("cargoType") },
      ];

      // Validate required fields
      requiredFields.forEach(({ field, label }) => {
        if (!validateField(label, data[field], true, field, "string", itemId)) {
          isValid = false;
          const errorMsg = `${label} không được để trống`;
          if (!newErrors.includes(errorMsg)) {
            newErrors.push(errorMsg);
          }
        }
      });

      setValidationErrors(newErrors);
      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === itemId
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
                errorMessages: isValid ? "" : newErrors.join("\n"),
              }
            : row
        )
      );

      return isValid;
    },
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);

  const updateRowDataAndTrackChanges = useCallback(
    (
      id: string,
      idChange: string,
      updatedData: Partial<any>,
      event?: CellValueChangedEvent
    ) => {
      setRowData((prev) =>
        prev.map((row) =>
          getItemId(row) === id ? { ...row, ...updatedData } : row
        )
      );

      if (idChange) {
        setChangedValues((prev) => {
          const index = prev.findIndex((item) => item.id === idChange);
          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index].data = {
              ...updatedChanges[index].data,
              ...updatedData,
            };
            return updatedChanges;
          } else {
            return [...prev, { id: idChange, data: updatedData }];
          }
        });
      }

      setEditedRows((prev) => {
        const existingRowIndex = prev.findIndex((row) => getItemId(row) === id);

        if (existingRowIndex !== -1) {
          const updatedRows = [...prev];
          updatedRows[existingRowIndex] = {
            ...updatedRows[existingRowIndex],
            ...updatedData,
          };
          return updatedRows;
        }

        const fullRowData = rowData.find((row) => getItemId(row) === id);
        if (fullRowData) {
          return [...prev, { ...fullRowData, ...updatedData }];
        }
        return prev;
      });

      if (event && gridRef.current && gridRef.current.api) {
        event.api.refreshCells({
          rowNodes: [event.node],
          columns: Object.keys(updatedData),
        });
      }
    },
    [rowData]
  );

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue } = event;
      const fieldName: any = event.colDef.field;
      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null;

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, id, {
              oprCD: newValue,
              localSztp,
            });
            showWarning(
              "Không có kích cỡ nội bộ nào phù hợp với OPR được chọn"
            );
            return;
          }

          const rowIndex = event.rowIndex ?? -1;
          if (rowIndex !== -1) {
            setRowOptions((prev) => ({
              ...prev,
              [rowIndex]: options,
            }));
          }
          // showSuccess("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          showError("Có lỗi xảy ra khi lấy kích cỡ nội bộ");
        }
      }

      if (fieldName === "localSztp" && newValue) {
        try {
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

          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            updateRowDataAndTrackChanges(itemId, id, { isoSztp: null });
            showWarning("Kích cỡ nội bộ không tồn tại");
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowDataAndTrackChanges(itemId, id, { isoSztp });
        } catch (error) {
          console.error("Error validating localSztp:", error);
          showError("Có lỗi xảy ra khi xác thực kích cỡ nội bộ");
        }
      }

      setChangedValues((prevChangedValues) => {
        if (!id) return prevChangedValues;
        console.log("Changed values before update:", id);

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
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData
          .map((row) => row.cntrNo)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );
        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }

        return updatedRows;
      });
    },
    [fetchFilteredLocalSZPTOptions, rowData, updateRowDataAndTrackChanges]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("containerNumber"),
        editable: true,
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.cntrNo = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrNo", params);
        },
        cellRendererSelector: (params: any) => {
          if (!isValidISOContainerNo(params.value)) {
            return {
              component: CustomInvalidCntrNoISORenderer,
              params: {
                style: { color: "red" },
              },
            };
          } else {
            return undefined;
          }
        },
      },
      {
        headerName: t("operator"),
        field: "oprCD",
        headerClass: "header-with-asterisk",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCD", params);
        },
      },
      {
        headerName: t("bookingNumber"),
        field: "bookNo",
        editable: true,
      },
      {
        headerName: t("size"),
        field: "localSztp",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [],
          };
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "localSztp", params);
        },
      },
      {
        headerName: t("isoSize"),
        field: "isoSztp",
        editable: true,
        valueGetter: (params: any) => {
          // Tự động cập nhật isoSztp dựa trên localSztp
          return params.data.localSztp ? params.data.isoSztp : null;
        },
      },
      {
        headerName: t("feType"),
        field: "status",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fe,
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "status", params);
        },
      },
      {
        headerName: t("loadingPort"),
        field: "cCangXD",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cCangXD", params);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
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
        headerName: t("dischargePort"),
        field: "pod",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "pod", params);
        },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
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
        headerName: t("destinationPort"),
        field: "fpod",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      { headerName: t("cargoWeight"), field: "cmdWeight", editable: true },
      {
        headerName: "CLASS",
        field: "class",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "class", params);
        },
      },
      {
        headerName: "UNNO",
        editable: true,
        field: "unno",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "unno", params);
        },
      },
      {
        headerName: t("temperature"),
        field: "temperature",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "temperature", params);
        },
      },
      { headerName: t("vent"), field: "vent", editable: true },
      { headerName: t("ventUnit"), field: "ventUnit", editable: true },
      { headerName: t("sealNumber"), field: "sealNo", editable: true },
      { headerName: t("sealNumber1"), field: "sealNo", editable: true },
      { headerName: t("sealNumber2"), field: "sealNo2", editable: true },
      {
        headerName: t("cargoType"),
        field: "cargoTypeCD",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        type: "string",
        cellEditorParams: {
          values: cargoOptions,
        },
        valueFormatter: (params) => {
          const found = cargoOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cargoTypeCD", params);
        },
      },
      {
        headerName: t("cargoClass"),
        field: "cmdCD",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: commodityOptions,
          allowAddOption: true,
        },
        valueFormatter: (params) => {
          const found = commodityOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        headerName: t("domesticForeign"),
        field: "isLocal",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: hangNoiNgoaiOptions,
        },
        valueFormatter: (params) => {
          const found = hangNoiNgoaiOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "isLocal", params);
        },
      },
      {
        headerName: t("containerClass"),
        field: "cntrClass",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cntrClassOptions,
        },
        valueFormatter: (params) => {
          const found = cntrClassOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrClass", params);
        },
      },
      {
        headerName: t("commandNo"),
        field: "chuabiet",
        editable: true,
      },
    ],
    [
      t,
      oprOptions,
      fe,
      portCDOptions,
      podOptions,
      fPodOptions,
      cargoOptions,
      commodityOptions,
      hangNoiNgoaiOptions,
      cntrClassOptions,
      duplicateCusIDs,
      itemErrorCellStyle,
      rowOptions,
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
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }
      // Bước 3: Phân loại các hàng cần cập nhật (không có add cho PreBooked)
      const updatedRowIds = new Set<string>();

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.id);
          return true;
        }
        return false;
      });

      try {
        // Bước 4: Kiểm tra tính hợp lệ của tất cả các dòng trước khi lưu
        let allRowsToValidate: any[] = [];

        // Kiểm tra các dòng cập nhật
        if (updatedRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }

        // Thực hiện kiểm tra tính hợp lệ cho tất cả các dòng
        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => getItemId(invalidRow) === getItemId(row)
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          // Cuộn đến dòng lỗi đầu tiên nếu có thể
          if (
            gridRef.current &&
            gridRef.current.api &&
            invalidRows.length > 0
          ) {
            const firstInvalidRowIndex = rowData.findIndex(
              (row) => getItemId(row) === getItemId(invalidRows[0])
            );
            if (firstInvalidRowIndex >= 0) {
              gridRef.current.api.ensureIndexVisible(
                firstInvalidRowIndex,
                "middle"
              );
            }
          }

          return; // Dừng lại nếu có lỗi
        }

        // Xử lý cập nhật các hàng đã có
        let hasUpdateErrors = false;
        let updateErrorCount = 0; // Đếm số lỗi khi cập nhật

        // Bước 5: Thực hiện cập nhật các hàng đã có
        if (changedValues.length > 0) {
          try {
            await Promise.all(
              changedValues.map(async (row: any) => {
                const updateData: any = {
                  ...row.data,
                };
                await updateListContainerExport(row.id, updateData);
              })
            );
            showSuccess(
              mes("success.customersUpdated", { count: changedValues.length })
            );
          } catch (error: any) {
            hasUpdateErrors = true;
            updateErrorCount = changedValues.length;
            console.log("Errors from updateListContainerExport:", error);
            console.log(`Failed to update ${updateErrorCount} rows`);
            // Update rowData to mark rows with errors
            setRowData((prevRowData) =>
              prevRowData.map((row) => {
                const errorItem = changedValues.find(
                  (changedRow: any) => changedRow.id === row.id
                );
                return errorItem
                  ? {
                      ...row,
                      isError: true,
                      isSaved: false,
                      errorMessages: error.message,
                    }
                  : row;
              })
            );

            // Update editedRows to keep only rows with errors
            setEditedRows((prevEditedRows) =>
              prevEditedRows.filter((row) => {
                // Keep rows mentioned in the error data
                const isInErrorData = changedValues.some(
                  (changedRow: any) => changedRow.id === row.id
                );
                return isInErrorData;
              })
            );
          }
        }

        // Bước 6: Sau khi lưu thành công, cập nhật trạng thái `rowData`
        if (!hasUpdateErrors) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              editedRows.some(
                (editedRow) => getItemId(editedRow) === getItemId(row)
              )
                ? { ...row, isError: false, isSaved: true }
                : row
            )
          );
          isActionRef.current = "action";
          // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID
          setEditedRows([]);
          setDuplicateCusIDs([]);
          setChangedValues([]);
          fetchData(shipKey);
          store.dispatch(clearAllItemErrors());
        }
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    editedRows,
    duplicateCusIDs,
    rowData,
    validateRowData,
    mes,
    changedValues,
    shipKey,
    fetchData,
  ]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoMnfLd[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            quantity: 0,
            blNo: "",
            cntrNo: "",
            oprCD: "",
            localSztp: "",
            isoSztp: "",
            status: "",
            cWeight: "",
            vgm: false,
            cmdWeight: "",
            sealNo: "",
            sealNo2: "",
            cCangXD: "",
            pod: "",
            fpod: "",
            cjModeCD: "",
            dMethodCD: "",
            cusCD: "",
            cargoTypeCD: "",
            cmdCD: "",
            class: "",
            unno: "",
            temperature: "",
            vent: "",
            ventUnit: "",
            cntrClass: "3",
            isLocal: "",
            note: "",
            oogTop: "",
            oogLeft: "",
            oogRight: "",
            oogBack: "",
            oogFront: "",
            term: "",
            sttMnf: "",
            transistCD: "",
            terminalCD: "",
            hInsCD: "",
          });
        }
        // Use unshift to add new rows to the top
        setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );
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
            await deleteListContainerExport(data.id);
          }
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }
        isActionRef.current = "action";
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(error.response?.data?.message);
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  const handleExport = () => {
    excelUtils.exportToExcelSimple({
      columns: columnDefs, // Pass column definitions
      data: rowData, // Pass table data
      fileName: "Đã-đặt-trước.xlsx",
      decorated: true, // Enable decoration (color for table)
    });
  };
  const buttonProps = {
    return: (
      <>
        <div
          className="button-container"
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Button
            className="btn-add"
            type="primary"
            onClick={handleExport}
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
            <AiOutlineExport color="#EFB008" size={20} /> {t("exportExcel")}
          </Button>
          <div style={{ height: "37px" }} className="vertical-divider"></div>

          <Button
            onClick={() => {
              form.submit();
            }}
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

          <div
            style={{
              height: "37px",
            }}
            className="vertical-divider"
          ></div>
        </div>
      </>
    ),
  };
  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={4}
        option={{
          floatButton: true,
        }}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className="form-container"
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
                  className="select-row"
                >
                  <Col className="gutter-row" style={{ width: "20%" }}>
                    <Form.Item name="bookingNo" style={{ margin: 0 }}>
                      <BookingNoSelect
                        label={t("bookingNumber")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" style={{ width: "20%" }}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <CoperatorSelect
                        isOpr
                        label={t("kt")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" style={{ width: "20%" }}>
                    <Form.Item name="contType" style={{ margin: 0 }}>
                      <CntrTypeSelect
                        label={t("contype")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" style={{ width: "20%" }}>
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
                  <Col className="gutter-row" style={{ width: "20%" }}>
                    <Form.Item name="fpod" style={{ margin: 0 }}>
                      <CportFpodSelect
                        label={t("target")}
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
                    // display: "flex",
                    marginTop: "12px",
                    marginBottom: "12px",
                    // width: "100%",
                  }}
                  gutter={12}
                  className="radio-checkbox-row"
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
                      span: 5,
                      title: t("method"),
                      name: "cjMode",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "XTAU", label: t("exportport") },
                        { value: "XGTH", label: t("exportstraight") },
                      ],
                    },
                    {
                      span: 4,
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
                        { value: "F", label: "Full" },
                        { value: "E", label: "Empty" },
                      ],
                    },
                    {
                      span: 5,
                      title: t("direction"),
                      name: "classMode.className",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "NHẬP", label: t("import") },
                        { value: "XUẤT", label: t("export") },
                      ],
                    },
                  ].map((item, index) => (
                    <Col
                      key={index}
                      className="gutter-row"
                      style={{ width: "20%" }}
                    >
                      <div
                        style={{
                          border: "1px solid #d9d9d9",
                          padding: "10px",
                          height: "95%",
                          borderRadius: "4px",
                        }}
                      >
                        <h4>{item.title}</h4>
                        <Form.Item name={item.name} style={{ margin: 0 }}>
                          <Radio.Group
                            style={{
                              display: "flex",
                              // flexDirection: "column",
                              gap: "12px",
                            }}
                          >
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
                </Row>
              </Form>
              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                onSelectionChanged={onSelectionChanged}
                gridRef={gridRef}
                maxRowsVisible={6}
                columnFlex={0}
                showSearch={true}
                inputSearchProps={{
                  id: "filter-text-box",
                  placeholder: t("search"),
                  onInput: onFilterTextBoxChanged,
                }}
                showActionButtons={true}
                actionButtonsProps={{
                  onDelete: deleteRow,
                  onSave: onSave,
                  rowSelected,
                  buttonProps: buttonProps,
                  showAddRowsModal: true,
                  modalInitialCount: 1,
                  onModalOk: handleModalOk,
                }}
              />
            </div>
          </>
        }
        content2={<TotalComponent data={contCount || {}} />}
      />
    </div>
  );
};

export default PreBooked;
