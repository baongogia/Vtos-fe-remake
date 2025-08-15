/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { useTranslations } from "next-intl";
import "@/app/globals.css";
import { ChangedValue } from "@/model/dtoUpdate";
import usePasteHandler from "../../../../utils/client/usePasteHandler";
import { useSelector } from "react-redux";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { store } from "@/lib/store";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import Cselect from "@/components/basicUI/Cselect";
import { Button, Col, Row, Form } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { dtoBieuCuoc } from "@/model/billing/BieuCuoc";
import "./index.scss";
import { getMauBieuCuoc } from "@/services/selectTableApi";
import { getBieuCuocChuan } from "@/services/billing/apti";
interface FormValues {
  template: string;
  startDate: dayjs.Dayjs | null;
  endDate: dayjs.Dayjs | null;
  reference: string;
}
export default function BieuCuocChuanPage() {
  const [rowData, setRowData] = useState<dtoBieuCuoc[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [editedRows, setEditedRows] = useState<dtoBieuCuoc[]>([]);
  const [isClient, setIsClient] = useState(false);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("mauBieuCuoc");
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [form] = Form.useForm();
  const [params, setParams] = useState<string | undefined>(undefined);
  const [cntrClassOptions] = useState([
    { value: "*", label: "*" },
    { value: "1", label: "Import" },
    { value: "2", label: "Import Storage " },
    { value: "3", label: "Export" },
    { value: "4", label: "Export Storage" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: mes("domestic") },
    { value: "F", label: mes("foreign") },
  ]);
  // State for form fields
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(null);
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(null);
  const [reference, setReference] = useState<string>("");
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);
  const [isAddingRows, setIsAddingRows] = useState<boolean>(false);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [templateOptions, setTemplateOptions] = useState<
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
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    const fetchFiter = async () => {
      try {
        const res = await getMauBieuCuoc();
        const opptions = res.data.data.map((item: any) => ({
          label: item.tariffTemplate,
          value: item.tariffTemplate,
        }));
        setTemplateOptions(opptions);
      } catch (error) {
        console.log("Error fetching filter data:", error);
      }
    };
    fetchFiter();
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
    params?: string,
    template?: string,
    startDate?: dayjs.Dayjs | null,
    endDate?: dayjs.Dayjs | null,
    reference?: string
  ) => {
    setLoading(true);
    // if (startDate && endDate && template) {
    //   showWarning("Vui lòng chọn mẫu biểu cước!!");
    //   return;
    // }
    let offset = currentPage - 1;
    if (offset <= 0) {
      offset = 0;
    } else {
      offset = (currentPage - 1) * pageSize;
    }
    try {
      console.log("Fetching data with params:", {
        currentPage,
        pageSize,
        params,
        template,
        startDate,
        endDate,
        reference,
      });
      const fromDate = startDate
        ? startDate.toISOString()
        : dayjs().toISOString();
      const toDate = endDate ? endDate.toISOString() : dayjs().toISOString();
      const searchFilter: any = [
        { key: "limit", type: "=", value: pageSize },
        { key: "offset", type: "=", value: offset },
      ];
      const res = await getBieuCuocChuan(
        searchFilter,
        fromDate,
        toDate,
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
    fetchDataCus(
      currentPage,
      pageSize,
      params,
      values.template,
      startDate,
      endDate,
      values.reference
    );
  };

  // Handle template selection
  const handleTemplateChange = useCallback(
    (value: string) => {
      setSelectedTemplate(value);

      if (value) {
        // Parse the template value to extract dates and reference
        const parts = value.split("-");
        if (parts.length >= 3) {
          const startDateStr = parts[0].trim();
          const endDateStr = parts[1].trim();
          const referencePart = parts.slice(2).join("-").trim();

          // Set dates
          const parsedStartDate = dayjs(startDateStr, "DD/MM/YYYY");
          const parsedEndDate = dayjs(endDateStr, "DD/MM/YYYY");
          setStartDate(parsedStartDate);
          setEndDate(parsedEndDate);
          form.setFieldsValue({
            dateRange: [parsedStartDate, parsedEndDate], // Update dateRange field
            reference: referencePart,
          });

          // Set reference
          setReference(referencePart);
          setCurrentPage(1);
          setEditedRows([]);
          setChangedValues([]);
          setIsInitialLoad(true);
          setIsAddingRows(false);

          showSuccess(mes("success.successLoaded"));
        }
      } else {
        setRowData([]);
        setTotal(0);
        setStartDate(null);
        setEndDate(null);
        setReference("");
        setEditedRows([]);
        setChangedValues([]);
      }
    },
    [pageSize, mes]
  );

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
          { field: "maBieuCuoc", label: t("maBieuCuoc") },
          { field: "dienGiai", label: t("dienGiai") },
          { field: "cntrClass", label: t("huongCont") },
          { field: "cargoTypeCD", label: t("loaiHang") },
          { field: "loaiCV", label: t("loaiCV") },
          { field: "phuongAn", label: t("phuongAn") },
          { field: "dMethodCD", label: t("ptgn") },
          { field: "transistCD", label: t("loaiHinh") },
          { field: "isLocal", label: t("noiNgoai") },
          { field: "loaiTien", label: t("loaiTien") },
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
        field: "maBieuCuoc",
        headerClass: "header-with-asterisk",
        headerName: t("maBieuCuoc"),
        editable: true,
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "maBieuCuoc", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.maBieuCuoc = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "dienGiai",
        headerClass: "header-with-asterisk",
        headerName: t("dienGiai"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "dienGiai", params);
        },
      },
      {
        field: "cntrClass",
        headerName: t("huongCont"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        type: "string",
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
        field: "cargoTypeCD",
        headerName: t("loaiHang"),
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
        field: "loaiCV",
        headerName: t("loaiCV"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        type: "string",
        cellEditorParams: {
          values: allJobTypeOptions,
        },
        valueFormatter: (params) => {
          const found = allJobTypeOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "loaiCV", params);
        },
      },
      {
        field: "phuongAn",
        headerName: t("phuongAn"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: deliveryMode,
        },
        valueFormatter: (params) => {
          const found = deliveryMode.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        type: "string",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "phuongAn", params);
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
        type: "string",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "dMethodCD", params);
        },
      },
      {
        field: "transistCD",
        headerName: t("loaiHinh"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: transitMode,
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "transistCD", params);
        },
      },
      {
        field: "isLocal",
        headerName: t("noiNgoai"),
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
        field: "loaiTien",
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
          return itemErrorCellStyle(itemId, "loaiTien", params);
        },
      },
      {
        field: "tien20Full",
        headerName: t("tien20Full"),
        editable: true,
        type: "numericColumn",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tien20Full", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "tien40Full",
        headerName: t("tien40Full"),
        editable: true,
        type: "numericColumn",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tien40Full", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "tien45Full",
        headerName: t("tien45Full"),
        editable: true,
        type: "numericColumn",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tien45Full", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "tien20Empty",
        headerName: t("tien20Empty"),
        editable: true,
        type: "numericColumn",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tien20Empty", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "tien40Empty",
        headerName: t("tien40Empty"),
        editable: true,
        type: "numericColumn",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tien40Empty", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "tien45Empty",
        headerName: t("tien45Empty"),
        editable: true,
        type: "numericColumn",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tien45Empty", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "tienNonCont",
        headerName: t("tienNonCont"),
        editable: true,
        type: "numericColumn",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tienNonCont", params);
        },
        valueFormatter: (params) => {
          if (params.value) {
            return new Intl.NumberFormat("vi-VN").format(params.value);
          }
          return "";
        },
      },
      {
        field: "baoGomThue",
        headerName: t("baoGomThue"),
        editable: true,
        cellRenderer: "agCheckboxCellRenderer",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "baoGomThue", params);
        },
      },
      {
        field: "vat",
        headerName: t("vat"),
        editable: true,
        type: "numericColumn",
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
      cntrClassOptions,
      cargoOptions,
      allJobTypeOptions,
      deliveryMode,
      methodOptions,
      transitMode,
      hangNoiNgoaiOptions,
      duplicateCusIDs,
      itemErrorCellStyle,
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
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);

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

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field;

      // Skip validation and tracking if we're just adding rows or during initial load
      if (isAddingRows || isInitialLoad) {
        return;
      }

      // Skip validation for new rows (rows with unitKey but no id)
      if (!id && event.data.unitKey) {
        // Only track changes for new rows, don't validate
        setChangedValues((prevChangedValues) => {
          const rowId = event.data.unitKey;
          const existingItemIndex = prevChangedValues.findIndex(
            (item) => item.id === rowId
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
              { id: rowId, data: { [fieldName]: newValue } },
            ];
          }
        });

        setEditedRows((prev) => {
          const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
          updatedRows.push({ ...event.data, [fieldName]: newValue });
          return updatedRows;
        });
        return;
      }

      // Only validate if the field has a value and is not empty
      if (
        newValue !== undefined &&
        newValue !== null &&
        newValue !== "" &&
        String(newValue).trim() !== ""
      ) {
        validateField(
          fieldName,
          newValue,
          true,
          fieldName,
          "string",
          itemId,
          mes
        );
      }

      setChangedValues((prevChangedValues) => {
        if (!id && !event.data.unitKey) return prevChangedValues;
        const rowId = id || event.data.unitKey;
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === rowId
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
            { id: rowId, data: { [fieldName]: newValue } },
          ];
        }
      });

      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }
        return updatedRows;
      });
    },
    [mes, isAddingRows, isInitialLoad]
  );

  // !! Step 7
  // Sử dụng hook để hỗ trợ dán dữ liệu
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

  // !! Step 8
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }

      const newRows = editedRows.filter(
        (row) => !row.id && row.unitKey !== undefined
      );

      const updatedRows = editedRows.filter((row) => row.id);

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

        // Simulate API calls for new rows
        if (newRows.length > 0) {
          // Simulate API delay
          await new Promise((resolve) => setTimeout(resolve, 1000));

          // Add IDs to new rows to simulate successful save
          const newRowsWithIds = newRows.map((row, index) => ({
            ...row,
            id: `new_${Date.now()}_${index}`,
            isSaved: true,
            isError: false,
          }));

          setRowData((prevRowData) => {
            const updatedData = [...prevRowData];
            newRowsWithIds.forEach((newRow) => {
              const existingIndex = updatedData.findIndex(
                (row) => getItemId(row) === getItemId(newRow)
              );
              if (existingIndex !== -1) {
                updatedData[existingIndex] = newRow;
              }
            });
            return updatedData;
          });

          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
        }

        // Simulate API calls for updated rows
        if (changedValues.length > 0) {
          // Simulate API delay
          await new Promise((resolve) => setTimeout(resolve, 1000));

          setRowData((prevRowData) =>
            prevRowData.map((row) => {
              const isEdited = editedRows.some(
                (editedRow) => getItemId(editedRow) === getItemId(row)
              );
              return isEdited ? { ...row, isError: false, isSaved: true } : row;
            })
          );

          showSuccess(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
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
    mes,
    changedValues,
    duplicateCusIDs,
    validateRowData,
    rowData,
  ]);

  // Handler for adding rows
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        setIsAddingRows(true);
        setIsInitialLoad(false); // Đảm bảo không phải lần tải ban đầu khi thêm dòng
        const newRows: dtoBieuCuoc[] = Array.from(
          { length: count },
          (_, i) => ({
            unitKey: `${Date.now()}_${i}`,
            maBieuCuoc: "",
            dienGiai: "",
            cntrClass: "",
            cargoTypeCD: "",
            loaiCV: "",
            phuongAn: "",
            dMethodCD: "",
            transistCD: "",
            isLocal: "",
            loaiTien: "",
            tien20Full: null,
            tien40Full: null,
            tien45Full: null,
            tien20Empty: null,
            tien40Empty: null,
            tien45Empty: null,
            tienNonCont: null,
            baoGomThue: false,
            vat: null,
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
    [mes]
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
            // Simulate API call for deletion
            await new Promise((resolve) => setTimeout(resolve, 500));
          }

          // Remove from rowData
          const rowDataIndex = remainingDisplayRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (rowDataIndex !== -1) {
            remainingDisplayRows.splice(rowDataIndex, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) =>
              !selectedData.some((data) => getItemId(row) === getItemId(data))
          )
        );
        setRowData(remainingDisplayRows);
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
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(
          currentPage,
          paginationSize,
          undefined,
          form.getFieldValue("template"),
          startDate,
          endDate,
          form.getFieldValue("reference")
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
        currentPage,
        paginationSize,
        params,
        form.getFieldValue("template"),
        startDate,
        endDate,
        form.getFieldValue("reference")
      );
    },
    []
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
            <Form form={form} onFinish={onFinish} className="form-container">
              <Row gutter={[12, 16]}>
                <Col span={6}>
                  <Form.Item name="template">
                    <Cselect
                      allowClear
                      label={t("mauBieuCuocLabel")}
                      value={selectedTemplate}
                      onChange={handleTemplateChange}
                      style={{ width: "100%", height: "36px" }}
                      options={templateOptions}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="dateRange">
                    <CRangePicker
                      placeholder={[t("ngayBatDau"), t("ngayKetThuc")]}
                      style={{ width: "100%", height: "36px" }}
                      format={"DD/MM/YYYY HH:mm:ss"}
                      value={startDate && endDate ? [startDate, endDate] : null}
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
                          setStartDate(dates[0]);
                          setEndDate(dates[1]);
                        } else {
                          setStartDate(null);
                          setEndDate(null);
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="reference">
                    <CInputLabel
                      label={t("thamChieu")}
                      style={{ width: "100%", height: 36 }}
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item>
                    <Button
                      className="query-btn"
                      type="primary"
                      style={{
                        padding: "12px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        height: "36px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                      }}
                      htmlType="submit"
                    >
                      <AiOutlineLoading3Quarters
                        size={20}
                        className="loading-icon"
                      />
                      {t("truyVan")}
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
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
                fetchDataCus(
                  currentPage,
                  pageSize,
                  params,
                  form.getFieldValue("template"),
                  startDate,
                  endDate,
                  form.getFieldValue("reference")
                );
              }}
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
