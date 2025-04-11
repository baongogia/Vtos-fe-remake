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
import { validateField } from "@/utils/client/validateTable/validateField ";
// import { validateField } from "@/utils/client/validateTable/validateField ";
import { ColDef, CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Modal } from "antd";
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
import { ChangedValue } from "@/model/dtoUpdate";
import { useSelector } from "react-redux";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";

const Chassis: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoChassis[]>([]);
  const t = useTranslations("Chassis");
  const mes = useTranslations("HandleNotion");
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoChassis[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowDataTemp, setRowDataTmp] = useState<dtoChassis[]>([]);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  // Fetch data
  const fetchDataCus = async () => {
    try {
      const res = await getChassis();
      const allData = res.data.data;
      setRowDataTmp(res.data.data);
      setRowData(allData);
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
    fetchDataCus();
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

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
      if (!validateField(t("group"), data.chzGroup, true, "chzGroup")) {
        newErrors.push("chzGroup");
        isValid = false;
      }
      if (!validateField(t("description"), data.groupDESC, true, "groupDESC")) {
        newErrors.push("groupDESC");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus outside of the validation to avoid triggering a state update while rendering
      setTimeout(() => {
        setRowStatus((prevStatus) =>
          new Map(prevStatus).set(data.chzGroup, {
            isSaved: isValid,
            isError: !isValid,
          })
        );
      }, 0);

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
    [rowStatus, t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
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
        const allCusIDs = rowData.map((row) => row.chzGroup);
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
  // Filter rowData based on searchTerm
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "chzGroup",
        headerName:
          t("group") + (validationErrors.includes("chzGroup") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux
            .find((err) => err.field === "chzGroup")
            ?.message?.toString() || undefined,
        editable: true,
        headerClass: "header-with-asterisk",
        cellStyle: (params) => {
          // Check if the current cusCDis in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
      },
      {
        field: "groupDESC",
        headerName:
          t("description") +
          (validationErrors.includes("groupDESC") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux
            .find((err) => err.field === "groupDESC")
            ?.message?.toString() || undefined,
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
    [t, validationErrors, duplicateCusIDs, validationErrorsFromRedux] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
    setIsClient(true);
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
              existingRow.chzGroup === row.chzGroup &&
              !row.id &&
              existingRow !== row
          )
        );

        if (duplicateRows.length > 0) {
          setValidationErrors(
            duplicateRows.map((row) => mes("duplicateID", { id: row.chzGroup }))
          );
          toast.error(mes("error.duplicateIDs"));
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
                delete filteredRow.unitKey;
                await addChassis(filteredRow);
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
                await updateChassis(row.id, updateData);
              })
            );
            toast.success(
              mes("success.customersUpdated", { count: changedValues.length })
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
          setDuplicateCusIDs([]);
        } catch (error: any) {
          const errorMessage =
            error.response?.data?.message || error.message || "Unknown error";
          toast.error(mes("error.processingRows", { error: errorMessage }));
        }
        fetchDataCus();
      } else {
        toast.info(mes("info.noChanges"));
      }
    }
  }, [editedRows, rowDataTemp, validateRowData, mes, changedValues]);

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
          unitKey: `${Date.now()}_${i}`,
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

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deteleChassis(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.chzGroup === data.chzGroup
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
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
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
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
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
