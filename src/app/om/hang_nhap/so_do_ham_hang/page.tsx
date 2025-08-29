/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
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
  addItemError,
  clearAllItemErrors,
  removeItemError,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import {
  dtoAddSoDoHamHang,
  dtoCntrDetails,
} from "@/model/om/hang_nhap/cntrDetail";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  addListCntrDetailsExport,
  checkVpos,
  deleteListCntrDetailsExport,
  getCntrDetails,
  getLkhh,
  updateCntrDetailsExport,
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
import { excelUtils } from "@/utils/client/importExport/excelUtils";
import usePasteHandler from "@/utils/client/usePasteHandler";
import NumericCellEditor from "@/utils/client/validateTable/numericCellEditor";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { validateVPosAndLocalSztpBatch } from "@/utils/client/validateVPosAndLocalSztp";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Row, Upload } from "antd";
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
import "./index.scss";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
import { MesError } from "@/model/error";
import { generateExcelTemplate } from "@/utils/client/importExport/generateExcelTemplate";

interface FormValues {
  cargoTypeCD?: string;
  oprCD?: string;
  fpol?: string;
  dMethodCD?: string;
}
interface BoardCastChannelNew {
  quickSearch: string; // Define the type of your bookingAssignItems here
}
const StowageBayPlan: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("StowageBayPlan");

  // Get item-specific validation errors from Redux store
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  // State
  const [isClient, setIsClient] = useState(false);
  const isActionRef = useRef("");
  const [editedRows, setEditedRows] = useState<dtoCntrDetails[]>([]);
  const [rowData, setRowData] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp
  const gridRef = useRef<AgGridReact<any>>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<dtoVesselSchedule>();
  const [form] = Form.useForm();
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [duplicateVPos, setDuplicateVPos] = useState<string[]>([]);
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders
  const [loading, setLoading] = useState(false);
  const [selectedShipData, setSelectedShipData] = useState<any>(null);
  const [isJustSaved, setIsJustSaved] = useState(false); // Flag để track trạng thái vừa lưu
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: t("domestic") },
    { value: "F", label: t("foreign") },
  ]);
  const [modeOptions] = useState([
    { value: "NTAU", label: t("inboundVoyage") },
    { value: "NGTH", label: t("directImport") },
  ]);
  const [stateMode] = useState<{ label: string; value: string }[]>([
    { label: "BAPLIE RESERVED", value: "B" },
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
  const [transitMode, setTransitModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);

  // load dữ liệu khóa ngoại lên table
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setOwnerOptions,
          setCargoOptions,
          setMethodOptions,
          // setContainerStatusOptions,
          setTransitModeOptions,
        },
        offsetRef,
        {
          owner: true,
          cargo: true,
          method: true,
          // containerStatus: true,
          transit: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);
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
  // Fetch data
  const fetchDataCus = useCallback(
    async (
      cargoTypeCD?: string,
      oprCD?: string,
      fpol?: string,
      dMethodCD?: string
    ) => {
      if (!selectedShipKey?.shipKey) {
        showWarning(mes("warning.selectShipFirst"));
        setLoading(false); // Reset loading state if no shipKey
        return;
      }
      try {
        setLoading(true); // Set loading to true at the start of the fetch operation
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
        if (fpol)
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.IContains,
            value: fpol,
          });
        if (dMethodCD)
          searchFilter.push({
            key: "dMethodCD",
            type: FilterOperationType.IContains,
            value: dMethodCD,
          });
        const res = await getCntrDetails(searchFilter);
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
        const fpod = await getPORTTableByShipKey(
          selectedShipKey?.shipKey,
          "FPOD",
          "1"
        );
        setFPodOptions(fpod.data.data);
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
        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setDuplicateVPos([]);
        setChangedValues([]);
        store.dispatch(clearAllItemErrors());
        setRowData(dataWithQuantity);
      } catch (error: any) {
        showError(error.response.data);
      } finally {
        setLoading(false); // Always set loading to false when operation completes
      }
    },
    [selectedShipKey?.shipKey, mes]
  );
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

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string) => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD) // Lọc theo oprCD
        .map((item) => item.localSztp); // Trả về danh sách localSztp
    },
    [localSztpOptions]
  );
  const onFinish = (values: FormValues) => {
    // Remove this line since we'll manage loading state in fetchDataCus
    // setLoading(true);
    isActionRef.current = "";
    fetchDataCus(
      values.cargoTypeCD,
      values.oprCD,
      values.fpol,
      values.dMethodCD
    );
  };

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip);
    setSelectedShipData(selectedShip);
  };
  // Add a function to collect all error messages for a specific item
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

  // Validate row data
  const validateRowData = useCallback(
    (data: dtoCntrDetails): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Lấy ID duy nhất cho item
      const errorMessages: string[] = [];

      // Danh sách các trường bắt buộc cơ bản
      const requiredFields: Array<{
        field: keyof dtoCntrDetails;
        label: string;
      }> = [
        { field: "cntrNo", label: t("containerNumber") },
        { field: "vPos", label: t("isShipside") },
        { field: "localSztp", label: t("size") },
        { field: "oprCD", label: t("operator") },
        { field: "cCangXD", label: t("portCD") },
        { field: "pod", label: t("pod") },
        { field: "fpod", label: t("fpod") },
        { field: "cargoTypeCD", label: t("cargoTypeCD") },
        { field: "cmdWeight", label: t("cmdWeight") },
        { field: "isLocal", label: t("isLocal") },
      ];

      // Kiểm tra các trường bắt buộc
      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });

      // Kiểm tra các trường bổ sung dựa vào loại hàng
      if (data.cargoTypeCD === "DR") {
        // Validate trường đặc biệt cho container hàng nguy hiểm có làm lạnh
        const drFields: Array<{ field: keyof dtoCntrDetails; label: string }> =
          [
            { field: "class", label: t("class") },
            { field: "unno", label: t("unno") },
            { field: "temperature", label: t("temperature") },
          ];

        drFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes,
              "dangerousCargo"
            )
          ) {
            isValid = false;
          }
        });
      } else {
        ["class", "unno", "temperature"].forEach((field) => {
          validateField(
            t(field),
            data[field as keyof dtoCntrDetails],
            false,
            field,
            "string",
            itemId,
            mes
          );
        });
      }

      // Kiểm tra trường hợp OOG (Out of gauge) - hàng quá khổ
      if (data.cargoTypeCD && data.cargoTypeCD.includes("OD")) {
        const oogFields: Array<{ field: keyof dtoCntrDetails; label: string }> =
          [
            { field: "oogLeft", label: t("oogLeft") },
            { field: "oogTop", label: t("oogTop") },
            { field: "oogRight", label: t("oogRight") },
            { field: "oogBack", label: t("oogBack") },
            { field: "oogFront", label: t("oogFront") },
          ];

        oogFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes,
              "overSizeCargo"
            )
          ) {
            isValid = false;
          }
        });
      } else {
        ["oogLeft", "oogTop", "oogRight", "oogBack", "oogFront"].forEach(
          (field) => {
            validateField(
              t(field),
              data[field as keyof dtoCntrDetails],
              false,
              field,
              "string",
              itemId,
              mes
            );
          }
        );
      }

      // Kiểm tra trường hợp OG (hàng quá khổ đặc biệt)
      if (data.cargoTypeCD === "OG") {
        // Validate trường danger và kích thước OOG
        const ogFields: Array<{ field: keyof dtoCntrDetails; label: string }> =
          [
            { field: "class", label: t("class") },
            { field: "unno", label: t("unno") },
            { field: "oogLeft", label: t("oogLeft") },
            { field: "oogTop", label: t("oogTop") },
            { field: "oogRight", label: t("oogRight") },
            { field: "oogBack", label: t("oogBack") },
            { field: "oogFront", label: t("oogFront") },
          ];

        ogFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field,
              "string",
              itemId,
              mes,
              "specialOverSizeCargo"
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
  const validateVPosLength = useCallback(
    (newValue: string, itemId: string, idChange: string, node: any) => {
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
          idChange,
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
      } else {
        store.dispatch(removeItemError({ itemId, field: "vPos" }));

        updateRowDataAndTrackChanges(
          itemId,
          idChange,
          { isError: false, isSaved: true },
          undefined
        );

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            rowNodes: [node],
            columns: ["vPos"],
          });
        }
      }
      return true;
    },
    [updateRowDataAndTrackChanges]
  );

  const validateBayNumberAndSize = useCallback(
    (
      vPos: string,
      localSztp: string,
      itemId: string,
      idChange: string,
      node: any
    ) => {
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
          idChange,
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
  // Track value changes
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue, node } = event;
      const fieldName: any = event.colDef.field;
      const unitKey = event.data.unitKey; // Lấy unitKey của dòng để xác định dòng update
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );
      let checkPase = false;
      if (fieldName === "vPos") {
        if (!validateVPosLength(newValue, itemId, id, itemId)) {
          return;
        }

        const localSztp = event.data.localSztp;
        if (!validateBayNumberAndSize(newValue, localSztp, itemId, id, node)) {
          return;
        }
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
              id,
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

      if (fieldName === "cntrNo") {
        try {
          if (!selectedShipKey?.shipKey) {
            showWarning(mes("warning.selectShipFirst"));
            return;
          }
          const searchFilter: any = [];
          if (selectedShipKey?.shipKey) {
            searchFilter.push({
              key: "shipKey",
              type: "ilike",
              value: selectedShipKey?.shipKey,
            });
          }
          const res = await getLkhh(searchFilter);

          // Tìm dòng phù hợp với giá trị mới
          const matchedData = res.data.data.find(
            (item: any) => item.cntrNo === newValue
          );

          if (matchedData) {
            // Sử dụng getItemId để lấy ID duy nhất cho dòng hiện tại
            const currentItemId = getItemId(event.data);

            // Kiểm tra nếu dòng đã tồn tại với cùng cntrNo
            const isDuplicate = rowData.some((row) => {
              const rowItemId = getItemId(row);
              return (
                row.cntrNo === matchedData.cntrNo && rowItemId !== currentItemId
              );
            });

            if (isDuplicate) {
              showWarning(t("containerExists", { cntrNo: newValue }));

              // Khôi phục giá trị cũ nếu bị trùng lặp
              setRowData((prev) =>
                prev.map((row) => {
                  const rowItemId = getItemId(row);
                  if (rowItemId === currentItemId) {
                    return { ...row, cntrNo: event.oldValue };
                  }
                  return row;
                })
              );

              // Nếu đã có lỗi validation cho container này, cập nhật
              store.dispatch(
                addItemError({
                  itemId: currentItemId,
                  error: {
                    field: "cntrNo",
                    message: t("containerExists", { cntrNo: newValue }),
                  },
                })
              );

              return;
            }

            // Create updated row with matched data and required fields
            const updatedRow = {
              ...matchedData,
              vPos: event.data.vPos || "", // Keep the original vPos if exists
              unitKey, // Keep the original unitKey
              id: event.data.id, // Keep the original id if exists
              shipKey: selectedShipKey?.shipKey || "",
              shipCD: selectedShipKey?.shipCD || "",
              shipYear: selectedShipKey?.shipYear || "",
              shipVoy: selectedShipKey?.shipVoy || "",
              etb: selectedShipKey?.etb || null,
              cmStatus: "B",
            };

            // Xóa lỗi validation nếu có
            store.dispatch(
              removeItemError({ itemId: currentItemId, field: "cntrNo" })
            );

            // Cập nhật dữ liệu bằng hàm có sẵn
            updateRowDataAndTrackChanges(currentItemId, id, updatedRow);

            // Thực hiện kiểm tra tính hợp lệ cho dòng này
            checkPase = validateRowData(updatedRow);

            showSuccess(`${t("updateSuccess")} ${newValue}.`);
          } else {
            // Không có dữ liệu container từ API, ghi log hoặc có thể hiển thị cảnh báo
            console.log(`No information found for Container ${newValue}.`);
            // Cập nhật dữ liệu với container number mới nhưng không có thông tin khác
            updateRowDataAndTrackChanges(itemId, id, { cntrNo: newValue });
          }
        } catch (error) {
          console.error("Error fetching data for cntrNo:", error);
          showError(t("errorSearchCont"));

          // Add validation error for cntrNo if an error occurs
          store.dispatch(
            addItemError({
              itemId,
              error: {
                field: "cntrNo",
                message: t("errorSearchContainer"),
              },
            })
          );
        }
      }

      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          // Lấy danh sách localSztp dựa trên giá trị mới của oprCD
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null; // Take the first localSztp as default

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, id, {
              oprCD: newValue,
              localSztp,
            });
            // Thêm "localSztp" vào danh sách lỗi
            if (!localSztp) {
              showWarning(mes("noLocalSztpForOperator"));
              return;
            }
            setValidationErrors((prev) => {
              if (!prev.includes("localSztp")) {
                return [...prev, "localSztp"];
              }
              return prev;
            });
            showWarning(mes("noLocalSztpForOperator"));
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
          // showSuccess("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          showError(mes("error.errorSztp"));
        }
      }

      // }
      if (fieldName === "localSztp" && newValue) {
        const vPos = event.data.vPos;
        validateBayNumberAndSize(vPos, newValue, itemId, id, node);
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
            updateRowDataAndTrackChanges(itemId, id, { isoSztp: null });
            setValidationErrors((prev) => [...prev, "localSztp"]);
            showWarning(t("localSztpNotExist"));
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowDataAndTrackChanges(itemId, id, { isoSztp });
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
        } catch (error) {
          console.error("Error validating localSztp:", error);
          showError(t("errorValidateInternalSize"));
        }
      }
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        if (!id) return prevChangedValues;
        console.log("Changed values before update:", id);

        // Kiểm tra xem có vừa lưu thành công không
        if (isJustSaved) {
          return prevChangedValues;
        }

        // Kiểm tra xem dòng này có phải là dòng mới được thêm (có unitKey nhưng không có id) không
        const isNewRow = event.data.unitKey && !event.data.id;

        // Nếu là dòng mới, không thêm vào changedValues vì nó sẽ được xử lý bởi editedRows
        if (isNewRow) {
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
      if (checkPase) return;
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
      rowData,
      fetchFilteredLocalSZPTOptions,
      selectedShipKey?.etb,
      selectedShipKey?.shipCD,
      selectedShipKey?.shipKey,
      selectedShipKey?.shipVoy,
      selectedShipKey?.shipYear,
      validateRowData,
      updateRowDataAndTrackChanges,
      validateBayNumberAndSize,
      validateVPosLength,
      mes,
      t,
      isJustSaved,
    ]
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

  const [reeferDangerousCargo, setReeferDangerousCargo] = useState(false);
  useEffect(() => {
    const hasDangerous = rowData.some((row) => row.cargoTypeCD === "DR");
    setReeferDangerousCargo(hasDangerous);
  }, [rowData]);

  const [oogCargo, setOogCargo] = useState(false);
  useEffect(() => {
    const hasOog = rowData.some((row) => row.cargoTypeCD === "OG");
    setOogCargo(hasOog);
  }, [rowData]);

  const [odCargo, setOdCargo] = useState(false);
  useEffect(() => {
    const hasOd = rowData.some((row) => row.cargoTypeCD === "OD");
    setOdCargo(hasOd);
  }, [rowData]);

  // Column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "vPos",
        headerClass: "header-with-asterisk",
        headerName: t("isShipside"),
        editable: true,
        cellEditor: NumericCellEditor,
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
        field: "quantity",
        headerName: t("quantity"),
        editable: false,
        filter: true,
      },
      {
        field: "blNo",
        headerName: t("blNo"),
        editable: true,
        filter: true,
      },
      {
        field: "cntrNo",
        cellEditorParams: { maxLength: 11 },
        headerClass: "header-with-asterisk",
        headerName: t("cntrNo"),
        editable: true,
        filter: true,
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
          // Tự động cập nhật isoSztp dựa trên localSztp
          return params.data.localSztp ? params.data.isoSztp : null;
        },
      },
      {
        field: "cmStatus",
        headerName: t("cmStatus"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: stateMode,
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
        field: "cmdWeight",
        type: "number",
        headerClass: "header-with-asterisk",
        headerName: t("cmdWeight"),
        editable: true,
        filter: true,
        valueGetter: (params) => {
          // Tự động thêm 2 chữ số sau dấu phẩy
          const value = params.data.cmdWeight;
          return value ? parseFloat(value).toFixed(2) : "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cmdWeight", params);
        },
      },
      {
        field: "vgm",
        headerName: t("vgm"),
        editable: true,
        filter: true,
      },
      {
        field: "sealNo",
        headerName: t("sealNo"),
        editable: true,
        filter: true,
        type: "string",
      },
      {
        field: "sealNo1",
        headerName: t("sealNo1"),
        editable: true,
        filter: true,
      },
      {
        field: "cCangXD",
        headerClass: "header-with-asterisk",
        headerName: t("portCD"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
        },
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cCangXD", params);
        },
      },
      {
        field: "pod",
        headerClass: "header-with-asterisk",
        headerName: t("pod"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "pod", params);
        },
      },
      {
        field: "fpod",
        headerClass: "header-with-asterisk",
        headerName: t("fpol"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "fpod", params);
        },
        editable: true,
        filter: true,
      },
      {
        field: "note",
        headerName: t("note"),
        type: "string",
        editable: true,
        filter: true,
      },
      {
        field: "cjModeCD",
        headerName: t("cjModeCD"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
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
        filter: true,
      },
      {
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        headerName: t("cargoTypeCD"),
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
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cargoTypeCD", params);
        },
      },
      {
        field: "class",
        headerName: t("class"),
        headerClass:
          reeferDangerousCargo || oogCargo ? "header-with-asterisk" : "",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "class", params);
        },
      },
      {
        field: "unno",
        headerName: t("unno"),
        headerClass:
          reeferDangerousCargo || oogCargo ? "header-with-asterisk" : "",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "unno", params);
        },
      },
      {
        field: "temperature",
        headerName: t("temperature"),
        headerClass: reeferDangerousCargo ? "header-with-asterisk" : "",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "temperature", params);
        },
      },
      {
        field: "oogTop",
        headerName: t("oogTop"),
        headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogTop", params);
        },
      },
      {
        field: "oogLeft",
        headerName: t("oogLeft"),
        headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogLeft", params);
        },
      },
      {
        field: "oogRight",
        headerName: t("oogRight"),
        headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogRight", params);
        },
      },
      {
        field: "oogBack",
        headerName: t("oogBack"),
        headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogBack", params);
        },
      },
      {
        field: "oogFront",
        headerName: t("oogFront"),
        headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oogFront", params);
        },
      },
      {
        field: "cusCD",
        headerName: t("CusID"),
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
        field: "isLocal",
        headerClass: "header-with-asterisk",
        headerName: t("isLocal"),
        editable: true,
        filter: true,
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
        field: "transistCD",
        headerName: t("transistCD"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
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
      rowOptions,
      duplicateCusIDs,
      ownerOptions,
      hangNoiNgoaiOptions,
      podOptions,
      portCDOptions,
      fPodOptions,
      cargoOptions,
      transitMode,
      modeOptions,
      methodOptions,
      fe,
      isLoadingOwnerOptions,
      handleOwnerScroll,
      oprOptions,
      stateMode,
      duplicateVPos,
      itemErrorCellStyle,
      reeferDangerousCargo,
      oogCargo,
      odCargo,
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
  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    // Kiểm tra cả editedRows và changedValues để đảm bảo có thay đổi thực sự
    if (editedRows.length > 0 || changedValues.length > 0) {
      // Lưu changedValues hiện tại trước khi clear
      const currentChangedValues = [...changedValues];
      // Clear changedValues ngay lập tức để tránh gọi API update không mong muốn
      setChangedValues([]);
      setIsJustSaved(true);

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
      console.log("Edited Rows:", editedRows);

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
        setLoading(true); // Set loading state before save operations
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
        let hasAddErrors = false;
        let hasUpdateErrors = false;
        let addErrorCount = 0;
        let updateErrorCount = 0;

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          const newEntries = newRows.map((row) => {
            const filteredRow = Object.fromEntries(
              Object.entries(row).filter(([, value]) => value !== null)
            ) as dtoAddSoDoHamHang;
            return filteredRow;
          });
          const data = {
            containers: newEntries as dtoAddSoDoHamHang[],
          };
          const erro = await addListCntrDetailsExport(data);
          if (erro.data.length > 0) {
            hasAddErrors = true;
            addErrorCount = erro.data.length;
            console.log("Errors from addListCntrDetailsExport:", erro.data);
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
            showSuccess(mes("success.rowsAdded", { count: newEntries.length }));
          }
        }

        // Xử lý cập nhật các hàng đã có
        if (currentChangedValues.length > 0) {
          const updatedEntries = currentChangedValues.map((row: any) => {
            // Create update object with ID included
            return {
              cntrDetailId: row.id,
              shipKey: selectedShipKey?.shipKey || "",
              ...row.data,
            };
          });

          const data = {
            containers: updatedEntries as dtoCntrDetails[],
          };
          const erro = await updateCntrDetailsExport(data as dtoCntrDetails);
          if (erro.data.length > 0) {
            hasUpdateErrors = true;
            updateErrorCount = erro.data.length;
            console.log("Errors from updateCntrDetailsExport:", erro.data);
            // Update rowData to mark rows with errors
            setRowData((prevRowData) =>
              prevRowData.map((row) => {
                const errorItem = erro.data.find(
                  (errItem: any) => errItem.cntrDetailId === row.id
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
                  (errItem: any) => errItem.cntrDetailId === row.id
                );
                return isInErrorData;
              })
            );
          } else {
            showSuccess(
              mes("success.customersUpdated", {
                count: currentChangedValues.length,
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

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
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
        // changedValues đã được clear ở đầu function
        setIsJustSaved(false); // Reset flag sau khi lưu thành công
        fetchDataCus();
        store.dispatch(clearAllItemErrors());
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(errorMessage);
        setLoading(false); // Make sure to reset loading on error
        setIsJustSaved(false); // Reset flag khi có lỗi
      }
      // No finally block needed here since fetchDataCus will reset loading
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    editedRows,
    rowData,
    validateRowData,
    duplicateVPos,
    itemErrorsFromRedux,
    mes,
    fetchDataCus,
    duplicateCusIDs,
    selectedShipKey?.shipKey,
    t,
    isJustSaved,
  ]);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoAddSoDoHamHang[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
            shipKey: selectedShipKey?.shipKey || "",
            shipCD: selectedShipKey?.shipCD || "",
            shipYear: selectedShipKey?.shipYear || 0,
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
            cCangXD: "",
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
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [
      mes,
      selectedShipKey?.shipKey,
      selectedShipKey?.etb,
      selectedShipKey?.shipCD,
      selectedShipKey?.shipVoy,
      selectedShipKey?.shipYear,
    ]
  );

  // Xóa từng hàng dựa trên id
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        setLoading(true); // Set loading state before delete operations
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteListCntrDetailsExport(data.id);
            // fetchDataCus();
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
        fetchDataCus();
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
        setLoading(false); // Make sure to reset loading on error
      }
      // No finally block needed here since fetchDataCus will reset loading
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, fetchDataCus]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData,
    (newData) => {
      console.log("New Data from Paste:", newData);

      // Kiểm tra xem có vừa lưu thành công không
      if (isJustSaved) {
        return;
      }

      // Convert string boolean values to actual booleans
      const processedData = newData.map((item) => {
        const processedItem = { ...item };

        // Check for boolean fields based on columnDefs
        columnDefs.forEach((col) => {
          const field = col.field as string;
          if (field && processedItem[field] !== undefined) {
            // Handle known boolean fields explicitly
            if (field === "vgm") {
              if (typeof processedItem[field] === "string") {
                processedItem[field] =
                  processedItem[field]?.toString().toLowerCase() === "true" ||
                  processedItem[field] === "1";
              }
            }
          }
        });

        return processedItem;
      });
      console.log("processedData", processedData);

      // Kiểm tra hợp lệ vPos và localSztp hàng loạt
      const errors = validateVPosAndLocalSztpBatch(processedData);
      errors.forEach(({ key, error }) => {
        store.dispatch(
          addItemError({
            itemId: key,
            error: { field: "vPos", message: error },
          })
        );
      });

      if (errors.length > 0) {
        errors.forEach(({ key, error }) => {
          showWarning(`Dòng có key: ${key}: ${error}`);
        });
      }

      const processedDataWithError = processedData.map((row) => {
        const key = row.unitKey || row.id || "";
        const foundError = errors.find((e) => e.key === key);
        if (foundError) {
          return {
            ...row,
            isError: true,
            isSaved: false,
            errorMessages: foundError.error,
          };
        } else {
          return {
            ...row,
            isError: false,
            isSaved: true,
            errorMessages: undefined,
          };
        }
      });
      setRowData(processedDataWithError);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        processedData.forEach((newItem) => {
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
      // Kiểm tra xem có vừa lưu thành công không
      if (isJustSaved) {
        return;
      }

      // Apply the same boolean conversion to changes
      const processedChanges = changes.map((change) => {
        if (!change.id || !change.data) return change;

        const processedData = { ...change.data };
        // Handle known boolean fields
        if ("vgm" in processedData && typeof processedData.vgm === "string") {
          processedData.vgm =
            processedData.vgm?.toString().toLowerCase() === "true" ||
            processedData.vgm === "1";
        }

        return { ...change, data: processedData };
      });

      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        processedChanges.forEach((newChange) => {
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
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.redrawRows();
    }
  }, [
    duplicateCusIDs,
    rowData,
    editedRows,
    changedValues,
    isJustSaved,
    validateRowData,
    mes,
    fetchDataCus,
  ]);

  useEffect(() => {
    // Apply custom CSS for tooltips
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

  const handleGenerateTemplate = () => {
    generateExcelTemplate(
      columnDefs,
      "so-do-ham-hang-template",
      foreignKeyMappings
    );
  };

  const foreignKeyMappings = [
    {
      field: "oprCD",
      options: oprOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
    },
    {
      field: "localSztp",
      options: localSztpOptions.map((item) => ({
        label: item.localSztp,
        value: item.localSztp,
      })),
    },
    {
      field: "cmStatus",
      options: stateMode,
    },
    {
      field: "status",
      options: fe,
    },
    {
      field: "cCangXD",
      options: portCDOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
    },
    {
      field: "pod",
      options: podOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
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
      field: "cusCD",
      options: ownerOptions,
    },
    {
      field: "isLocal",
      options: hangNoiNgoaiOptions,
    },
    {
      field: "transistCD",
      options: transitMode,
    },
  ];

  // Utility function để normalize data types
  const normalizeDataTypes = (item: Partial<dtoAddSoDoHamHang>) => {
    // Danh sách các fields là string hoặc undefined
    const stringFields = [
      "vPos",
      "blNo",
      "cntrNo",
      "oprCD",
      "localSztp",
      "isoSztp",
      "cmStatus",
      "status",
      "cmdWeight",
      "sealNo",
      "sealNo1",
      "cCangXD",
      "pod",
      "fpod",
      "note",
      "cjModeCD",
      "dMethodCD",
      "cargoTypeCD",
      "class",
      "unno",
      "temperature",
      "oogTop",
      "oogLeft",
      "oogRight",
      "oogBack",
      "oogFront",
      "cusCD",
      "isLocal",
      "transistCD",
      "terminalCD",
    ];

    const normalizedData: Partial<dtoAddSoDoHamHang> = { ...item };
    stringFields.forEach((field) => {
      const value = item[field as keyof dtoAddSoDoHamHang];
      if (value === undefined || value === null || value === "") {
        normalizedData[field as keyof dtoAddSoDoHamHang] = undefined;
      } else {
        normalizedData[field as keyof dtoAddSoDoHamHang] = String(value) as any;
      }
    });

    // Handle boolean field (vgm)
    const vgmValue = item.vgm as any; // Type assertion để tránh lỗi type checking
    if (vgmValue === undefined || vgmValue === null || vgmValue === "") {
      normalizedData.vgm = undefined;
    } else if (typeof vgmValue === "boolean") {
      normalizedData.vgm = vgmValue;
    } else if (typeof vgmValue === "string") {
      normalizedData.vgm =
        vgmValue.toLowerCase() === "true" || vgmValue === "1";
    } else {
      normalizedData.vgm = Boolean(vgmValue);
    }

    return normalizedData;
  };

  const handleImportData = async (data: Partial<dtoAddSoDoHamHang>[]) => {
    setLoading(true);
    let dataMes: MesError[] = [];
    const batchSize = 100;

    try {
      console.log("Importing data:", data);
      const dataWithShipKey = data.map((item) => ({
        ...normalizeDataTypes(item),
        shipKey: selectedShipKey?.shipKey,
        shipCD: selectedShipKey?.shipCD,
        shipYear: selectedShipKey?.shipYear,
        shipVoy: selectedShipKey?.shipVoy,
        etb: selectedShipKey?.etb,
        unitKey: item.unitKey || `${Date.now()}_${Math.random()}`,
      }));

      // Chia dữ liệu thành các batch
      const batches = [];
      for (let i = 0; i < dataWithShipKey.length; i += batchSize) {
        batches.push(dataWithShipKey.slice(i, i + batchSize));
      }

      showInfo(`Đang trong quá trình lưu dữ liệu, vui lòng đợi ....`);

      // Xử lý tất cả batch song song
      const batchPromises = batches.map(async (batch, batchIndex) => {
        try {
          // Validate vPos và localSztp cho batch này
          const validationData = batch.map((item) => ({
            cmdWeight: item.cmdWeight,
            vPos: String(item.vPos || ""), // Đảm bảo vPos là string
            localSztp: item.localSztp ?? undefined,
            unitKey: item.unitKey,
          }));

          const validationErrors =
            validateVPosAndLocalSztpBatch(validationData);

          let batchErrors: MesError[] = [];
          if (validationErrors.length > 0) {
            batchErrors = validationErrors.map((erro: any) => ({
              unitKey: erro.key,
              field: "vPos",
              mes: erro.error,
            }));
          }

          // Nếu có lỗi validation, không call API
          if (batchErrors.length > 0) {
            return {
              batchIndex,
              success: false,
              errors: batchErrors,
              processedCount: batch.length,
            };
          }

          // Nếu không có lỗi validation, call API để thêm dữ liệu
          const filteredBatch = batch.map((item) => {
            const filteredRow = Object.fromEntries(
              Object.entries(item).filter(([, value]) => value !== null)
            );
            return filteredRow as unknown as dtoAddSoDoHamHang;
          });

          const data = {
            containers: filteredBatch as dtoAddSoDoHamHang[],
          };

          const res = await addListCntrDetailsExport(data);

          if (res.data.length > 0) {
            // Có lỗi từ API
            batchErrors = res.data.map((erro: any) => ({
              unitKey: erro.unitKey,
              field: "cntrNo",
              mes: erro.message,
            }));
          }

          return {
            batchIndex,
            success: res.data.length === 0,
            errors: batchErrors,
            processedCount: batch.length,
          };
        } catch (batchError: any) {
          console.error(`Lỗi khi xử lý batch ${batchIndex + 1}:`, batchError);
          // Tạo lỗi cho tất cả records trong batch này
          const batchErrors = batch.map((item, index) => ({
            unitKey: item.unitKey || `batch_${batchIndex}_${index}`,
            field: "cntrNo",
            mes:
              batchError.response?.data?.message ||
              batchError.message ||
              "Lỗi không xác định",
          }));

          return {
            batchIndex,
            success: false,
            errors: batchErrors,
            processedCount: batch.length,
          };
        }
      });

      // Chờ tất cả batch hoàn thành
      const batchResults = await Promise.all(batchPromises);

      // Tổng hợp kết quả
      batchResults.forEach((result) => {
        dataMes = [...dataMes, ...result.errors];
      });

      const successfulBatches = batchResults.filter((r) => r.success).length;
      showInfo(
        `Đã hoàn thành ${successfulBatches}/${batches.length} batch(s) thành công`
      );

      const successCount = data.length - dataMes.length;
      if (successCount > 0) {
        showSuccess(
          `Đã import thành công ${successCount}/${data.length} records`
        );
        isActionRef.current = "action";
        // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        fetchDataCus();
        form.resetFields();
        store.dispatch(clearAllItemErrors());
      }

      if (dataMes.length > 0) {
        showWarning(`Có ${dataMes.length} records gặp lỗi khi import`);
      }
    } catch (error: any) {
      console.error("Lỗi tổng quát khi import:", error);
      showError(
        error.response?.data?.message ||
          error.message ||
          "Lỗi không xác định khi import dữ liệu"
      );
    } finally {
      setLoading(false);
    }
    return dataMes;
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
      <ImportExcel<dtoAddSoDoHamHang>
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
        layoutType={3}
        content1={
          <Form form={form} onFinish={onFinish}>
            <Row gutter={[12, 16]}>
              {" "}
              <Col
                className="gutter-row"
                xs={12}
                sm={12}
                md={12}
                lg={5}
                style={{ marginBottom: "8px" }}
              >
                <InputShip onSelectShip={handleSelectShip} />
              </Col>
              <Col
                className="gutter-row"
                xs={12}
                sm={12}
                md={12}
                lg={5}
                style={{ marginBottom: "8px" }}
              >
                <Form.Item style={{ height: 0 }} name="oprCD">
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("kt")}`}
                  />
                </Form.Item>
              </Col>
              <Col
                className="gutter-row"
                xs={12}
                sm={12}
                md={12}
                lg={4}
                style={{ marginBottom: "8px" }}
              >
                <Form.Item style={{ height: 0 }} name="cargoTypeCD">
                  <CcargoTypeSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("protype")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" xs={12} sm={12} md={12} lg={4}>
                <Form.Item style={{ height: 0 }} name="fpol">
                  <CportFpodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("target")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" xs={12} sm={12} md={12} lg={4}>
                <Form.Item style={{ height: 0 }} name="dMethodCD">
                  <DeliveryMethodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("method")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" xs={12} sm={12} md={12} lg={2}>
                <Button
                  className="btn-query"
                  // htmlType="submit"
                  onClick={() => {
                    setLoading(true);
                    form.submit();
                  }}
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
                    overflow: "hidden",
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
            <AgGridComponent
              loading={loading}
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={14}
              showSearch={true}
              showExportExcel={true}
              exportFileName={
                selectedShipData
                  ? `SDHH-${selectedShipData.shipCD}-${selectedShipData.vessel?.shipName}-${selectedShipData.imVoy}-${selectedShipData.exVoy}`
                  : "Mẫu-sổ-đồ-hàng-hóa"
              }
              importComponent={importExcelComponent}
              // pagination={true}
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
                showAddRowsModal: true,
                modalInitialCount: 1,
                onModalOk: handleModalOk,
              }}
              onFillChanges={(changes) => {
                // Xử lý các thay đổi từ drag and drop operations
                console.log("Fill changes:", changes);

                // Kiểm tra xem có vừa lưu thành công không
                if (isJustSaved) {
                  return;
                }

                // Cập nhật changedValues
                setChangedValues((prevChangedValues) => {
                  const updatedChanges = [...prevChangedValues];

                  changes.forEach((change) => {
                    if (!change.id || !change.data) return;

                    const existingIndex = updatedChanges.findIndex(
                      (item) => item.id === change.id
                    );

                    if (existingIndex !== -1) {
                      updatedChanges[existingIndex] = {
                        ...updatedChanges[existingIndex],
                        data: {
                          ...updatedChanges[existingIndex].data,
                          ...change.data,
                        },
                      };
                    } else {
                      updatedChanges.push(change);
                    }
                  });

                  return updatedChanges;
                });

                // Cập nhật editedRows
                setEditedRows((prevEditedRows) => {
                  const updatedRows = [...prevEditedRows];

                  changes.forEach((change) => {
                    if (!change.id || !change.data) return;

                    const existingIndex = updatedRows.findIndex(
                      (row) => getItemId(row) === change.id
                    );

                    if (existingIndex !== -1) {
                      updatedRows[existingIndex] = {
                        ...updatedRows[existingIndex],
                        ...change.data,
                      };
                    } else {
                      // Tìm row data từ rowData
                      const foundRow = rowData.find(
                        (row: any) => getItemId(row) === change.id
                      );
                      if (foundRow) {
                        updatedRows.push({
                          ...foundRow,
                          ...change.data,
                        });
                      }
                    }
                  });

                  return updatedRows;
                });

                // Thực hiện validation cho các thay đổi
                changes.forEach((change) => {
                  if (!change.id || !change.data) return;

                  const foundRow = rowData.find(
                    (row: any) => getItemId(row) === change.id
                  );
                  if (foundRow) {
                    const updatedRow = { ...foundRow, ...change.data };

                    // Validate vPos và localSztp nếu có thay đổi
                    if (change.data.vPos || change.data.localSztp) {
                      const validationData = [
                        {
                          vPos: String(
                            change.data.vPos || updatedRow.vPos || ""
                          ),
                          localSztp:
                            change.data.localSztp || updatedRow.localSztp,
                          unitKey: updatedRow.unitKey,
                          id: updatedRow.id,
                        },
                      ];

                      const errors =
                        validateVPosAndLocalSztpBatch(validationData);
                      errors.forEach(({ key, error }) => {
                        const itemId = getItemId(updatedRow);
                        store.dispatch(
                          addItemError({
                            itemId,
                            error: { field: "vPos", message: error },
                          })
                        );
                      });

                      if (errors.length > 0) {
                        errors.forEach(({ key, error }) => {
                          showWarning(`Dòng có key: ${key}: ${error}`);
                        });
                      }
                    }

                    // Validate các trường khác nếu cần
                    Object.keys(change.data).forEach((field) => {
                      if (field !== "vPos" && field !== "localSztp") {
                        validateField(
                          t(field),
                          change.data[field],
                          true,
                          field,
                          "string",
                          getItemId(updatedRow),
                          mes
                        );
                      }
                    });
                  }
                });
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default StowageBayPlan;
