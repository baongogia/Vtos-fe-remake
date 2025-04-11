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
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Modal } from "antd";
import dayjs from "dayjs";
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

type ExtendedDtoDmgCode = dtoDmgCode & {
  fromTime: string;
  toTime: string;
};
const ProductionShift: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ProductionShift");

  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ExtendedDtoDmgCode[]>([]);
  const [rowData, setRowData] = useState<ExtendedDtoDmgCode[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowDataTemp, setrowDataTemp] = useState<ExtendedDtoDmgCode[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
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
        value: "SHI",
      });
      const res = await getDmgCode(searchFilter);
      // const filteredData = res.data.data.filter(
      //   (item: dtoDmgCode) => item.gnrlType === "SHI"
      // );
      const allData = res.data.data; // Retrieve all data
      setrowDataTemp(allData);
      setRowData(
        allData.map((item: dtoDmgCode) => {
          const [fromTime, toTime] = item.gnrlNm?.split(" - ") || ["", ""];
          return {
            ...item,
            fromTime,
            toTime,
          } as ExtendedDtoDmgCode;
        })
      );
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
  useEffect(() => {
    fetchDataCus();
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
      if (!validateField(t("noId"), data.gnrlCode, true, 'gnrlCode')) {
        newErrors.push("gnrlCode");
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
        const allCusIDs = rowData.map((row) => row.gnrlCode);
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
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "gnrlCode",
        headerClass: "header-with-asterisk",
        headerName:
          t("noId") + (validationErrors.includes("gnrlCode") ? " ⚠️" : ""),
          headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "gnrlCode")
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
            params.data.gnrlCode = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "fromTime",
        headerClass: "header-with-asterisk",
        headerName: t("fromTime"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "toTime",
        headerName: t("toTime"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
    ],
    [t, validationErrors, duplicateCusIDs,validationErrorsFromRedux]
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
          const exists = acc.some((r) => r.gnrlCode === row.gnrlCode);
          console.log("a", exists);
          if (!exists) acc.push(row);
          return acc;
        }, [] as dtoDmgCode[]);
        const allCodes = new Set(rowDataTemp.map((row) => row.gnrlCode));
        // Dòng mới: Không có trong danh sách mã hiện tại
        const newRowss = uniqueEditedRows.filter(
          (row) => !allCodes.has(row.gnrlCode)
        );

        // Kiểm tra trùng lặp trong các dòng mới
        const duplicateRows = newRowss.filter(
          (row, index, self) =>
            self.findIndex((r) => r.gnrlCode === row.gnrlCode && !row.id) !==
            index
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
          (row) => !rowDataTemp.some((existing) => existing.id === row.id)
        );
        const updatedRows = editedRows.filter((row) => {
          const isUpdated = rowDataTemp.some(
            (existing) => existing.id === row.id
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
                  gnrlType: row.gnrlType,
                  gnrlCode: row.gnrlCode,
                  damageChk: row.damageChk,
                  gnrlNm: `${row.fromTime} - ${row.toTime}`,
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
              changedValues.map(async (row: any) => {
                const updateData: any = {
                  ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
                };
                await updateDmgCode(row.id, updateData);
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
                (editedRow) => editedRow.gnrlCode === row.gnrlCode
              )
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
    }
  }, [editedRows, rowDataTemp, validateRowData, mes, changedValues]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: ExtendedDtoDmgCode[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          gnrlCode: "",
          gnrlNm: "",
          gnrlType: "SHI",
          damageChk: false,
          fromTime: new Date().toISOString(),
          toTime: new Date().toISOString(),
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
      (document.getElementById("filter-text-box-SHI") as HTMLInputElement).value
    );
  }, []);
  if (!isClient) {
    return null;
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

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <InputSearch
          placeholder={t("search")}
          id="filter-text-box-SHI"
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
        maxRowsVisible={11}
        columnFlex={1}
      />
    </div>
  );
};

export default ProductionShift;
