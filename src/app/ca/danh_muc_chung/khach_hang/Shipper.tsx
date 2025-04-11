/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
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
import { InputNumber, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "react-toastify";
import "@/app/globals.css";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { ChangedValue } from "@/model/dtoUpdate";
import { useSelector } from "react-redux";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";

const Shipper: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCustomer[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCustomer[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false); // Thêm state loading
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [data] = useState([
    { code: "C", value: "Thanh toán ngay" },
    { code: "M", value: "Thanh toán sau" },
  ]);
  const [searchTerm, setSearchTerm] = useState(""); // State cho từ khóa tìm kiếm
  const [rowDataTemp, setrowDataTemp] = useState<dtoCustomer[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const t = useTranslations("Custommer");
  const mes = useTranslations("HandleNotion");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowSelected, setRowSelected] = useState<number>(0);
  const gridRef = useRef<AgGridReact>(null);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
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
      setrowDataTemp(allData);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response.data);
    } finally {
      setLoading(false);
    }
  };
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  useEffect(() => {
    fetchDataCus();
  }, []);
  const validateRowData = useCallback(
    (data: dtoCustomer): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cusCD) || {
        isSaved: false,
        isError: false,
      };

      // Skip validation if the row is already saved
      if (currentStatus.isSaved) {
        return true;
      }

      let isValid = true;
      const newErrors: string[] = [];

      // Apply validation checks
      if (!validateField(t("noID"), data.cusCD, true, 'cusCD')) {
        newErrors.push("cusCD");
        isValid = false;
      }
      if (!validateField(t("Customer Name"), data.cusName, true, 'cusName')) {
        newErrors.push("cusName");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cusCD, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.cusCD === data.cusCD
            ? { ...row, isError: !isValid, isSaved: isValid }
            : row
        )
      );

      return isValid;
    },
    [t, rowStatus]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id; // Lấy id của dòng
      const unitKey = event.data.unitKey; // Lấy unitKey của dòng
      const fieldName: any = event.colDef.field; // Tên trường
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
        const updatedRows = prev.filter((row) => row.unitKey !== unitKey);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData.map((row) => row.cusCD);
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

  // Thêm cellStyle trong columnDefs để thay đổi màu border khi có lỗi
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        width: 210,
        field: "cusCD",
        headerName:
          t("noID") + (validationErrors.includes("cusCD") ? " ⚠️" : ""),
        headerClass: "header-with-asterisk",
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cusCD")
            ?.message || "",

        editable: true,
        cellStyle: (params) => {
          // Check if the current cusCDis in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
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
        width: 210,
        headerName:
          t("Customer Name") +
          (validationErrors.includes("cusName") ? " ⚠️" : ""),
        headerClass: "header-with-asterisk",
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cusName")
            ?.message || "",

        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("cusName")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },
      {
        field: "vatCD",
        headerName: t("VATCode"),
        editable: true,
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
      },
      {
        field: "fax",
        headerName: t("Fax"),
        editable: true,
      },
      {
        field: "address",
        headerName: t("Address"),
        editable: true,
      },
      {
        field: "email",
        headerName: t("Email"),
        editable: true,
      },
      {
        field: "isActive",
        headerName: t("Active"),
        editable: true, // Cần bật editable để kích hoạt cellEditor khi double-click
        cellRendererSelector: (params) => {
          return {
            component: "agCheckboxCellRenderer",
            params: {
              disabled: true, // Vô hiệu hóa checkbox (chỉ hiển thị)
            },
          };
        },
        cellEditor: "agCheckboxCellEditor",
        suppressClickEdit: true,
      },
      {
        field: "paymentType",
        headerName: t("paymentMethod"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: data.map((item) => item.code), // Sử dụng code để lưu trữ
        },
        valueFormatter: (params) => {
          const found = data.find((item) => item.code === params.value);
          return found ? found.value : params.value; // Hiển thị value tương ứng
        },
      },
    ],
    [t, validationErrors, duplicateCusIDs, validationErrorsFromRedux, data]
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
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);
  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onSave = useCallback(async () => {
    if (gridRef.current) {
      gridRef.current.api.stopEditing();
      if (editedRows.length > 0) {
        // Remove duplicates by cusCDwithin editedRows (keep the latest entry)
        const uniqueEditedRows = editedRows.reduce((acc, row) => {
          const exists = acc.some((r) => r.cusCD === row.cusCD);
          if (!exists) acc.push(row);
          return acc;
        }, [] as dtoCustomer[]);

        // Check if there are any duplicate cusCDentries compared to rowDataTemp
        const duplicateRows = uniqueEditedRows.filter((row) =>
          rowDataTemp.some(
            (existingRow) =>
              existingRow.cusCD === row.cusCD && !row.id && existingRow !== row
          )
        );

        if (duplicateRows.length > 0) {
          setValidationErrors(
            duplicateRows.map((row) => mes("duplicateID", { id: row.cusCD }))
          );
          toast.error(mes("error.duplicateIDs"));
          return;
        }
        const updatedRowIds = new Set<string>();
        const newRows = editedRows.filter(
          (row) => !rowDataTemp.some((existing) => existing.cusCD === row.cusCD)
        );
        const updatedRows = editedRows.filter((row) => {
          const isUpdated = rowDataTemp.some(
            (existing) => existing.cusCD === row.cusCD
          );
          if (isUpdated && !updatedRowIds.has(row.cusCD)) {
            updatedRowIds.add(row.cusCD);
            return true;
          }
          return false;
        });

        try {
          // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
          const invalidRows = editedRows.filter((row) => !validateRowData(row));

          if (invalidRows.length > 0) {
            toast.error(mes("error.invalidData"));

            // Đánh dấu lỗi cho các dòng không hợp lệ
            setRowData((prevRowData) =>
              prevRowData.map((row) =>
                invalidRows.some((invalidRow) => invalidRow.cusCD === row.cusCD)
                  ? { ...row, isError: true, isSaved: false }
                  : row
              )
            );
            return; // Dừng lại nếu có lỗi
          }

          // Xử lý thêm các hàng mới
          if (newRows.length > 0) {
            await Promise.all(
              newRows.map(async (row) => {
                const filteredRow = Object.fromEntries(
                  Object.entries(row).filter(([_, value]) => value !== "")
                ) as dtoCustomer;
                delete filteredRow.unitKey;
                await addCustomer(filteredRow);
              })
            );
            toast.success(
              mes("success.newCustomersAdded", { count: newRows.length })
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
            toast.success(
              mes("success.customersUpdated", { count: changedValues.length })
            );
          }

          // Sau khi lưu thành công, đặt lại cờ cho các dòng
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              editedRows.some((editedRow) => editedRow.cusCD === row.cusCD)
                ? { ...row, isError: false, isSaved: true }
                : row
            )
          );
        } catch (error: any) {
          const errorMessage =
            error.response?.data?.message || error.message || "Unknown error";
          toast.error(mes("error.processingRows", { error: errorMessage }));
        }

        setEditedRows([]);
        setDuplicateCusIDs([]);
        fetchDataCus();
      } else {
        toast.info(mes("info.noChanges"));
      }
    }
  }, [editedRows, rowDataTemp, validateRowData, mes, changedValues]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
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
          isActive: true,
          isAgency: false,
          isOpr: false,
          paymentType: "Thanh toán ngay",
        });
      }

      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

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
        toast.success(mes("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  //tìm kiếm all col
  const onFilterTextBoxChangedd = useCallback(() => {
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
      <Modal
        title="Thêm dòng mới"
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{mes("addRowsPrompt")}</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box-O"
                onInput={onFilterTextBoxChangedd}
              />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
                rowSelected={rowSelected}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={16}
              columnFlex={0}
              loading={loading}
            />
          </>
        }
      />
    </div>
  );
};

export default Shipper;
