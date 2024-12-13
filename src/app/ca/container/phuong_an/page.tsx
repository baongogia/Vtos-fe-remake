/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoMethodDelivery } from "@/model/ca/container/method";
import {
  addMethodDelivery,
  deteleMethodDelivery,
  getMethodDelivery,
  updateMethodDelivery,
} from "@/services/ca/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

// Define the interface for your dtoMethodDelivery data

function InfoMethod() {
  const t = useTranslations("InfoMethod");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMethodDelivery[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoMethodDelivery[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoMethodDelivery[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [rowSelected, setRowSelected] = useState<number>(0);
  // Search function
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getMethodDelivery();
      const allData = res.data.data; // Retrieve all data

      // If a search term is provided, filter data based on multiple fields
      const filteredData = searchText
        ? allData.filter(
            (item: dtoMethodDelivery) =>
              item.cjModeCD?.toLowerCase().includes(searchText.toLowerCase()) ||
              item.cjModeName
                ?.toLowerCase()
                .includes(searchText.toLowerCase()) ||
              item.execTime?.toString().includes(searchText) ||
              item.id?.toString().includes(searchText)
          )
        : allData;

      setrowDataTemp(allData);
      setRowData(filteredData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);
  const validateRowData = useCallback(
    (data: dtoMethodDelivery): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cjModeCD || "") || {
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
      if (!validateField(t("serviceCode"), data.cjModeCD, true)) {
        newErrors.push("cjModeCD");
        isValid = false;
      }
      if (!validateField(t("serviceName"), data.cjModeName, true)) {
        newErrors.push("cjModeName");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cjModeCD || "", {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.cjModeCD === data.cjModeCD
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
          (row) => row.cjModeCD !== event.data.cjModeCD
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.cjModeCD);
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(
          Array.from(
            new Set(duplicates.filter((id): id is string => id !== undefined))
          )
        );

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
        field: "cjModeCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("serviceCode") +
          (validationErrors.includes("cjModeCD") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
      },
      {
        field: "cjModeName",
        headerClass: "header-with-asterisk",
        headerName:
          t("serviceName") +
          (validationErrors.includes("cjModeName") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("cjModeName")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },
      {
        field: "ischkCFS",
        headerName: t("ischkCFS"),
        editable: true,
        type: "numberColumn",
        // valueParser: (params) => {
        //   // Chuyển đổi giá trị nhập vào thành số, hoặc trả về 0 nếu không hợp lệ
        //   const parsedValue = parseFloat(params.newValue);
        //   return isNaN(parsedValue) ? 0 : parsedValue;
        // },
      },
      { field: "isCFSSRV", headerName: t("cfsService"), editable: true },
      { field: "isShipSRV", headerName: t("shipService"), editable: true },
      { field: "isYardSRV", headerName: t("yardService"), editable: true },
      {
        field: "isNonContSkVbit",
        headerName: t("nonContainerService"),
        editable: true,
      },
      {
        field: "isClean",
        headerName: t("sanitationService"),
        editable: true,
      },
      {
        field: "execTime",
        headerName: t("executionTime"),
        editable: true,
        valueGetter: (params) => (params.data.execTime ? "1" : "0"), // Display 1 for true, 0 for false
        valueSetter: (params) => {
          // Allow updating execTime as boolean
          params.data.execTime = params.newValue === "1";
          return true;
        },
      },
    ],
    [t, duplicateCusIDs, validationErrors]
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
        const exists = acc.some((r) => r.cjModeCD === row.cjModeCD);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoMethodDelivery[]);

      // Check if there are any duplicate cusID entries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cjModeCD === row.cjModeCD && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.cjModeCD }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) =>
          !rowDataTemp.some((existing) => existing.cjModeCD === row.cjModeCD)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.cjModeCD === row.cjModeCD
        );
        if (isUpdated && !updatedRowIds.has(row.cjModeCD || "")) {
          updatedRowIds.add(row.cjModeCD || "");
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
                (invalidRow) => invalidRow.cjModeCD === row.cjModeCD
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
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([value]) => value !== "")
              ) as dtoMethodDelivery;
              await addMethodDelivery(filteredRow);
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
              const updatedRow: dtoMethodDelivery = {
                cjModeCD: row.cjModeCD,
                cjModeName: row.cjModeName,
                cntrClass: "2",
                isImport: false,
                isExport: false,
                isYard: false,
                isLoLo: false,
                ischkCFS: row.ischkCFS || null,
                isShipSRV: row.isShipSRV || null,
                isYardSRV: row.isYardSRV || null,
                isCFSSRV: row.isCFSSRV || null,
                isNonContSkVbit: row.isNonContSkVbit || null,
                isClean: row.isClean || null,
                execTime: row.execTime || null,
              };
              Object.keys(updatedRow).forEach((key) => {
                if (updatedRow[key as keyof dtoMethodDelivery] === null) {
                  delete updatedRow[key as keyof dtoMethodDelivery];
                }
              });
              await updateMethodDelivery(row.id, updatedRow);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cjModeCD === row.cjModeCD)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );

        setEditedRows([]);
        setDuplicateCusIDs([]);
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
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
      const newRows: dtoMethodDelivery[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          cjModeCD: "",
          cjModeName: "",
          cntrClass: "2",
          isImport: false,
          isExport: false,
          isYard: false,
          isLoLo: false,
          ischkCFS: 1,
          isShipSRV: false,
          isYardSRV: false,
          isCFSSRV: false,
          isNonContSkVbit: false,
          isClean: false,
          execTime: false,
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
      try {
        for (const data of selectedData) {
          if (data.id) {
            await deteleMethodDelivery(data.id); // Xóa từng khách hàng dựa trên cusID
          }
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.cjModeCD === row.cjModeCD)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("title")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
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
                rowSelected={rowSelected}
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              onSelectionChanged={onSelectionChanged}
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
}

export default InfoMethod;
