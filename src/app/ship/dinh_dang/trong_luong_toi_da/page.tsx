/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import DefinitionChooseShip from "@/components/modalDefinitionShip";
import {
  selectShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { maxWeight } from "@/model/ship/ship-definition/maxWeight";
import { ShipDefinition } from "@/model/ship/ship-definition/ship";
import { getWeightMax, updateWeightMax } from "@/services/ship-planning/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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
  console.log(shipData);

  const fetchDataCus = useCallback(async () => {
    try {
      const searchFilter: any = [];
      const res = await getWeightMax(searchFilter);
      const data = res.data.data;
      const filteredData = data.filter(
        (item: any) => item.shipCD === shipData.shipData?.shipCD
      );
      setRowData(filteredData);
      setShipCD(filteredData.shipCD);
      
    } catch (error: any) {
      toast.error(error.response?.data || "Error fetching data");
    }
  }, []);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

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
      if (editedRows.length === 0) {
        toast.warning(mes("noChangesToSave"));
        return;
      }
      try {
        changedValues.map(async (row) => {
          const updateData: any = {
            ...row.data,
          };
          // console.log(row);
          
          await updateWeightMax(row.id, updateData);
          toast.success(mes("successUpdate"));
        });
      } catch (error) {
        console.error("Error updating rows: ", error);
        toast.error(mes("errorUpdate"));
      }
    }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: maxWeight[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipCD: shipCD,
          cVBay: "0",
          cVRow: "0",
          cLoai: "0",
          maxWeight: "0",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      message.success(mes("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(mes("invalidRowCount"));
    }
  }, [newRowsCount, mes, shipCD]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("rowsDeleted"));
    } else {
      message.warning(t("noRowsSelected"));
    }
  }, [rowData, t]);

  const storedShipData = useSelector(selectShipData);
  const dispatch = useDispatch();
  console.log(storedShipData);
  const handleSelectShip = (selectedShip: ShipDefinition) => {
    dispatch(updateShipData(selectedShip));
  };

  if (storedShipData.shipData === null) {
    return <DefinitionChooseShip onSelectShip={handleSelectShip} />;
  }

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
                marginBottom: 12,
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
