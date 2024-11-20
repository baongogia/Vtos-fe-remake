/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, InputNumber, message, Modal, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface coldReefer {
  shipNo: string;
  year: number;
  trip: number;
  direction: string;
  containerNo: string;
  owner: string;
  yardPosition: string;
  isoSize: string;
  fe: string;
  temPlug: string;
  unplugDate: Date;
  temUnplug: string;
  testDate: Date;
  testTem: string;
  note: string;
  lsrf: string;
}
function ReeferList() {
  const t = useTranslations("ReeferList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<coldReefer[]>([]);
  const [isChecked, setIsChecked] = useState(false);

  const onChange: CheckboxProps["onChange"] = (e) => {
    setIsChecked(e.target.checked);
  };

  const [rowData, setRowData] = useState<coldReefer[]>([
    {
      shipNo: "12345",
      year: 2024,
      trip: 1,
      direction: "North",
      containerNo: "ABC123",
      owner: "OwnerA",
      yardPosition: "YP-1",
      isoSize: "20",
      fe: "FE-1",
      temPlug: "4°C",
      unplugDate: new Date(),
      temUnplug: "6°C",
      testDate: new Date(),
      testTem: "5°C",
      note: "Test note",
      lsrf: "LSRF-123",
    },
    {
      shipNo: "67890",
      year: 2024,
      trip: 2,
      direction: "South",
      containerNo: "DEF456",
      owner: "OwnerB",
      yardPosition: "YP-2",
      isoSize: "40",
      fe: "FE-2",
      temPlug: "5°C",
      unplugDate: new Date(),
      temUnplug: "7°C",
      testDate: new Date(),
      testTem: "6°C",
      note: "Test note 2",
      lsrf: "LSRF-456",
    },
    {
      shipNo: "11223",
      year: 2024,
      trip: 3,
      direction: "East",
      containerNo: "GHI789",
      owner: "OwnerC",
      yardPosition: "YP-3",
      isoSize: "45",
      fe: "FE-3",
      temPlug: "3°C",
      unplugDate: new Date(),
      temUnplug: "4°C",
      testDate: new Date(),
      testTem: "4.5°C",
      note: "Test note 3",
      lsrf: "LSRF-789",
    },
    {
      shipNo: "11224",
      year: 2024,
      trip: 4,
      direction: "North",
      containerNo: "XYZ123",
      owner: "OwnerD",
      yardPosition: "YP-4",
      isoSize: "20",
      fe: "FE-4",
      temPlug: "5°C",
      unplugDate: new Date(),
      temUnplug: "6°C",
      testDate: new Date(),
      testTem: "5.5°C",
      note: "Test note 4",
      lsrf: "LSRF-790",
    },
    {
      shipNo: "11225",
      year: 2024,
      trip: 5,
      direction: "South",
      containerNo: "LMN456",
      owner: "OwnerE",
      yardPosition: "YP-5",
      isoSize: "40",
      fe: "FE-5",
      temPlug: "2°C",
      unplugDate: new Date(),
      temUnplug: "3°C",
      testDate: new Date(),
      testTem: "2.5°C",
      note: "Test note 5",
      lsrf: "LSRF-791",
    },
    {
      shipNo: "11226",
      year: 2024,
      trip: 6,
      direction: "West",
      containerNo: "OPQ789",
      owner: "OwnerF",
      yardPosition: "YP-6",
      isoSize: "45",
      fe: "FE-6",
      temPlug: "6°C",
      unplugDate: new Date(),
      temUnplug: "7°C",
      testDate: new Date(),
      testTem: "6.5°C",
      note: "Test note 6",
      lsrf: "LSRF-792",
    },
    {
      shipNo: "11227",
      year: 2024,
      trip: 7,
      direction: "East",
      containerNo: "RST012",
      owner: "OwnerG",
      yardPosition: "YP-7",
      isoSize: "20",
      fe: "FE-7",
      temPlug: "4°C",
      unplugDate: new Date(),
      temUnplug: "5°C",
      testDate: new Date(),
      testTem: "4.5°C",
      note: "Test note 7",
      lsrf: "LSRF-793",
    },
    {
      shipNo: "11228",
      year: 2024,
      trip: 8,
      direction: "North",
      containerNo: "UVW345",
      owner: "OwnerH",
      yardPosition: "YP-8",
      isoSize: "40",
      fe: "FE-8",
      temPlug: "3°C",
      unplugDate: new Date(),
      temUnplug: "4°C",
      testDate: new Date(),
      testTem: "3.5°C",
      note: "Test note 8",
      lsrf: "LSRF-794",
    },
    {
      shipNo: "11229",
      year: 2024,
      trip: 9,
      direction: "South",
      containerNo: "DEF678",
      owner: "OwnerI",
      yardPosition: "YP-9",
      isoSize: "45",
      fe: "FE-9",
      temPlug: "1°C",
      unplugDate: new Date(),
      temUnplug: "2°C",
      testDate: new Date(),
      testTem: "1.5°C",
      note: "Test note 9",
      lsrf: "LSRF-795",
    },
    {
      shipNo: "11230",
      year: 2024,
      trip: 10,
      direction: "West",
      containerNo: "XYZ890",
      owner: "OwnerJ",
      yardPosition: "YP-10",
      isoSize: "20",
      fe: "FE-10",
      temPlug: "7°C",
      unplugDate: new Date(),
      temUnplug: "8°C",
      testDate: new Date(),
      testTem: "7.5°C",
      note: "Test note 10",
      lsrf: "LSRF-796",
    },
    {
      shipNo: "11231",
      year: 2024,
      trip: 11,
      direction: "East",
      containerNo: "JKL456",
      owner: "OwnerK",
      yardPosition: "YP-11",
      isoSize: "40",
      fe: "FE-11",
      temPlug: "2.5°C",
      unplugDate: new Date(),
      temUnplug: "3.5°C",
      testDate: new Date(),
      testTem: "2.0°C",
      note: "Test note 11",
      lsrf: "LSRF-797",
    },
    {
      shipNo: "11232",
      year: 2024,
      trip: 12,
      direction: "North",
      containerNo: "NOP123",
      owner: "OwnerL",
      yardPosition: "YP-12",
      isoSize: "20",
      fe: "FE-12",
      temPlug: "0°C",
      unplugDate: new Date(),
      temUnplug: "1°C",
      testDate: new Date(),
      testTem: "0.5°C",
      note: "Test note 12",
      lsrf: "LSRF-798",
    },
    {
      shipNo: "11233",
      year: 2024,
      trip: 13,
      direction: "South",
      containerNo: "QRS567",
      owner: "OwnerM",
      yardPosition: "YP-13",
      isoSize: "45",
      fe: "FE-13",
      temPlug: "-1°C",
      unplugDate: new Date(),
      temUnplug: "0°C",
      testDate: new Date(),
      testTem: "-0.5°C",
      note: "Test note 13",
      lsrf: "LSRF-799",
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipKey", headerName: t("shipNo"), editable: true },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("trip"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "statussContainer", headerName: t("status"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("fe"), editable: true },
      { field: "temperature", headerName: t("tempe"), editable: true },
      { field: "dateOut", headerName: t("dateOut"), editable: true },
      { field: "temperatureOut", headerName: t("temPlug"), editable: true },
      { field: "dateIn", headerName: t("unplugDate"), editable: true },
      { field: "temUnplug", headerName: t("temUnplug"), editable: true },
      { field: "testDate", headerName: t("testDate"), editable: true },
      { field: "testTem", headerName: t("testTem"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "lsrf", headerName: t("lsrf"), editable: true },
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

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.shipNo === event.data.shipNo);
      if (existingRow) {
        return prev.map((row) =>
          row.shipNo === event.data.shipNo ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("allEditedRows", editedRows);
    message.success(t("dataSaved"));
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: coldReefer[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipNo: `S00${currentRowCount + i + 1}`, // Example: Unique shipNo
          year: 2024,
          trip: currentRowCount + i + 1,
          direction: "",
          containerNo: "",
          owner: "",
          yardPosition: "",
          isoSize: "",
          fe: "",
          temPlug: "",
          unplugDate: new Date(),
          temUnplug: "",
          testDate: new Date(),
          testTem: "",
          note: "",
          lsrf: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Add new rows
      setIsModalVisible(false); // Hide modal
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, rowData, t]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Hide modal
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

  if (!isClient) {
    return null; // Prevent server-side rendering
  }

  return (
    <div>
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
        layoutType={3}
        content1={
          <div>
            <Row gutter={12}>
              <Col className="gutter-row" span={2}>
                <CcheckBox checked={isChecked} onChange={onChange}>
                  {t("saveyard")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={4}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  placeholder={t("shipBrand")}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    { value: "jack", label: "Jack" },
                    { value: "lucy", label: "Lucy" },
                    { value: "Yiminghe", label: "Yiminghe" },
                  ]}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  placeholder={t("shipStatus")}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    { value: "jack", label: "Jack" },
                    { value: "lucy", label: "Lucy" },
                    { value: "Yiminghe", label: "Yiminghe" },
                  ]}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  placeholder={t("operator")}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    { value: "jack", label: "Jack" },
                    { value: "lucy", label: "Lucy" },
                    { value: "Yiminghe", label: "Yiminghe" },
                  ]}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  placeholder={t("plugDirection")}
                  style={{ width: "100%", height: "36px" }}
                  options={[
                    { value: "jack", label: "Jack" },
                    { value: "lucy", label: "Lucy" },
                    { value: "Yiminghe", label: "Yiminghe" },
                  ]}
                />
              </Col>
              <Col className="gutter-row" span={2}>
                <Button
                  className="query-button"
                  icon={<AiOutlineLoading3Quarters />}
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                  }}
                >
                  {t("query")}
                </Button>
              </Col>
            </Row>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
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
            />
          </>
        }
      />
    </div>
  );
}

export default ReeferList;
