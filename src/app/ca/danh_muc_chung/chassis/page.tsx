/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoChassis } from "@/model/ca/danh_muc_chung/chassis";
import {
  addChassis,
  deteleChassis,
  getChassis,
  updateChassis,
} from "@/services/ca/api";
// import { validateField } from "@/utils/client/validateTable/validateField ";
import { ColDef, CellValueChangedEvent } from "@ag-grid-community/core";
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

const Chassis: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoChassis[]>([]);
  const t = useTranslations("Chassis");
  const mes = useTranslations("HandleNotion");
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoChassis[]>([]);
  const [rowDataTemp] = useState<dtoChassis[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [rowSelected, setRowSelected] = useState<number>(0);
  // Fetch data
  const fetchDataCus = async (searchText = "") => {
    try {
      const res = await getChassis();
      const allData = res.data.data;
      const filteredData = allData.filter((item: dtoChassis) => {
        return (
          item.chzGroup?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.groupDESC?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.tareWGT?.toString().includes(searchText.toLowerCase())
        );
      });
      // setRowData(res.data.data);
      setRowData(filteredData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };
  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  // Search data
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // Filter rowData based on searchTerm
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "chzGroup",
        headerName: t("group"),
        editable: true,
        headerClass: "header-with-asterisk",
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("chzGroup")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },
      {
        field: "groupDESC",
        headerName: t("description"),
        headerClass: "header-with-asterisk",
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("groupDESC")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
      },
      {
        field: "tareWGT",
        headerName: t("weight"),
        headerClass: "header-with-asterisk",
        editable: true,
        valueParser: (params) => {
          // Chuyển đổi giá trị nhập vào thành số, hoặc trả về 0 nếu không hợp lệ
          const parsedValue = parseFloat(params.newValue);
          return isNaN(parsedValue) ? 0 : parsedValue;
        },
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("tareWGT")
            ? { border: "1px solid orange" }
            : null,
      },
    ],
    [t, validationErrors] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  // Validate row data
  const validateRowData = useCallback(
    (data: dtoChassis): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.chzGroup) || {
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
      if (!data.chzGroup || data.chzGroup.trim() === "") {
        newErrors.push("chzGroup");
        isValid = false;
      }
      if (!data.groupDESC || data.groupDESC.trim() === "") {
        newErrors.push("groupDESC");
        isValid = false;
      }
      if (
        data.tareWGT === undefined ||
        data.tareWGT === null ||
        data.tareWGT === 0
      ) {
        // Chỉ kiểm tra nếu weight (tareWGT) không có giá trị
        newErrors.push("tareWGT");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.chzGroup, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.chzGroup === data.chzGroup
            ? { ...row, isError: !isValid, isSaved: isValid }
            : row
        )
      );

      return isValid;
    },
    [rowStatus]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.chzGroup === event.data.chzGroup
      );
      if (existingRow) {
        return prev.map((row) =>
          row.chzGroup === event.data.chzGroup ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Save data
  const onSave = useCallback(async () => {
    if (gridRef.current) {
      gridRef.current.api.stopEditing();

      if (editedRows.length > 0) {
        // Remove duplicates by chzGroup within editedRows (keep the latest entry)
        const uniqueEditedRows = editedRows.reduce((acc, row) => {
          const exists = acc.some((r) => r.chzGroup === row.chzGroup);
          if (!exists) acc.push(row);
          return acc;
        }, [] as dtoChassis[]);

        // Check if there are any duplicate chzGroup entries compared to rowDataTemp
        const duplicateRows = uniqueEditedRows.filter((row) =>
          rowDataTemp.some(
            (existingRow) =>
              existingRow.groupDESC === row.groupDESC && existingRow !== row
          )
        );

        if (duplicateRows.length > 0) {
          setValidationErrors(
            duplicateRows.map((row) => t("duplicateID", { id: row.chzGroup }))
          );
          toast.error(t("error.duplicateIDs"));
          return;
        }

        const updatedRowIds = new Set<string>();
        const newRows = editedRows.filter(
          (row) =>
            !rowDataTemp.some((existing) => existing.chzGroup === row.chzGroup)
        );
        const updatedRows = editedRows.filter((row) => {
          const isUpdated = rowDataTemp.some(
            (existing) => existing.chzGroup === row.chzGroup
          );
          if (isUpdated && !updatedRowIds.has(row.chzGroup)) {
            updatedRowIds.add(row.chzGroup);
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
                invalidRows.some(
                  (invalidRow) => invalidRow.chzGroup === row.chzGroup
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
                  Object.entries(row).filter(([, value]) => value !== "")
                ) as dtoChassis;
                await addChassis(filteredRow);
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
                const updatedRow: dtoChassis = {
                  chzGroup: row.chzGroup,
                  groupDESC: row.groupDESC || null,
                  tareWGT: row.tareWGT || null,
                };

                // Remove properties with `null` values
                Object.keys(updatedRow).forEach((key) => {
                  if (updatedRow[key as keyof dtoChassis] === null) {
                    delete updatedRow[key as keyof dtoChassis];
                  }
                });
                await updateChassis(row.id, updatedRow);
              })
            );
            toast.success(
              t("success.customersUpdated", { count: updatedRows.length })
            );
          }

          // Sau khi lưu thành công, đặt lại cờ cho các dòng
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              editedRows.some(
                (editedRow) => editedRow.chzGroup === row.chzGroup
              )
                ? { ...row, isError: false, isSaved: true }
                : row
            )
          );

          setEditedRows([]);
          fetchDataCus();
        } catch (error: any) {
          const errorMessage =
            error.response?.data?.message || error.message || "Unknown error";
          toast.error(t("error.processingRows", { error: errorMessage }));
        }
      } else {
        toast.info(t("info.noChanges"));
      }
    }
  }, [editedRows, rowDataTemp, validateRowData, t]);

  // Add new rows
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);
  // Handle modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoChassis[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          chzGroup: "",
          groupDESC: "",
          tareWGT: 1,
        });
      }

      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);
  // Delete selected rows
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    // Kiểm tra nếu không có dòng nào được chọn
    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning("Không có dòng nào được chọn để xóa.");
      return;
    }

    const selectedData = selectedNodes.map((node) => node.data);

    try {
      // Tiến hành xóa các dòng đã chọn
      for (const data of selectedData) {
        if (data.id) {
          // Nếu hàng có id, gọi API để xóa
          await deteleChassis(data.id);
        }
        // Nếu hàng không có id, chỉ xóa khỏi state rowData
      }

      // Cập nhật rowData để loại bỏ các dòng đã chọn
      const remainingRows = rowData.filter(
        (row) => !selectedData.some((data) => data.chzGroup === row.chzGroup)
      );
      setRowData(remainingRows);

      // Hiển thị thông báo thành công
      toast.success(
        mes("success.rowsDeleted", { count: selectedNodes.length })
      );
      fetchDataCus(); // Tải lại dữ liệu
    } catch (error: any) {
      toast.error(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData, mes]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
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
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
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
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={14.35}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default Chassis;
