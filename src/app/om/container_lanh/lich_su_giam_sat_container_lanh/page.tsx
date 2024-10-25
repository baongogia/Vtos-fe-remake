/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CRadio from "@/components/basicUI/Cradio";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, InputNumber, message, Modal, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface coldReefer {
  owner: string;
  containerNo: string;
  isoSize: string;
  operator: string;
  direction: string;
  shipName: string;
  imVoy: string;
  outVoy: string;
  yardPosition: string;
  product: string;
  plugTem: string;
  plugDate: Date;
  temperature: string;
  machineStatus: string;
  note: string;
}

interface pluggedIn {
  shipName: string;
  imVoy: string;
  outVoy: string;
  containerNo: string;
  direction: string;
  isoSize: string;
  direction2: string;
  testDate: Date;
  note: string;
}

function ReeferMonitorHistory() {
  const t = useTranslations("ReeferMonitorHistory");
  const [isClient, setIsClient] = useState(false);
  const [value, setValue] = useState(1);

  const onChange = (e: RadioChangeEvent) => {
    console.log("radio checked", e.target.value);
    setValue(e.target.value);
  };
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editedColdReeferRows, setEditedColdReeferRows] = useState<
    coldReefer[]
  >([]);
  console.log(editedColdReeferRows);
  
  const [editedPluggedInRows, setEditedPluggedInRows] = useState<pluggedIn[]>(
    []
  );
  console.log(editedPluggedInRows);
  
  const [coldReeferRowData, setColdReeferRowData] = useState<coldReefer[]>([
    {
      owner: "Owner A",
      containerNo: "CONT001",
      isoSize: "20",
      operator: "Operator A",
      direction: "Inbound",
      shipName: "Ship A",
      imVoy: "IM001",
      outVoy: "OUT001",
      yardPosition: "YP001",
      product: "Product A",
      plugTem: "-18°C",
      plugDate: new Date("2024-10-01"),
      temperature: "-20°C",
      machineStatus: "Operational",
      note: "No issues",
    },
    {
      owner: "Owner B",
      containerNo: "CONT002",
      isoSize: "40",
      operator: "Operator B",
      direction: "Outbound",
      shipName: "Ship B",
      imVoy: "IM002",
      outVoy: "OUT002",
      yardPosition: "YP002",
      product: "Product B",
      plugTem: "-15°C",
      plugDate: new Date("2024-10-05"),
      temperature: "-18°C",
      machineStatus: "Pending Maintenance",
      note: "Scheduled for repair",
    },
    {
      owner: "Owner C",
      containerNo: "CONT003",
      isoSize: "40",
      operator: "Operator C",
      direction: "Inbound",
      shipName: "Ship C",
      imVoy: "IM003",
      outVoy: "OUT003",
      yardPosition: "YP003",
      product: "Product C",
      plugTem: "-10°C",
      plugDate: new Date("2024-10-08"),
      temperature: "-12°C",
      machineStatus: "Operational",
      note: "Temperature stable",
    },
    {
      owner: "Owner C",
      containerNo: "CONT003",
      isoSize: "40",
      operator: "Operator C",
      direction: "Inbound",
      shipName: "Ship C",
      imVoy: "IM003",
      outVoy: "OUT003",
      yardPosition: "YP003",
      product: "Product C",
      plugTem: "-10°C",
      plugDate: new Date("2024-10-08"),
      temperature: "-12°C",
      machineStatus: "Operational",
      note: "Temperature stable",
    },
    {
      owner: "Owner C",
      containerNo: "CONT003",
      isoSize: "40",
      operator: "Operator C",
      direction: "Inbound",
      shipName: "Ship C",
      imVoy: "IM003",
      outVoy: "OUT003",
      yardPosition: "YP003",
      product: "Product C",
      plugTem: "-10°C",
      plugDate: new Date("2024-10-08"),
      temperature: "-12°C",
      machineStatus: "Operational",
      note: "Temperature stable",
    },
    {
      owner: "Owner C",
      containerNo: "CONT003",
      isoSize: "40",
      operator: "Operator C",
      direction: "Inbound",
      shipName: "Ship C",
      imVoy: "IM003",
      outVoy: "OUT003",
      yardPosition: "YP003",
      product: "Product C",
      plugTem: "-10°C",
      plugDate: new Date("2024-10-08"),
      temperature: "-12°C",
      machineStatus: "Operational",
      note: "Temperature stable",
    },
    {
      owner: "Owner C",
      containerNo: "CONT003",
      isoSize: "40",
      operator: "Operator C",
      direction: "Inbound",
      shipName: "Ship C",
      imVoy: "IM003",
      outVoy: "OUT003",
      yardPosition: "YP003",
      product: "Product C",
      plugTem: "-10°C",
      plugDate: new Date("2024-10-08"),
      temperature: "-12°C",
      machineStatus: "Operational",
      note: "Temperature stable",
    },
  ]);
  const [pluggedInRowData] = useState<pluggedIn[]>([
    {
      shipName: "Ship X",
      imVoy: "IMX001",
      outVoy: "OUTX001",
      containerNo: "CONT101",
      direction: "Inbound",
      isoSize: "20",
      direction2: "Outbound",
      testDate: new Date("2024-10-12"),
      note: "Plugged in successfully",
    },
    {
      shipName: "Ship Y",
      imVoy: "IMY002",
      outVoy: "OUTY002",
      containerNo: "CONT102",
      direction: "Outbound",
      isoSize: "40",
      direction2: "Inbound",
      testDate: new Date("2024-10-15"),
      note: "Tested, ready for departure",
    },
    {
      shipName: "Ship Z",
      imVoy: "IMZ003",
      outVoy: "OUTZ003",
      containerNo: "CONT103",
      direction: "Inbound",
      isoSize: "20",
      direction2: "Outbound",
      testDate: new Date("2024-10-20"),
      note: "Awaiting final inspection",
    },
    {
      shipName: "Ship Z",
      imVoy: "IMZ003",
      outVoy: "OUTZ003",
      containerNo: "CONT103",
      direction: "Inbound",
      isoSize: "20",
      direction2: "Outbound",
      testDate: new Date("2024-10-20"),
      note: "Awaiting final inspection",
    },
    {
      shipName: "Ship Z",
      imVoy: "IMZ003",
      outVoy: "OUTZ003",
      containerNo: "CONT103",
      direction: "Inbound",
      isoSize: "20",
      direction2: "Outbound",
      testDate: new Date("2024-10-20"),
      note: "Awaiting final inspection",
    },
    {
      shipName: "Ship Z",
      imVoy: "IMZ003",
      outVoy: "OUTZ003",
      containerNo: "CONT103",
      direction: "Inbound",
      isoSize: "20",
      direction2: "Outbound",
      testDate: new Date("2024-10-20"),
      note: "Awaiting final inspection",
    },
  ]);

  const coldReeferGridRef = useRef<AgGridReact>(null);
  const pluggedInGridRef = useRef<AgGridReact>(null);

  const coldReeferColumnDefs: ColDef[] = useMemo(
    () => [
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "outVoy", headerName: t("outVoy"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      { field: "product", headerName: t("product"), editable: true },
      { field: "plugTem", headerName: t("plugTem"), editable: true },
      { field: "plugDate", headerName: t("plugDate"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      {
        field: "machineStatus",
        headerName: t("machineStatus"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
    ],
    [t]
  );

  // Column definitions for pluggedIn
  const pluggedInColumnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "outVoy", headerName: t("outVoy"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "direction2", headerName: t("direction2"), editable: true },
      { field: "testDate", headerName: t("testDate"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChangedColdReefer = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedColdReeferRows((prev) => {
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
    },
    []
  );

  const onCellValueChangedPluggedIn = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedPluggedInRows((prev) => {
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
    },
    []
  );

  const handleColdReeferModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newColdReeferRows: coldReefer[] = [];
      const currentRowCount = coldReeferRowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newColdReeferRows.push({
          owner: "",
          containerNo: `CONT${currentRowCount + i + 1}`,
          isoSize: "",
          operator: "",
          direction: "",
          shipName: "",
          imVoy: "",
          outVoy: "",
          yardPosition: "",
          product: "",
          plugTem: "",
          plugDate: new Date(),
          temperature: "",
          machineStatus: "",
          note: "",
        });
      }
      setColdReeferRowData((prev) => [...prev, ...newColdReeferRows]);
      setIsModalVisible(false);
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, coldReeferRowData, t]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  if (!isClient) {
    return null;
  }
  return (
    <div>
      <Modal
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleColdReeferModalOk}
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
          <div className="history-container">
            <div className="history-container__section1">
              <Row gutter={12}>
                <Col className="gutter-row" span={24}>
                  <InputShip style={{ width: "100%", height: "36px" }} />
                </Col>
                <Col className="gutter-row rows-gap" span={24}>
                  <Radio.Group onChange={onChange} value={value}>
                    <CRadio value={1}>{t("inYard")}</CRadio>
                    <CRadio value={2}>{t("stacking")}</CRadio>
                    <CRadio value={3}>{t("outYard")}</CRadio>
                  </Radio.Group>
                </Col>
              </Row>
            </div>
            <div className="history-container__section2">
              <Row gutter={12} className="rows">
                <Col className="gutter-row rows-gap" span={12}>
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
                <Col className="gutter-row rows-gap" span={12}>
                  <Cselect
                    placeholder={t("selectCode")}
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
                    placeholder={t("selectDeliveryPerson")}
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
                    placeholder={t("selectDirection")}
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { value: "jack", label: "Jack" },
                      { value: "lucy", label: "Lucy" },
                      { value: "Yiminghe", label: "Yiminghe" },
                    ]}
                  />
                </Col>
              </Row>
            </div>
            <div className="history-container__section3">
              <Row gutter={12}>
                <Col className="gutter-row" span={12}>
                  <CdatePicker
                    placeholder={t("monthYear")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={12}>
                  <CdatePicker
                    placeholder={t("selectYear")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row rows-gap" span={12}>
                  <CdatePicker
                    placeholder={t("printDate")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col
                  className="gutter-row"
                  span={12}
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: "12px",
                  }}
                >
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
          </div>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <InputSearch placeholder={t("search")} />
            </div>
            <>
              <div>
                <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
                  {t("coldReefer")}
                </h3>
                <AgGridComponent
                  rowData={coldReeferRowData}
                  columnDefs={coldReeferColumnDefs}
                  onCellValueChanged={onCellValueChangedColdReefer}
                  gridRef={coldReeferGridRef}
                  maxRowsVisible={4}
                />
              </div>
              <div style={{ marginTop: "12px" }}>
                <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
                  {t("electricPlug")}
                </h3>
                <AgGridComponent
                  rowData={pluggedInRowData}
                  columnDefs={pluggedInColumnDefs}
                  onCellValueChanged={onCellValueChangedPluggedIn}
                  gridRef={pluggedInGridRef}
                  maxRowsVisible={5}
                />
              </div>
            </>
          </>
        }
      />
    </div>
  );
}

export default ReeferMonitorHistory;
