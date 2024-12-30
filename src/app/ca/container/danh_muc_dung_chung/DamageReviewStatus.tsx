/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import { dtoDmgCode } from "@/model/ca/container/dmgCode";
import {
  addDmgCode,
  deleteDmgCode,
  getDmgCode,
  updateDmgCode,
} from "@/services/ca/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Modal } from "antd"; // Import Modal and InputNumber from Ant Design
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

const DamageReviewStatus: React.FC = () => {
  const t = useTranslations("ContainerStatus"); // Use translations for ContainerStatus
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoDmgCode[]>([]); // Track edited rows
  const [rowData, setRowData] = useState<dtoDmgCode[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);
  const [rowDataTemp, setrowDataTemp] = useState<dtoDmgCode[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const fetchDataCus = async () => {
    try {
      const searchFilter: any = [];
      searchFilter.push({
        key: "gnrlType",
        type: FilterOperationType.Eq,
        value: "DMD",
      });
      const res = await getDmgCode(searchFilter);
      // const filteredData = res.data.data.filter(
      //   (item: dtoDmgCode) => item.gnrlType === "DMD"
      // );
      const allData = res.data.data; // Retrieve all data
      setrowDataTemp(allData);
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };
  useEffect(() => {
    fetchDataCus();
  }, []);
  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  useEffect(() => {
    fetchDataCus();
  }, []);
  const validateRowData = useCallback(
    (data: dtoDmgCode): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.gnrlCode) || {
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
      if (!validateField(t("noId"), data.gnrlCode, true)) {
        newErrors.push("gnrlCode");
        isValid = false;
      }
      if (!validateField(t("description"), data.gnrlNm, true)) {
        newErrors.push("gnrlNm");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.gnrlCode, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.gnrlCode === data.gnrlCode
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
          (row) => row.gnrlCode !== event.data.gnrlCode
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData.map((row) => row.gnrlCode);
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
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "gnrlCode",
        headerClass: "header-with-asterisk",
        headerName:
          t("code") + (validationErrors.includes("gnrlCode") ? " ⚠️" : ""),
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
            params.data.gnrlCode = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      }, // Translated column header
      {
        field: "gnrlNm",
        headerClass: "header-with-asterisk",
        headerName:
          t("description") + (validationErrors.includes("gnrlNm") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("gnrlNm")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },
      {
        field: "damageChk",
        headerName: t("damaged"),
        editable: true,
        cellEditor: "agCheckboxCellEditor", // Use checkbox editor
        cellRenderer: "agCheckboxCellRenderer", // Ensure checkbox is rendered
      },
    ],
    [t]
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
      // Remove duplicates by cusCDwithin editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.gnrlCode === row.gnrlCode);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoDmgCode[]);

      // Check if there are any duplicate cusCDentries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.gnrlCode === row.gnrlCode && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.gnrlCode }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) =>
          !rowDataTemp.some((existing) => existing.gnrlCode === row.gnrlCode)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.gnrlCode === row.gnrlCode
        );
        if (isUpdated && !updatedRowIds.has(row.gnrlCode)) {
          updatedRowIds.add(row.gnrlCode);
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
              invalidRows.some(
                (invalidRow) => invalidRow.gnrlCode === row.gnrlCode
              )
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
              const newRow = {
                gnrlType: "DMD",
                gnrlCode: row.gnrlCode,
                damageChk: row.damageChk,
                gnrlNm: row.gnrlNm,
              };
              await addDmgCode(newRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            updatedRows.map(async (row: any) => {
              // Define `row` with the required fields for update
              const updatedRow = {
                gnrlType: "DMD",
                gnrlCode: row.gnrlCode,
                gnrlNm: row.gnrlNm,
                damageChk: row.damageChk,
              };
              await updateDmgCode(row.id, updatedRow);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.gnrlCode === row.gnrlCode)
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
  }, [editedRows, rowDataTemp, validateRowData, mes]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoDmgCode[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          gnrlCode: "",
          gnrlNm: "",
          gnrlType: "DMD",
          damageChk: false,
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
              await deleteDmgCode(data.id);
              fetchDataCus();
            }
            // Dù có id hay không, cũng xóa dòng khỏi rowData
            const index = remainingRows.findIndex(
              (row) => row.gnrlCode === data.gnrlCode
            );
            if (index !== -1) {
              remainingRows.splice(index, 1);
            }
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
    }, [rowData, t]);
  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box-DMD") as HTMLInputElement).value
    );
  }, []);
  if (!isClient) {
    return null; // Prevent server-side rendering
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}:</label>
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
      <>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <InputSearch
            placeholder={t("search")}
            id="filter-text-box-DMD"
            onInput={onFilterTextBoxChanged}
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
          maxRowsVisible={8}
          columnFlex={1}
        />
      </>
    </div>
  );
};

export default DamageReviewStatus;
