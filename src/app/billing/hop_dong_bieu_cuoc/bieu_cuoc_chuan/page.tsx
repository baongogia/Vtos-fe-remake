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
import { Button, Col, Row } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

export default function BieuCuocChuanPage() {
  const [allData, setAllData] = useState<any[]>([]);
  const [rowData, setRowData] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);
  const t = useTranslations("mauBieuCuoc");
  const mes = useTranslations("HandleNotion");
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

  // State for form fields
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(null);
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(null);
  const [reference, setReference] = useState<string>("");
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);
  const [isAddingRows, setIsAddingRows] = useState<boolean>(false);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  // Sample data for different templates
  const templateData: Record<string, any[]> = {
    "09/06/2025-15/06/2025-BCC TTP 2025": [
      {
        id: "1",
        maBieuCuoc: "22H1",
        dienGiai: "Hạ container",
        huongCont: t("huongContOptions.nhap"),
        loaiHang: t("loaiHangOptions.hangThuong"),
        loaiCV: t("loaiCVOptions.nangHa"),
        phuongAn: t("phuongAnOptions.tau"),
        ptgn: "BAI-SALAN",
        loaiHinh: t("loaiHinhOptions.container"),
        noiNgoai: t("noiNgoaiOptions.noi"),
        loaiTien: t("loaiTienOptions.usd"),
        tien20Full: 20.0,
        tien40Full: 0.0,
        tien45Full: 0.0,
        tien20Empty: 0.0,
        tien40Empty: 0.0,
        tien45Empty: 0.0,
        tienNonCont: 0.0,
        baoGomThue: true,
        vat: 8.0,
      },
      {
        id: "2",
        maBieuCuoc: "22H2",
        dienGiai: "Nâng container",
        huongCont: t("huongContOptions.xuat"),
        loaiHang: t("loaiHangOptions.hangThuong"),
        loaiCV: t("loaiCVOptions.nangHa"),
        phuongAn: t("phuongAnOptions.tau"),
        ptgn: "BAI-SALAN",
        loaiHinh: t("loaiHinhOptions.container"),
        noiNgoai: t("noiNgoaiOptions.noi"),
        loaiTien: t("loaiTienOptions.usd"),
        tien20Full: 25.0,
        tien40Full: 35.0,
        tien45Full: 40.0,
        tien20Empty: 15.0,
        tien40Empty: 20.0,
        tien45Empty: 25.0,
        tienNonCont: 0.0,
        baoGomThue: true,
        vat: 8.0,
      },
    ],
    "01/03/2023-31/12/2024-BCC TTP 2024": [
      {
        id: "3",
        maBieuCuoc: "24H1",
        dienGiai: "Lưu bãi container",
        huongCont: t("huongContOptions.nhap"),
        loaiHang: t("loaiHangOptions.hangThuong"),
        loaiCV: t("loaiCVOptions.luuBai"),
        phuongAn: t("phuongAnOptions.saLan"),
        ptgn: "BAI",
        loaiHinh: t("loaiHinhOptions.container"),
        noiNgoai: t("noiNgoaiOptions.ngoai"),
        loaiTien: t("loaiTienOptions.vnd"),
        tien20Full: 500000,
        tien40Full: 750000,
        tien45Full: 850000,
        tien20Empty: 250000,
        tien40Empty: 375000,
        tien45Empty: 425000,
        tienNonCont: 0.0,
        baoGomThue: false,
        vat: 10.0,
      },
    ],
    "01/07/2021-31/12/2022-BCC TTP 2022": [
      {
        id: "4",
        maBieuCuoc: "22H3",
        dienGiai: "Vận chuyển container",
        huongCont: t("huongContOptions.noiDia"),
        loaiHang: t("loaiHangOptions.hangNguyHiem"),
        loaiCV: t("loaiCVOptions.vanChuyen"),
        phuongAn: t("phuongAnOptions.xe"),
        ptgn: "DOOR",
        loaiHinh: t("loaiHinhOptions.container"),
        noiNgoai: t("noiNgoaiOptions.noi"),
        loaiTien: t("loaiTienOptions.vnd"),
        tien20Full: 300000,
        tien40Full: 450000,
        tien45Full: 500000,
        tien20Empty: 150000,
        tien40Empty: 225000,
        tien45Empty: 250000,
        tienNonCont: 0.0,
        baoGomThue: true,
        vat: 8.0,
      },
    ],
    "01/01/2020-30/06/2021-BCC TTP 2021": [
      {
        id: "5",
        maBieuCuoc: "21H1",
        dienGiai: "Thủ tục hải quan",
        huongCont: t("huongContOptions.nhap"),
        loaiHang: t("loaiHangOptions.hangThuong"),
        loaiCV: t("loaiCVOptions.thuTuc"),
        phuongAn: t("phuongAnOptions.tau"),
        ptgn: "CFS",
        loaiHinh: t("loaiHinhOptions.container"),
        noiNgoai: t("noiNgoaiOptions.ngoai"),
        loaiTien: t("loaiTienOptions.usd"),
        tien20Full: 15.0,
        tien40Full: 22.5,
        tien45Full: 25.0,
        tien20Empty: 0.0,
        tien40Empty: 0.0,
        tien45Empty: 0.0,
        tienNonCont: 0.0,
        baoGomThue: true,
        vat: 8.0,
      },
    ],
  };

  useEffect(() => {
    setAllData((prevAllData) =>
      prevAllData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        return {
          ...row,
          errorMessages: errorMessages,
        };
      })
    );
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
    param?: string,
    showNotification: boolean = true
  ) => {
    setLoading(true);
    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Get current data from allData state
      let currentData = [...allData];

      // Apply search filter if provided
      if (param) {
        const searchTerm = param.toLowerCase();
        currentData = currentData.filter(
          (item) =>
            item.maBieuCuoc?.toLowerCase().includes(searchTerm) ||
            item.dienGiai?.toLowerCase().includes(searchTerm) ||
            item.huongCont?.toLowerCase().includes(searchTerm) ||
            item.loaiHang?.toLowerCase().includes(searchTerm) ||
            item.loaiCV?.toLowerCase().includes(searchTerm) ||
            item.phuongAn?.toLowerCase().includes(searchTerm) ||
            item.ptgn?.toLowerCase().includes(searchTerm) ||
            item.loaiHinh?.toLowerCase().includes(searchTerm) ||
            item.noiNgoai?.toLowerCase().includes(searchTerm) ||
            item.loaiTien?.toLowerCase().includes(searchTerm)
        );
      }

      // Apply pagination
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = currentData.slice(startIndex, endIndex);

      setTotal(currentData.length);
      setRowData(paginatedData);

      if (showNotification) {
        if (currentData.length > 0) {
          showSuccess(mes("success.dataLoaded"));
        } else {
          showInfo(mes("info.noDataFound"));
        }
      }
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    } finally {
      setLoading(false);
    }
  };

  // Handle template selection
  const handleTemplateChange = useCallback(
    (value: string) => {
      setSelectedTemplate(value);

      if (value) {
        // Parse the template value to extract dates and reference
        const parts = value.split("-");
        if (parts.length >= 3) {
          const startDateStr = parts[0];
          const endDateStr = parts[1];
          const referencePart = parts.slice(2).join("-");

          // Set dates
          setStartDate(dayjs(startDateStr, "DD/MM/YYYY"));
          setEndDate(dayjs(endDateStr, "DD/MM/YYYY"));

          // Set reference (remove the date part)
          setReference(referencePart);

          // Load template data
          const templateDataToLoad = templateData[value] || [];

          // Batch all state updates to prevent multiple re-renders
          setAllData(templateDataToLoad);
          setRowData(templateDataToLoad); // Set rowData directly instead of calling fetchDataCus
          setTotal(templateDataToLoad.length);
          setCurrentPage(1);
          setEditedRows([]);
          setChangedValues([]);
          setIsInitialLoad(true); // Reset initial load flag
          setIsAddingRows(false); // Reset adding rows flag

          showSuccess(mes("success.successLoaded"));
        }
      } else {
        // Clear all data when no template is selected
        setAllData([]);
        setRowData([]);
        setTotal(0);
        setStartDate(null);
        setEndDate(null);
        setReference("");
        setEditedRows([]);
        setChangedValues([]);
      }
    },
    [templateData, pageSize, mes]
  );

  // Initialize with empty data
  useEffect(() => {
    if (allData.length === 0 && !selectedTemplate) {
      setAllData([]);
      setTotal(0);
    }
  }, [allData.length, selectedTemplate]);

  // Only fetch data when pagination changes, not when template changes
  useEffect(() => {
    if (selectedTemplate && allData.length > 0 && !isInitialLoad) {
      fetchDataCus(currentPage, pageSize, undefined, false);
    }
  }, [currentPage, pageSize]);

  // Set initial load flag after a delay to prevent immediate validation
  useEffect(() => {
    if (selectedTemplate && allData.length > 0) {
      const timer = setTimeout(() => {
        setIsInitialLoad(false);
      }, 500); // Delay to prevent immediate validation
      return () => clearTimeout(timer);
    }
  }, [selectedTemplate, allData.length]);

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
    (data: any): boolean => {
      // Skip validation during initial load or when adding rows
      if (isInitialLoad || isAddingRows) {
        return true;
      }

      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof any;
        label: string;
      }> = [
        { field: "maBieuCuoc", label: t("maBieuCuoc") },
        { field: "dienGiai", label: t("dienGiai") },
        { field: "huongCont", label: t("huongCont") },
        { field: "loaiHang", label: t("loaiHang") },
        { field: "loaiCV", label: t("loaiCV") },
        { field: "phuongAn", label: t("phuongAn") },
        { field: "ptgn", label: t("ptgn") },
        { field: "loaiHinh", label: t("loaiHinh") },
        { field: "noiNgoai", label: t("noiNgoai") },
        { field: "loaiTien", label: t("loaiTien") },
      ];
      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(
            label,
            data[field],
            true,
            typeof field === "string" ? field : String(field),
            "string",
            itemId,
            mes
          )
        ) {
          isValid = false;
        }
      });
      setAllData((prevAllData) =>
        prevAllData.map((row) =>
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
        field: "huongCont",
        headerName: t("huongCont"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [
            t("huongContOptions.nhap"),
            t("huongContOptions.xuat"),
            t("huongContOptions.noiDia"),
          ],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "huongCont", params);
        },
      },
      {
        field: "loaiHang",
        headerName: t("loaiHang"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [
            t("loaiHangOptions.hangThuong"),
            t("loaiHangOptions.hangNguyHiem"),
            t("loaiHangOptions.hangDongLanh"),
            t("loaiHangOptions.hangQuaKho"),
          ],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "loaiHang", params);
        },
      },
      {
        field: "loaiCV",
        headerName: t("loaiCV"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [
            t("loaiCVOptions.nangHa"),
            t("loaiCVOptions.vanChuyen"),
            t("loaiCVOptions.luuBai"),
            t("loaiCVOptions.thuTuc"),
          ],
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
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [
            t("phuongAnOptions.tau"),
            t("phuongAnOptions.saLan"),
            t("phuongAnOptions.xe"),
            t("phuongAnOptions.tauSaLan"),
          ],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "phuongAn", params);
        },
      },
      {
        field: "ptgn",
        headerName: t("ptgn"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [
            t("ptgnOptions.cang"),
            t("ptgnOptions.cfs"),
            t("ptgnOptions.door"),
            t("ptgnOptions.rail"),
          ],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "ptgn", params);
        },
      },
      {
        field: "loaiHinh",
        headerName: t("loaiHinh"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [
            t("loaiHinhOptions.container"),
            t("loaiHinhOptions.hangRoi"),
            t("loaiHinhOptions.hangBachHoa"),
          ],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "loaiHinh", params);
        },
      },
      {
        field: "noiNgoai",
        headerName: t("noiNgoai"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: [t("noiNgoaiOptions.noi"), t("noiNgoaiOptions.ngoai")],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "noiNgoai", params);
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
    [t, itemErrorCellStyle, duplicateCusIDs]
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
    if (allData.length > 0 && !isInitialLoad && !isAddingRows) {
      allData.forEach((row) => {
        // Skip validation for new rows (rows with unitKey but no id)
        if (!row.id && row.unitKey) {
          return;
        }
        validateRowData(row);
      });
    }
  }, [t, mes, allData.length, isInitialLoad, isAddingRows]);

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

        // Detect duplicates by maBieuCuoc across all rows
        const allCodes = allData
          .map((row) => row.maBieuCuoc)
          .filter((code) => code && code.trim() !== "");
        const duplicates = allCodes.filter(
          (code, index) => allCodes.indexOf(code) !== index
        );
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
    [allData, mes, isAddingRows, isInitialLoad]
  );

  // !! Step 7
  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData,
    (newData) => {
      setAllData(newData);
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
          setAllData((prevAllData) =>
            prevAllData.map((row) =>
              invalidRows.some(
                (invalidRow) => getItemId(invalidRow) === getItemId(row)
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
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

          // Update allData and rowData to include the new rows with IDs
          setAllData((prevAllData) => {
            const updatedData = [...prevAllData];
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

          // Update existing rows with saved status
          setAllData((prevAllData) =>
            prevAllData.map((row) => {
              const isEdited = editedRows.some(
                (editedRow) => getItemId(editedRow) === getItemId(row)
              );
              return isEdited ? { ...row, isError: false, isSaved: true } : row;
            })
          );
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
        setIsInitialLoad(false); // Ensure initial load is false when adding rows
        const newRows: any[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            maBieuCuoc: "",
            dienGiai: "",
            huongCont: "",
            loaiHang: "",
            loaiCV: "",
            phuongAn: "",
            ptgn: "",
            loaiHinh: "",
            noiNgoai: "",
            loaiTien: "",
            tien20Full: 0,
            tien40Full: 0,
            tien45Full: 0,
            tien20Empty: 0,
            tien40Empty: 0,
            tien45Empty: 0,
            tienNonCont: 0,
            baoGomThue: false,
            vat: 0,
          });
        }
        setAllData((prev) => [...newRows, ...prev]);
        setRowData((prev) => [...newRows, ...prev]);
        // Don't add new rows to editedRows immediately - only when they are actually edited
        showSuccess(mes("success.rowsAdded", { count }));

        // Reset the flag after a longer delay to ensure all operations are complete
        setTimeout(() => {
          setIsAddingRows(false);
        }, 1000); // Increase delay to ensure all operations are complete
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
      const remainingAllRows = [...allData];
      const remainingDisplayRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Simulate API call for deletion
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          // Remove from allData
          const allDataIndex = remainingAllRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (allDataIndex !== -1) {
            remainingAllRows.splice(allDataIndex, 1);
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
        setAllData(remainingAllRows);
        setRowData(remainingDisplayRows);
        setTotal(remainingAllRows.length);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [allData, rowData, mes]);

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
    <div>
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Row gutter={12}>
              <Col span={6}>
                <Cselect
                  label={t("mauBieuCuocLabel")}
                  allowClear
                  value={selectedTemplate}
                  onChange={handleTemplateChange}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    {
                      label: "09/06/2025-15/06/2025-BCC TTP 2025",
                      value: "09/06/2025-15/06/2025-BCC TTP 2025",
                    },
                    {
                      label: "01/03/2023-31/12/2024-BCC TTP 2024",
                      value: "01/03/2023-31/12/2024-BCC TTP 2024",
                    },
                    {
                      label: "01/07/2021-31/12/2022-BCC TTP 2022",
                      value: "01/07/2021-31/12/2022-BCC TTP 2022",
                    },
                    {
                      label: "01/01/2020-30/06/2021-BCC TTP 2021",
                      value: "01/01/2020-30/06/2021-BCC TTP 2021",
                    },
                  ]}
                />
              </Col>
              <Col span={6}>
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
              </Col>
              <Col span={6}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label={t("thamChieu")}
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </Col>
              <Col span={6}>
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
                  onClick={() => {
                    if (selectedTemplate) {
                      fetchDataCus(currentPage, pageSize, undefined, true);
                    } else {
                      showWarning(mes("warning.selectTemplate"));
                    }
                  }}
                >
                  <AiOutlineLoading3Quarters
                    size={20}
                    className="loading-icon"
                  />
                  {t("truyVan")}
                </Button>{" "}
              </Col>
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
              maxRowsVisible={11.5}
              loading={loading}
              pagination={true}
              total={total}
              paginationPageSize={pageSize}
              onChangePage={(currentPage, pageSize) => {
                setCurrentPage(currentPage);
                setPageSize(pageSize);
              }}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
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
