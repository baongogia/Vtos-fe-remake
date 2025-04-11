/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Modal } from "antd";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoTerminals } from "@/model/ca/danh_muc_chung/terminals";
import {
  addTerminal,
  deteleTerminal,
  getTerminal,
  updateTerminal,
} from "@/services/ca/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import "@/app/globals.css";
import { ChangedValue } from "@/model/dtoUpdate";
import usePasteHandler from "../../../../utils/client/usePasteHandler";
import { useSelector } from "react-redux";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";

const Port: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoTerminals[]>([]);
  const t = useTranslations("Port");
  const mes = useTranslations("HandleNotion");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoTerminals[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoTerminals[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const fetchDataCus = async () => {
    try {
      const res = await getTerminal();
      const allData = res.data.data;
      setrowDataTemp(allData);
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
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

  const validateRowData = useCallback(
    (data: dtoTerminals): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.portCD) || {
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
      if (!validateField(t("CountryCode"), data.nationCD, true, "nationCD")) {
        newErrors.push("nationCD");
        isValid = false;
      }
      if (!validateField(t("PortCode"), data.portCD, true, "portCD")) {
        newErrors.push("portCD");
        isValid = false;
      }
      if (!validateField(t("PortName"), data.portName, true, "portName")) {
        newErrors.push("portName");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.nationCD, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.nationCD === data.nationCD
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "portCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("PortCode") + (validationErrors.includes("portCD") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "portCD")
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
            params.data.portCD = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "nationCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("CountryCode") +
          (validationErrors.includes("nationCD") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "nationCD")
            ?.message || "",
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("nationCD")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.nationCD = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "portName",
        headerClass: "header-with-asterisk",
        headerName:
          t("PortName") + (validationErrors.includes("portName") ? " ⚠️" : ""),
          headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "portName")
            ?.message || "",
        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("portName")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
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
    setIsClient(true); // Xác định client-side rendering
  }, []);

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
        const allCusIDs = rowData.map((row) => row.portCD);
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

  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData, // Hàm lấy dữ liệu hiện tại
    (newData) => {
      setRowData(newData); // Cập nhật dữ liệu mới
      // console.log("Dữ liệu sau khi paste:", newData);
      // Kiểm tra và thêm vào `editedRows`
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => editedItem.portCD === newItem.portCD
          );

          if (existingIndex !== -1) {
            // Nếu mục đã tồn tại, cập nhật
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            // Nếu mục chưa tồn tại, thêm vào
            updatedEditedRows.push(newItem);
          }
        });

        // console.log("editedRows sau khi cập nhật:", updatedEditedRows);
        return updatedEditedRows;
      });
    }, // Hàm cập nhật dữ liệu
    gridRef, // Tham chiếu tới bảng
    (changes) => {
      // console.log("Danh sách các thay đổi khi paste:", changes);
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          // Bỏ qua các mục không có id
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            // Nếu id đã tồn tại, cập nhật data
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            // Nếu id chưa tồn tại, thêm vào danh sách
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      // Remove duplicates by cusCDwithin editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.portCD === row.portCD);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoTerminals[]);

      // Check if there are any duplicate cusCDentries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.portCD === row.portCD && !row.id && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.portCD }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.portCD === row.portCD)
      );

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));
        if (invalidRows.length > 0) {
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some((invalidRow) => invalidRow.portCD === row.portCD)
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
              // delete newRows.unitKey;
              await addTerminal(row);
            })
          );
          toast.success(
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
              await updateTerminal(row.id, updateData);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: changedValues.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.nationCD === row.nationCD)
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
  }, [editedRows, rowDataTemp, validateRowData, mes, changedValues]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoTerminals[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          nationCD: "",
          portCD: "",
          portName: "",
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
            await deteleTerminal(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.portCD === data.portCD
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
            <div style={{ display: "flex", justifyContent: "space-between" }}>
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
              gridRef={gridRef}
              onSelectionChanged={onSelectionChanged}
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default Port;
