/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { dtoCustomer } from "@/model/ca/danh_muc_chung/customer";
import {
  addCustomer,
  deteleCustomer,
  getCustomer,
  updateCustomer,
} from "@/services/ca/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "@/app/globals.css";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { ChangedValue } from "@/model/dtoUpdate";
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

const Shipper: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCustomer[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCustomer[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false); // Thêm state loading
  const [data] = useState([
    { code: "C", value: "Thanh toán ngay" },
    { code: "M", value: "Thanh toán sau" },
  ]);
  const t = useTranslations("Custommer");
  const mes = useTranslations("HandleNotion");
  const [rowSelected, setRowSelected] = useState<number>(0);
  const gridRef = useRef<AgGridReact>(null);

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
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
  const fetchDataCus = async () => {
    try {
      setLoading(true);
      const searchFilter: any = [];
      searchFilter.push({
        key: "isOwner",
        type: FilterOperationType.Eq,
        value: true,
      });
      const res = await getCustomer(searchFilter);
      const allData = res.data.data; // Retrieve all data
      setRowData(allData);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      showError(mes("error.serverInfor"));
    } finally {
      setLoading(false);
    }
  };

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  useEffect(() => {
    fetchDataCus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    (data: dtoCustomer): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof dtoCustomer;
        label: string;
      }> = [
        { field: "cusCD", label: t("noID") },
        { field: "cusName", label: t("Customer Name") },
        { field: "vatCD", label: t("VATCode") },
      ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });

      // Update rowData with validation result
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);
  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, mes]);

  // Thêm cellStyle trong columnDefs để thay đổi màu border khi có lỗi
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        flex: 2,
        minWidth: 210,
        field: "cusCD",
        headerName: t("noID"),
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cusCD", params);
        },
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.cusCD = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "cusName",
        flex: 2,
        minWidth: 210,
        headerName: t("Customer Name"),
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cusName", params);
        },
      },
      {
        field: "vatCD",
        headerName: t("VATCode"),
        headerClass: "header-with-asterisk",
        editable: true,
        flex: 2,
        minWidth: 210,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "vatCD", params);
        },
      },
      // {
      //   field: "paymentType",
      //   headerName: t("Customer Type"),
      //   editable: true,
      // },
      {
        field: "tel",
        headerName: t("Phone"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "fax",
        headerName: t("Fax"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "address",
        headerName: t("Address"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "email",
        headerName: t("Email"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "isActive",
        headerName: t("Active"),
        editable: true, // Cần bật editable để kích hoạt cellEditor khi double-click
        cellEditor: "agCheckboxCellEditor",
        suppressClickEdit: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "paymentType",
        headerName: t("paymentMethod"),
        editable: true,
        filter: "agTextColumnFilter",
        valueGetter: (params) => {
          const found = data.find(
            (item) => item.code === params.data.paymentType
          );
          return found ? found.value : params.data.paymentType;
        },
        flex: 2,
        minWidth: 210,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: data.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = data.find((item) => item.code === params.value);
          return found ? found.value : params.value;
        },
      },
    ],
    [t, duplicateCusIDs, data, itemErrorCellStyle]
  );

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id; // Lấy id của dòng
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field; // Tên trường
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );
      // Cập nhật mảng changedValues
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
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData
          .map((row) => row.cusCD)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node], // Chỉ làm mới dòng đã chỉnh sửa
          });
        }
        return updatedRows;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rowData]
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);
  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs, rowData, editedRows, changedValues]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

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

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              await addCustomer(row);
            })
          );
          showSuccess(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (changedValues.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateCustomer(row.id, updateData);
            })
          );
          showSuccess(
            mes("success.customersUpdated", { count: changedValues.length })
          );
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
        setEditedRows([]);
        setDuplicateCusIDs([]);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    editedRows,
    validateRowData,
    mes,
    changedValues,
    duplicateCusIDs,
    rowData,
  ]);

  const handleModalOk = useCallback(
    (newRowsCount: number) => {
      if (newRowsCount > 0) {
        const newRows: dtoCustomer[] = [];
        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            cusCD: "",
            cusName: "",
            vatCD: "",
            tel: "",
            fax: "",
            address: "",
            email: "",
            isOwner: true,
            isLogis: false,
            isTrans: false,
            isOther: false,
            isActive: false,
            isAgency: false,
            isOpr: false,
            paymentType: "Thanh toán ngay",
          });
        }

        // Use unshift to add new rows to the top
        setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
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
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deteleCustomer(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.cusCD === data.cusCD
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => row.unitKey !== data.unitKey)
          );
        }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowData, mes]);

  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box-O") as HTMLInputElement).value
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
              maxRowsVisible={10}
              columnFlex={0}
              loading={loading}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box-O",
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
            />
          </>
        }
      />
    </div>
  );
};

export default Shipper;
