/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showInfo } from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { AddCreditLenhHaContHang } from "@/services/so/api";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Card } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";

interface FeeData {
  id: string;
  soPhieuTinhCuoc: string;
  soLenh: string;
  maBieuCuoc: string;
  tenBieuCuoc: string;
  dvt: string;
  loaiCongViec: string;
  ptgn: string;
  loaiHang: string;
  kichCoISO: string;
  hangRong: string;
  noiNgoai: string;
  soLuong: number;
  donGia: number;
  chietKhau: number;
  donGiaCK: number;
  donGiaSauCK: number;
  thanhTien: number;
  thue: number;
  tienThue: number;
  tongTien: number;
  loaiTien: string;
}

interface TinhPhiProps {
  showRadioButtons?: boolean;
  radioButtonsProps?: {
    options: { label: string; value: string }[];
    value?: string;
    onChange?: (value: string) => void;
  };
}

export default function TinhPhi({
  showRadioButtons,
  radioButtonsProps,
}: TinhPhiProps) {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UnloadCont");
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  const [rowData, setRowData] = useState<FeeData[]>([
    {
      id: "1",
      soPhieuTinhCuoc: "",
      soLenh: "",
      maBieuCuoc: "22H1LANH",
      tenBieuCuoc: "Hạ container rỗng lạnh",
      dvt: "BOX",
      loaiCongViec: "Hạ container",
      ptgn: "BAI-XE",
      loaiHang: "ER",
      kichCoISO: "42G0",
      hangRong: "E",
      noiNgoai: "L",
      soLuong: 1,
      donGia: 396000,
      chietKhau: 0,
      donGiaCK: 0,
      donGiaSauCK: 396000,
      thanhTien: 396000,
      thue: 8,
      tienThue: 31680,
      tongTien: 427680,
      loaiTien: "VND",
    },
  ]);

  const gridRef = useRef<AgGridReact>(null);
  const [terminalptions, setTerminalOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const offsetRef = useRef<number>(0);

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

  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setTerminalOptions,
          setCargoOptions,
        },
        offsetRef,
        {
          terminal: true,
          cargo: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string) => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD)
        .map((item) => item.localSztp);
    },
    [localSztpOptions]
  );

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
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
        const allCusIDs = rowData
          .map((row) => row.maBieuCuoc)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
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
    [rowData, mes]
  );

  useEffect(() => {
    const loadRowOptions = () => {
      const newRowOptions: Record<number, string[]> = {};
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.maBieuCuoc) {
          const options = fetchFilteredLocalSZPTOptions(row.maBieuCuoc);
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
        field: "soPhieuTinhCuoc",
        headerName: "Số phiếu tính cước",
        sortable: true,
        editable: true,
        filter: true,
      },
      {
        field: "soLenh",
        headerName: "Số lệnh",
        sortable: true,
        editable: true,
        filter: true,
      },
      {
        field: "maBieuCuoc",
        headerClass: "header-with-asterisk",
        headerName: "Mã biểu cước",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "maBieuCuoc", params);
        },
      },
      {
        field: "tenBieuCuoc",
        headerClass: "header-with-asterisk",
        headerName: "Tên biểu cước",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tenBieuCuoc", params);
        },
      },
      {
        field: "dvt",
        headerClass: "header-with-asterisk",
        headerName: "ĐVT",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "dvt", params);
        },
      },
      {
        field: "loaiCongViec",
        headerClass: "header-with-asterisk",
        headerName: "Loại công việc",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "loaiCongViec", params);
        },
      },
      {
        field: "ptgn",
        headerClass: "header-with-asterisk",
        headerName: "PTGN",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "ptgn", params);
        },
      },
      {
        field: "loaiHang",
        headerClass: "header-with-asterisk",
        headerName: "Loại hàng",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "loaiHang", params);
        },
      },
      {
        field: "kichCoISO",
        headerClass: "header-with-asterisk",
        headerName: "Kích cỡ ISO",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "kichCoISO", params);
        },
      },
      {
        field: "hangRong",
        headerClass: "header-with-asterisk",
        headerName: "Hàng Rỗng (F/E)",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "hangRong", params);
        },
      },
      {
        field: "noiNgoai",
        headerClass: "header-with-asterisk",
        headerName: "Nội",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "noiNgoai", params);
        },
      },
      {
        field: "soLuong",
        headerClass: "header-with-asterisk",
        headerName: "Số lượng",
        editable: true,
        filter: true,
        type: "numericColumn",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "soLuong", params);
        },
      },
      {
        field: "donGia",
        headerClass: "header-with-asterisk",
        headerName: "Đơn giá",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "donGia", params);
        },
      },
      {
        field: "chietKhau",
        headerName: "Chiết khấu (%)",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toFixed(2) : "";
        },
      },
      {
        field: "donGiaCK",
        headerName: "Đơn giá CK",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
      },
      {
        field: "donGiaSauCK",
        headerName: "Đơn giá sau CK",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
      },
      {
        field: "thanhTien",
        headerClass: "header-with-asterisk",
        headerName: "Thành tiền",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "thanhTien", params);
        },
      },
      {
        field: "thue",
        headerClass: "header-with-asterisk",
        headerName: "Thuế (%)",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toFixed(2) : "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "thue", params);
        },
      },
      {
        field: "tienThue",
        headerClass: "header-with-asterisk",
        headerName: "Tiền thuế",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tienThue", params);
        },
      },
      {
        field: "tongTien",
        headerClass: "header-with-asterisk",
        headerName: "Tổng tiền",
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tongTien", params);
        },
      },
      {
        field: "loaiTien",
        headerClass: "header-with-asterisk",
        headerName: "Loại tiền",
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "loaiTien", params);
        },
      },
    ],
    [duplicateCusIDs, itemErrorCellStyle]
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }

      const newRows = editedRows.filter((row) => !row.id);
      try {
        const newEntries = newRows.map((row) => {
          const filteredRow = Object.fromEntries(
            Object.entries(row).filter(([, value]) => value !== null)
          );
          return {
            ...filteredRow,
            shipKey: "selectedShipKey", // This should be passed as prop
          };
        });

        try {
          const erro = await AddCreditLenhHaContHang(newEntries);
          if (erro.data.length > 0) {
            console.log("Errors from AddCreditLenhHaContHang:", erro.data);
          } else {
            showSuccess(mes("success.rowsAdded", { count: newEntries.length }));
          }
        } catch (error: any) {
          console.log("Error from AddCreditLenhHaContHang:", error);
          showError(
            mes("error.processingRows", {
              error: error.response?.data?.message || "Lỗi khi lưu dữ liệu",
              count: newRows.length,
            })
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
  }, [editedRows, mes, duplicateCusIDs]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: FeeData[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            id: `${Date.now()}_${i}`,
            soPhieuTinhCuoc: "",
            soLenh: "",
            maBieuCuoc: "",
            tenBieuCuoc: "",
            dvt: "",
            loaiCongViec: "",
            ptgn: "",
            loaiHang: "",
            kichCoISO: "",
            hangRong: "",
            noiNgoai: "",
            soLuong: 0,
            donGia: 0,
            chietKhau: 0,
            donGiaCK: 0,
            donGiaSauCK: 0,
            thanhTien: 0,
            thue: 0,
            tienThue: 0,
            tongTien: 0,
            loaiTien: "",
          });
        }
        setRowData((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  return (
    <Card className="table-card">
      <AgGridComponent
        loading={false}
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        maxRowsVisible={10}
        columnFlex={0}
        rowSelection="multiple"
        headerHeight={40}
        defaultColDef={{
          resizable: true,
          sortable: true,
          filter: true,
          flex: 1,
          minWidth: 100,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          onSave: onSave,
          showAddRowsModal: true,
          modalInitialCount: 1,
          onModalOk: handleModalOk,
        }}
        showRadioButtons={showRadioButtons}
        radioButtonsProps={radioButtonsProps}
      />
    </Card>
  );
}
