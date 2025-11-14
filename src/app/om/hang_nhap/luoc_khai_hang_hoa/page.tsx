/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
// import CAccountSelect from "@/components/basicUI/CapiSelect/AccountSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { useSelectData } from "@/hooks/useSelectData";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { hangNoiNgoaiOptions } from "@/model/enumDropdown";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  createListContainerExport,
  deleteLkhh,
  getLkhh,
  updateListContainerExportLkhh,
} from "@/services/om/api";
import {
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Form } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import Filter from "./_components/Filter/Filter";
import { getProductManifestColumns } from "./_components/Table/ProductManifestColumn";
import { useImportExport } from "./_hooks/useImportExport";
import "./index.scss";
import { ProductManifestGrid } from "./_components/Table/ProductManifestGrid";
import { useValidation } from "./_hooks/useValidation";
interface BoardCastChannelNew {
  quickSearch: string; // Define the type of your bookingAssignItems here
}

const ProductManifest: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ProductManifest");
  const gridRef = useRef<AgGridReact>(null);
  const isActionRef = useRef("");
  const {
    cargoOptions,
    commodityOptions,
    deliveryMethodOptions,
    ownerOptions,
    terminalOptions,
    transitModeOptions,
  } = useSelectData({
    fetchCargoType: true,
    fetchCMD: true,
    fetchDeliveryMethod: true,
    fetchOwner: true,
    fetchTeminal: true,
    fetchTransitMode: true,
  });

  // State
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [selectedShipData, setSelectedShipData] = useState<any>(null);
  const [form] = Form.useForm();
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 1000;
  const [total, setTotal] = useState(0);
  const [params, setParams] = useState<string | undefined>(undefined);
  const [isJustSaved, setIsJustSaved] = useState(false); // Flag để track trạng thái vừa lưu
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp
  const [modeOptions] = useState([
    { value: "NTAU", label: t("inboundVoyage") },
    { value: "NGTH", label: t("directImport") },
  ]);
  const [cntrClassOptions] = useState([
    { value: null, label: "" },
    { value: "1", label: t("import") },
    { value: "2", label: t("importStorage") },
  ]);

  interface FormValues {
    shipKey: string;
    blNo?: string;
    fpod?: string;
  }
  const [loading, setLoading] = useState<boolean>(false);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);

  const fetchDataCus = useCallback(
    async (
      currentPage: number,
      pageSize: number,
      params?: string,
      selectedShipKey?: string,
      blNo?: string,
      fpod?: string,
      isLoadMore: boolean = false // Thêm parameter để phân biệt load more
    ) => {
      if (!selectedShipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      setLoading(true);
      let offset = currentPage - 1;
      if (offset <= 0) {
        offset = 0;
      } else {
        offset = (currentPage - 1) * pageSize;
      }
      try {
        const searchFilter: any = [
          { key: "limit", type: "=", value: pageSize },
          { key: "offset", type: "=", value: offset },
        ];
        if (selectedShipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: selectedShipKey,
          });
        if (blNo)
          searchFilter.push({
            key: "blNo",
            type: FilterOperationType.IContains,
            value: blNo,
          });
        if (fpod)
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.IContains,
            value: fpod,
          });
        const res = await getLkhh(searchFilter, params);
        const allData = res.data.data;
        setTotal(res.data.count);
        const oprCd = await getOPRShipKey(selectedShipKey);
        setOprOptions(oprCd.data.data);
        const portCd = await getPORTTableByShipKey(selectedShipKey, "POL", "1");
        setPortCDOptions(portCd.data.data);
        const pod = await await getPORTTableByShipKey(
          selectedShipKey,
          "POD",
          "1"
        );
        setPodOptions(pod.data.data);
        const fpol = await getPORTTableByShipKey(selectedShipKey, "FPOD", "1");
        setFPodOptions(fpol.data.data);

        // Tính toán quantity dựa trên blNo
        const blNoCounts: Record<string, number> = {};

        // Nếu là load more, cần tính quantity dựa trên cả dữ liệu cũ và mới
        if (isLoadMore) {
          // Lấy tất cả blNo từ dữ liệu hiện tại
          const existingBlNos = new Set<string>();
          setRowData((prevData) => {
            prevData.forEach((item: dtoMnfLd) => {
              if (item.blNo) {
                blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
                existingBlNos.add(item.blNo);
              }
            });
            return prevData;
          });

          // Thêm count từ dữ liệu mới
          allData.forEach((item: dtoMnfLd) => {
            if (item.blNo) {
              blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
            }
          });
        } else {
          // Nếu không phải load more, tính như bình thường
          allData.forEach((item: dtoMnfLd) => {
            if (item.blNo) {
              blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
            }
          });
        }

        // Map data to include quantity based on blNo counts
        const data = allData.map((item: dtoMnfLd) => ({
          ...item,
          quantity: item.blNo ? blNoCounts[item.blNo] : 0,
        }));

        // Nếu là load more thì append dữ liệu, nếu không thì thay thế
        if (isLoadMore) {
          setRowData((prevData) => {
            // Cập nhật lại quantity cho dữ liệu cũ với blNo counts mới
            const updatedPrevData = prevData.map((item) => ({
              ...item,
              quantity: item.blNo ? blNoCounts[item.blNo] : 0,
            }));
            return [...updatedPrevData, ...data];
          });
        } else {
          setRowData(data);
        }
        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
        // Chỉ clear state khi không phải action (tránh race condition)
        if (isActionRef.current !== "action") {
          setEditedRows([]);
          setDuplicateCusIDs([]);
          setChangedValues([]);
        }
      } catch (error: any) {
        showError(error.response.data || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    },
    [mes]
  );
  const handleLoadMore = async (nextPage: number, pageSize: number) => {
    setLoading(true);
    try {
      await fetchDataCus(
        nextPage,
        pageSize,
        params,
        selectedShipKey,
        form.getFieldValue("blNo"),
        form.getFieldValue("fpod"),
        true // Đánh dấu đây là load more
      );

      setCurrentPage(nextPage);
    } catch (error) {
      console.error("Lỗi khi load thêm dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormFinish = useCallback(
    (values: FormValues) => {
      isActionRef.current = "";
      setCurrentPage(1); // Reset về trang 1 khi search mới
      fetchDataCus(
        1,
        defaultPageSize,
        undefined,
        values.shipKey,
        values.blNo,
        values.fpod,
        false
      );
    },
    [fetchDataCus]
  );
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

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
        { field: "cntrNo", label: t("containerNumber") },
        { field: "isLocal", label: t("isLocal") },
        { field: "cargoTypeCD", label: t("cargoTypeCD") },
        { field: "oprCD", label: t("operator") },
        { field: "localSztp", label: t("size") },
        { field: "dMethodCD", label: t("dMethodCD") },
        { field: "transistCD", label: t("transistCD") },
        { field: "status", label: t("feType") },
        { field: "cjModeCD", label: t("cjModeCD") },
        { field: "cmdWeight", label: t("cargoWeight") },
      ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });

      if (data.status === "F") {
        const requiredFields: Array<{ field: keyof dtoMnfLd; label: string }> =
          [
            { field: "sealNo", label: t("sealNumber") },
            { field: "blNo", label: t("blNumber") },
            { field: "cmdWeight", label: t("cargoWeight") },
          ];
        requiredFields.forEach(({ field, label }) => {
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
      if (data.cargoTypeCD === "DG") {
        const dangerousFields: Array<{ field: keyof dtoMnfLd; label: string }> =
          [
            { field: "class", label: t("class") },
            { field: "unno", label: t("unno") },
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
      } else if (data.cargoTypeCD === "DR") {
        const dangerousFields: Array<{ field: keyof dtoMnfLd; label: string }> =
          [
            { field: "class", label: t("class") },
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
      } else {
        ["class", "unno", "temperature"].forEach((field) => {
          validateField(
            t(field),
            data[field as keyof dtoMnfLd],
            false,
            field,
            "string",
            itemId,
            mes
          );
        });
      }

      if (
        data.cargoTypeCD?.includes("OG") ||
        data.cargoTypeCD?.includes("OO")
      ) {
        const oogFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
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
              mes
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
              data[field as keyof dtoMnfLd],
              false,
              field,
              "string",
              itemId,
              mes
            );
          }
        );
      }

      if (data.cargoTypeCD === "OD") {
        const odFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
          { field: "class", label: t("class") },
          { field: "unno", label: t("unno") },
          { field: "oogLeft", label: t("oogLeft") },
          { field: "oogTop", label: t("oogTop") },
          { field: "oogRight", label: t("oogRight") },
          { field: "oogBack", label: t("oogBack") },
          { field: "oogFront", label: t("oogFront") },
        ];

        odFields.forEach(({ field, label }) => {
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
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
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
      console.log("Updated row data:", id);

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
      const { newValue, node } = event;
      const fieldName: any = event.colDef.field;
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );

      if (fieldName === "cargoTypeCD" && event.oldValue !== newValue) {
        store.dispatch(clearAllItemErrors());
        validateRowData(event.data);
      }

      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null;

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, id, {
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
            showWarning(t("localSztpNotExist"));
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowDataAndTrackChanges(itemId, id, { isoSztp });
        } catch (error) {
          console.error("Error validating localSztp:", error);
          showError(t("errorValidateInternalSize"));
        }
      }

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
    [
      mes,
      validateRowData,
      fetchFilteredLocalSZPTOptions,
      updateRowDataAndTrackChanges,
      t,
      isJustSaved,
      rowData,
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

  const [dangerousCargo, setDangerousCargo] = useState(false);
  useEffect(() => {
    const hasDangerous = rowData.some((row) => row.cargoTypeCD === "DG");
    setDangerousCargo(hasDangerous);
  }, [rowData]);

  const [oogCargo, setOogCargo] = useState(false);
  useEffect(() => {
    const hasOog = rowData.some(
      (row) =>
        row.cargoTypeCD?.includes("OG") || row.cargoTypeCD?.includes("OO")
    );
    setOogCargo(hasOog);
  }, [rowData]);

  const [odCargo, setOdCargo] = useState(false);
  useEffect(() => {
    const hasOd = rowData.some((row) => row.cargoTypeCD === "OD");
    setOdCargo(hasOd);
  }, [rowData]);
  // Uppercase value setter for container number
  const uppercase = useCallback((params: any) => {
    if (params.newValue) {
      params.data[params.colDef.field] = params.newValue.toUpperCase();
      return true;
    }
    return false;
  }, []);

  // Column Definitions
  const columnDefs = useMemo(
    () =>
      getProductManifestColumns({
        t,
        itemErrorCellStyle,
        getItemId,
        oprOptions,
        portCDOptions,
        podOptions,
        fPodOptions,
        modeOptions: modeOptions as any,
        deliveryMethodOptions: deliveryMethodOptions as any,
        ownerOptions: ownerOptions as any,
        cargoOptions: cargoOptions as any,
        commodityOptions: commodityOptions as any,
        cntrClassOptions: cntrClassOptions as any,
        hangNoiNgoaiOptions: [
          { value: "N", label: t("domestic") },
          { value: "NG", label: t("foreign") },
        ],
        transitModeOptions: transitModeOptions as any,
        terminalOptions: terminalOptions as any,
        rowOptions: rowOptions as any,
        reeferDangerousCargo,
        dangerousCargo,
        oogCargo,
        odCargo,
        uppercase,
      }),
    [
      t,
      itemErrorCellStyle,
      oprOptions,
      portCDOptions,
      podOptions,
      fPodOptions,
      modeOptions,
      deliveryMethodOptions,
      ownerOptions,
      cargoOptions,
      commodityOptions,
      cntrClassOptions,
      transitModeOptions,
      terminalOptions,
      rowOptions,
      reeferDangerousCargo,
      dangerousCargo,
      oogCargo,
      odCargo,
      uppercase,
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
  }, [
    duplicateCusIDs,
    rowData,
    editedRows,
    changedValues,
    currentPage,
    defaultPageSize,
    params,
    selectedShipKey,
    validateRowData,
    mes,
    fetchDataCus,
  ]);
  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);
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
      // Bước 3: Phân loại các hàng cần thêm mới và các hàng cần cập nhật
      const updatedRowIds = new Set<string>();
      //newRows nếu có thuộc t unique thì sẽ là hàng mới
      const newRows = editedRows.filter((row) => row.unitKey !== undefined);

      const updatedRows = editedRows.filter((row) => {
        if (row.id) {
          // Chỉ lấy những row có id nằm trong changedValues
          const isInChangedValues = changedValues.some(
            (change) => change.id === row.id
          );
          if (isInChangedValues) {
            updatedRowIds.add(row.id);
            return true;
          }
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

        if (newRows.length > 0) {
          // Bước 5: Thực hiện thêm các hàng mới
          // Lọc ra các hàng có dữ liệu thực sự (không phải toàn null/empty)
          const validNewRows = newRows.filter((row) => {
            const hasData = Object.values(row).some(
              (value) => value !== null && value !== undefined && value !== ""
            );
            return hasData;
          });

          if (validNewRows.length > 0) {
            const newEntries = validNewRows.map((row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([, value]) => value !== null)
              ) as dtoMnfLd;
              return filteredRow;
            });
            const erro = await createListContainerExport(newEntries);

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
              showSuccess(
                mes("success.rowsAdded", { count: newEntries.length })
              );
              // Clear changedValues sau khi add thành công để tránh gọi API update không cần thiết
              setChangedValues([]);
            }
          }
        }

        // Bước 6: Thực hiện cập nhật các hàng đã có (chỉ khi còn currentChangedValues và có dữ liệu thực sự)
        if (currentChangedValues.length > 0) {
          // Lọc ra các changes có dữ liệu thực sự
          const validChanges = currentChangedValues.filter((change) => {
            return (
              change.id && change.data && Object.keys(change.data).length > 0
            );
          });

          if (validChanges.length > 0) {
            const updatedEntries = validChanges.map((row: any) => {
              // Create update object with ID included
              return {
                mnfLdId: row.id,
                ...row.data,
              };
            });
            const erro = await updateListContainerExportLkhh(updatedEntries);
            if (erro.data.length > 0) {
              hasUpdateErrors = true;
              updateErrorCount = erro.data.length;
              console.log("Errors from updateCntrDetailsExport:", erro.data);
              // Update rowData to mark rows with errors
              setRowData((prevRowData) =>
                prevRowData.map((row) => {
                  const errorItem = erro.data.find(
                    (errItem: any) => errItem.mnfLdId === row.id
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
                    (errItem: any) => errItem.mnfLdId === row.id
                  );
                  return isInErrorData;
                })
              );
            } else {
              showSuccess(
                mes("success.customersUpdated", { count: validChanges.length })
              );
            }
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
        // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID TRƯỚC KHI fetch
        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        store.dispatch(clearAllItemErrors());
        form.resetFields();

        // Đảm bảo clear hoàn toàn các trạng thái tracking để tránh gọi API update không mong muốn
        setIsJustSaved(true); // Set flag để ngăn chặn việc thêm vào changedValues
        setTimeout(() => {
          setEditedRows([]);
          setChangedValues([]);
          setIsJustSaved(false); // Reset flag sau khi clear xong
        }, 100);

        // Chỉ fetch khi có selectedShipKey
        if (selectedShipKey) {
          fetchDataCus(currentPage, defaultPageSize, params, selectedShipKey);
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
    rowData,
    validateRowData,
    mes,
    changedValues,
    duplicateCusIDs,
    currentPage,
    defaultPageSize,
  ]);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: dtoMnfLd[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
            shipKey: selectedShipKey,
            quantity: 0,
            blNo: null,
            cntrNo: "",
            oprCD: null,
            localSztp: null,
            isoSztp: null,
            status: null,
            cmdWeight: null,
            vgm: false,
            wgtGrp: null,
            sealNo: null,
            sealNo2: null,
            cCangXD: null,
            pod: null,
            fpod: null,
            cjModeCD: "",
            dMethodCD: "",
            cusCD: null,
            cargoTypeCD: "",
            cmdCD: null,
            class: null,
            unno: null,
            temperature: null,
            vent: "",
            ventUnit: null,
            cntrClass: "1",
            isLocal: "",
            note: null,
            oogTop: null,
            oogLeft: null,
            oogRight: null,
            oogBack: null,
            oogFront: null,
            term: null,
            sttMnf: null,
            transistCD: "",
            terminalCD: "",
            hInsCD: "",
          });
        }
        setRowData((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, selectedShipKey]
  );

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    // setLoading(true);
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteLkhh(data.id);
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
    // setLoading(false);
  }, [rowData, mes]);
  const { handleFillChanges: fillChangesHandler } = usePasteHandler(
    () => rowData,
    (newData) => {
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

      setRowData(processedData);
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
        // Kiểm tra xem có vừa lưu thành công không
        if (isJustSaved) {
          return prevChangedValues;
        }

        const updatedChanges = [...prevChangedValues];

        processedChanges.forEach((newChange) => {
          if (!newChange.id) return;

          // Chỉ thêm vào changedValues cho các dòng đã có id (dòng đã tồn tại)
          // Không thêm cho các dòng mới (chỉ có unitKey)
          const currentRowData = rowData; // Lấy rowData hiện tại
          const targetRow = currentRowData.find(
            (row: any) => getItemId(row) === newChange.id
          );
          if (!targetRow || !targetRow.id) {
            // Đây là dòng mới, không thêm vào changedValues
            return;
          }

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

  const foreignKeyMappings = [
    {
      field: "oprCD",
      options: oprOptions.map((value) =>
        typeof value === "string" ? { label: value, value: value } : value
      ),
    },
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
      options: deliveryMethodOptions,
    },
    {
      field: "cargoTypeCD",
      options: cargoOptions,
    },
    {
      field: "cmdCD",
      options: commodityOptions,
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
      options: transitModeOptions,
    },
    {
      field: "terminalCD",
      options: terminalOptions,
    },
  ];

  const { handleGenerateTemplate, handleImportData } = useImportExport({
    columnDefs,
    selectedShipKey,
    currentPage,
    defaultPageSize,
    params,
    modeOptions: modeOptions as any,
    cntrClassOptions: cntrClassOptions as any,
    cargoOptions: cargoOptions as any,
    commodityOptions: commodityOptions as any,
    deliveryMethodOptions: deliveryMethodOptions as any,
    oprOptions,
    portCDOptions,
    fPodOptions,
    transitModeOptions: transitModeOptions as any,
    terminalOptions: terminalOptions as any,
    hangNoiNgoaiOptions: hangNoiNgoaiOptions,
    fetchDataCus,
    setEditedRows,
    setDuplicateCusIDs,
    setChangedValues,
    setLoading: () => {}, // Loading is managed by useTableData
    form,
  });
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
  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | "",
      paginationSize: number
    ) => {
      setCurrentPage(1); // Reset về trang 1 khi search

      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(
          1, // Bắt đầu từ trang 1
          paginationSize,
          undefined,
          selectedShipKey,
          form.getFieldValue("blNo"),
          form.getFieldValue("fpod"),
          false // Không phải load more
        );
        return;
      }
      const params = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );
      setParams(params);
      fetchDataCus(
        1, // Bắt đầu từ trang 1
        paginationSize,
        params,
        selectedShipKey,
        form.getFieldValue("blNo"),
        form.getFieldValue("fpod"),
        false // Không phải load more
      );
    },
    [selectedShipKey]
  );

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={<Filter form={form} onFinish={handleFormFinish} t={t} />}
        content2={
          <>
            <ProductManifestGrid
              rowData={rowData}
              loading={loading}
              columnDefs={columnDefs}
              total={total}
              currentPage={currentPage}
              defaultPageSize={defaultPageSize}
              rowSelected={rowSelected > 0}
              selectedShipData={selectedShipData}
              gridRef={gridRef}
              importExcelComponent={importExcelComponent}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              onLoadMore={handleLoadMore}
              onQuicksearch={handleQuicksearch}
              fillChangesHandler={fillChangesHandler}
              deleteRow={deleteRow}
              onSave={onSave}
              handleModalOk={handleModalOk}
            />
          </>
        }
      />
    </div>
  );
};

export default ProductManifest;
