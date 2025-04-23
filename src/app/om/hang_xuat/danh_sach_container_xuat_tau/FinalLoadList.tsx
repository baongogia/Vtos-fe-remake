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
import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";
import LayoutContent from "@/components/layoutContent";
import { useBroadcastChannel } from "@/hook/useBroadcastChannel";
import { useSearchWithInfiniteScroll } from "@/hook/useInfiniteScroll";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  deleteListCntrDetailsExport,
  getFinalLoadingList,
  updateListContTab3,
} from "@/services/om/api";
import {
  getDropdownShipper,
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { excelUtils } from "@/utils/client/excelUtils";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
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
import { Button, Col, Form, InputNumber, Modal, Radio, Row } from "antd";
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
import { toast } from "react-toastify";
import "./FinalLoadList.scss";

interface FinalLoadListProps {
  shipKey: string;
}

interface FormValues {
  shipKey?: string;
  contType?: string;
  contSize?: string;
  option?: number;
  cjModeCD?: string;
  cntrNo?: string;
  pod?: string;
  cargoTypeCD?: string;
  oprCD?: string;
  isLocal?: string;
  status?: string;
}

interface BoardCastChannelNew {
  quickSearch: string; // Define the type of your bookingAssignItems here
}

const FinalLoadList: React.FC<FinalLoadListProps> = ({ shipKey }) => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("FinalLoadList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrDetails[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const isActionRef = useRef("");
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [cntrClassOptions] = useState([
    { value: null, label: "" },
    { value: "3", label: "Export" },
    { value: "5", label: "Export Storage" },
  ]);
  const [contCount, setContCount] = useState<dataTotal | undefined>();
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [transitMode, setTransitModeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [dmgOptions, setTerminalOptions] = useState<
    { label: string; value: string }[]
  >([]); //Cảng giao nhận
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const offsetRef = useRef<number>(0);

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

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setOwnerOptions,
          setCargoOptions,
          setTransitModeOptions,
          setTerminalOptions,
        },
        offsetRef,
        {
          owner: true,
          cargo: true,
          transit: true,
          terminal: true,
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
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  // Search function
  const fetchData = useCallback(
    async (
      shipKey: string,
      contType?: string,
      contSize?: string,
      option?: number,
      cjModeCD?: string,
      cntrNo?: string,
      podFilter?: string,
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
        if (cjModeCD) {
          searchFilter.push({
            key: "cjModeCD",
          });
        }
        if (cntrNo) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        }
        if (podFilter) {
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: podFilter,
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
        const res = await getFinalLoadingList(
          searchFilter,
          shipKey,
          contSize,
          contType,
          option
        );
        const allData = res.data.data.data;
        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            toast.warning(mes("nofind")); // Không tìm thấy
          } else {
            toast.success(mes("successs")); // Tải dữ liệu thành công
          }
        }
        const oprCd = await getOPRShipKey(shipKey);
        setOprOptions(oprCd.data.data);
        const portCd = await getPORTTableByShipKey(shipKey, "POL", "2");
        setPortCDOptions(portCd.data.data);
        const pod = await await getPORTTableByShipKey(shipKey, "POD", "2");
        setPodOptions(pod.data.data);
        const fpol = await getPORTTableByShipKey(shipKey, "FPOD", "2");
        setFPodOptions(fpol.data.data);

        setRowData(allData);
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        setContCount(res.data.sumCont);
      } catch (error: any) {
        toast.error("Error fetching data" + error);
      }
    },
    [mes]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = shipKey;
    isActionRef.current = "";
    fetchData(
      shipKeyFromForm,
      values.contType,
      values.contSize,
      values.option,
      values.cjModeCD,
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
  }, [itemErrorsFromRedux]);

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
  const updateRowDataAndTrackChanges = useCallback(
    (
      id: string,
      updatedData: Partial<any>,
      // id?: string,
      event?: CellValueChangedEvent
    ) => {
      setRowData((prev) =>
        prev.map((row) =>
          getItemId(row) === id ? { ...row, ...updatedData } : row
        )
      );

      if (id) {
        setChangedValues((prev) => {
          const index = prev.findIndex((item) => item.id === id);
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
            updateRowDataAndTrackChanges(itemId, {
              oprCD: newValue,
              localSztp,
            });
            toast.warning(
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
          toast.success("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          toast.error("Có lỗi xảy ra khi lấy kích cỡ nội bộ");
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
            updateRowDataAndTrackChanges(itemId, { isoSztp: null });
            toast.warning("Kích cỡ nội bộ không tồn tại");
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowDataAndTrackChanges(itemId, { isoSztp });
        } catch (error) {
          console.error("Error validating localSztp:", error);
          toast.error("Có lỗi xảy ra khi xác thực kích cỡ nội bộ");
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
        const allCusIDs = rowData.map((row) => row.cntrNo!);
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("cancel"), field: "isCancelLKH", editable: true },
      {
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        editable: true,
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.cntrNo = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
        cellStyle: (params: { value: string }) => {
          // Check if the current cusCDis in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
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
        field: "cntrNo",
      },
      {
        headerName: t("containerStatus"),
        field: "cmStatus",
        editable: false,
      },
      {
        headerName: t("operator"),
        field: "oprCD",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("oprCD")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        filter: true,
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oprCD")
            ?.message || "",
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
        editable: false,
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
      },
      {
        field: "cViTri",
        headerName: t("yardPosition"),
        editable: true,
      },
      { headerName: t("returnStatus"), field: "bTraLai", editable: true },
      {
        headerName: t("bookingNumber"),
        field: "bookingNo",
        editable: true,
      },
      { headerName: t("orderNumber"), field: "eirNo", editable: true },
      {
        headerName: t("portOfLoading"),
        field: "portCD",
        editable: true,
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
      { headerName: t("vgm"), field: "vgm", editable: true },
      { headerName: "CLASS", field: "class", editable: true },
      { headerName: t("unno"), field: "unno", editable: true },
      {
        headerName: t("temperature"),
        field: "currentTemperature",
        editable: true,
      },
      { headerName: t("sealNumber"), field: "sealNo", editable: true },
      {
        headerName: t("secondarySealNumber"),
        field: "sealNo1",
        editable: true,
      },
      {
        headerName: t("owner"),
        field: "cusCD",
        editable: true,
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
      },
      {
        headerName: t("cargoType"),
        field: "cargoTypeCD",
        editable: true,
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
      },
      {
        headerName: t("direction"),
        field: "cntrClassCD",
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
      },
      {
        headerName: t("domesticOrForeign"),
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
      },
      { headerName: t("notes"), field: "note", editable: true },
      {
        headerName: t("customsDeclaration"),
        field: "cTLHQ",
        editable: true,
      },
      {
        headerName: t("transitPort"),
        field: "transistCD",
        editable: true,
        headerClass: "header-with-asterisk",
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
          onValueChange: () => {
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
        field: "terminalCD",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: dmgOptions,
          onValueChange: () => {
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        valueFormatter: (params) => {
          const found = dmgOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
    ],
    [
      t,
      fe,
      cargoOptions,
      transitMode,
      dmgOptions,
      hangNoiNgoaiOptions,
      portCDOptions,
      podOptions,
      fPodOptions,
      duplicateCusIDs,
      handleOwnerScroll,
      isLoadingOwnerOptions,
      rowOptions,
      ownerOptions,
      oprOptions,
      validationErrorsFromRedux,
      cntrClassOptions,
      itemErrorCellStyle,
      validationErrors,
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
    console.log("editedRows", editedRows);
    console.log("changedValues", changedValues);
    console.log("itemErrorsFromRedux", itemErrorsFromRedux);

    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        toast.error(mes("error.duplicateIDs"));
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
              invalidRows.some((invalidRow) => invalidRow.cntrNo === row.cntrNo)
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

        // Bước 6: Thực hiện cập nhật các hàng đã có
        if (changedValues.length > 0) {
          // const changedValuesById = changedValues.map((row) => row.id);
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateListContTab3(row.id, updateData);
            })
          );
          // setChangedValues((prev) =>
          //   prev.filter((row) => !changedValuesById.includes(row.id))
          // );
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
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
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [
    editedRows,
    rowData,
    validateRowData,
    mes,
    shipKey,
    fetchData,
    changedValues,
    duplicateCusIDs,
    itemErrorsFromRedux,
  ]);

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
          fpol: "",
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
  }, [newRowsCount, mes]);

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
        isActionRef.current = "action";
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchData(shipKey);
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, shipKey, fetchData]);

  const handleExport = () => {
    excelUtils.exportToExcelSimple({
      columns: columnDefs, // Pass column definitions
      data: rowData, // Pass table data
      fileName: "Danh-sach-tai-xuong-cuoi-cung.xlsx",
      decorated: true, // Enable decoration (color for table)
    });
  };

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
                  <Col className="gutter-row" style={{width: "20%"}}>
                    <Form.Item name="option" style={{ margin: 0 }}>
                      <Cselect
                        label={t("status")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        options={[
                          { value: "1", label: t("cancelExport") },
                          { value: "2", label: t("reconciledList") },
                          { value: "3", label: t("exported") },
                          { value: "4", label: t("yetExported") },
                          { value: "5", label: t("outsideExportList") },
                          { value: "6", label: t("yetReturnedYard") },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" style={{width: "20%"}}>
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
                  <Col className="gutter-row" style={{width: "20%"}}>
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
                  <Col className="gutter-row" style={{width: "20%"}}>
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
                  <Col className="gutter-row" style={{width: "20%"}}>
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
                    marginBottom: "12px",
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
                      name: "cjModeCD",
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
                    <Col key={index} className="gutter-row" style={{width: "20%"}}>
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
                  <Col className="gutter-row" style={{width: "20%", display: "flex", flexDirection: "column"}}>
                    <div style={{width: "100%"}}>
                    <Form.Item name="contType" style={{ margin: 0 }}>
                      <Cselect
                        label={t("contType")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                        options={[
                          { value: null, label: "*" },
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
                    </div>
                  </Col>
                  
                </Row>
              </Form>

              {/* Button */}
              <Form
                form={form}
                onFinish={onFinish}
                className="from-quey"
                layout="vertical"
              >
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
                    onClick={handleExport}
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
                  <div
                    style={{ height: "37px" }}
                    className="vertical-divider"
                  ></div>
                   <div
                      style={{
                        display: "flex",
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

                  <ActionButtons
                    hideAdd={true}
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                    rowSelected={rowSelected}
                  />
                </div>
              </div>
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