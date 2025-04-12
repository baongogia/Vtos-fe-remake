/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoPartnersList } from "@/model/edi/ediSetting/partnersList";
import { addPartnersList, detelePartnersList, getPartnerSchedulesList, getPartnersList, updatePartnersList } from "@/services/edi/api";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

function PartnersList() {
  const t = useTranslations("PartnersList");
  const mes = useTranslations("HandleNotion");
  const partnerGridRef = useRef<AgGridReact>(null);
  const partnerScheduleGridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [rowDataTemp, setRowDataTemp] = useState<any[]>([]);
  const [rowData2, setRowData2] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [editedRows, setEditedRows] = useState<dtoPartnersList[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowSelected, setRowSelected] = useState<number>(0);

  const fetchData = async () => {
    try {
      const res = await getPartnersList();
      const allData = res.data.data;
      setRowDataTemp(allData);
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRowSelect = async () => {
    const selectedRows = partnerGridRef.current?.api.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) {
      toast.warning("No row selected.");
      return;
    }

    const rowData = selectedRows[0];
    const partnerCode = rowData.partnerCode;

    if (partnerCode) {
      try {
        const responseShipSchedule = await getPartnerSchedulesList(partnerCode);
        const detailData = Array.isArray(responseShipSchedule.data.data) ? responseShipSchedule.data.data : [];
        setRowData2(detailData);
      } catch (error: any) {
        console.error("Error fetching ship schedule:", error);
        toast.error("Unable to fetch ship schedule data.");
      }
    }
  };

  const columnDefs = [
    {
      headerName: t("customerCode"),
      field: "partnerCode",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("description"),
      field: "description",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("email"),
      field: "email",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("ccMail"),
      field: "ccEmail",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("senderId"),
      field: "senderId",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("areaCode"),
      field: "locationId",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("relationship"),
      field: "relatedString",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("relatedDateFormat"),
      field: "relatedDateFormat",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("operation"),
      field: "isSender",
      flex: 1,
    },
  ];

  const columnDefs2 = [
    {
      headerName: t("messageId"),
      field: "messageId",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("startTime"),
      field: "timeFrom",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("endTime"),
      field: "timeTo",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("sentTime"),
      field: "sendAt",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("subject"),
      field: "strSubject",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("content"),
      field: "strBody",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("dateFormat"),
      field: "dateFormat",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];

  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);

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
        const updatedRows = prev.filter((row) => row.id !== event.data.id);
        updatedRows.push(event.data);
  
        if (partnerGridRef.current) {
          partnerGridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData]
  );

  const onSavePartnersList = useCallback(async () => {
    if (editedRows.length > 0) {
      // const updatedRowIds = new Set<string>();

      const newRows = editedRows.filter(
        (row) =>
          !rowDataTemp.some((existing) => existing.id === row.id)
      );
          const updatedRows = editedRows.filter((row) =>
      rowDataTemp.some((existing) => existing.id === row.id)
    ); // Các dòng đã chỉnh sửa
  
    try {
      // Xử lý thêm các hàng mới
      if (newRows.length > 0) {
        await Promise.all(
          newRows.map(async (row) => {
            const filteredRow = Object.fromEntries(
              Object.entries(row).filter(([value]) => value !== "")
            ) as unknown as dtoPartnersList;
            await addPartnersList(filteredRow);
          })
        );
        toast.success(mes("success.newCustomersAdded", { count: newRows.length }));
      }
  
      // Xử lý cập nhật các hàng đã có
      if (updatedRows.length > 0) {
        await Promise.all(
          changedValues.map(async (row) => {
            const updateData: any = {
              ...row.data, 
            };
            await updatePartnersList(row.id || "", updateData);
          })
        );
        setChangedValues([]);
        toast.success(
          mes("success.customersUpdated", { count: updatedRows.length })
        );
      }
  
      // Làm mới dữ liệu sau khi lưu
      setRowData((prevRowData) =>
        prevRowData.map((row) => ({
          ...row,
          isNew: false, // Xóa trạng thái isNew sau khi lưu
        }))
      );
      // setChangedValues([]);
      setEditedRows([]);
      fetchData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      toast.error(mes("error.saveChanges", { error: error.message }));
    }
  } else {
    toast.info(mes("info.noChanges"));
  }
  }, [rowData, editedRows, mes, fetchData, rowDataTemp]);



  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoPartnersList[] = [];
  
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          partnerCode: "",
          partnerType: "",
          description: null,
          email: null,
          isSender: null,
          senderId: null,
          locationId: null,
          relatedString: null,
          relatedDateFormat: null,
          chkStuffUnStuff: false,
          ccEmail: null,
          prepartionDate: null,
        });
      }
  
      setRowData((prev) => [...newRows, ...prev]); // Thêm các dòng mới vào danh sách
      setIsModalVisible(false); // Đóng modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);


  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = partnerGridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning(mes("warning.noRowsSelected"));
      return;
    }
  
    const selectedData = selectedNodes.map((node) => node.data);
    const remainingRows = [...rowData];
  
    try {
      for (const data of selectedData) {
        if (data.id) {
          await detelePartnersList(data.id); // Xóa dòng qua API nếu có ID
        }
        const index = remainingRows.findIndex((row) => row.id === data.id);
        if (index !== -1) remainingRows.splice(index, 1); // Xóa dòng khỏi danh sách
      }
      setRowData(remainingRows);
      toast.success(mes("success.rowsDeleted"));
      fetchData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      toast.error(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData, mes]);

  const onSelectionChanged = useCallback(() => {
      // Cập nhật số lượng dòng được chọn
      const selectedNodes = partnerGridRef.current?.api.getSelectedNodes();
      setRowSelected(selectedNodes ? selectedNodes.length : 0);
    }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    partnerGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
    partnerScheduleGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (partnerGridRef.current) {
      partnerGridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    if (partnerScheduleGridRef.current) {
      partnerScheduleGridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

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
                onSave={onSavePartnersList}
                rowSelected={rowSelected}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={partnerGridRef}
              maxRowsVisible={8}
              columnFlex={1}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={() => {
                onRowSelect();
                onSelectionChanged();
              }}
                          />
          </>
        }
        content2={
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
                onAdd={() => console.log("add")}
                onDelete={() => console.log("delete")}
                onSave={() => console.log("save")}
              />
            </div>

            <AgGridComponent
              rowData={rowData2}
              columnDefs={columnDefs2}
              gridRef={partnerScheduleGridRef}
              maxRowsVisible={6}
              columnFlex={1}
            />
          </>
        }
      />
    </>
  );
}

export default PartnersList;
