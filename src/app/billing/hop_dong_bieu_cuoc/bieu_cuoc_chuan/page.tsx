/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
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
import {
  cntrClassOptionsFull,
  hangNoiNgoaiAllOptions,
} from "@/model/enumDropdown";
import {
  createTariffStandard,
  deleteBieuCuocChuan,
  getBieuCuocChuan,
} from "@/services/billing/api";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import usePasteHandler from "../../../../utils/client/usePasteHandler";

import { dtoBieuCuoc } from "@/model/billing/BieuCuoc";
import Filter from "./Filter";
import "./index.scss";
import { FilterRef, FormValues } from "./indexProp";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
import { Button } from "antd";
import { generateExcelTemplate } from "@/utils/client/importExport/generateExcelTemplate";
import { MesError } from "@/model/error";
import { normalizeDataTypes } from "./utils";

export default function HopDongPage() {
  const filterRef = useRef<FilterRef>(null);
  const [rowData, setRowData] = useState<dtoBieuCuoc[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("mauBieuCuoc");
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [params, setParams] = useState<string | undefined>(undefined);
  const [tariffCodeOptions, setTariffCodeOptions] = useState<
    { label: string; value: string; description?: string }[]
  >([]);

  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);
  const [isAddingRows, setIsAddingRows] = useState<boolean>(false);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [allJobTypeOptions, setAllJobTypeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương thức giao nhận
  const [transitMode, setTransitModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Loại hình
  const [deliveryMode, setDeliveryModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);
  const offsetRef = useRef<number>(0); // Add a ref to track offset between renders
  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setCargoOptions,
          setMethodOptions,
          setTransitModeOptions,
          setDeliveryModeOptions,
          setAllJobTypeOptions,
        },
        offsetRef,
        {
          cargo: true,
          method: true,
          transit: true,
          deliveryMode: true,
          allJobType: true,
        }
      );
      // Ensure a default wildcard option is present for deliveryMode
      setDeliveryModeOptions((prev) => {
        // Avoid duplicating if already present
        const hasWildcard = prev?.some((o) => o?.value === "*");
        if (hasWildcard) return prev;
        return [{ label: "*", value: "*" }, ...(prev || [])];
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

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

  // Replace API call with sample data
  const fetchDataCus = async (
    currentPage: number,
    pageSize: number,
    form: FormValues,
    params?: string
  ) => {
    setLoading(true);
    console.log("params in form", form);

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
      const res = await getBieuCuocChuan(
        searchFilter,
        {
          fromDate:
            form.dateRange && form.dateRange[0]
              ? form.dateRange[0].toISOString()
              : "",
          toDate:
            form.dateRange && form.dateRange[1]
              ? form.dateRange[1].toISOString()
              : "",
          reference: form.reference || "",
        },
        params
      );
      const allData = res.data.data;
      setTotal(res.data.count);
      setRowData(allData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    } finally {
      setLoading(false);
    }
  };
  const onFinish = (values: FormValues) => {
    console.log("Form values on finish:", values);
    fetchDataCus(currentPage, pageSize, values, params);
  };

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const validateRowData = useCallback(
    (data: dtoBieuCuoc): boolean => {
      // Bỏ qua kiểm tra trong lần tải ban đầu hoặc khi đang thêm dòng
      if (isInitialLoad || isAddingRows) {
        return true;
      }

      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{ field: keyof dtoBieuCuoc; label: string }> =
        [
          { field: "tariffCode", label: t("maBieuCuoc") },
          { field: "cntrClassCD", label: t("huongCont") },
          { field: "cargoType", label: t("loaiHang") },
          { field: "jobCode", label: t("loaiCV") },
          { field: "dMethodCD", label: t("ptgn") },
          { field: "transitCode", label: t("loaiHinh") },
          { field: "isLocal", label: t("noiNgoai") },
          { field: "cntrJobType", label: t("phuongAn") },
        ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });

      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === itemId
            ? {
                ...row,
                isError: !isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );

      return isValid;
    },
    [t, mes, isInitialLoad, isAddingRows]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "tariffCode",
        headerClass: "header-with-asterisk",
        headerName: t("maBieuCuoc"),
        editable: true,
        typeColumn: "Select",
        selectOptions: tariffCodeOptions,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tariffCode", params);
        },
      },
      {
        field: "tariffName",
        headerName: t("dienGiai"),
        editable: true,
        valueGetter: (params: any) => {
          const opt = tariffCodeOptions.find(
            (o) => o.value === params.data?.tariffCode
          );
          return (
            opt?.description ??
            (params.data.tariffCode ? params.data.tariffName : null)
          );
        },
      },
      {
        field: "cntrClassCD",
        headerClass: "header-with-asterisk",
        headerName: t("huongCont"),
        editable: true,
        type: "string",
        typeColumn: "Select",
        selectOptions: cntrClassOptionsFull,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrClassCD", params);
        },
      },
      {
        field: "cargoType",
        headerClass: "header-with-asterisk",
        headerName: t("loaiHang"),
        editable: true,
        type: "string",
        typeColumn: "Select",
        selectOptions: cargoOptions,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cargoType", params);
        },
      },
      {
        field: "jobCode",
        headerClass: "header-with-asterisk",
        headerName: t("loaiCV"),
        editable: true,
        type: "string",
        typeColumn: "Select",
        selectOptions: allJobTypeOptions,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "jobCode", params);
        },
      },
      {
        field: "cntrJobType",
        headerClass: "header-with-asterisk",
        headerName: t("phuongAn"),
        editable: true,
        typeColumn: "Select",
        selectOptions: deliveryMode,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrJobType", params);
        },
      },
      {
        field: "dMethodCD",
        headerClass: "header-with-asterisk",
        headerName: t("ptgn"),
        editable: true,
        typeColumn: "Select",
        selectOptions: methodOptions,
        type: "string",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "dMethodCD", params);
        },
      },
      {
        field: "transitCode",
        headerClass: "header-with-asterisk",
        headerName: t("loaiHinh"),
        editable: true,
        typeColumn: "Select",
        selectOptions: transitMode,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "transitCode", params);
        },
      },
      {
        field: "isLocal",
        headerClass: "header-with-asterisk",
        headerName: t("noiNgoai"),
        editable: true,
        typeColumn: "Select",
        selectOptions: hangNoiNgoaiAllOptions,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "isLocal", params);
        },
      },
      {
        field: "currencyCode",
        headerName: t("loaiTien"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [
            t("loaiTienOptions.vnd"),
            t("loaiTienOptions.usd"),
            t("loaiTienOptions.eur"),
          ],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "currencyCode", params);
        },
      },
      {
        field: "f20",
        headerName: t("tien20Full"),
        editable: true,
        type: "number",
        typeColumn: "Number",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "f20", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "f40",
        headerName: t("tien40Full"),
        editable: true,
        type: "number",
        typeColumn: "Number",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "f40", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "f45",
        headerName: t("tien45Full"),
        editable: true,
        type: "number",
        typeColumn: "Number",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "f45", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "e20",
        headerName: t("tien20Empty"),
        editable: true,
        type: "number",
        typeColumn: "Number",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "e20", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "e40",
        headerName: t("tien40Empty"),
        editable: true,
        type: "number",
        typeColumn: "Number",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "e40", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "e45",
        headerName: t("tien45Empty"),
        editable: true,
        type: "number",
        typeColumn: "Number",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "e45", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "nonContainer",
        headerName: t("tienNonCont"),
        editable: true,
        type: "number",
        typeColumn: "Number",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "nonContainer", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "includeVat",
        headerName: t("baoGomThue"),
        editable: true,
        type: "boolean",
        cellStyle: { display: "flex", justifyContent: "center" },
        cellEditor: "agCheckboxCellEditor",
        cellRenderer: "agCheckboxCellRenderer",
      },
      {
        field: "vat",
        headerName: t("vat"),
        editable: true,
        type: "number",
        typeColumn: "Number",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "vat", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return `${params.value}%`;
          }
          return "";
        },
      },
    ],
    [
      t,
      cntrClassOptionsFull,
      cargoOptions,
      allJobTypeOptions,
      deliveryMode,
      methodOptions,
      transitMode,
      hangNoiNgoaiAllOptions,
      itemErrorCellStyle,
      tariffCodeOptions,
    ]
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

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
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
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const itemId = getItemId(event.data);
      const { newValue } = event;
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
      if (fieldName === "tariffCode") {
        const selected = tariffCodeOptions.find((o) => o.value === newValue);
        setRowData((prev) =>
          prev.map((row) =>
            getItemId(row) === itemId
              ? { ...row, tariffName: selected?.description || "" }
              : row
          )
        );
      }
    },
    [rowData, mes, validateField, tariffCodeOptions]
  );

  // !! Step 7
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
    },
    gridRef,
    () => {}
  );

  // !! Step 8
  const onSave = useCallback(async () => {
    const filterData = filterRef.current?.getFormValues();
    if (filterData && rowData.length > 0) {
      const mappedData = {
        fromDate: filterData.dateRange
          ? filterData.dateRange[0].toISOString()
          : "",
        toDate: filterData.dateRange
          ? filterData.dateRange[1].toISOString()
          : "",
        note: filterData.reference || "",
      };
      //map vào row
      const updatedRowData = rowData.map((row) => ({
        ...row,
        ...mappedData,
      }));

      try {
        await createTariffStandard(updatedRowData);
        fetchDataCus(1, defaultPageSize, filterData, undefined);
        setCurrentPage(1);
        setPageSize(defaultPageSize);
        setParams(undefined);
        store.dispatch(clearAllItemErrors());
        showSuccess(mes("success.dataSaved"));
        filterRef.current?.refetch();
      } catch (error: any) {
        console.log("Error saving data:", error);
        console.log("statusCode:", error.response?.data?.statusCode);

        if (error.response?.data?.statusCode === 422) {
          showWarning(
            "Vui lòng nhập đầy đủ và đúng định dạng các trường có dấu *"
          );
        } else {
          showWarning(
            error.response?.data?.message || mes("error.serverInfor")
          );
        }
      }
    }
  }, [rowData]);

  // Handler for adding rows
  const handleModalOk = useCallback(
    (count: number) => {
      const form = filterRef.current?.getFormValues();
      if (!form?.template && !form?.dateRange) {
        showWarning(
          `${t("ngayBatDau")} / ${t("ngayKetThuc")} ${t("required")}`
        );
        return;
      }
      if (count > 0) {
        setIsAddingRows(true);
        setIsInitialLoad(false);

        const newRows: dtoBieuCuoc[] = Array.from(
          { length: count },
          (_, i) => ({
            unitKey: `${Date.now()}_${i}`,
            tariffCode: "",
            tariffName: "",
            dMethodCD: "",
            cntrClassCD: "",
            cargoType: "",
            classCode: "",
            jobKind: "",
            cntrJobType: "",
            jobCode: "",
            currencyCode: "",
            isLocal: "",
            f20: "",
            f40: "",
            f45: "",
            e20: "",
            e40: "",
            e45: "",
            nonContainer: "",
            vat: "",
            fromDate: form?.startDate,
            toDate: form?.endDate,
            note: "",
            includeVat: false,
            transitCode: "",
            terminalCode: "",
          })
        );

        setRowData((prev) => [...newRows, ...prev]);

        // Hiển thị thông báo thành công
        showSuccess(mes("success.rowsAdded", { count }));

        // Đặt lại trạng thái sau khi hoàn tất
        setTimeout(() => {
          setIsAddingRows(false);
        }, 1000);
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, t]
  );

  // !! Step 11
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingDisplayRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteBieuCuocChuan(data.id);
          }

          // Remove from rowData
          const rowDataIndex = remainingDisplayRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (rowDataIndex !== -1) {
            remainingDisplayRows.splice(rowDataIndex, 1);
          }
        }
        setRowData(remainingDisplayRows);
        filterRef.current?.refetch();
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

  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | "",
      paginationSize: number
    ) => {
      const form = filterRef.current?.getFormValues();
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(1, paginationSize, form, undefined);
        return;
      }
      const params = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );
      setParams(params);
      fetchDataCus(1, paginationSize, form, params);
    },
    []
  );
  const foreignKeyMappings = [
    { field: "tariffCode", options: tariffCodeOptions },
    { field: "cargoType", options: cargoOptions },
    { field: "jobCode", options: allJobTypeOptions },
    { field: "dMethodCD", options: methodOptions },
    { field: "transitCode", options: transitMode },
    { field: "isLocal", options: hangNoiNgoaiAllOptions },
    { field: "cntrJobType", options: deliveryMode },
    { field: "cntrClassCD", options: cntrClassOptionsFull },
    {
      field: "currencyCode",
      options: [
        { label: "VND", value: "VND" },
        { label: "USD", value: "USD" },
      ],
    },
  ];
  const handleGenerateTemplate = () => {
    generateExcelTemplate(
      columnDefs,
      "bieu-cuc-chuan-template",
      foreignKeyMappings
    );
  };

  const handleImportData = async (data: Partial<dtoBieuCuoc>[]) => {
    const dataMes: MesError[] = [];
    setLoading(true);
    const batchSize = 100;
    const filterData = filterRef.current?.getFormValues();

    try {
      const dataImport = data.map((item) => ({
        ...normalizeDataTypes(item),
        fromDate: filterData.dateRange
          ? filterData.dateRange[0].toISOString()
          : "",
        toDate: filterData.dateRange
          ? filterData.dateRange[1].toISOString()
          : "",
        note: filterData.reference || "",
        unitKey: item.unitKey || `${Date.now()}_${Math.random()}`,
      }));

      // Chia dữ liệu thành các batch
      const batches = [];
      for (let i = 0; i < dataImport.length; i += batchSize) {
        batches.push(dataImport.slice(i, i + batchSize));
      }
      showInfo(`Đang trong quá trình lưu dữ liệu, vui lòng đợi ....`);
      // Xử lý tất cả batch song song
      batches.map(async (batch, batchIndex) => {
        try {
          // Nếu không có lỗi validation, call API để thêm dữ liệu
          const filteredBatch = batch.map((item) => {
            const filteredRow = Object.fromEntries(
              Object.entries(item).filter(([, value]) => value !== null)
            );
            return filteredRow as unknown as dtoBieuCuoc;
          });
          await createTariffStandard(filteredBatch);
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

      const successCount = data.length - dataMes.length;
      if (successCount > 0) {
        fetchDataCus(1, defaultPageSize, filterData, undefined);
        setCurrentPage(1);
        setPageSize(defaultPageSize);
        setParams(undefined);
        store.dispatch(clearAllItemErrors());
        filterRef.current?.refetch();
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
      <ImportExcel<dtoBieuCuoc>
        columns={columnDefs}
        onImport={handleImportData}
        buttonText="Nhập Excel"
        // uniqueFields={["cntrNo"]}
        foreignKeyMappings={foreignKeyMappings}
        enableCodeLabelParsing={false}
        onBeforeOpen={() => {
          const form = filterRef.current?.getFormValues();
          if (!form?.template && !form?.dateRange) {
            showWarning(
              `${t("ngayBatDau")} / ${t("ngayKetThuc")} ${t("required")}`
            );
            return false;
          }
          return true;
        }}
      />
      <Button onClick={handleGenerateTemplate} style={{ width: "100%" }}>
        Tải mẫu Excel
      </Button>
    </div>
  );

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div>
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Filter
              ref={filterRef}
              onFinish={onFinish}
              onValueData={(tariffCodeOptions) => {
                console.log(
                  "Setting tariff options in parent:",
                  tariffCodeOptions
                );

                setTariffCodeOptions(tariffCodeOptions);
              }}
              onReset={() => {
                setRowData([]);
                setCurrentPage(1);
                setTotal(0);
              }}
            />
          </>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              onQuicksearch={handleQuicksearch}
              onFillChanges={fillChangesHandler}
              gridRef={gridRef}
              maxRowsVisible={11.5}
              loading={loading}
              pagination={true}
              total={total}
              paginationPageSize={pageSize}
              onChangePage={(currentPage, pageSize) => {
                setCurrentPage(currentPage);
                setPageSize(pageSize);
                const filterData = filterRef.current?.getFormValues();
                fetchDataCus(currentPage, pageSize, filterData, params);
              }}
              showExportExcel={true}
              exportFileName="Mẫu-Biểu-Cước-Chuẩn.xlsx"
              importComponent={importExcelComponent}
              showSearch={true}
              showActionButtons={true}
              actionButtonsProps={{
                onSave: onSave,
                onDelete: deleteRow,
                onModalOk: handleModalOk,
                rowSelected,
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
            />
          </>
        }
      />
    </div>
  );
}
