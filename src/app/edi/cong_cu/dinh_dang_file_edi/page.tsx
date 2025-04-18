/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoFileNameList } from "@/model/edi/tool/fileFormat";
import { addEDIFileName, deteleEDIFileName, getEDIFileFormat, getEDIFileName, updateEDIFileName } from "@/services/edi/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

function EDIFileFormat() {
  const t = useTranslations("EDIFileFormat");
  const mes = useTranslations("HandleNotion");
  const fileFormatGridRef = useRef<AgGridReact>(null);
  const fileNameGridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [rowData2, setRowData2] = useState<any[]>([]);
  const [rowDataTemp, setRowDataTemp] = useState<any[]>([]);
  const [customerValue, setCustomerValue] = useState("");
  const [partnerCode, setPartnerCode] = useState("");
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [duplicateMessageId, setDuplicateMessageId] = useState<string[]>([]);
  const [editedRows, setEditedRows] = useState<dtoFileNameList[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const [rowSelected, setRowSelected] = useState<number>(0);


  const fetchData = useCallback(async (customerValue: string) => {
    try {
      const res = await getEDIFileFormat(customerValue);
      const allData = res.data.data;
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, []);

  useEffect(() => {
    if (customerValue) {
      fetchData(customerValue);
    }
  }, [fetchData, customerValue]);

  const onRowSelect = async () => {
    const selectedRows = fileFormatGridRef.current?.api.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) {
      toast.warning("No row selected.");
      return;
    }

    const rowData = selectedRows[0];
    const partnerCode = rowData.partnerCode;
    setPartnerCode(partnerCode);

    if (partnerCode) {
      try {
        const response = await getEDIFileName(partnerCode);
        const detailData = Array.isArray(response.data.data) ? response.data.data : [];
        setRowDataTemp(detailData);
        setRowData2(detailData);
      } catch (error: any) {
        console.error("Error fetching ship schedule:", error);
        toast.error("Unable to fetch ship schedule data.");
      }
    }
  };

  const columnDefs = [
    {
      headerName: t("partnerType"),
      field: "partnerType",
      sortable: true,
      editable: false,
    },
    {
      headerName: t("customerCode"),
      field: "partnerCode",
      sortable: true,
      editable: false,
    },
    {
      headerName: t("description"),
      field: "description",
      sortable: true,
      editable: false,
    },
    {
      headerName: t("email"),
      field: "email",
      sortable: true,
      editable: false,
    },
    {
      headerName: t("ccMail"),
      field: "ccEmail",
      sortable: true,
      editable: false,
    },
  ];

  const columnDefs2 = [
    {
      headerName: t("msgId") + (validationErrors.includes("messageId") ? " ⚠️" : ""),
      headerClass: "header-with-asterisk",
      field: "messageId",
      headerTooltip:
        validationErrorsFromRedux.find((err: any) => err.field === "messageId")
          ?.message || "",
      cellStyle: (params: any) => {
        return duplicateMessageId.includes(params.value)
          ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
          : null;
      },
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("beginString"),
      field: "beginString",
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.beginString = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("fromDateFormat"),
      field: "fromDateFormat",
      // type: "date",
      // cellEditor: DatepickerCellEditor,
      // cellEditorParams: {
      //   // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
      //   format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
      // },
      // valueFormatter: (params: any) => {
      //   const date = moment(params.value);
      //   return date.isValid() ? date.utc().format("DD/MM/YYYY hh:mm:ss") : "";
      // },
    },
    {
      headerName: t("toDateFormat"),
      field: "toDateFormat",
      // type: "date",
      // cellEditor: DatepickerCellEditor,
      // cellEditorParams: {
      //   // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
      //   format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
      // },
      // valueFormatter: (params: any) => {
      //   const date = moment(params.value);
      //   return date.isValid() ? date.utc().format("DD/MM/YYYY hh:mm:ss") : "";
      // },
    },
    {
      headerName: t("fileFormat"),
      field: "fileFormat",
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.fileFormat = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
  ];

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const fieldName: any = event.colDef.field; // Tên trường
      const newValue = event.newValue; // Giá trị mới

      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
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

      // Cập nhật danh sách các dòng đã chỉnh sửa
      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => row.messageId !== event.data.messageId);
        updatedRows.push(event.data);

        const allMessageIds = rowData2.map((row) => row.messageId);
        const duplicates = allMessageIds.filter(
          (id, index) => allMessageIds.indexOf(id) !== index
        );

        setDuplicateMessageId(
          Array.from(
            new Set(duplicates.filter((id): id is string => id !== undefined))
          )
        );

        if (fileNameGridRef.current) {
          fileNameGridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData2]
  );

  const validateRowData2 = useCallback((data: dtoFileNameList): boolean => {
    const currentStatus = rowStatus.get(data.messageId || "") || {
      isSaved: false,
      isError: false,
    };

    if (currentStatus.isSaved) return true;
    let isValid = true;
    const newErrors: string[] = [];

    if (!validateField(t("messageId"), data.messageId, true, "messageId")) {
      newErrors.push("messageId");
      isValid = false;
    }
    setValidationErrors(newErrors);

    setRowStatus((prev) =>
      new Map(prev).set(data.messageId || "", {
        isSaved: isValid,
        isError: !isValid,
      })
    );

    // Cập nhật lại rowData nếu cần (ở đây bạn có thể xử lý thêm flag isError, isSaved nếu muốn)
    setRowData2((prev) =>
      prev.map((row) =>
        row.messageId === data.messageId
          ? { ...row, isError: !isValid, isSaved: isValid }
          : row
      )
    );

    return isValid;
  }, [t, rowStatus]);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = fileNameGridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {

      // Lọc các dòng đã chỉnh sửa, chỉ lấy các dòng duy nhất dựa trên messageId
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        if (!acc.some((r: any) => r.messageId === row.messageId)) acc.push(row);
        return acc;
      }, [] as dtoFileNameList[]);

      // Kiểm tra trùng lặp: duplicate nếu messageId giống nhau
      const duplicateRows = uniqueEditedRows.filter((row: any) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.messageId === row.messageId &&
            !row.id &&
            existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row: any) =>
            mes("duplicateEntry", {
              messageId: row.messageId || "null",
            })
          )
        );
        toast.error(t("duplicateEntries"));
        return;
      }
      const updatedRowIds = new Set<string>();

      const newRows = uniqueEditedRows.filter(
        (row: any) => !rowDataTemp.some((existing) => existing.messageId === row.messageId)
      );

      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.messageId === row.messageId
        );
        if (isUpdated && !updatedRowIds.has(row.messageId || "")) {
          updatedRowIds.add(row.messageId || "");
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData2(row));

        if (invalidRows.length > 0) {
          toast.error(mes("error.invalidData"));
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData2((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => invalidRow.messageId === row.messageId
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return;
        }

        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row: any) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([value]) => value !== "")
              ) as unknown as dtoFileNameList;
              await addEDIFileName(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Cập nhật các hàng đã chỉnh sửa
        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row) => {
              const updateData: any = {
                ...row.data,
              };
              await updateEDIFileName(row.id || "", updateData);
            })
          );
          setChangedValues([]);
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        setRowData2((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.messageId === row.messageId)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setDuplicateMessageId([]);
        fetchData(customerValue);
      } catch (error: any) {
        toast.error(mes("error.saveChanges", { error: error.message }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [t, editedRows, rowDataTemp, mes, validateRowData2, changedValues, fetchData, customerValue]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoFileNameList[] = [];

      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          partnerCode: partnerCode,
          messageId: "",
          beginString: null,
          fromDateFormat: null,
          toDateFormat: null,
          fileFormat: null,
        });
      }

      setRowData2((prev) => [...newRows, ...prev]); // Thêm các dòng mới vào danh sách
      setIsModalVisible(false); // Đóng modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, partnerCode]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = fileNameGridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning(mes("warning.noRowsSelected"));
      return;
    }

    const selectedData = selectedNodes.map((node) => node.data);
    const remainingRows = [...rowData2];

    try {
      for (const data of selectedData) {
        if (data.id) {
          await deteleEDIFileName(data.id); // Xóa dòng qua API nếu có ID
        }
        const index = remainingRows.findIndex((row) => row.id === data.id);
        if (index !== -1) remainingRows.splice(index, 1); // Xóa dòng khỏi danh sách
      }
      setRowData2(remainingRows);
      toast.success(mes("success.rowsDeleted"));
      // fetchData(customerValue); 
    } catch (error: any) {
      toast.error(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData2, mes, customerValue, fetchData]);

  return (
    <>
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
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingBottom: "12px"
              }}
            >
              <Col span={6}>
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  placeholder={t("customerType")}
                  options={[
                    { value: "*", label: "*" },
                    { value: "opr", label: "Hãng tàu/Hãng khai thác" },
                  ]}
                  onChange={(value) => setCustomerValue(value)}
                />
              </Col>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={fileFormatGridRef}
              maxRowsVisible={5}
              columnFlex={1}
              onSelectionChanged={() => {
                onRowSelect();
              }}
            />
          </>
        }
        content2={
          <>
            <div
              className=""
              style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}
            >
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
                rowSelected={rowSelected}
              />
            </div>

            <AgGridComponent
              rowData={rowData2}
              columnDefs={columnDefs2}
              gridRef={fileNameGridRef}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              maxRowsVisible={14.35}
              columnFlex={1}
            />
          </>
        }
      />
    </>
  );
}

export default EDIFileFormat;
