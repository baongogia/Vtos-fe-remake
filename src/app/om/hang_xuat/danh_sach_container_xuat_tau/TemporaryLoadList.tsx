/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dataTotal, TotalComponent } from "@/components/basicUI/Ctotal";
import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";
import LayoutContent from "@/components/layoutContent";
import { useBroadcastChannel } from "@/hooks/useBroadcastChannel";
import { useSearchWithInfiniteScroll } from "@/hooks/useInfiniteScroll";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { MesError } from "@/model/error";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  addListContExportTab1,
  checkValidOpr,
  deleteListContainerExport,
  getListContainerExportParams,
  updateListContExportTab1,
} from "@/services/om/api";
import {
  getDropdownShipper,
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { generateExcelTemplate } from "@/utils/client/importExport/generateExcelTemplate";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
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
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useSelector } from "react-redux";

interface TemporaryLoadListProps {
  shipKey: string;
  shipCD: string;
  shipYear: string;
  shipVoy: string;
}

interface FormValues {
  shipKey?: string;
  contType?: string;
  contSize?: string;
  statusSelected?: string;
  cjModeCD?: string;
  cntrNo?: string;
  pod?: string;
  cargoTypeCD?: string;
  oprCD?: string;
  isLocal?: string;
  status?: string;
}

interface BoardCastChannelNew {
  quickSearch: string;
}

