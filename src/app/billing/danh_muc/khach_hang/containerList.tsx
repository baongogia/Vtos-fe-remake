/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import AgGridComponent from "@/components/basicUI/cTableAG";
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
  dtoCustomer,
  dtoCustomerBilling,
} from "@/model/ca/danh_muc_chung/customer";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  addCustomer,
  deteleCustomer,
  getCustomer,
  updateCustomer,
} from "@/services/ca/api";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Checkbox } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";

interface Props {
  filter: any;
  filterAction: boolean;
}

const ContainerList: React.FC<Props> = ({ filter, filterAction }) => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCustomer[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCustomer[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false); // Thêm state loading
  const [data] = useState([
    { code: "C", value: "Thanh toán ngay" },
    { code: "M", value: "Thanh toán sau" },
  ]);
  const [paymentTypeOptions] = useState([
    { value: "CRE", label: "Thu ngay" },
    { value: "CAS", label: "Thu sau" },
  ]);
  const t = useTranslations("Custommer");
  const gridRef = useRef<AgGridReact>(null);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const mes = useTranslations("HandleNotion");
  const [columnFlex, setColumnFlex] = useState(0);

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

  const fetchData = useCallback(
    async (
      cusType?: string,
      cusCD?: string,
      cusName?: string,
      taxcode?: string,
      httt?: string
    ) => {
      try {
        setLoading(true);
        const searchFilter: any = [];

        // Thay vì truyền cusType trực tiếp -> kiểm tra và map sang field API cần
        if (cusType !== "*" && cusType) {
          searchFilter.push({
            key: cusType,
            type: FilterOperationType.Eq,
            value: true,
          });
        }
        if (cusCD) {
          searchFilter.push({
            key: "cusCD",
            type: FilterOperationType.IContains,
            value: cusCD,
          });
        }
        if (cusName) {
          searchFilter.push({
            key: "cusName",
            type: FilterOperationType.IContains,
            value: cusName,
          });
        }
        if (taxcode) {
          searchFilter.push({
            key: "taxcode",
            type: FilterOperationType.IContains,
            value: taxcode,
          });
        }
        if (httt !== "*" && httt) {
          searchFilter.push({
            key: "moneyCredit",
            type: FilterOperationType.IContains,
            value: httt,
          });
        }

        const res = await getCustomer(searchFilter);
        const allData = res.data.data; // Retrieve all data
        setRowData(allData);
      } catch (error: any) {
        console.error("Error fetching data:", error);
        showError(mes("error.serverInfor"));
      } finally {
        setLoading(false);
      }
    },
    [mes]
  );

  const fetchDataFilter = useCallback(() => {
    const { cusType, cusCD, cusName, taxcode, httt } = filter;
    fetchData(cusType, cusCD, cusName, taxcode, httt);
  }, [filter, fetchData]);

  useEffect(() => {
    if (filterAction) {
      fetchDataFilter();
    }
  }, [filterAction, filter]);

  const onSelectionChanged = useCallback(() => {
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
        // { field: "vatCD", label: t("VATCode") },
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
    [t]
  );

  useEffect(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.refreshHeader();
    }
  }, [itemErrorsFromRedux]);

  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cusCD",
        headerName: t("noID"),
        headerClass: "header-with-asterisk",
        editable: true,
        flex: 2,
        minWidth: 210,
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
        headerName: t("Customer Name"),
        editable: true,
        headerClass: "header-with-asterisk",
        flex: 2,
        minWidth: 210,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cusName", params);
        },
      },
      {
        field: "shortName",
        headerName: t("shortName"),
        editable: true,
        flex: 2,
        minWidth: 110,
      },
      {
        field: "address",
        headerName: t("Address"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "taxcode",
        headerName: t("taxcode"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "phone",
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
        field: "email",
        headerName: t("Email"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "emailDD",
        headerName: t("emailDD"),
        editable: true,
        flex: 2,
        minWidth: 210,
      },
      {
        field: "isEdo",
        headerName: t("isEdo"),
        editable: true,
        flex: 2,
        minWidth: 210,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isEdo", e.target.checked); // Update cell value
            }}
          />
        ),
      },
      {
        field: "isOpr",
        headerName: t("isOpr"),
        editable: true,
        flex: 2,
        minWidth: 210,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isOpr", e.target.checked); // Update cell value
            }}
          />
        ),
      },
      {
        field: "isOwner",
        headerName: t("isOwner"),
        editable: true,
        flex: 2,
        minWidth: 210,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isOwner", e.target.checked); // Update cell value
            }}
          />
        ),
      },
      {
        field: "isAgency",
        headerName: t("isAgency"),
        editable: true,
        flex: 2,
        minWidth: 210,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isAgency", e.target.checked); // Update cell value
            }}
          />
        ),
      },
      {
        field: "isLogis",
        headerName: t("isLogis"),
        editable: true,
        flex: 2,
        minWidth: 210,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isLogis", e.target.checked); // Update cell value
            }}
          />
        ),
      },
      {
        field: "isTrans",
        headerName: t("isTrans"),
        editable: true,
        flex: 2,
        minWidth: 210,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isTrans", e.target.checked); // Update cell value
            }}
          />
        ),
      },
      {
        field: "isOther",
        headerName: t("isOther"),
        editable: true,
        flex: 2,
        minWidth: 210,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isOther", e.target.checked); // Update cell value
            }}
          />
        ),
      },
      {
        field: "isActive",
        headerName: t("Active"),
        editable: true,
        flex: 2,
        minWidth: 210,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isActive", e.target.checked); // Update cell value
            }}
          />
        ),
      },
      // {
      //   field: "moneyCredit",
      //   headerName: t("paymentMethod"),
      //   editable: true,
      //   cellEditor: AntdSelectCellEditor,
      //   filter: "agTextColumnFilter",
      //   flex: 2,
      //   minWidth: 210,
      //   cellEditorParams: {
      //     values: paymentTypeOptions,
      //   },
      // },
      {
        field: "moneyCredit",
        headerName: t("paymentMethod"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        width: 200,
        flex: 2,
        minWidth: 210,
        cellEditorParams: {
          values: paymentTypeOptions,
        },
        valueFormatter: (params) => {
          const found = paymentTypeOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
    ],
    [t, duplicateCusIDs, data, itemErrorCellStyle, paymentTypeOptions]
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
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      // Nếu màn hình lớn hơn 1200px thì dùng columnFlex = 1
      setColumnFlex(width >= 1200 ? 1 : 0);
    };

    // Gọi ngay lần đầu
    handleResize();

    // Lắng nghe resize
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
    [rowData]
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

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              await addCustomer(row);
            })
          );
          showSuccess(
            t("success.newCustomersAdded", { count: newRows.length })
          );
        }
        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateCustomer(row.id, updateData);
            })
          );
          showSuccess(
            t("success.customersUpdated", { count: changedValues.length })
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
        // fetchData();
        fetchDataFilter();
        store.dispatch(clearAllItemErrors());
      } catch (error: any) {
        console.log(error);

        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    editedRows,
    validateRowData,
    changedValues,
    t,
    duplicateCusIDs,
    rowData,
    mes,
  ]);

  const handleModalOk = useCallback(
    (newRowsCount: number) => {
      if (newRowsCount > 0) {
        const newRows: dtoCustomerBilling[] = [];
        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`, // Tạo unitKey duy nhất
            cusCD: "",
            cusName: "",
            shortName: "",
            phone: "",
            fax: "",
            address: "",
            email: "",
            isOwner: false,
            isLogis: false,
            isTrans: false,
            isOther: false,
            isActive: true,
            isAgency: false,
            isOpr: false,
            isEdo: false,
            moneyCredit: "CRE",
          });
        }

        // Use unshift to add new rows to the top
        setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [t]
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
            // fetchData();
            fetchDataFilter();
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
    return null;
  }

  return (
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        onSelectionChanged={onSelectionChanged}
        maxRowsVisible={13}
        columnFlex={columnFlex}
        loading={loading}
        showSearch={true}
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
      />
    </>
  );
};

export default ContainerList;
