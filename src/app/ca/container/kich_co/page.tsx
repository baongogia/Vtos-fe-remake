/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoCntrSztpMap } from "@/model/ca/container/cntrSztpMap";
import {
  addCntrSztpMap,
  deteleCntrSztpMap,
  getCntrSztpMap,
  updateCntrSztpMap,
} from "@/services/ca/api";
// import { getOPR } from "@/services/selectTableApi";
// import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Form, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "@/app/globals.css";
import { ChangedValue } from "@/model/dtoUpdate";
import { useSelector } from "react-redux";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";

// Define the new MapSize interface

function MapSize() {
  const t = useTranslations("MapSize");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrSztpMap[]>([]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoCntrSztpMap[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoCntrSztpMap[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [form] = Form.useForm();
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [operator, setOperator] = useState("");

  // Search function
  const fetchDataCus = useCallback(
    async (oprCD?: string) => {
      try {
        if (!oprCD) {
          toast.warning("Chọn hãng khai thác");
          return;
        }
        // Filter data based on search term if provided
        const searchFilter: any = [];
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
          setOperator(oprCD);
        }
        const res = await getCntrSztpMap(searchFilter);
        const allData = res.data.data; // Retrieve all data
        setrowDataTemp(allData);
        setRowData(allData);

        console.log(operator);

        if (allData.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
      } catch (error: any) {
        toast.error(error.response.data);
      }
    },
    [mes, operator]
  );
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const onFinish = (values: { opr: string }) => {
    fetchDataCus(values.opr);
  };

  const validateRowData = useCallback(
    (data: dtoCntrSztpMap): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.localSztp) || {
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
      if (!validateField(t("operator"), data.oprCD, true, "oprCD")) {
        newErrors.push("oprCD");
        isValid = false;
      }
      if (!validateField(t("size"), data.localSztp, true, "localSztp")) {
        newErrors.push("localSztp");
        isValid = false;
      }
      if (!validateField(t("isoSize"), data.isoSztp, true, "isoSztp")) {
        newErrors.push("isoSztp");
        isValid = false;
      }
      if (!validateField(t("SZ_CD"), data.szCD, true, "szCD")) {
        newErrors.push("szCD");
        isValid = false;
      }
      if (!validateField(t("heigh_CD"), data.heighCD, true, "heighCD")) {
        newErrors.push("heighCD");
        isValid = false;
      }
      if (!validateField(t("cntrType_CD"), data.cntrType, true, "cntrType")) {
        newErrors.push("cntrType");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.oprCD, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.oprCD === data.oprCD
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
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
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
        const updatedRows = prev.filter((row) => row.unitKey !== unitKey);
        updatedRows.push({ ...event.data, [fieldName]: newValue });

        // Detect duplicates by cusCDacross all rows
        const allCusIDs = rowData.map((row) => row.localSztp);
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
        field: "oprCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("operator") + (validationErrors.includes("oprCD") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "oprCD")
            ?.message || "",

        editable: false,
        value: operator,
        // cellStyle: (params) =>
        //   params.data.isError && validationErrors.includes("oprCD")
        //     ? { border: "1px solid orange" }
        //     : null, // Trả về null nếu không có lỗi
        // width: 150,
        // cellEditor: SearchableSelectCellEditor,
        // cellEditorParams: {
        //   values: oprOptions,
        //   allowAddOption: true, // Cho phép thêm option mới
        //   onValueChange: (newValue: string) => {
        //     setSelectedValue(newValue); // Lưu giá trị mới vào state
        //     // Dừng chế độ chỉnh sửa khi giá trị được chọn
        //     const focusedCell = gridRef.current?.api.getFocusedCell();
        //     if (focusedCell) {
        //       gridRef.current?.api.stopEditing();
        //     }
        //   },
        // },
        // filter: true,
      },
      {
        field: "localSztp",
        headerClass: "header-with-asterisk",
        headerName:
          t("size") + (validationErrors.includes("localSztp") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "localSztp")
            ?.message || "",

        editable: true,
        cellStyle: (params) => {
          // Check if the current cusCDis in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        width: 150,
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.localSztp = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "isoSztp",
        headerClass: "header-with-asterisk",
        headerName:
          t("isoSize") + (validationErrors.includes("isoSztp") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "isoSztp")
            ?.message || "",

        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("isoSztp")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        width: 150,
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.isoSztp = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "szCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("SZ_CD") + (validationErrors.includes("szCD") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "szCD")
            ?.message || "",

        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("szCD")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        width: 150,
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.szCD = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "heighCD",
        headerClass: "header-with-asterisk",
        headerName:
          t("heigh_CD") + (validationErrors.includes("heighCD") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "heighCD")
            ?.message || "",

        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("heighCD")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        width: 150,
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.heighCD = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        field: "cntrType",
        headerClass: "header-with-asterisk",
        headerName:
          t("cntrType_CD") +
          (validationErrors.includes("cntrType") ? " ⚠️" : ""),
        headerTooltip:
          validationErrorsFromRedux.find((err) => err.field === "cntrType")
            ?.message || "",

        editable: true,
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("cntrType")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        width: 150,
        valueSetter: (params) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.cntrType = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
    ],
    [t, validationErrors, duplicateCusIDs, operator, validationErrorsFromRedux]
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
    if (editedRows.length > 0) {
      // Remove duplicates by cusCDwithin editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.localSztp === row.localSztp);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoCntrSztpMap[]);

      // Check if there are any duplicate cusCDentries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.localSztp === row.localSztp &&
            !row.id &&
            existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.localSztp }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) =>
          !rowDataTemp.some((existing) => existing.localSztp === row.localSztp)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.localSztp === row.localSztp
        );
        if (isUpdated && !updatedRowIds.has(row.localSztp)) {
          updatedRowIds.add(row.localSztp);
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
                (invalidRow) => invalidRow.localSztp === row.localSztp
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
              await addCntrSztpMap(row);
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
                oprCD: operator,
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateCntrSztpMap(row.id, updateData);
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
              (editedRow) => editedRow.localSztp === row.localSztp
            )
              ? { operator, ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setDuplicateCusIDs([]);
        fetchDataCus(form.getFieldsValue().opr);
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [
    editedRows,
    rowDataTemp,
    validateRowData,
    mes,
    fetchDataCus,
    form,
    operator,
    changedValues,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCntrSztpMap[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          oprCD: operator, // Gán giá trị operator vào cột oprCD
          localSztp: "",
          isoSztp: "",
          szCD: "",
          heighCD: "",
          cntrType: "",
        });
      }
      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, operator, mes]);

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
            await deteleCntrSztpMap(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex((row) => row.id === data.id);
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
          // Remove from `editedRows` by `unitKey`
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
  }, [rowData, mes, fetchDataCus]);
  //tìm kiếm all col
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
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("title")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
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
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            style={{ display: "flex", justifyContent: "space-between" }}
            layout="inline"
          >
            <Form.Item name="opr" style={{ flexGrow: 0.15 }}>
              <CoperatorSelect
                isOpr
                style={{ width: "100%", height: "36px" }}
                label={`${t("kt")}`}
              />
            </Form.Item>

            <Button
              className="btn-query"
              htmlType="submit"
              type="default"
              style={{
                padding: "17px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
          </Form>
        }
        content2={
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
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default MapSize;
