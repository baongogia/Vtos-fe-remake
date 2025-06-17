/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { store } from "@/lib/store";
import {
  selectShipData
} from "@/lib/store/slices/shipDataSlice";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { maxWeight } from "@/model/ship/ship-definition/maxWeight";
import { addWeightMax, deleteWeightMax, getWeightMax, updateWeightMax } from "@/services/ship-planning/api";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { getItemId } from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

function WeightMax() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("weightMax");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<maxWeight[]>([]);
  const [rowData, setRowData] = useState<maxWeight[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [shipCD, setShipCD] = useState("");
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const shipData = useSelector(selectShipData);
  const [newRowsData, setNewRowsData] = useState<maxWeight[]>([]);
  const validChangedValues = changedValues.filter((row) => !!row.id);

  const fetchDataCus = useCallback(async () => {
    try {
      const searchFilter: any = [];
      const res = await getWeightMax(searchFilter);
      const data = res.data.data;
      const filteredData = data.filter(
        (item: any) => item.shipCD === shipData.shipData?.shipCD
      );
      setRowData(filteredData);
      setShipCD(shipData.shipData?.shipCD ?? "");
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  }, []);

  useEffect(() => {
    fetchDataCus();
    console.log("shipCD", shipData.shipData?.shipCD);
  }, [fetchDataCus, shipData.shipData?.shipCD]);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const id = event.data.id; // Lấy id của dòng
    const fieldName: keyof maxWeight = event.colDef.field as keyof maxWeight; // Tên trường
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
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });

    // Cập nhật danh sách các dòng đã chỉnh sửa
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cVBay", headerName: "cVBay", editable: true },
      { field: "cVRow", headerName: "cVRow", editable: true },
      { field: "cLoai", headerName: "cLoai", editable: true },
      { field: "maxWeight", headerName: t("maxWeight"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length > 0 || newRowsData.length > 0) {
      try {
        // 🔸 Thêm mới từ dữ liệu riêng biệt
        if (newRowsData.length > 0) {
          await Promise.all(
            newRowsData.map(async (row) => {
              await addWeightMax(row); // <-- gọi API add với đúng dữ liệu modal
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRowsData.length })
          );
        }

        // 🔸 Cập nhật dòng đã chỉnh sửa
        if (validChangedValues.length > 0) {
          await Promise.all(
            validChangedValues.map(async (row: any) => {
              const updateData: any = { ...row.data };
              await updateWeightMax(row.id, updateData);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: validChangedValues.length })
          );
        }

        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => getItemId(editedRow) === getItemId(row))
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setChangedValues([]);
        setNewRowsData([]); // ⬅ Reset sau khi lưu
        fetchDataCus();
        store.dispatch(clearAllItemErrors());
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, mes, changedValues, fetchDataCus, newRowsData]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: maxWeight[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipCD: shipCD,
          cVBay: "00",
          cVRow: "00",
          cLoai: "A",
          maxWeight: "0",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setNewRowsData((prev) => [...newRows, ...prev]); // ⬅ Thêm dòng này
      setIsModalVisible(false);
      // message.success(mes("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(mes("invalidRowCount"));
    }
  }, [newRowsCount, mes, shipCD]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  //handle delete
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteWeightMax(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.id === data.id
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
  }, [rowData, mes, fetchDataCus]);

  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData,
    (newData) => {
      setRowData(newData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => getItemId(editedItem) === getItemId(newItem)
          );

          if (existingIndex !== -1) {
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            updatedEditedRows.push(newItem);
          }
        });

        return updatedEditedRows;
      });
    },
    gridRef,
    (changes) => {
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
  );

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
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}:</label>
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
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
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

export default WeightMax;