const TemporaryLoadList: React.FC<TemporaryLoadListProps> = ({
  shipKey,
  shipCD,
  shipYear,
  shipVoy,
}) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("TemporaryLoadList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [loading, setLoading] = useState<boolean>(false);
  const [form] = Form.useForm();
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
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
  const [modeOptions] = useState([
    { value: "XTAU", label: "Xuất tàu" },
    { value: "XGTH", label: "Xuất  giao thẳng" },
  ]);
  const [dmgOptions, setTerminalOptions] = useState<
    { label: string; value: string }[]
  >([]); //Cảng giao nhận
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [contCount, setContCount] = useState<dataTotal | undefined>();
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [transitMode, setTransitModeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [commodity, setCommodityOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]);
  const [oprOptions, setOprOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const isActionRef = useRef("");
  const offsetRef = useRef<number>(0);

  // load dữ liệu khóa ngoại lên table
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setOwnerOptions,
          setCargoOptions,
          setMethodOptions,
          setTransitModeOptions,
          setTerminalOptions,
          setCommodityOptions,
        },
        offsetRef,
        {
          owner: true,
          cargo: true,
          method: true,
          transit: true,
          terminal: true,
          commodity: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const boardCastQuickSearch =
    useBroadcastChannel<BoardCastChannelNew>("quickSearch");

  const {
    data: ownerOptionsData,
    isLoading: isLoadingOwnerOptions,
    handleScroll: handleOwnerScroll,
  } = useSearchWithInfiniteScroll<
    { label: string; value: string },
    BoardCastChannelNew
  >({
    getData: async (offset, searchTerm) => {
      const searchOwnweFilter: any = [
        { key: "limit", type: "=", value: 15 },
        { key: "offset", type: "=", value: offset },
      ];

      try {
        const response = await getDropdownShipper(
          searchOwnweFilter,
          searchTerm && searchTerm.trim() !== "" ? searchTerm : undefined
        );
        return response.data.data;
      } catch (error) {
        console.error("Error fetching owners:", error);
        return [];
      }
    },
    broadcastChannel: {
      message: boardCastQuickSearch.message ?? undefined,
      searchTermExtractor: (message) => {
        if (message?.quickSearch) {
          return message.quickSearch;
        }
        return undefined;
      },
    },
  });

  useEffect(() => {
    if (ownerOptionsData.length > 0) {
      setOwnerOptions(ownerOptionsData);
      offsetRef.current = ownerOptionsData.length;
    }
  }, [ownerOptionsData]);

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

  const fetchData = useCallback(
    async (
      shipKey?: string,
      contType?: string,
      contSize?: string,
      statusSelected?: string,
      cjModeCD?: string,
      cntrNo?: string,
      podFilter?: string,
      cargoTypeCD?: string,
      oprCD?: string,
      isLocal?: string,
      status?: string
    ) => {
      if (!shipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (cntrNo) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.Eq,
            value: cntrNo,
          });
        }
        if (podFilter) {
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.Eq,
            value: podFilter,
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
        if (cjModeCD) {
          searchFilter.push({
            key: "cjModeCD",
            type: FilterOperationType.Eq,
            value: cjModeCD,
          });
        }
        const res = await getListContainerExportParams(
          searchFilter,
          shipKey,
          contType,
          contSize,
          statusSelected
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
    isActionRef.current = "";
    fetchData(
      shipKeyFromForm,
      values.contType,
      values.contSize,
      values.statusSelected,
      values.cjModeCD,
      values.cntrNo,
      values.pod,
      values.cargoTypeCD,
      values.oprCD,
      values.isLocal,
      values.status
    );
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
      const newErrors: string[] = [];
      const itemId = getItemId(data);

      // Apply validation checks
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

      if (data.cargoTypeCD === "DR") {
        const reeferFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
          { field: "class", label: "CLASS" },
          { field: "unno", label: t("unno") },
          { field: "temperature", label: t("temperature") },
        ];

        reeferFields.forEach(({ field, label }) => {
          if (
            !validateField(label, data[field], true, field, "string", itemId)
          ) {
            isValid = false;
            const errorMsg = `${label} không được để trống`;
            if (!newErrors.includes(errorMsg)) {
              newErrors.push(errorMsg);
            }
          }
        });
      }

      if (data.cargoTypeCD === "OO" || data.cargoTypeCD === "OG") {
        const oogFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
          { field: "oogLeft", label: t("oogLeft") },
          { field: "oogTop", label: t("oogTop") },
          { field: "oogRight", label: t("oogRight") },
          { field: "oogBack", label: t("oogBack") },
          { field: "oogFront", label: t("oogFront") },
        ];

        oogFields.forEach(({ field, label }) => {
          if (
            !validateField(label, data[field], true, field, "string", itemId)
          ) {
            isValid = false;
            const errorMsg = `${label} không được để trống`;
            if (!newErrors.includes(errorMsg)) {
              newErrors.push(errorMsg);
            }
          }
        });
      }

      if (data.cargoTypeCD === "OD") {
        const odFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
          { field: "class", label: "CLASS" },
          { field: "unno", label: t("unno") },
          { field: "oogLeft", label: t("oogLeft") },
          { field: "oogTop", label: t("oogTop") },
          { field: "oogRight", label: t("oogRight") },
          { field: "oogBack", label: t("oogBack") },
          { field: "oogFront", label: t("oogFront") },
        ];

        odFields.forEach(({ field, label }) => {
          if (
            !validateField(label, data[field], true, field, "string", itemId)
          ) {
            isValid = false;
            const errorMsg = `${label} không được để trống`;
            if (!newErrors.includes(errorMsg)) {
              newErrors.push(errorMsg);
            }
          }
        });
      }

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

  // Track value changes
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
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName: t("containerNumber"),
        editable: true,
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
        headerName: t("bookingNumber"),
        editable: true,
        field: "bookNo",
      },
      {
        field: "oprCD",
        headerName: t("operator"),
        headerClass: "header-with-asterisk",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          allowAddOption: true,
        },
        tooltipValueGetter: (params) => {
          const value = params.value;
          const inRoute = oprOptions.some((opt) => opt.value === value);
          if (!value) return null;
          if (!inRoute) {
            return "Hãng khai thác không nằm trong hành trình tàu";
          }
          return null;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          const baseStyle = {
            border: "",
            backgroundColor: "",
            ...(itemErrorCellStyle(itemId, "oprCD", params) || {}),
          };

          const value = params.value;
          const hasValue = !!value; // kiểm tra có nhập hay không
          const isCustomValue =
            hasValue && !oprOptions.some((opt) => opt.value === value);

          return {
            ...baseStyle,
            backgroundColor: isCustomValue
              ? "#fffbe6"
              : baseStyle.backgroundColor,
            border: isCustomValue ? "1px solid #d48806" : baseStyle.border,
          };
        },
      },
      {
        field: "localSztp",
        headerClass: "header-with-asterisk",
        headerName: t("size"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [],
            allowAddOption: true,
          };
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "localSztp", params);
        },
      },
      {
        field: "isoSztp",
        headerName: t("isoSize"),
        editable: true,
        valueGetter: (params: any) => {
          // Tự động cập nhật isoSztp dựa trên localSztp
          return params.data.localSztp ? params.data.isoSztp : null;
        },
      },
      {
        field: "status",
        headerClass: "header-with-asterisk",
        headerName: t("feType"),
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
        field: "cCangXD",
        headerClass: "header-with-asterisk",
        headerName: t("loadingPort"),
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
        field: "pod",
        headerClass: "header-with-asterisk",
        headerName: t("dischargePort"),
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
        field: "fpod",
        headerName: t("destinationPort"),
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
      {
        headerName: t("cargoWeight"),
        editable: true,
        field: "cmdWeight",
      },
      {
        headerName: t("vgm"),
        editable: true,
        field: "vgm",
      },
      {
        headerName: t("temperature"),
        editable: true,
        field: "temperature",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "temperature", params);
        },
      },
      {
        headerName: t("vent"),
        editable: true,
        field: "vent",
      },
      {
        headerName: t("ventUnit"),
        editable: true,
        field: "ventUnit",
      },
      {
        headerName: t("sealNumber"),
        editable: true,
        field: "sealNo",
      },
      {
        headerName: t("sealNumber2"),
        editable: true,
        field: "sealNo2",
      },
      {
        field: "cjModeCD",
        headerClass: "header-with-asterisk",
        headerName: t("solution"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cjModeCD", params);
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        cellEditorParams: {
          values: modeOptions,
        },
      },
      {
        field: "dMethodCD",
        headerName: t("deliveryMethod"),
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: methodOptions,
        },
        valueFormatter: (params) => {
          const found = methodOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        type: "string",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "dMethodCD", params);
        },
      },
      {
        headerName: t("shipper"),
        editable: true,
        field: "cusCD",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: ownerOptions,
          onScroll: (itemIndex: number) =>
            handleOwnerScroll(itemIndex, ownerOptions.length),
          isLoading: isLoadingOwnerOptions,
        },
        valueFormatter: (params) => {
          const found = ownerOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        type: "string",
      },
      {
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        editable: true,
        type: "string",
        headerName: t("cargoType"),
        cellEditor: AntdSelectCellEditor,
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
        headerName: "CLASS",
        field: "class",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "class", params);
        },
      },
      {
        headerName: t("unno"),
        editable: true,
        field: "unno",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "unno", params);
        },
      },
      {
        headerName: t("goodsDescription"),
        field: "cmdCD",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: commodity,
          allowAddOption: true, // Cho phép thêm option mới
        },
        valueFormatter: (params) => {
          const found = commodity.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "cntrClass",
        headerClass: "header-with-asterisk",
        headerName: t("containerClass"),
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
        headerName: t("domesticForeign"),
        editable: true,
        field: "isLocal",
        headerClass: "header-with-asterisk",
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
      { headerName: t("notes"), field: "note", editable: true },
      {
        headerName:
          t("oogTop") + (validationErrors.includes("oogTop") ? " ⚠️" : ""),
        field: "oogTop",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogTop", params);
        },
      },
      {
        headerName:
          t("oogLeft") + (validationErrors.includes("oogLeft") ? " ⚠️" : ""),
        field: "oogLeft",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogLeft", params);
        },
      },
      {
        headerName:
          t("oogRight") + (validationErrors.includes("oogRight") ? " ⚠️" : ""),
        field: "oogRight",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogRight", params);
        },
      },
      {
        headerName:
          t("oogBack") + (validationErrors.includes("oogBack") ? " ⚠️" : ""),
        field: "oogBack",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogBack", params);
        },
      },
      {
        headerName:
          t("oogFront") + (validationErrors.includes("oogFront") ? " ⚠️" : ""),
        field: "oogFront",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogFront", params);
        },
      },
      {
        headerName: t("handlingInstructions"),
        field: "hInsCD",
        editable: true,
      },
      { headerName: t("team"), field: "staffCD", editable: true },
      { headerName: "Term", field: "term", editable: true },
      {
        headerName: t("transshipmentPort"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "transistCD", params);
        },
        field: "transistCD",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        headerName: t("deliveryPort"),
        editable: true,
        field: "terminalCD",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: dmgOptions,
        },
        valueFormatter: (params) => {
          const found = dmgOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
    ],
    [
      t,
      oprOptions,
      portCDOptions,
      podOptions,
      fPodOptions,
      modeOptions,
      methodOptions,
      ownerOptions,
      isLoadingOwnerOptions,
      cargoOptions,
      commodity,
      cntrClassOptions,
      hangNoiNgoaiOptions,
      validationErrors,
      transitMode,
      dmgOptions,
      duplicateCusIDs,
      itemErrorCellStyle,
      rowOptions,
      fe,
      handleOwnerScroll,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  //handle Save
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }
      // Bước 3: Phân loại các hàng cần thêm mới và các hàng cần cập nhật
      const updatedRowIds = new Set<string>();
      //newRows nếu có thuộc t unique thì sẽ là hàng mới
      const newRows = editedRows.filter((row) => row.unitKey !== undefined);

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.id);
          return true;
        }
        return false;
      });
      try {
        // Bước 4: Kiểm tra tính hợp lệ của tất cả các dòng trước khi lưu (cả thêm mới và cập nhật)
        let allRowsToValidate: any[] = [];

        // Kiểm tra các dòng mới thêm
        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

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
        // Xử lý thêm các hàng mới và cập nhật các hàng đã có

        if (newRows.length > 0) {
          // Bước 5: Thực hiện thêm các hàng mới
          // Store unitKeys of the rows that will be added
          // const addedUnitKeys = newRows.map((row) => row.unitKey);

          const newEntries = newRows.map((row) => {
            const filteredRow = Object.fromEntries(
              Object.entries(row).filter(([, value]) => value !== null)
            ) as dtoMnfLd;
            filteredRow.shipKey = shipKey;
            filteredRow.shipCD = shipCD;
            filteredRow.shipYear = shipYear;
            filteredRow.shipVoy = shipVoy;
            return filteredRow;
          });
          const erro = await addListContExportTab1({
            shipKey,
            shipCD,
            shipYear,
            shipVoy,
            data: newEntries,
          });

          if (erro.data.length > 0) {
            console.log("Errors from addListContExportTab1:", erro.data);
            // Update rowData to mark rows with errors
            setRowData((prevRowData) =>
              prevRowData.map((row) => {
                const errorItem = erro.data.find(
                  (errItem: any) => errItem.unitKey === row.unitKey
                );
                return errorItem
                  ? {
                      ...row,
                      isError: true,
                      isSaved: false,
                      errorMessages: errorItem.message,
                    }
                  : row;
              })
            );

            // Update editedRows to keep only rows with errors or with id
            setEditedRows((prevEditedRows) =>
              prevEditedRows.filter((row) => {
                // Keep rows with id (existing records)
                if (row.id) return true;

                // Keep rows mentioned in the error data
                const isInErrorData = erro.data.some(
                  (errItem: any) => errItem.unitKey === row.unitKey
                );
                return isInErrorData;
              })
            );
          } else {
            showSuccess(
              mes("success.newCustomersAdded", { count: newEntries.length })
            );
          }
        }

        // Bước 6: Thực hiện cập nhật các hàng đã có
        if (changedValues.length > 0) {
          const updatedEntries = changedValues.map((row: any) => {
            // Create update object with ID included
            return {
              tentativeId: Number(row.id),
              ...row.data,
            };
          });
          const payload = {
            shipCD,
            shipYear: Number(shipYear),
            shipVoy,
            data: updatedEntries,
          };
          const erro = await updateListContExportTab1(payload);
          if (erro.data.length > 0) {
            console.log("Errors from updateListContExportTab1:", erro.data);
            // Update rowData to mark rows with errors
            setRowData((prevRowData) =>
              prevRowData.map((row) => {
                const errorItem = erro.data.find(
                  (errItem: any) => errItem.tentativeId === row.id
                );
                return errorItem
                  ? {
                      ...row,
                      isError: true,
                      isSaved: false,
                      errorMessages: errorItem.message,
                    }
                  : row;
              })
            );

            // Update editedRows to keep only rows with errors or with id
            setEditedRows((prevEditedRows) =>
              prevEditedRows.filter((row) => {
                // Keep rows with unitKey (new records)
                if (row.unitKey) return true;

                // Keep rows mentioned in the error data
                const isInErrorData = erro.data.some(
                  (errItem: any) => errItem.tentativeId === row.id
                );
                return isInErrorData;
              })
            );
          } else {
            showSuccess(
              mes("success.customersUpdated", { count: changedValues.length })
            );
          }
        }

        // Bước 7: Sau khi lưu thành công, cập nhật trạng thái `rowData`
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
    shipCD,
    shipYear,
    shipVoy,
    fetchData,
  ]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoMnfLd[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
            quantity: 0,
            blNo: "",
            cntrNo: "",
            oprCD: "",
            bookNo: "",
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
            staffCD: "",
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
            fetchData();
          }
          // Remove from `rowData` by `unitKey`
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          // Remove from `editedRows` by `unitKey`
          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }
        isActionRef.current = "action";
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, fetchData, mes]);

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

  const foreignKeyMappings = [
    {
      field: "status",
      options: [
        { label: "Full", value: "F" },
        { label: "Empty", value: "E" },
      ],
    },
    {
      field: "cCangXD",
      options: portCDOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
    },
    {
      field: "pod",
      options: [{ label: "VNCMY", value: "VNCMY" }],
    },
    {
      field: "fpod",
      options: fPodOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
    },
    {
      field: "cjModeCD",
      options: modeOptions,
    },
    {
      field: "dMethodCD",
      options: methodOptions,
    },
    {
      field: "cargoTypeCD",
      options: cargoOptions,
    },
    {
      field: "cmdCD",
      options: commodity,
    },
    {
      field: "cntrClass",
      options: cntrClassOptions,
    },
    {
      field: "isLocal",
      options: hangNoiNgoaiOptions,
    },
    {
      field: "transistCD",
      options: transitMode,
    },
    {
      field: "terminalCD",
      options: dmgOptions,
    },
  ];

  const handleGenerateTemplate = () => {
    generateExcelTemplate(
      columnDefs,
      "tentative-loading-list-template",
      foreignKeyMappings
    );
  };

  const handleImportData = async (data: Partial<dtoMnfLd>[]) => {
    setLoading(true);
    let dataMes: MesError[] = [];
    try {
      console.log("Importing data:", data);

      // Kiểm tra hãng khai thác trước khi import
      const oprCdsArray = data
        .map((item) => item.oprCD)
        .filter(Boolean) as string[];
      const distinctOprCds = Array.from(new Set(oprCdsArray));
      let invalidOprCds: string[] = [];

      if (distinctOprCds.length > 0) {
        const checkOprRes = await checkValidOpr({
          oprCds: distinctOprCds,
        });

        // checkOprRes.data là mảng các oprCD không hợp lệ
        invalidOprCds = checkOprRes.data || [];

        if (invalidOprCds.length > 0) {
          // Tạo error messages cho những hãng khai thác không hợp lệ
          const oprErrors = data
            .filter((item) => item.oprCD && invalidOprCds.includes(item.oprCD))
            .map((item, index) => ({
              unitKey: item.unitKey || `temp_${index}`,
              field: "oprCD",
              mes: `Hãng khai thác "${item.oprCD}" không tồn tại trong hệ thống`,
            }));

          dataMes = [...dataMes, ...oprErrors];
        }
      }

      // Chỉ gọi API add cho những dữ liệu có hãng khai thác hợp lệ
      const validData = data.filter(
        (item) => !item.oprCD || !invalidOprCds.includes(item.oprCD as string)
      );

      if (validData.length > 0) {
        const filteredData = validData.map((item) => {
          const cleanedItem = Object.fromEntries(
            Object.entries({
              ...item,
              shipKey,
              shipCD,
              shipYear,
              shipVoy,
            }).filter(([, value]) => value !== undefined)
          ) as unknown as dtoMnfLd;

          return cleanedItem;
        });
        const res = await addListContExportTab1({
          shipKey,
          shipCD,
          shipYear,
          shipVoy,
          data: filteredData,
        });
        if (res.data.length > 0) {
          // showInfo(mes("info.noDataImported"));
          const apiErrors = res.data.map((erro: any) => {
            const mesError = {
              unitKey: erro.unitKey,
              field: "cntrNo",
              mes: erro.message,
            };
            return mesError;
          });
          dataMes = [...dataMes, ...apiErrors];
        }
      }

      const count = data.length - dataMes.length;
      console.log("Count of successfully imported records:", count);

      if (count > 0) {
        isActionRef.current = "action";
        // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        fetchData();
        store.dispatch(clearAllItemErrors());
      }
    } catch (error: any) {
      console.log(error);
    } finally {
      setLoading(false);
    }
    return dataMes; // Trả về true để thông báo đã hoàn thành
  };

  const importExcelComponent = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        minWidth: "120px",
      }}
    >
      <ImportExcel<dtoMnfLd>
        columns={columnDefs}
        onImport={handleImportData}
        buttonText="Nhập Excel"
        uniqueFields={["cntrNo"]}
        foreignKeyMappings={foreignKeyMappings}
      />
      <Button onClick={handleGenerateTemplate} style={{ width: "100%" }}>
        Tải mẫu Excel
      </Button>
    </div>
  );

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
                  <Col className="gutter-row" style={{ width: "25%" }}>
                    <Form.Item name="statusSelected" style={{ margin: 0 }}>
                      <Cselect
                        allowClear
                        label={t("status")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        options={[
                          { value: "DA_CO_TRONG_BAI", label: t("inYard") },
                          {
                            value: "DA_CO_LENH_VA_CHUA_VE",
                            label: t("notReturn"),
                          },
                          {
                            value: "CHUA_DANG_KY_LENH",
                            label: t("notRegister"),
                          },
                          { value: "DA_XUAT", label: t("exported") },
                        ]}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" style={{ width: "25%" }}>
                    <Form.Item name="contType" style={{ margin: 0 }}>
                      <Cselect
                        allowClear
                        label={"Loại Cont"}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        options={[
                          { value: "GP", label: "GP:Dry" },
                          { value: "RF", label: "RF:Reefer" },
                          { value: "OT", label: "OT:Open Top" },
                          { value: "TK", label: "TK:Tank" },
                          { value: "FR", label: "FR:Flat Rack" },
                          { value: "PF", label: "PF:Plaform" },
                          { value: "OS", label: "OS:Open Side" },
                          { value: "VT", label: "VT:Ventilated" },
                          { value: "ZZ", label: "ZZ:Other" },
                        ]}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" style={{ width: "25%" }}>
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

                  <Col className="gutter-row" style={{ width: "25%" }}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <CoperatorSelect
                        isOpr
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        label={t("operator")}
                      />
                    </Form.Item>
                  </Col>
                </Row>

                {/* Radio checkbox */}
                <Row
                  gutter={12}
                  style={{ marginTop: "12px", marginBottom: "12px" }}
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
                      name: "cjModeCD",
                      options: [
                        { defaultValue: "all", label: "*" },
                        { value: "XTAU", label: t("exportport") },
                        {
                          value: "XGTH",
                          label: t("exportstraight"),
                        },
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
                        { defaultValue: null, label: "*" },
                        { value: "F", label: "F" },
                        { value: "E", label: "E" },
                      ],
                    },
                  ].map((item, index) => (
                    <Col
                      key={index}
                      className="gutter-row"
                      style={{ width: "25%" }}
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
                </Row>

                {/* Query */}
              </Form>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                loading={loading}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                onSelectionChanged={onSelectionChanged}
                gridRef={gridRef}
                maxRowsVisible={6}
                columnFlex={0}
                showSearch={true}
                inputSearchProps={{
                  id: "filter-text-boxs",
                  placeholder: t("search"),
                  onInput: onFilterTextBoxChanged,
                }}
                showExportExcel={true}
                exportFileName="Mẫu-tentative-loading-list.xlsx"
                importComponent={importExcelComponent}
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

export default TemporaryLoadList;
