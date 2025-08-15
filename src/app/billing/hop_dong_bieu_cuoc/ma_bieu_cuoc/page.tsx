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

// Define a new type for this page - Rate Code Management
interface RateCodeRow {
  id?: string;
  unitKey?: string;
  maBieuCuoc: string;
  dienGiai: string;
  donViHoaDon: string;
  tkDoanhThu: string;
  mappingHTKT: string;
  vat: boolean;
  giamGia: boolean;
  isError?: boolean;
  isSaved?: boolean;
  errorMessages?: string;
}

// Sample data for rate codes based on actual table
const sampleRateCodes: RateCodeRow[] = [
  {
    id: "1",
    maBieuCuoc: "22H2",
    dienGiai: "Hạ container",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP12182",
    vat: false,
    giamGia: false,
  },
  {
    id: "2",
    maBieuCuoc: "22H1",
    dienGiai: "Hạ container lạnh",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP12183",
    vat: false,
    giamGia: false,
  },
  {
    id: "3",
    maBieuCuoc: "22H1LANH",
    dienGiai: "Hạ container lạnh",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP032",
    vat: false,
    giamGia: false,
  },
  {
    id: "4",
    maBieuCuoc: "29C1",
    dienGiai: "Cân container",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP124",
    vat: false,
    giamGia: false,
  },
  {
    id: "5",
    maBieuCuoc: "22N2",
    dienGiai: "Nâng container",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP126",
    vat: false,
    giamGia: false,
  },
  {
    id: "6",
    maBieuCuoc: "22N1",
    dienGiai: "Nâng container lạnh",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP123",
    vat: false,
    giamGia: false,
  },
  {
    id: "7",
    maBieuCuoc: "22N1LANH",
    dienGiai: "Nâng container lạnh",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP12182",
    vat: false,
    giamGia: false,
  },
  {
    id: "8",
    maBieuCuoc: "22DX1",
    dienGiai: "Đóng hàng từ xe vào container",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP12183",
    vat: false,
    giamGia: false,
  },
  {
    id: "9",
    maBieuCuoc: "25V1",
    dienGiai: "Vệ sinh container (Nhóm 1)",
    donViHoaDon: "BOX",
    tkDoanhThu: "",
    mappingHTKT: "CP032",
    vat: false,
    giamGia: false,
  },
  {
    id: "10",
    maBieuCuoc: "22DG1",
    dienGiai: "Cước cung cấp điện container lạnh",
    donViHoaDon: "BOH",
    tkDoanhThu: "",
    mappingHTKT: "CP124",
    vat: false,
    giamGia: false,
  },
  {
    id: "11",
    maBieuCuoc: "22DG1XN",
    dienGiai: "Cước cắm container lạnh (Power Supply)",
    donViHoaDon: "BOH",
    tkDoanhThu: "",
    mappingHTKT: "CP126",
    vat: false,
    giamGia: false,
  },
  {
    id: "12",
    maBieuCuoc: "24PW1",
    dienGiai: "Lưu bãi container",
    donViHoaDon: "BOD",
    tkDoanhThu: "",
    mappingHTKT: "CP123",
    vat: false,
    giamGia: false,
  },
  {
    id: "13",
    maBieuCuoc: "23LB1",
    dienGiai: "Lưu bãi container lạnh",
    donViHoaDon: "BOD",
    tkDoanhThu: "",
    mappingHTKT: "CP12182",
    vat: false,
    giamGia: false,
  },
  {
    id: "14",
    maBieuCuoc: "23LB1LANH",
    dienGiai: "Lưu bãi container lạnh",
    donViHoaDon: "BOD",
    tkDoanhThu: "",
    mappingHTKT: "CP12183",
    vat: false,
    giamGia: false,
  },
  {
    id: "15",
    maBieuCuoc: "24PW2",
    dienGiai: "Lưu bãi container",
    donViHoaDon: "BOD",
    tkDoanhThu: "",
    mappingHTKT: "CP032",
    vat: false,
    giamGia: false,
  },
  {
    id: "16",
    maBieuCuoc: "22CBNH",
    dienGiai: "Cước cắm container lạnh",
    donViHoaDon: "BOH",
    tkDoanhThu: "",
    mappingHTKT: "CP124",
    vat: false,
    giamGia: false,
  },
];

const MaBieuCuocPage: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<RateCodeRow[]>([]);
  const t = useTranslations("RateCode");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<RateCodeRow[]>([]);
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
      let filteredData = [...sampleRateCodes];
      if (param) {
        const searchTerm = param.toLowerCase();
        filteredData = sampleRateCodes.filter(
          (item) =>
            item.maBieuCuoc.toLowerCase().includes(searchTerm) ||
            item.dienGiai.toLowerCase().includes(searchTerm) ||
            item.donViHoaDon.toLowerCase().includes(searchTerm) ||
            item.tkDoanhThu.toLowerCase().includes(searchTerm) ||
            item.mappingHTKT.toLowerCase().includes(searchTerm)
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
  }, [currentPage, pageSize]);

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
    (data: RateCodeRow): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];
      const requiredFields: Array<{
        field: keyof RateCodeRow;
        label: string;
      }> = [
        { field: "maBieuCuoc", label: t("maBieuCuoc") },
        { field: "dienGiai", label: t("dienGiai") },
        { field: "donViHoaDon", label: t("donViHoaDon") },
        { field: "mappingHTKT", label: t("mappingHTKT") },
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
                isSaved: isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );
      return isValid;
    },
    [t, mes]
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
        field: "donViHoaDon",
        headerClass: "header-with-asterisk",
        headerName: t("donViHoaDon"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: ["BOX", "BOH", "BOD"],
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "donViHoaDon", params);
        },
      },
      {
        field: "tkDoanhThu",
        headerName: t("tkDoanhThu"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "tkDoanhThu", params);
        },
      },
      {
        field: "mappingHTKT",
        headerClass: "header-with-asterisk",
        headerName: t("mappingHTKT"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "mappingHTKT", params);
        },
      },
      {
        field: "vat",
        headerName: t("vat"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "vat", params);
        },
      },
      {
        field: "giamGia",
        headerName: t("giamGia"),
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "giamGia", params);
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
        // Detect duplicates by maBieuCuoc across all rows
        const allCodes = rowData
          .map((row) => row.maBieuCuoc)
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
    [rowData, mes]
  );

  // !! Step 7
  // Sử dụng hook để hỗ trợ dán dữ liệu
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

  // !! Step 8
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

          // Update rowData to include the new rows with IDs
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
        const newRows: RateCodeRow[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            maBieuCuoc: "",
            dienGiai: "",
            donViHoaDon: "",
            tkDoanhThu: "",
            mappingHTKT: "",
            vat: false,
            giamGia: false,
          });
        }
        setRowData((prev) => [...newRows, ...prev]);
        // Add new rows to editedRows so they can be saved
        setEditedRows((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count }));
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
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Simulate API call for deletion
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.maBieuCuoc === data.maBieuCuoc
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setEditedRows((prevEditedRows) =>
          prevEditedRows.filter(
            (row) => !selectedData.some((data) => row.unitKey === data.unitKey)
          )
        );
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
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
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
          </>
        }
      />
    </div>
  );
};

export default MaBieuCuocPage;
