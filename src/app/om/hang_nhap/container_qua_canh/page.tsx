/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { useBroadcastChannel } from "@/hooks/useBroadcastChannel";
import { useSearchWithInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { store } from "@/lib/store";
import {
  addItemError,
  clearAllItemErrors,
  removeItemError,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import { dtoCntrThru } from "@/model/om/hang_nhap/cntrThru";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  addCntrThru,
  deleteCntrThru,
  getCntrThru,
  updateCntrThru,
  checkVpos,
} from "@/services/om/api";
import {
  getBayByBlock,
  getDropdownShipper,
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
  getRowByBlock,
  getTierByBlock,
} from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import usePasteHandler from "@/utils/client/usePasteHandler";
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
import { Button, Col, Form, Row } from "antd";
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
import CustomInvalidCntrNoISORenderer from "../../../../components/checkContainerISO/CustomInvalidCntrISO";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
interface BoardCastChannelNew {
  quickSearch: string; // Define the type of your bookingAssignItems here
}
const TransitContainer: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("TransitContainer");
  const isActionRef = useRef("");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrThru[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCntrThru[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [duplicateVPos, setDuplicateVPos] = useState<string[]>([]);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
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

  const [rowSelected, setRowSelected] = useState<number>(0);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);

  const [modeOptions] = useState([
    { value: "NTAU", label: t("inboundVoyage") },
    { value: "NGTH", label: t("directImport") },
  ]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [cBlockOptions, setBlockOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [cBayOptions, setCBayOptions] = useState<string[]>([]);
  const [cRowOptions, setCRowOptions] = useState<string[]>([]);
  const [cTierOptions, setCTierOptions] = useState<string[]>([]);
  const [cAreaOptions, setAreaOptions] = useState<string[]>([]);
  const [selectedShipKey, setSelectedShipKey] = useState<dtoVesselSchedule>();
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders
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
      await fetchAllDropdownOptions(
        {
          setOwnerOptions,
          setCargoOptions,
          setMethodOptions,
          setBlockOptions,
          setAreaOptions,
        },
        offsetRef,
        {
          owner: true,
          cargo: true,
          method: true,
          block: true,
          area: true,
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
  // Fetch data with search term
  const fetchDataCus = useCallback(async () => {
    if (!selectedShipKey?.shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    try {
      const searchFilter: any = [];
      const orderFilter: any = [];
      if (selectedShipKey?.shipKey) {
        searchFilter.push({
          key: "shipKey",
          type: "ilike",
          value: selectedShipKey?.shipKey,
        });
        orderFilter.push({
          field: "createdAt",
          dir: "desc",
        });
      }
      const res = await getCntrThru(searchFilter, orderFilter);
      const allData = res.data.data;
      const oprCd = await getOPRShipKey(selectedShipKey?.shipKey);
      setOprOptions(oprCd.data.data);
      const portCd = await getPORTTableByShipKey(
        selectedShipKey?.shipKey,
        "POL",
        "1"
      );
      setPortCDOptions(portCd.data.data);
      const pod = await await getPORTTableByShipKey(
        selectedShipKey?.shipKey,
        "POD",
        "1"
      );
      setPodOptions(pod.data.data);
      const fpol = await getPORTTableByShipKey(
        selectedShipKey?.shipKey,
        "FPOD",
        "1"
      );
      setFPodOptions(fpol.data.data);
      store.dispatch(clearAllItemErrors());
      setRowData(allData);
      setEditedRows([]);
      setDuplicateCusIDs([]);
      setDuplicateVPos([]);
      setChangedValues([]);
      if (isActionRef.current !== "action") {
        if (allData.length <= 0) {
          showWarning(mes("nofind")); // Không tìm thấy
        } else {
          showSuccess(mes("successs")); // Tải dữ liệu thành công
        }
      }
    } catch (error: any) {
      showError(error.response.data);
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
  }, [fetchAllOptions]); // Chỉ gọi một lần khi component được mount
  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip);
  };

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
  // ! Step 2
  const validateRowData = useCallback(
    (data: dtoCntrThru): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];

      const requiredFields: Array<{ field: keyof dtoCntrThru; label: string }> =
        [
          { field: "vPos", label: t("position") },
          { field: "cntrNo", label: t("containerNumber") },
          { field: "oprCD", label: t("operator") },
          { field: "localSztp", label: t("size") },
          { field: "cmdWeight", label: t("cargoWeight") },
          { field: "status", label: t("feType") },
          { field: "fpod", label: t("destinationPort") },
          { field: "cargoTypeCD", label: t("cargoType") },
        ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });

      if (data.cargoTypeCD === "DR" || data.cargoTypeCD === "DG") {
        const dangerousFields: Array<{
          field: keyof dtoCntrThru;
          label: string;
        }> = [
          { field: "dgCD", label: t("Class") },
          { field: "unno", label: t("unno") },
          { field: "temperature", label: t("temperature") },
        ];

        dangerousFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes
            )
          ) {
            isValid = false;
          }
        });
      }

      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === itemId
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );

      return isValid;
    },
    [t]
  );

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
  const updateRowDataAndTrackChanges = useCallback(
    (id: string, updatedData: Partial<any>, event?: CellValueChangedEvent) => {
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
            return [...prev];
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

  const validateVPosLength = useCallback(
    (newValue: string, itemId: string, node: any) => {
      if (newValue && newValue.length !== 6) {
        showWarning(t("vposMustBe6Chars"));
        store.dispatch(
          addItemError({
            itemId,
            error: {
              field: "vPos",
              message: t("vposMustBe6Chars"),
            },
          })
        );

        updateRowDataAndTrackChanges(
          itemId,
          { isError: true, isSaved: false },
          undefined
        );

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            rowNodes: [node],
            columns: ["vPos"],
          });
        }
        return false;
      }
      return true;
    },
    [updateRowDataAndTrackChanges]
  );

  const validateBayNumberAndSize = useCallback(
    (vPos: string, localSztp: string, itemId: string, node: any) => {
      if (!vPos || !localSztp) return true;

      const isCntr20 = localSztp.startsWith("2");
      const firstTwoChars = vPos.slice(0, 2);
      const bayNumber = parseInt(firstTwoChars);
      const isEven = bayNumber % 2 === 0;

      let isValid = true;
      let errorMessage = "";

      if (isCntr20 && isEven) {
        errorMessage = t("cont20Odd");
        isValid = false;
      } else if (!isCntr20 && !isEven) {
        errorMessage = t("cont40Even");
        isValid = false;
      }

      if (!isValid) {
        showWarning(t("cont40EvenBay20Odd"));

        store.dispatch(
          addItemError({
            itemId,
            error: {
              field: "vPos",
              message: errorMessage,
            },
          })
        );

        updateRowDataAndTrackChanges(
          itemId,
          { isError: true, isSaved: false },
          undefined
        );

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [node],
            columns: ["vPos"],
          });
        }
      } else {
        const hasOtherErrors = itemErrorsFromRedux.some(
          (item) =>
            item.itemId === itemId &&
            item.errors.some(
              (err) =>
                err.field === "vPos" &&
                !err.message.includes("20") &&
                !err.message.includes("40")
            )
        );

        if (!hasOtherErrors) {
          store.dispatch(removeItemError({ itemId, field: "vPos" }));
        }
      }

      return isValid;
    },
    [itemErrorsFromRedux, updateRowDataAndTrackChanges]
  );
  // ! Step 3
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue, node } = event;
      const fieldName: any = event.colDef.field;
      const unitKey = event.data.unitKey;
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );

      if (fieldName === "cBlock" && newValue) {
        if (!event.data.localSztp) {
          showWarning(t("selectSizeBeforeBlock"));
          return;
        }

        try {
          const [cBay, cRow, cTier] = await Promise.all([
            getBayByBlock(newValue, event.data.localSztp),
            getRowByBlock(newValue),
            getTierByBlock(newValue),
          ]);

          setCBayOptions(cBay.data);
          setCRowOptions(cRow.data);
          setCTierOptions(cTier.data);
        } catch (error) {
          console.error("Lỗi khi lấy dữ liệu liên quan đến Block:", error);
          showError(t("errorGetBlock"));
        }
      }

      if (fieldName === "vPos") {
        if (!validateVPosLength(newValue, itemId, itemId)) {
          return;
        }

        const localSztp = event.data.localSztp;
        if (!validateBayNumberAndSize(newValue, localSztp, itemId, node)) {
          return;
        }

        // Add checkVpos validation
        if (selectedShipKey?.shipCD) {
          const data: [{ unitKey: string; vpos: string }] = [
            {
              unitKey: String(unitKey),
              vpos: String(newValue),
            },
          ];
          const resError = await checkVpos(selectedShipKey?.shipCD, data);

          if (resError.data.length > 0) {
            store.dispatch(
              addItemError({
                itemId,
                error: {
                  field: "vPos",
                  message: t("vPosError"),
                },
              })
            );
            updateRowDataAndTrackChanges(
              itemId,
              { isError: true, isSaved: false },
              undefined
            );

            if (gridRef.current && gridRef.current.api) {
              gridRef.current.api.refreshCells({
                rowNodes: [node],
                columns: ["vPos"],
              });
            }
            showError(t("vPosErrorRepeat"));
            return false;
          }
        }

        store.dispatch(removeItemError({ itemId, field: "vPos" }));
      }

      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null;

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, {
              oprCD: newValue,
              localSztp,
            });
            showWarning(mes("noLocalSztpForOperator"));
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
          showError(mes("error.errorSztp"));
        }
      }

      if (fieldName === "localSztp" && newValue) {
        const vPos = event.data.vPos;
        validateBayNumberAndSize(vPos, newValue, itemId, node);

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
            showWarning(t("localSztpNotExist"));
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowDataAndTrackChanges(itemId, { isoSztp });
        } catch (error) {
          console.error("Error validating localSztp:", error);
          showError(t("errorValidateInternalSize"));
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

        // Check for duplicate vPos
        const allVPos = rowData
          .map((row) => row.vPos)
          .filter((id) => id && id.trim() !== "");
        const vPosDuplicates = allVPos.filter(
          (id, index) => allVPos.indexOf(id) !== index
        );
        // Update duplicateVPos with only duplicate IDs
        setDuplicateVPos(Array.from(new Set(vPosDuplicates)));

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }

        return updatedRows;
      });
    },
    [
      fetchFilteredLocalSZPTOptions,
      rowData,
      validateBayNumberAndSize,
      validateVPosLength,
      updateRowDataAndTrackChanges,
      selectedShipKey?.shipCD,
      mes,
      t,
    ]
  );

  useEffect(() => {
    const loadRowOptions = () => {
      const newRowOptions: Record<number, string[]> = {};
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.oprCD) {
          const options = fetchFilteredLocalSZPTOptions(row.oprCD);
          newRowOptions[i] = options;
        } else {
          newRowOptions[i] = [];
        }
      }
      setRowOptions(newRowOptions);
    };

    if (rowData.length > 0) {
      loadRowOptions();
    }
  }, [rowData, fetchFilteredLocalSZPTOptions]);
  // ! Step 4
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "vPos",
        headerClass: "header-with-asterisk",
        headerName: t("position"),
        editable: true,
        cellStyle: (params) => {
          if (duplicateVPos.includes(params.value)) {
            return {
              border: "1px solid red",
              backgroundColor: "#ffe6e6",
            };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "vPos", params);
        },
      },
      {
        field: "cntrNo",
        cellEditorParams: { maxLength: 11 },
        headerClass: "header-with-asterisk",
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
        headerName: t("containerNumber"),
      },
      {
        field: "oprCD",
        headerClass: "header-with-asterisk",
        headerName: t("operator"),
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
        field: "localSztp",
        headerClass: "header-with-asterisk",
        headerName: t("size"),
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
        field: "isoSztp",
        headerName: t("isoSize"),
        editable: false,
        valueGetter: (params: any) => {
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
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "pol",
        headerName: t("portOfLoading"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "fpod",
        headerClass: "header-with-asterisk",
        headerName: t("destinationPort"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "fpod", params);
        },
      },
      {
        field: "cusCD",
        headerName: t("owner"),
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
        field: "cjModeCD",
        headerName: t("planCode"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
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
        headerName: t("ptgn"),
        editable: true,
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
      },
      {
        field: "cmdWeight",
        headerClass: "header-with-asterisk",
        headerName: t("cargoWeight"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cmdWeight", params);
        },
      },
      {
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        headerName: t("cargoType"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cargoOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cargoTypeCD", params);
        },
        valueFormatter: (params) => {
          const found = cargoOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "dgCD",
        headerName: "CLASS",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "dgCD", params);
        },
      },
      {
        field: "unno",
        headerName: t("unno"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "unno", params);
        },
      },
      {
        field: "temperature",
        headerName: t("temperature"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "temperature", params);
        },
      },
      {
        field: "oogTop",
        headerName: t("oogTop"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogTop", params);
        },
      },
      {
        field: "oogLeft",
        headerName: "OOG_LEFT",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogLeft", params);
        },
      },
      {
        field: "oogRight",
        headerName: "OOG_RIGHT",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogRight", params);
        },
      },
      {
        field: "oogBack",
        headerName: "OOG_BACK",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogBack", params);
        },
      },
      {
        field: "oogFront",
        headerName: "OOG_FRONT",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogFront", params);
        },
      },
      { field: "shiftTime", headerName: "Shifting", editable: true },
      { field: "vNewPos", headerName: t("newPosition"), editable: true },
      {
        field: "tractor",
        headerName: t("towingVehicle"),
        editable: true,
      },
      {
        field: "cBlock",
        headerName: "Block",
        editable: true,
        cellEditor: AntdSelectCellEditor,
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
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cBayOptions,
        },
      },
      {
        field: "cRow",
        headerName: "Row",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cRowOptions,
        },
      },
      {
        field: "cTier",
        headerName: "Tier",
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cTierOptions,
        },
      },
      {
        field: "cArea",
        headerName: t("region"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: cAreaOptions,
        },
      },
      { field: "term", headerName: "Term", editable: true },
      { field: "note", headerName: t("notes"), editable: true },
    ],
    [
      t,
      cAreaOptions,
      cBayOptions,
      cBlockOptions,
      cRowOptions,
      cTierOptions,
      podOptions,
      portCDOptions,
      fPodOptions,
      cargoOptions,
      rowOptions,
      modeOptions,
      methodOptions,
      fe,
      ownerOptions,
      duplicateCusIDs,
      duplicateVPos,
      isLoadingOwnerOptions,
      handleOwnerScroll,
      oprOptions,
      itemErrorCellStyle,
    ]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.redrawRows();
    }
  }, [duplicateCusIDs, duplicateVPos, rowData, editedRows, changedValues]);
  useEffect(() => {
    setIsClient(true);
  }, []);
  // ! Step 5
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }
      if (duplicateVPos.length > 0) {
        showError(t("errorDuplicateVpos"));
        return;
      }
      const invalidVPosLength = rowData.some(
        (row) =>
          row.vPos !== null && row.vPos !== undefined && row.vPos.length !== 6
      );
      if (invalidVPosLength) {
        showError(t("errorInvalidVposLength"));
        return;
      }

      const hasVPosErrors = itemErrorsFromRedux.some((item) =>
        item.errors.some((err) => err.field === "vPos")
      );

      if (hasVPosErrors) {
        showError(t("errorVposErrors"));
        return;
      }

      const updatedRowIds = new Set<string>();
      console.log("editedRows:", editedRows);

      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          updatedRowIds.add(row.id);
          return true;
        }
        return false;
      });

      try {
        let allRowsToValidate: any[] = [];

        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }

        if (updatedRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...updatedRows];
        }

        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => getItemId(invalidRow) === getItemId(row)
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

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
          return;
        }
        // Xử lý thêm các hàng mới và cập nhật các hàng đã có
        let hasAddErrors = false;
        let hasUpdateErrors = false;
        let addErrorCount = 0;
        let updateErrorCount = 0;
        if (newRows.length > 0) {
          const dataNew = newRows.map(async (row) => {
            const filteredRow = Object.fromEntries(
              Object.entries(row).filter(
                ([, value]) => value !== null && value !== ""
              )
            ) as dtoCntrThru;
            if (filteredRow.cargoTypeCD) {
              filteredRow.cargoType = filteredRow.cargoTypeCD;
              delete filteredRow.cargoTypeCD;
            }
            return filteredRow;
          });
          const resolvedDataNew = await Promise.all(dataNew);
          const erro = await addCntrThru(resolvedDataNew);
          if (erro.data.length > 0) {
            hasAddErrors = true;
            addErrorCount = erro.data.length;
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
            showSuccess(mes("success.rowsAdded", { count: dataNew.length }));
          }
        }
        if (updatedRows.length > 0) {
          const updatedEntries = await Promise.all(
            changedValues.map(async (row: any) => {
              const { cargoTypeCD, ...restData } = row.data;
              return {
                cntrThruId: row.id,
                cargoType: cargoTypeCD,
                ...restData,
              };
            })
          );
          const erro = await updateCntrThru(updatedEntries);
          if (erro.data.length > 0) {
            hasUpdateErrors = true;
            updateErrorCount = erro.data.length;
            console.log("Errors from updateCntrDetailsExport:", erro.data);
            // Update rowData to mark rows with errors
            setRowData((prevRowData) =>
              prevRowData.map((row) => {
                const errorItem = erro.data.find(
                  (errItem: any) => errItem.cntrThruId === row.id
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
                if (row.unitKey) return true;

                // Keep rows mentioned in the error data
                const isInErrorData = erro.data.some(
                  (errItem: any) => errItem.cntrThruId === row.id
                );
                return isInErrorData;
              })
            );
          } else {
            showSuccess(
              mes("success.customersUpdated", {
                count: changedValues.length,
              })
            );
          }
        }
        // Nếu có lỗi từ quá trình thêm mới hoặc cập nhật, dừng lại và không tiến hành các bước tiếp theo
        if (hasAddErrors || hasUpdateErrors) {
          const totalErrors = addErrorCount + updateErrorCount;
          if (addErrorCount === 0) {
            setEditedRows((prevEditedRows) =>
              prevEditedRows.filter((row) => !row.hasOwnProperty("unitKey"))
            );
          } else if (updateErrorCount === 0) {
            setEditedRows((prevEditedRows) =>
              //lộc tất cả tk có id
              prevEditedRows.filter(
                (row) => row.id === undefined || row.id === null
              )
            );
          }
          showError(t("totalRowsError", { count: totalErrors }));
          return;
        }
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
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setDuplicateVPos([]);
        setChangedValues([]);
        fetchDataCus();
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
    validateRowData,
    mes,
    fetchDataCus,
    changedValues,
    duplicateCusIDs,
    duplicateVPos,
    itemErrorsFromRedux,
    rowData,
  ]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoCntrThru[] = [];
        for (let i = 0; i < count; i++) {
          const payload = {
            // ! Step 7
            unitKey: `${Date.now()}_${i}`,
            shipKey: selectedShipKey?.shipKey || "",
            vPos: "",
            vNewPos: "",
            cntrNo: "",
            oprCD: null,
            cusCD: null,
            status: null,
            localSztp: null,
            isoSztp: null,
            sealNo: null,
            cmdWeight: null,
            dMethodCD: null,
            temperature: null,
            dgCD: null,
            fpod: null,
            pod: null,
            portCD: null,
            cjModeCD: null,
            note: null,
            shiftTime: null,
            cargoTypeCD: null,
            term: null,
            oogTop: null,
            oogLeft: null,
            oogRight: null,
            oogBack: null,
            oogFront: null,
            tractor: null,
            cBlock: null,
            cBay: null,
            cRow: null,
            cTier: null,
            cArea: null,
            unno: null,
            class: null,
          };
          newRows.push(payload);
        }
        setRowData((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, selectedShipKey?.shipKey]
  );
  // ! Step 6
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteCntrThru(data.id);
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
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  const onFilterTextBoxChanged = useCallback(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box") as HTMLInputElement).value
      );
    }
  }, []);

  usePasteHandler(
    () => rowData,
    (newData) => {
      setRowData(newData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => getItemId(editedItem) === getItemId(newItem)
          );

          if (existingIndex !== -1) {
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            updatedEditedRows.push(newItem);
          }
        });

        return updatedEditedRows;
      });
    },
    gridRef,
    (changes) => {
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
  );
  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.textContent = `
        .ag-tooltip {
          background-color: #ffeeee !important;
          color: #d32f2f !important;
          font-weight: bold !important;
          border: 1px solid #d32f2f !important;
          padding: 6px 10px !important;
        }
      `;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  // const buttonProps = {
  //   return: (
  //     <>
  //       <div
  //         style={{
  //           display: "flex",
  //           justifyContent: "flex-end",
  //           gap: "12px",
  //         }}
  //         className=""
  //       >
  //         <Button
  //           className="btn-add"
  //           type="primary"
  //           style={{
  //             padding: "18px",
  //             border: "1px solid #5DC9EF",
  //             borderRadius: "4px",
  //             fontWeight: "bold",
  //             textTransform: "uppercase",
  //             backgroundColor: "white",
  //             color: "#5DC9EF",
  //           }}
  //         >
  //           {t("print")}
  //         </Button>

  //         <div style={{ height: "37px" }} className="vertical-divider"></div>
  //       </div>
  //     </>
  //   ),
  // };

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Row
              style={{ display: "flex", justifyContent: "space-between" }}
              gutter={12}
            >
              <Col className="gutter-row" span={7}>
                <Form.Item>
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>

              <div style={{ display: "flex", gap: "12px" }}>
                <Button
                  htmlType="submit"
                  className="button-query"
                  icon={<AiOutlineLoading3Quarters />}
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                  }}
                  onClick={() => {
                    fetchDataCus();
                  }}
                >
                  {t("truyvan")}
                </Button>
              </div>
            </Row>
          </>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={11}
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
                // buttonProps: buttonProps,
                showAddRowsModal: true,
                modalInitialCount: 1,
                onModalOk: handleModalOk,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default TransitContainer;
