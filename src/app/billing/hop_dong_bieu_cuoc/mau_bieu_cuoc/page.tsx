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
import { Col, Row } from "antd";
import Cselect from "@/components/basicUI/Cselect";

export default function MauBieuCuocPage() {
  const t = useTranslations("mauBieuCuoc");
  const gridRef = useRef<AgGridReact>(null);
  const gridRefRight = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const mes = useTranslations("HandleNotion");
  const [rowData, setRowData] = useState<any[]>([]);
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
  const [selectedTariffType, setSelectedTariffType] = useState<string>("");

  const [rowDataLeft, setRowDataLeft] = useState<any[]>([
    { id: 1, ma: "BXSL", dienGiai: "Bốc xếp sà lan", loaiTien: "VND" },
    { id: 2, ma: "BXT", dienGiai: "Bốc xếp tàu", loaiTien: "VND" },
    { id: 3, ma: "CAN", dienGiai: "Cân container", loaiTien: "VND" },
    { id: 4, ma: "CDV", dienGiai: "Cân dịch vụ", loaiTien: "VND" },
    { id: 5, ma: "CHR", dienGiai: "Cân hàng rời", loaiTien: "VND" },
    { id: 7, ma: "DD", dienGiai: "Dời dọn container", loaiTien: "VND" },
    { id: 10, ma: "HH", dienGiai: "Hạ container hàng", loaiTien: "VND" },
    { id: 11, ma: "HR", dienGiai: "Hạ container rỗng", loaiTien: "VND" },
    { id: 14, ma: "LB1", dienGiai: "Lưu bãi container", loaiTien: "VND" },
    { id: 15, ma: "LB2", dienGiai: "Lưu bãi container", loaiTien: "USD" },
    { id: 16, ma: "NH", dienGiai: "Nâng container hàng", loaiTien: "VND" },
    { id: 19, ma: "NR", dienGiai: "Nâng container rỗng", loaiTien: "VND" },
    { id: 17, ma: "NHDOOR", dienGiai: "Nâng hạ door", loaiTien: "VND" },
    { id: 18, ma: "NHDOOR2", dienGiai: "Nâng hạ door USD", loaiTien: "USD" },
    { id: 13, ma: "KH", dienGiai: "Phục vụ kiểm hóa", loaiTien: "VND" },
    { id: 20, ma: "PVSC", dienGiai: "Phục vụ sửa chữa", loaiTien: "VND" },
    { id: 21, ma: "RH", dienGiai: "Rút hàng", loaiTien: "VND" },
    { id: 22, ma: "SC", dienGiai: "Sang container", loaiTien: "VND" },
  ]);

  // Initialize tariff codes data based on the images
  useEffect(() => {
    const tariffData = [
      {
        id: 1,
        maBieuCuoc: "17B1",
        dienGiai: "Bốc xếp Tàu <> Bãi bằng cầu tàu",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 2,
        maBieuCuoc: "17S1",
        dienGiai: "Bốc xếp Tàu <-> SaLan bằng cầu tàu",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 3,
        maBieuCuoc: "17X1",
        dienGiai: "Bốc xếp Tàu <-> Xe bằng cầu tàu",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-XE",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 4,
        maBieuCuoc: "18B1",
        dienGiai: "Bốc xếp Tàu <-> Bãi bằng Cẩu Bờ",
        huongCont: "*",
        loaiHang: "General",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 5,
        maBieuCuoc: "18B1D",
        dienGiai: "Bốc xếp Tàu <-> Bãi bằng Cẩu Bờ (DG)",
        huongCont: "*",
        loaiHang: "DANGEROUS",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 6,
        maBieuCuoc: "18B1DV",
        dienGiai: "Bốc xếp Tàu <-> Đầu cần <-> SaLan bằng Cẩu bờ",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 7,
        maBieuCuoc: "18B1O",
        dienGiai: "Bốc xếp Tàu <-> Bãi bằng Cẩu Bờ (OOG)",
        huongCont: "*",
        loaiHang: "OOG",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 8,
        maBieuCuoc: "18B1R",
        dienGiai: "Bốc xếp Tàu <-> Bãi bằng Cẩu Bờ (RF)",
        huongCont: "*",
        loaiHang: "Reefer",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 9,
        maBieuCuoc: "18ICDTT",
        dienGiai: "BX Tàu - Sisu - SàLan",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "BAI-SALAN",
        loaiHinh: "*",
        noiNgoai: "*",
      },
      {
        id: 10,
        maBieuCuoc: "18S1",
        dienGiai: "Bốc xếp Tàu <-> Sà lan bằng cẩu Bờ",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 11,
        maBieuCuoc: "18S1D",
        dienGiai: "Bốc xếp Tàu <-> Sà lan bằng cẩu Bờ (DG)",
        huongCont: "*",
        loaiHang: "DANGEROUS",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 12,
        maBieuCuoc: "18S1O",
        dienGiai: "Bốc xếp Tàu <-> Sà lan bằng cẩu Bờ (OOG)",
        huongCont: "*",
        loaiHang: "OOG",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 13,
        maBieuCuoc: "18S1R",
        dienGiai: "Bốc xếp Tàu <-> Sà lan bằng cẩu Bờ (RF)",
        huongCont: "*",
        loaiHang: "Reefer",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 14,
        maBieuCuoc: "18X1",
        dienGiai: "Bốc xếp Tàu <-> Xe bằng cẩu Bờ",
        huongCont: "*",
        loaiHang: "General",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-XE",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
    ];
    setRowData(tariffData);
    setTotal(tariffData.length);
  }, []);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  // Initialize tariff codes data based on the images
  useEffect(() => {
    const tariffData = [
      {
        id: 1,
        maBieuCuoc: "17B1",
        dienGiai: "Bốc xếp Tàu <> Bãi bằng cầu tàu",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 2,
        maBieuCuoc: "17S1",
        dienGiai: "Bốc xếp Tàu <-> SaLan bằng cầu tàu",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 3,
        maBieuCuoc: "17X1",
        dienGiai: "Bốc xếp Tàu <-> Xe bằng cầu tàu",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-XE",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 4,
        maBieuCuoc: "18B1",
        dienGiai: "Bốc xếp Tàu <-> Bãi bằng Cẩu Bờ",
        huongCont: "*",
        loaiHang: "General",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 5,
        maBieuCuoc: "18B1D",
        dienGiai: "Bốc xếp Tàu <-> Bãi bằng Cẩu Bờ (DG)",
        huongCont: "*",
        loaiHang: "DANGEROUS",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 6,
        maBieuCuoc: "18B1DV",
        dienGiai: "Bốc xếp Tàu <-> Đầu cần <-> SaLan bằng Cẩu bờ",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 7,
        maBieuCuoc: "18B1O",
        dienGiai: "Bốc xếp Tàu <-> Bãi bằng Cẩu Bờ (OOG)",
        huongCont: "*",
        loaiHang: "OOG",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 8,
        maBieuCuoc: "18B1R",
        dienGiai: "Bốc xếp Tàu <-> Bãi bằng Cẩu Bờ (RF)",
        huongCont: "*",
        loaiHang: "Reefer",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-BAI",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 9,
        maBieuCuoc: "18ICDTT",
        dienGiai: "BX Tàu - Sisu - SàLan",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "BAI-SALAN",
        loaiHinh: "*",
        noiNgoai: "*",
      },
      {
        id: 10,
        maBieuCuoc: "18S1",
        dienGiai: "Bốc xếp Tàu <-> Sà lan bằng cẩu Bờ",
        huongCont: "*",
        loaiHang: "*",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 11,
        maBieuCuoc: "18S1D",
        dienGiai: "Bốc xếp Tàu <-> Sà lan bằng cẩu Bờ (DG)",
        huongCont: "*",
        loaiHang: "DANGEROUS",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 12,
        maBieuCuoc: "18S1O",
        dienGiai: "Bốc xếp Tàu <-> Sà lan bằng cẩu Bờ (OOG)",
        huongCont: "*",
        loaiHang: "OOG",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 13,
        maBieuCuoc: "18S1R",
        dienGiai: "Bốc xếp Tàu <-> Sà lan bằng cẩu Bờ (RF)",
        huongCont: "*",
        loaiHang: "Reefer",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-SALAN",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
      {
        id: 14,
        maBieuCuoc: "18X1",
        dienGiai: "Bốc xếp Tàu <-> Xe bằng cẩu Bờ",
        huongCont: "*",
        loaiHang: "General",
        loaiCV: "*",
        phuongAn: "*",
        ptgn: "TAU-XE",
        loaiHinh: "*",
        noiNgoai: "Nội",
      },
    ];
    setRowData(tariffData);
    setTotal(tariffData.length);
  }, []);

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
    param?: string
  ) => {
    setLoading(true);
    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Filter data based on search parameters if provided
      let filteredData = [...rowData];
      if (param) {
        const searchTerm = param.toLowerCase();
        filteredData = rowData.filter(
          (item) =>
            item.maBieuCuoc.toLowerCase().includes(searchTerm) ||
            item.dienGiai.toLowerCase().includes(searchTerm) ||
            item.ptgn.toLowerCase().includes(searchTerm) ||
            item.loaiHang.toLowerCase().includes(searchTerm)
        );
      }

      setTotal(filteredData.length);
      setRowData(filteredData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDataCus(currentPage, pageSize);
  }, []);

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    const selectedCount = selectedNodes ? selectedNodes.length : 0;
    setRowSelected(selectedCount);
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
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof any;
        label: string;
      }> = [
        { field: "ma", label: "Mã" },
        { field: "dienGiai", label: "Diễn giải" },
      ];
      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(
            label,
            data[field],
            true,
            field as string,
            "string",
            itemId,
            mes
          )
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
                isSaved: isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );
      return isValid;
    },
    [mes]
  );

  const validateRowDataLeft = useCallback(
    (data: any): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof any;
        label: string;
      }> = [
        { field: "ma", label: "Mã" },
        { field: "dienGiai", label: "Diễn giải" },
        { field: "loaiTien", label: "Loại tiền" },
      ];
      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(
            label,
            data[field],
            true,
            field as string,
            "string",
            itemId,
            mes
          )
        ) {
          isValid = false;
        }
      });
      setRowDataLeft((prevRowData) =>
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
    [mes]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);

  const columnDefsLeft: ColDef[] = useMemo(
    () => [
      {
        field: "ma",
        headerClass: "header-with-asterisk",
        headerName: "Mã",
        width: 120,
        sortable: true,
        filter: true,
        editable: true,
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "ma", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.ma = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "dienGiai",
        headerClass: "header-with-asterisk",
        headerName: "Diễn giải",
        width: 300,
        sortable: true,
        filter: true,
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "dienGiai", params);
        },
      },
      {
        field: "loaiTien",
        headerName: "Loại tiền",
        width: 120,
        sortable: true,
        filter: true,
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: ["VND", "USD"],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "loaiTien", params);
        },
      },
    ],
    [itemErrorCellStyle, duplicateCusIDs]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "select",
        headerName: "Chọn",
        width: 120,
      },
      {
        field: "maBieuCuoc",
        headerName: "Mã biểu cước",
        editable: false,
      },
      {
        field: "dienGiai",
        headerName: "Diễn giải",
        editable: false,
      },
      {
        field: "huongCont",
        headerName: "Hướng cont",
        editable: false,
      },
      {
        field: "loaiHang",
        headerName: "Loại hàng",
        editable: false,
      },
      {
        field: "loaiCV",
        headerName: "Loại CV",
        editable: false,
      },
      {
        field: "phuongAn",
        headerName: "Phương án",
        editable: false,
      },
      {
        field: "ptgn",
        headerName: "PTGN",
        editable: false,
      },
      {
        field: "loaiHinh",
        headerName: "Loại hình",
        editable: false,
      },
      {
        field: "noiNgoai",
        headerName: "Nội/Ngoại",
        editable: false,
      },
    ],
    []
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
    if (rowDataLeft.length > 0) {
      rowDataLeft.forEach((row) => {
        validateRowDataLeft(row);
      });
    }
  }, [mes]);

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
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );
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
        // Detect duplicates by ma across all rows in left table
        const allCodes = rowDataLeft
          .map((row) => row.ma)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allCodes.filter(
          (id, index) => allCodes.indexOf(id) !== index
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
    [rowDataLeft]
  );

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

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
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

          // Update rowDataLeft to include the new rows with IDs
          setRowDataLeft((prevRowData) => {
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
          setRowDataLeft((prevRowData) =>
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
    currentPage,
    pageSize,
  ]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: any[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            ma: "",
            dienGiai: "",
            loaiTien: "VND",
          });
        }
        setRowDataLeft((prev) => [...newRows, ...prev]);
        // Add new rows to editedRows so they can be saved
        setEditedRows((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowDataLeft];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Simulate API call for deletion
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowDataLeft
          const index = remainingRows.findIndex((row) => row.ma === data.ma);
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) => !selectedData.some((data) => row.unitKey === data.unitKey)
          )
        );
        setRowDataLeft(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowDataLeft, mes]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const onFilterTextBoxChangedRight = useCallback(() => {
    gridRefRight.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box-right") as HTMLInputElement)
        .value
    );
  }, []);

  const updateRightTableData = useCallback((tariffType: string) => {
    let tariffData: any[] = [];

    switch (tariffType) {
      case "09/06/2025-15/06/2025-BCC TTP 2025":
        tariffData = [
          {
            id: 1,
            select: false,
            maBieuCuoc: "22H1",
            dienGiai: "Hạ container",
            huongCont: "Import Storage",
            loaiHang: "General",
            loaiCV: "Bốc xếp",
            phuongAn: "Cẩu bờ",
            ptgn: "BAI-SALAN",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
          {
            id: 2,
            select: false,
            maBieuCuoc: "22H2",
            dienGiai: "Nâng container",
            huongCont: "Export Storage",
            loaiHang: "General",
            loaiCV: "Bốc xếp",
            phuongAn: "Cẩu bờ",
            ptgn: "BAI-SALAN",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
          {
            id: 3,
            select: false,
            maBieuCuoc: "22H3",
            dienGiai: "Di chuyển container",
            huongCont: "Internal Transfer",
            loaiHang: "General",
            loaiCV: "Vận chuyển",
            phuongAn: "Xe nâng",
            ptgn: "BAI-BAI",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
          {
            id: 4,
            select: false,
            maBieuCuoc: "22H4",
            dienGiai: "Kiểm tra container",
            huongCont: "Inspection",
            loaiHang: "General",
            loaiCV: "Kiểm tra",
            phuongAn: "Thủ công",
            ptgn: "BAI-BAI",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
          {
            id: 5,
            select: false,
            maBieuCuoc: "22H5",
            dienGiai: "Lưu trữ container",
            huongCont: "Storage",
            loaiHang: "General",
            loaiCV: "Lưu trữ",
            phuongAn: "Tự động",
            ptgn: "BAI-BAI",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
        ];
        break;
      case "01/03/2023-31/12/2024-BCC TTP 2024":
        tariffData = [
          {
            id: 1,
            select: false,
            maBieuCuoc: "21H1",
            dienGiai: "Bốc xếp container 2024",
            huongCont: "Import/Export",
            loaiHang: "General",
            loaiCV: "Bốc xếp",
            phuongAn: "Cẩu bờ",
            ptgn: "TAU-BAI",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
          {
            id: 2,
            select: false,
            maBieuCuoc: "21H2",
            dienGiai: "Vận chuyển nội bộ 2024",
            huongCont: "Internal",
            loaiHang: "General",
            loaiCV: "Vận chuyển",
            phuongAn: "Xe nâng",
            ptgn: "BAI-BAI",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
        ];
        break;
      case "01/07/2021-31/12/2022-BCC TTP 2022":
        tariffData = [
          {
            id: 1,
            select: false,
            maBieuCuoc: "20H1",
            dienGiai: "Bốc xếp container 2022",
            huongCont: "Import/Export",
            loaiHang: "General",
            loaiCV: "Bốc xếp",
            phuongAn: "Cẩu bờ",
            ptgn: "TAU-BAI",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
        ];
        break;
      case "01/01/2020-30/06/2021-BCC TTP 2021":
        tariffData = [
          {
            id: 1,
            select: false,
            maBieuCuoc: "19H1",
            dienGiai: "Bốc xếp container 2021",
            huongCont: "Import/Export",
            loaiHang: "General",
            loaiCV: "Bốc xếp",
            phuongAn: "Cẩu bờ",
            ptgn: "TAU-BAI",
            loaiHinh: "Container",
            noiNgoai: "Nội",
          },
        ];
        break;
      default:
        tariffData = [];
    }

    setRowData(tariffData);
    setTotal(tariffData.length);
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div>
      <LayoutContent
        layoutType={12}
        content1={
          <Row>
            <Col span={6}>
              <Cselect
                style={{
                  height: 36,
                  width: "100%",
                }}
                label={t("loaiBieuCuoc")}
                allowClear
                value={selectedTariffType}
                onChange={(value) => {
                  setSelectedTariffType(value);
                  if (value) {
                    updateRightTableData(value);
                  } else {
                    setRowData([]);
                    setTotal(0);
                  }
                }}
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
          </Row>
        }
        content2={
          <AgGridComponent
            rowData={rowDataLeft}
            columnDefs={columnDefsLeft}
            onCellValueChanged={onCellValueChanged}
            onSelectionChanged={onSelectionChanged}
            gridRef={gridRef}
            maxRowsVisible={11.5}
            columnFlex={1}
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
        }
        content3={
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRefRight}
            columnFlex={0}
            rowSelection="multiple"
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box-right",
              placeholder: t("search"),
              onInput: onFilterTextBoxChangedRight,
            }}
          />
        }
      />
    </div>
  );
}
