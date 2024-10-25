/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, InputNumber, message, Modal, Row, Switch } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface monitorColdRefer {
  direction: string;
  containerNo: string;
  isoSize: string;
  operator: string;
  status: string;
  shipName: string;
  imVoy: string;
  outVoy: string;
  yardPosition: string;
  product: string;
  setUpTem: string;
  plugTem: string;
  plugDate: Date;
  comStatus: string;
  plugStatus: string;
  param: string;
  unit: string;
  note: string;
}

function ReeferContainerMonitor() {
  const t = useTranslations("ReeferContainerMonitor");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<monitorColdRefer[]>([]);
  const [rowData, setRowData] = useState<monitorColdRefer[]>([
    {
      direction: "Inbound",
      containerNo: "CONT001",
      isoSize: "20",
      operator: "Operator A",
      status: "Active",
      shipName: "Ship A",
      imVoy: "001",
      outVoy: "002",
      yardPosition: "YP01",
      product: "Frozen Fish",
      setUpTem: "-18",
      plugTem: "-20",
      plugDate: new Date(),
      comStatus: "Good",
      plugStatus: "Connected",
      param: "Param1",
      unit: "Celsius",
      note: "Monitoring",
    },
    {
      direction: "Inbound",
      containerNo: "CONT426",
      isoSize: "20",
      operator: "Operator C",
      status: "Pending",
      shipName: "Ship A",
      imVoy: "008",
      outVoy: "094",
      yardPosition: "YP01",
      product: "Frozen Fish",
      setUpTem: "-19",
      plugTem: "-18",
      plugDate: new Date(),
      comStatus: "Unknown",
      plugStatus: "Standby",
      param: "Param3",
      unit: "Celsius",
      note: "Monitoring",
    },
    {
      direction: "Inbound",
      containerNo: "CONT266",
      isoSize: "20",
      operator: "Operator B",
      status: "Pending",
      shipName: "Ship B",
      imVoy: "099",
      outVoy: "085",
      yardPosition: "YP02",
      product: "Meat",
      setUpTem: "-16",
      plugTem: "-22",
      plugDate: new Date(),
      comStatus: "Good",
      plugStatus: "Disconnected",
      param: "Param3",
      unit: "Celsius",
      note: "Stable",
    },
    {
      direction: "Outbound",
      containerNo: "CONT270",
      isoSize: "20",
      operator: "Operator B",
      status: "Active",
      shipName: "Ship B",
      imVoy: "019",
      outVoy: "045",
      yardPosition: "YP02",
      product: "Vegetables",
      setUpTem: "-21",
      plugTem: "-21",
      plugDate: new Date(),
      comStatus: "Faulty",
      plugStatus: "Connected",
      param: "Param1",
      unit: "Fahrenheit",
      note: "Stable",
    },
    {
      direction: "Outbound",
      containerNo: "CONT767",
      isoSize: "45",
      operator: "Operator A",
      status: "Inactive",
      shipName: "Ship A",
      imVoy: "027",
      outVoy: "061",
      yardPosition: "YP03",
      product: "Fruits",
      setUpTem: "-17",
      plugTem: "-18",
      plugDate: new Date(),
      comStatus: "Faulty",
      plugStatus: "Disconnected",
      param: "Param2",
      unit: "Fahrenheit",
      note: "Check Required",
    },
    {
      direction: "Outbound",
      containerNo: "CONT499",
      isoSize: "50",
      operator: "Operator B",
      status: "Pending",
      shipName: "Ship B",
      imVoy: "036",
      outVoy: "076",
      yardPosition: "YP01",
      product: "Meat",
      setUpTem: "-18",
      plugTem: "-15",
      plugDate: new Date(),
      comStatus: "Unknown",
      plugStatus: "Standby",
      param: "Param1",
      unit: "Fahrenheit",
      note: "Stable",
    },
    {
      direction: "Inbound",
      containerNo: "CONT923",
      isoSize: "40",
      operator: "Operator C",
      status: "Active",
      shipName: "Ship C",
      imVoy: "054",
      outVoy: "078",
      yardPosition: "YP03",
      product: "Frozen Fish",
      setUpTem: "-21",
      plugTem: "-22",
      plugDate: new Date(),
      comStatus: "Good",
      plugStatus: "Standby",
      param: "Param2",
      unit: "Fahrenheit",
      note: "Check Required",
    },
    {
      direction: "Inbound",
      containerNo: "CONT947",
      isoSize: "40",
      operator: "Operator A",
      status: "Pending",
      shipName: "Ship B",
      imVoy: "028",
      outVoy: "078",
      yardPosition: "YP01",
      product: "Vegetables",
      setUpTem: "-20",
      plugTem: "-21",
      plugDate: new Date(),
      comStatus: "Good",
      plugStatus: "Standby",
      param: "Param3",
      unit: "Celsius",
      note: "Stable",
    },
    {
      direction: "Outbound",
      containerNo: "CONT540",
      isoSize: "40",
      operator: "Operator C",
      status: "Pending",
      shipName: "Ship C",
      imVoy: "029",
      outVoy: "015",
      yardPosition: "YP01",
      product: "Fruits",
      setUpTem: "-19",
      plugTem: "-21",
      plugDate: new Date(),
      comStatus: "Faulty",
      plugStatus: "Disconnected",
      param: "Param1",
      unit: "Fahrenheit",
      note: "Monitoring",
    },
    {
      direction: "Outbound",
      containerNo: "CONT854",
      isoSize: "45",
      operator: "Operator B",
      status: "Pending",
      shipName: "Ship C",
      imVoy: "027",
      outVoy: "032",
      yardPosition: "YP03",
      product: "Fruits",
      setUpTem: "-20",
      plugTem: "-15",
      plugDate: new Date(),
      comStatus: "Faulty",
      plugStatus: "Standby",
      param: "Param2",
      unit: "Celsius",
      note: "Stable",
    },
    {
      direction: "Inbound",
      containerNo: "CONT212",
      isoSize: "50",
      operator: "Operator C",
      status: "Pending",
      shipName: "Ship A",
      imVoy: "073",
      outVoy: "022",
      yardPosition: "YP02",
      product: "Meat",
      setUpTem: "-18",
      plugTem: "-22",
      plugDate: new Date(),
      comStatus: "Unknown",
      plugStatus: "Standby",
      param: "Param3",
      unit: "Celsius",
      note: "Stable",
    },
    {
      direction: "Inbound",
      containerNo: "CONT416",
      isoSize: "40",
      operator: "Operator A",
      status: "Inactive",
      shipName: "Ship A",
      imVoy: "086",
      outVoy: "012",
      yardPosition: "YP01",
      product: "Frozen Fish",
      setUpTem: "-22",
      plugTem: "-15",
      plugDate: new Date(),
      comStatus: "Good",
      plugStatus: "Connected",
      param: "Param1",
      unit: "Fahrenheit",
      note: "Monitoring",
    },
    {
      direction: "Outbound",
      containerNo: "CONT701",
      isoSize: "50",
      operator: "Operator B",
      status: "Pending",
      shipName: "Ship C",
      imVoy: "051",
      outVoy: "078",
      yardPosition: "YP02",
      product: "Frozen Fish",
      setUpTem: "-16",
      plugTem: "-15",
      plugDate: new Date(),
      comStatus: "Good",
      plugStatus: "Standby",
      param: "Param2",
      unit: "Celsius",
      note: "Check Required",
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "outVoy", headerName: t("outVoy"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      { field: "product", headerName: t("product"), editable: true },
      { field: "setUpTem", headerName: t("setUpTem"), editable: true },
      { field: "plugTem", headerName: t("plugTem"), editable: true },
      { field: "plugDate", headerName: t("plugDate"), editable: true },
      { field: "comStatus", headerName: t("comStatus"), editable: true },
      { field: "plugStatus", headerName: t("plugStatus"), editable: true },
      { field: "param", headerName: t("param"), editable: true },
      { field: "unit", headerName: t("unit"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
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
      const existingRow = prev.find(
        (row) => row.containerNo === event.data.containerNo
      );
      if (existingRow) {
        return prev.map((row) =>
          row.containerNo === event.data.containerNo ? { ...event.data } : row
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
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: monitorColdRefer[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          direction: "",
          containerNo: `CONT${currentRowCount + i + 1}`,
          isoSize: "",
          operator: "",
          status: "",
          shipName: "",
          imVoy: "",
          outVoy: "",
          yardPosition: "",
          product: "",
          setUpTem: "",
          plugTem: "",
          plugDate: new Date(),
          comStatus: "",
          plugStatus: "",
          param: "",
          unit: "",
          note: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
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
    return null;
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
          <div className="monitor-container">
            <div className="monitor-container__section1">
              <Row gutter={12}>
                <Col className="gutter-row rows-gap" span={12}>
                  <CdatePicker
                    placeholder={t("selectDate")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row rows-gap" span={12}>
                  <Cselect
                    placeholder={t("selectTime")}
                    style={{ width: "97%", height: "36px" }}
                    options={[
                      { value: "jack", label: "Jack" },
                      { value: "lucy", label: "Lucy" },
                      { value: "Yiminghe", label: "Yiminghe" },
                    ]}
                  />
                </Col>
                <Col className="gutter-row" span={12}>
                  <Cselect
                    placeholder={t("administrator")}
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { value: "jack", label: "Jack" },
                      { value: "lucy", label: "Lucy" },
                      { value: "Yiminghe", label: "Yiminghe" },
                    ]}
                  />
                </Col>
                <Col className="gutter-row" span={12}>
                  <Cselect
                    placeholder={t("containerNo")}
                    style={{ width: "97%", height: "36px" }}
                    options={[
                      { value: "jack", label: "Jack" },
                      { value: "lucy", label: "Lucy" },
                      { value: "Yiminghe", label: "Yiminghe" },
                    ]}
                  />
                </Col>
              </Row>
            </div>
            <div className="monitor-container__section2">
              <Row gutter={12}>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder="Bay"
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { value: "jack", label: "Jack" },
                      { value: "lucy", label: "Lucy" },
                      { value: "Yiminghe", label: "Yiminghe" },
                    ]}
                  />
                </Col>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder="Row"
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { value: "jack", label: "Jack" },
                      { value: "lucy", label: "Lucy" },
                      { value: "Yiminghe", label: "Yiminghe" },
                    ]}
                  />
                </Col>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder="Tier"
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { value: "jack", label: "Jack" },
                      { value: "lucy", label: "Lucy" },
                      { value: "Yiminghe", label: "Yiminghe" },
                    ]}
                  />
                </Col>
                <Col
                  className="gutter-row"
                  span={24}
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: "12px",
                  }}
                >
                  <Switch
                    checkedChildren="Delivery"
                    unCheckedChildren="Undelivery"
                    defaultChecked
                    style={{ marginTop: "7px" }}
                  />
                  <Button
                    className="query-button"
                    icon={<AiOutlineLoading3Quarters />}
                    style={{
                      marginLeft: "12px",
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
              maxRowsVisible={10}
            />
          </>
        }
      />
    </div>
  );
}

export default ReeferContainerMonitor;
