/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { useBroadcastChannel } from "@/hook/useBroadcastChannel";
import { useSearchWithInfiniteScroll } from "@/hook/useInfiniteScroll";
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
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  useHasItemFieldError,
  useItemErrorCellStyle,
  getRowIdentifier,
} from "@/utils/client/validationHelpers";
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
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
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
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal

  // Get item-specific validation errors from Redux store
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);

  // // Helper function to get a unique row identifier (uses unitKey first, then id)
  // const getRowIdentifier = useCallback((data: dtoCntrThru): string => {
  //   return data.unitKey || data.id || "";
  // }, []);

  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

  const [rowSelected, setRowSelected] = useState<number>(0);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);

  const [modeOptions] = useState([
    { value: "NTAU", label: "Nhập tàu" },
    { value: "NGTH", label: "Nhập giao thẳng" },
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
  const [cBlockOptions, setcBlockOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [cBayOptions, setCBayOptions] = useState<string[]>([]);
  const [cRowOptions, setCRowOptions] = useState<string[]>([]);
  const [cTierOptions, setCTierOptions] = useState<string[]>([]);
  const [cAreaOptions, setCAreaOptions] = useState<string[]>([]);
  const [selectedShipKey, setSelectedShipKey] = useState<dtoVesselSchedule>();
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [keyCago, setKeyCago] = useState<string>("");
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
        setOwnerOptions,
        setCargoOptions,
        setMethodOptions,
        setcBlockOptions,
        setCAreaOptions,
        offsetRef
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

  // Add a function to collect all error messages for a specific item
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    // Update the rowData to include error messages for tooltips
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getRowIdentifier(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        return {
          ...row,
          errorMessages: errorMessages,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  const validateRowData = useCallback(
    (data: dtoCntrThru): boolean => {
      let isValid = true;
      const itemId = getRowIdentifier(data);
      const errorMessages: string[] = [];

      const requiredFields: Array<{ field: keyof dtoCntrThru; label: string }> =
        [
          { field: "vPos", label: t("position") },
          { field: "cntrNo", label: t("containerNumber") },
          { field: "oprCD", label: t("operator") },
          { field: "localSztp", label: t("size") },
          { field: "cWeight", label: t("cargoWeight") },
          { field: "status", label: t("feType") },
          { field: "fpod", label: t("destinationPort") },
          { field: "cargoTypeCD", label: t("cargoType") },
        ];

      requiredFields.forEach(({ field, label }) => {
        if (!validateField(label, data[field], true, field, "string", itemId)) {
          isValid = false;
          const errorMsg = `${label}không được để trống`;
          if (!errorMessages.includes(errorMsg)) {
            errorMessages.push(errorMsg);
          }
        }
      });

      if (keyCago === "DR" || keyCago === "DG") {
        const dangerousFields: Array<{
          field: keyof dtoCntrThru;
          label: string;
        }> = [
          { field: "class", label: t("class") },
          { field: "unno", label: t("unno") },
          { field: "temperature", label: t("temperature") },
        ];

        dangerousFields.forEach(({ field, label }) => {
          if (
            !validateField(label, data[field], true, field, "string", itemId)
          ) {
            isValid = false;
            const errorMsg = `${label}không được để trống`;
            if (!errorMessages.includes(errorMsg)) {
              errorMessages.push(errorMsg);
            }
          }
        });
      }

      const rowIdentifier = getRowIdentifier(data);

      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getRowIdentifier(row) === rowIdentifier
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
    [t, keyCago]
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
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const itemId = getRowIdentifier(event.data);
      const rowIdentifier = getRowIdentifier(event.data);
      const { newValue, api, node } = event;
      const fieldName: any = event.colDef.field; // Tên trường
      if (fieldName === "cargoTypeCD" && newValue) {
        setKeyCago(newValue);
      }
      if (fieldName === "cBlock" && newValue) {
        if (!event.data.localSztp) {
          toast.warning("Vui lòng chọn kích cỡ trước khi chọn Block");
          return;
        }
        const cBay = await getBayByBlock(newValue, event.data.localSztp);
        setCBayOptions(cBay.data);
        const cRow = await getRowByBlock(newValue);
        setCRowOptions(cRow.data);
        const cTier = await getTierByBlock(newValue);
        setCTierOptions(cTier.data);
      }

      const updateRowChanges = (updatedData: Partial<any>) => {
        setRowData((prev) =>
          prev.map((row) =>
            getRowIdentifier(row) === rowIdentifier
              ? { ...row, ...updatedData }
              : row
          )
        );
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
          const existingRowIndex = prev.findIndex(
            (row) => getRowIdentifier(row) === rowIdentifier
          );

          const updatedRow = { ...event.data, ...updatedData };

          if (existingRowIndex !== -1) {
            const updatedRows = [...prev];
            updatedRows[existingRowIndex] = updatedRow;
            return updatedRows;
          }

          return [...prev, updatedRow];
        });
        if (gridRef.current && gridRef.current.api) {
          api.refreshCells({
            rowNodes: [node],
            columns: Object.keys(updatedData),
          });
        }
      };

      const validateBayNumberAndContainerSize = () => {
        const vPos = event.data.vPos;
        const localSztp = event.data.localSztp;

        if (!vPos || !localSztp) return true;

        const isCntr20 = localSztp.startsWith("2");
        const firstTwoChars = vPos.slice(0, 2);
        const bayNumber = parseInt(firstTwoChars);
        const isEven = bayNumber % 2 === 0;

        let isValid = true;
        let errorMessage = "";

        if (isCntr20 && isEven) {
          errorMessage = "Container 20 phải nhập bay lẻ";
          isValid = false;
        } else if (!isCntr20 && !isEven) {
          errorMessage = "Container 40 phải nhập bay chẵn";
          isValid = false;
        }

        if (!isValid) {
          toast.warning("Cont 40 nhập bay chẵn, cont 20 nhập bay lẻ");

          store.dispatch(
            addItemError({
              itemId,
              error: {
                field: "vPos",
                message: errorMessage,
              },
            })
          );

          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              getRowIdentifier(row) === rowIdentifier
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          if (gridRef.current && gridRef.current.api) {
            gridRef.current.api.refreshCells({
              force: true,
              rowNodes: [node],
              columns: ["vPos"],
            });
          }
        } else {
          // If valid, remove any bay number related errors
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
      };

      // New validation for vPos length
      if (fieldName === "vPos") {
        // Check if vPos is exactly 6 characters
        if (newValue && newValue.length !== 6) {
          toast.warning("Vị trí (vPos) phải có đúng 6 ký tự");
          store.dispatch(
            addItemError({
              itemId,
              error: {
                field: "vPos",
                message: "Vị trí phải có đúng 6 ký tự",
              },
            })
          );

          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              getRowIdentifier(row) === rowIdentifier
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          if (gridRef.current && gridRef.current.api) {
            gridRef.current.api.refreshCells({
              rowNodes: [node],
              columns: ["vPos"],
            });
          }
          return;
        }

        // Check for duplicate vPos
        if (newValue) {
          const allVPos = rowData
            .filter(
              (row) => getRowIdentifier(row) !== rowIdentifier && row.vPos
            ) // exclude current row
            .map((row) => row.vPos);

          if (allVPos.includes(newValue)) {
            toast.warning("Vị trí (vPos) đã tồn tại");
            store.dispatch(
              addItemError({
                itemId,
                error: {
                  field: "vPos",
                  message: "Vị trí đã tồn tại",
                },
              })
            );

            // Add to duplicate list
            setDuplicateVPos((prev) =>
              prev.includes(newValue) ? prev : [...prev, newValue]
            );

            setRowData((prevRowData) =>
              prevRowData.map((row) =>
                getRowIdentifier(row) === rowIdentifier || row.vPos === newValue
                  ? { ...row, isError: true, isSaved: false }
                  : row
              )
            );

            if (gridRef.current && gridRef.current.api) {
              gridRef.current.api.refreshCells({
                force: true,
                columns: ["vPos"],
              });
            }
            return;
          } else {
            // Remove from duplicate list if no longer a duplicate
            setDuplicateVPos((prev) => prev.filter((pos) => pos !== newValue));
          }
        }

        if (!validateBayNumberAndContainerSize()) {
          return;
        }
        store.dispatch(removeItemError({ itemId, field: "vPos" }));
      }

      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null;

          if (options.length === 0) {
            updateRowChanges({ oprCD: newValue, localSztp });
            if (!localSztp) {
              toast.warning(
                "Không có kích cỡ nội bộ nào phù hợp với OPR được chọn"
              );
              return;
            }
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
        validateBayNumberAndContainerSize();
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
            toast.warning("Kích cỡ nội bộ không tồn tại");
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowChanges({ isoSztp });
        } catch (error) {
          console.error("Error validating localSztp:", error);
          toast.error("Có lỗi xảy ra khi xác thực kích cỡ nội bộ");
        }
      }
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
        const updatedRows = prev.filter(
          (row) => getRowIdentifier(row) !== rowIdentifier
        );
        updatedRows.push({ ...event.data, [fieldName]: newValue });

        // Check for duplicate container numbers
        const allCntrNos = rowData.map((row) => row.cntrNo);
        const duplicates = allCntrNos.filter(
          (cntrNo, index) =>
            cntrNo !== null && allCntrNos.indexOf(cntrNo) !== index
        );

        setDuplicateCusIDs(
          Array.from(
            new Set(duplicates.filter((id): id is string => id !== null))
          ) || []
        );

        // Check for duplicate vPos after update
        const allVPos = rowData.map((row) => row.vPos);
        const duplicateVPos = allVPos.filter(
          (vpos, index) => vpos !== null && allVPos.indexOf(vpos) !== index
        );

        setDuplicateVPos(
          Array.from(
            new Set(duplicateVPos.filter((id): id is string => id !== null))
          ) || []
        );

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }
        return updatedRows;
      });
    },
    [fetchFilteredLocalSZPTOptions, rowData, itemErrorsFromRedux]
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "vPos",
        headerClass: "header-with-asterisk",
        headerName: t("position"),
        editable: true,
        cellStyle: (params) => {
          // Check for duplicate vPos first
          if (duplicateVPos.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          // Then check for validation errors
          const itemId = params.data ? getRowIdentifier(params.data) : "";
          return itemErrorCellStyle(itemId, "vPos", params);
        },
      },
      {
        field: "cntrNo",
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
          // Check for duplicate container numbers first
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          // Then check for validation errors
          const itemId = params.data ? getRowIdentifier(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrNo", params);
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
          const itemId = params.data ? getRowIdentifier(params.data) : "";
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
          const itemId = params.data ? getRowIdentifier(params.data) : "";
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
          const itemId = params.data ? getRowIdentifier(params.data) : "";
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
          const itemId = params.data ? getRowIdentifier(params.data) : "";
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
        field: "cWeight",
        headerClass: "header-with-asterisk",
        headerName: t("cargoWeight"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getRowIdentifier(params.data) : "";
          return itemErrorCellStyle(itemId, "cWeight", params);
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
          const itemId = params.data ? getRowIdentifier(params.data) : "";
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
        field: "class",
        headerName: t("class"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getRowIdentifier(params.data) : "";
          return itemErrorCellStyle(itemId, "class", params);
        },
      },
      {
        field: "unno",
        headerName: t("unno"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getRowIdentifier(params.data) : "";
          return itemErrorCellStyle(itemId, "unno", params);
        },
      },
      {
        field: "temperature",
        headerName: t("temperature"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getRowIdentifier(params.data) : "";
          return itemErrorCellStyle(itemId, "temperature", params);
        },
      },
      {
        field: "oogTop",
        headerName: t("oogTop"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getRowIdentifier(params.data) : "";
          return itemErrorCellStyle(itemId, "oogTop", params);
        },
      },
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
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.redrawRows();
    }
  }, [duplicateCusIDs, duplicateVPos, rowData, editedRows, changedValues]);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        toast.error(mes("error.duplicateIDs"));
        return;
      }

      if (duplicateVPos.length > 0) {
        toast.error("Có vị trí (vPos) bị trùng. Vui lòng kiểm tra lại.");
        return;
      }

      // Check if any rows have vPos with invalid length
      const invalidVPosLength = rowData.some(
        (row) =>
          row.vPos !== null && row.vPos !== undefined && row.vPos.length !== 6
      );

      if (invalidVPosLength) {
        toast.error(
          "Có vị trí (vPos) không đúng 6 ký tự. Vui lòng kiểm tra lại."
        );
        return;
      }

      // Check for specific item errors related to vPos
      const hasVPosErrors = itemErrorsFromRedux.some((item) =>
        item.errors.some((err) => err.field === "vPos")
      );

      if (hasVPosErrors) {
        toast.error("Có lỗi trong dữ liệu vị trí. Vui lòng kiểm tra lại.");
        return;
      }

      const updatedRowIds = new Set<string>();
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
                (invalidRow) =>
                  getRowIdentifier(invalidRow) === getRowIdentifier(row)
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
              (row) =>
                getRowIdentifier(row) === getRowIdentifier(invalidRows[0])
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
        console.log("editedRows", editedRows);
        console.log("changedValues", changedValues);
        console.log("newRows", newRows);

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
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data,
              };
              await updateCntrThru(row.id, updateData);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some(
              (editedRow) =>
                getRowIdentifier(editedRow) === getRowIdentifier(row)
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

        // Clear item errors on successful save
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
    validateRowData,
    mes,
    fetchDataCus,
    changedValues,
    duplicateCusIDs,
    duplicateVPos,
    itemErrorsFromRedux,
    rowData,
  ]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCntrThru[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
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
    selectedShipKey?.shipYear,
    selectedShipKey?.shipVoy,
  ]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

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
            (row) => getRowIdentifier(row) === getRowIdentifier(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter(
              (row) => getRowIdentifier(row) !== getRowIdentifier(data)
            )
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
  }, [rowData, mes, getRowIdentifier]);

  const onFilterTextBoxChanged = useCallback(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box") as HTMLInputElement).value
      );
    }
  }, []);

  usePasteHandler(
    () => rowData, // Hàm lấy dữ liệu hiện tại
    (newData) => {
      setRowData(newData); // Cập nhật dữ liệu mới
      // console.log("Dữ liệu sau khi paste:", newData);
      // Kiểm tra và thêm vào `editedRows`
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) =>
              getRowIdentifier(editedItem) === getRowIdentifier(newItem)
          );

          if (existingIndex !== -1) {
            // Nếu mục đã tồn tại, cập nhật
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            // Nếu mục chưa tồn tại, thêm vào
            updatedEditedRows.push(newItem);
          }
        });

        // console.log("editedRows sau khi cập nhật:", updatedEditedRows);
        return updatedEditedRows;
      });
    }, // Hàm cập nhật dữ liệu
    gridRef, // Tham chiếu tới bảng
    (changes) => {
      // console.log("Danh sách các thay đổi khi paste:", changes);
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          // Bỏ qua các mục không có id
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            // Nếu id đã tồn tại, cập nhật data
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            // Nếu id chưa tồn tại, thêm vào danh sách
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
          title="newRowsCount"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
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
