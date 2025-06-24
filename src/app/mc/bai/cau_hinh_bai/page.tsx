/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { ChangedValue } from "@/model/dtoUpdate";
import { yardConfig } from "@/model/mc/cau-hinh-bai/yardConfig";
import { getYardConfig, updateYardConfig } from "@/services/mc/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { message } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IoMdSave } from "react-icons/io";
import { toast } from "react-toastify";

const YardConfigure: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("YardConfigure");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<yardConfig[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<yardConfig[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);

  const fetchData = useCallback(async () => {
    const searchFilter: any = [];
    const res = await getYardConfig(searchFilter);
    setRowData(res.data.data);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cfgChk",
        headerName: t("selected"),
        editable: true,
        maxWidth: 150,
        cellStyle: { display: "flex", justifyContent: "center" },
      },
      {
        field: "identityCD",
        headerName: t("conditionCode"),
        editable: true,
      },
      {
        field: "remark",
        headerName: t("description"),
        editable: true,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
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
    const id = event.data.id; // Lấy id, giá trị mới và tên trường
    const fieldName: any = event.colDef.field;
    const newValue = event.newValue;
    setChangedValues((prevChangedValues) => {
      // Kiểm tra xem id đã có trong mảng chưa
      const existingItemIndex = prevChangedValues.findIndex(
        (item) => item.id === id
      );

      if (existingItemIndex !== -1) {
        // Nếu đã có, cập nhật giá trị của trường tương ứng trong phần data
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
        // Nếu chưa có, thêm một đối tượng mới vào mảng
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      toast.warning(mes("noChangesToSave"));
      return;
    }
    if (changedValues.length > 0) {
      try {
        await Promise.all(
          changedValues.map(async (row) => {
            await updateYardConfig(row.id, row.data);
          })
        );
        toast.success(t("datasave"));
        setEditedRows([]);
      } catch (error: any) {
        const errorMessage = error.response?.data.message;
        toast.error(errorMessage);
        console.log(error);
      }
    } else {
      console.log("Error when updated.");
    }
  }, [editedRows, t, changedValues]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("selectrowdel"));
    } else {
      message.warning(t("norowdel"));
    }
  }, [rowData, t]);

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            {/* <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons
                onDelete={deleteRow}
                onSave={onSave}
                rowSelected={1}
              />
            </div> */}

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
              columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: deleteRow,
                onSave: onSave,
                hideAdd: true,
                rowSelected,
                // buttonProps: buttonProps,
                showAddRowsModal: true,
                modalInitialCount: 1,
                // onModalOk: handleModalOk,
              }}
            />

            <div
              style={{ display: "flex", justifyContent: "center", gap: "12px" }}
            >
              <Cbutton
                style={{}}
                origin={{ bgcolor: "#12825F", hoverBgColor: "#12825F" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <IoMdSave size={20} />
                  {t("update")}
                </div>
              </Cbutton>
              <Cbutton
                style={{
                  fontWeight: "500",
                  padding: "8px 30px",
                  border: "2px solid #5DC9EF",
                }}
                origin={{
                  bgcolor: "#E8F7FD",
                  color: "#5DC9EF",
                  hoverBgColor: "#5DC9EF",
                  hoverColor: "#E8F7FD",
                }}
              >
                {t("close")}
              </Cbutton>
            </div>
          </>
        }
      />
    </div>
  );
};

export default YardConfigure;
