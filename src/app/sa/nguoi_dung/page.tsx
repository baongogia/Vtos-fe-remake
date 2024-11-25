/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoUser } from "@/model/sa/user";
import { getUser } from "@/services/sa/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

function User() {
  const t = useTranslations("User");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoUser[]>([]);
  const mes = useTranslations("HandleNotion");
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoUser[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [rowSelected] = useState<number>(0);

  const fetchData = async (searchText = "") => {
    try {
      const searchFilter: any = searchText
        ? [{ key: "username", type: "ilike", value: searchText }]
        : [];
      const res = await getUser(searchFilter);
      setRowData(res.data);
    } catch (error) {
      console.log("Error fetching data", error);
    }
  };

  useEffect(() => {
    fetchData(searchTerm);
  }, [searchTerm]);

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "groups.name",
        headerName: t("userGroup"),
        editable: true,
        valueGetter: (params) => {
          return params.data.groups
            ? params.data.groups.map((group: any) => group.name).join(", ")
            : "";
        },
      },
      { field: "username", headerName: t("userID"), editable: true },
      { field: "firstName", headerName: t("firstName"), editable: true },
      { field: "lastName", headerName: t("lastName"), editable: true },
      {
        field: "password",
        headerName: t("password"),
        editable: true,
        valueFormatter: () => "*****",
      },
      {
        field: "defaultPassword",
        headerName: t("defaultPassword"),
        editable: true,
        valueFormatter: () => "*****",
      },
      { field: "dob", headerName: t("dob"), editable: true },
      { field: "email", headerName: t("email"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("datasave"));
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  // const handleModalOk = useCallback(() => {
  //   if (newRowsCount > 0) {
  //     const newRows: dtoUser[] = [];
  //     for (let i = 0; i < newRowsCount; i++) {
  //       newRows.push({
  //         userGroup: "",
  //         userID: "",
  //         firstName: "",
  //         lastName: "",
  //         password: "",
  //         defaultPassword: "",
  //         dob: new Date(),
  //         email: "",
  //         status: true,
  //       });
  //     }
  //     setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
  //     setIsModalVisible(false); // Đóng modal
  //     toast.success(`${newRowsCount} ${mes("addrow")}`);
  //   } else {
  //     toast.error(mes("plsvalid"));
  //   }
  // }, [newRowsCount, rowData, t]);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      toast.success(mes("selectrowdel"));
    } else {
      toast.warning(mes("norowdel"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        // onOk={handleModalOk}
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

export default User;
