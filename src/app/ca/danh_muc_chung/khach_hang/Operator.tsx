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
import { Checkbox, InputNumber, Modal, Tabs } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "react-toastify";
import "./index.scss";

const Operator: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCustomer[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoCustomer[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [searchTerm, setSearchTerm] = useState(""); // State cho từ khóa tìm kiếm
  const [rowDataTemp, setrowDataTemp] = useState<dtoCustomer[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const t = useTranslations("Custommer");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getCustomer();
      const allData = res.data.data; // Retrieve all data

      // If a search term is provided, filter data based on multiple fields
      const filteredData = searchText
        ? allData.filter(
            (item: dtoCustomer) =>
              item.isOpr === true && // Only include items where isOwner is true
              (item.cusID.toLowerCase().includes(searchText.toLowerCase()) ||
                item.cusName
                  ?.toLowerCase()
                  .includes(searchText.toLowerCase()) ||
                item.vatCD?.toLowerCase().includes(searchText.toLowerCase()) ||
                item.cusType?.toString().includes(searchText) ||
                item.tel?.toString().includes(searchText) ||
                item.fax?.toString().includes(searchText) ||
                item.address?.toString().includes(searchText) ||
                item.email?.toString().includes(searchText) ||
                item.isActive?.toString().includes(searchText))
          )
        : allData.filter((item: dtoCustomer) => item.isOpr === true); // If no search text, only show items where isOwner is true

      setrowDataTemp(allData);
      setRowData(filteredData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);
  const validateRowData = useCallback(
    (data: dtoCustomer): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cusID) || {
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
      if (!validateField(t("noID"), data.cusID, 50, true)) {
        newErrors.push("cusID");
        isValid = false;
      }
      if (!validateField(t("Customer Name"), data.cusName, 400, true)) {
        newErrors.push("cusName");
        isValid = false;
      }
      if (!validateField(t("Customer Type"), data.cusType, 50, true)) {
        newErrors.push("cusType");
        isValid = false;
      }
      if (!validateField(t("Phone"), data.tel, 50, true)) {
        newErrors.push("tel");
        isValid = false;
      }
      if (!validateField(t("VATCode"), data.vatCD, 50, true)) {
        newErrors.push("vatCD");
        isValid = false;
      }
      if (!validateField(t("Fax"), data.fax, 50, true)) {
        newErrors.push("fax");
        isValid = false;
      }
      if (!validateField(t("Address"), data.address, 50, true)) {
        newErrors.push("address");
        isValid = false;
      }
      if (!validateField(t("Email"), data.email, 50, true)) {
        newErrors.push("email");
        isValid = false;
      }
      if (!validateField(t("Active"), data.isActive, 50, true && false)) {
        newErrors.push("isActive");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cusID, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.cusID === data.cusID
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
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const updatedRows = prev.filter(
          (row) => row.cusID !== event.data.cusID
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.cusID);
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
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
        field: "cusID",
        headerName:
          t("noID") + (validationErrors.includes("cusID") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
      },
      {
        field: "cusName",
        headerName:
          t("Customer Name") +
          (validationErrors.includes("cusName") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("cusName")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },
      {
        field: "vatCD",
        headerName:
          t("VATCode") + (validationErrors.includes("vatCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("vatCD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "cusType",
        headerName:
          t("Customer Type") +
          (validationErrors.includes("cusType") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("cusType")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "tel",
        headerName:
          t("Phone") + (validationErrors.includes("tel") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("tel")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "fax",
        headerName: t("Fax") + (validationErrors.includes("fax") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("fax")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "address",
        headerName:
          t("Address") + (validationErrors.includes("address") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("address")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "email",
        headerName:
          t("Email") + (validationErrors.includes("email") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("email")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "isActive",
        headerName:
          t("Active") + (validationErrors.includes("isActive") ? " ⚠️" : ""),
        editable: true,
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value}
            onChange={(e) => {
              params.node.setDataValue("isActive", e.target.checked); // Update cell value
            }}
          />
        ),
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("isActive")
            ? { border: "1px solid orange" }
            : null,
      },
    ],
    [t, validationErrors, duplicateCusIDs]
  );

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
    if (editedRows.length > 0) {
      // Remove duplicates by cusID within editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.cusID === row.cusID);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoCustomer[]);

      // Check if there are any duplicate cusID entries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cusID === row.cusID && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => t("duplicateID", { id: row.cusID }))
        );
        toast.error(t("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.cusID === row.cusID)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.cusID === row.cusID
        );
        if (isUpdated && !updatedRowIds.has(row.cusID)) {
          updatedRowIds.add(row.cusID);
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
          toast.error(t("error.invalidData"));

          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some((invalidRow) => invalidRow.cusID === row.cusID)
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
              await addCustomer(row);
            })
          );
          toast.success(
            t("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            updatedRows.map(async (row: any) => {
              // Define `row` with the required fields for update
              const updatedRow = {
                cusID: row.cusID,
                cusName: row.cusName || "",
                vat: row.vat || "",
                cusType: row.cusType || "",
                tel: row.tel || "",
                fax: row.fax || "",
                address: row.address || "",
                email: row.email || "",
                isOwner: row.isOwner || false,
                isLogis: row.isLogis || false,
                isTrans: row.isTrans || false,
                isOther: row.isOther || false,
                isActive: row.isActive || (true && false),
                isAgency: row.isAgency || false,
                isOpr: row.isOpr || true,
              };
              await updateCustomer(row.id, updatedRow);
            })
          );
          toast.success(
            t("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cusID === row.cusID)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(t("error.processingRows", { error: errorMessage }));
      }

      setEditedRows([]);
      setDuplicateCusIDs([]);
      fetchDataCus();
    } else {
      toast.info(t("info.noChanges"));
    }
  }, [editedRows, rowDataTemp, validateRowData, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCustomer[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          cusID: "",
          cusName: "",
          vatCD: "",
          cusType: "",
          tel: "",
          fax: "",
          address: "",
          email: "",
          isOwner: false,
          isLogis: false,
          isTrans: false,
          isOther: false,
          isActive: true,
          isAgency: false,
          isOpr: true,
        });
      }

      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(t("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(t("error.invalidRowCount"));
    }
  }, [newRowsCount, t]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deteleCustomer(data.id); // Xóa từng khách hàng dựa trên cusID
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.cusID === row.cusID)
        );
        setRowData(remainingRows);
        toast.success(t("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        toast.error(
          t("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(t("warning.noRowsSelected"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("addModalTitle")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={16}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default Operator;
