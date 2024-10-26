/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Col,
  InputNumber,
  message,
  Modal,
  Radio,
  RadioChangeEvent,
  Row,
} from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
interface plugAndUnPlug {
  shipNo: string;
  year: number;
  trip: number;
  direction: string;
  containerNo: string;
  operator: string;
  size: string;
  isoSize: string;
  status: string;
  yardPosition: string;
  shipPosition: string;
  setUpTem: string;
  param: string;
  unit: string;
  yardDate: Date;
  plug: boolean;
  plugDirection: string;
  plugTem: string;
  plugDate: Date;
  yardOutDate: Date;
  plugOut: boolean;
  plugOutDirection: string;
  plugOutTem: string;
  plugOutDate: Date;
  usageDate: Date;
  note: string;
  customer: string;
  paymentMethod: string;
  payment: boolean;
  fareNote: string;
}

function PlugUnPlugReeferContainer() {
  const t = useTranslations("PlugUnPlugReeferContainer");
  const [isChecked, setIsChecked] = useState(false);

  const onChange: CheckboxProps["onChange"] = (e) => {
    setIsChecked(e.target.checked);
  };

  const [value, setValue] = useState();

  const onChangeRadio = (e: RadioChangeEvent) => {
    console.log("radio checked", e.target.value);
    setValue(e.target.value);
  };
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<plugAndUnPlug[]>([]);
  const [rowData, setRowData] = useState<plugAndUnPlug[]>([
    {
      shipNo: "12345",
      year: 2024,
      trip: 1,
      direction: "North",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "20",
      status: "Active",
      yardPosition: "YP-1",
      shipPosition: "SP-1",
      setUpTem: "4°C",
      param: "P1",
      unit: "UnitA",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD1",
      plugTem: "4°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD1",
      plugOutTem: "6°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note",
      customer: "CustomerA",
      paymentMethod: "Credit Card",
      payment: true,
      fareNote: "Fare note 1",
    },
    {
      shipNo: "67890",
      year: 2024,
      trip: 2,
      direction: "South",
      containerNo: "DEF456",
      operator: "OperatorB",
      size: "40",
      isoSize: "40",
      status: "Inactive",
      yardPosition: "YP-2",
      shipPosition: "SP-2",
      setUpTem: "5°C",
      param: "P2",
      unit: "UnitB",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD2",
      plugTem: "5°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD2",
      plugOutTem: "7°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 2",
      customer: "CustomerB",
      paymentMethod: "Cash",
      payment: true,
      fareNote: "Fare note 2",
    },
    {
      shipNo: "70151",
      year: 2023,
      trip: 10,
      direction: "West",
      containerNo: "ABC506",
      operator: "OperatorA",
      size: "48",
      isoSize: "48",
      status: "Inactive",
      yardPosition: "YP-4",
      shipPosition: "SP-1",
      setUpTem: "6°C",
      param: "P2",
      unit: "UnitA",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD4",
      plugTem: "6°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD3",
      plugOutTem: "4°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 3",
      customer: "CustomerB",
      paymentMethod: "Credit Card",
      payment: false,
      fareNote: "Fare note 5",
    },
    {
      shipNo: "87953",
      year: 2024,
      trip: 6,
      direction: "East",
      containerNo: "ABC209",
      operator: "OperatorB",
      size: "40",
      isoSize: "50",
      status: "Pending",
      yardPosition: "YP-5",
      shipPosition: "SP-1",
      setUpTem: "4°C",
      param: "P3",
      unit: "UnitB",
      yardDate: new Date(),
      plug: false,
      plugDirection: "PD3",
      plugTem: "8°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: true,
      plugOutDirection: "POD4",
      plugOutTem: "4°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 5",
      customer: "CustomerA",
      paymentMethod: "Cash",
      payment: true,
      fareNote: "Fare note 5",
    },
    {
      shipNo: "26488",
      year: 2020,
      trip: 2,
      direction: "South",
      containerNo: "ABC265",
      operator: "OperatorC",
      size: "40",
      isoSize: "50",
      status: "Active",
      yardPosition: "YP-4",
      shipPosition: "SP-4",
      setUpTem: "10°C",
      param: "P4",
      unit: "UnitC",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD1",
      plugTem: "6°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD4",
      plugOutTem: "10°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 4",
      customer: "CustomerC",
      paymentMethod: "Credit Card",
      payment: true,
      fareNote: "Fare note 2",
    },
    {
      shipNo: "26488",
      year: 2020,
      trip: 2,
      direction: "South",
      containerNo: "ABC265",
      operator: "OperatorC",
      size: "40",
      isoSize: "50",
      status: "Active",
      yardPosition: "YP-4",
      shipPosition: "SP-4",
      setUpTem: "10°C",
      param: "P4",
      unit: "UnitC",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD1",
      plugTem: "6°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD4",
      plugOutTem: "10°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 4",
      customer: "CustomerC",
      paymentMethod: "Credit Card",
      payment: true,
      fareNote: "Fare note 2",
    },
    {
      shipNo: "26488",
      year: 2020,
      trip: 2,
      direction: "South",
      containerNo: "ABC265",
      operator: "OperatorC",
      size: "40",
      isoSize: "50",
      status: "Active",
      yardPosition: "YP-4",
      shipPosition: "SP-4",
      setUpTem: "10°C",
      param: "P4",
      unit: "UnitC",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD1",
      plugTem: "6°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD4",
      plugOutTem: "10°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 4",
      customer: "CustomerC",
      paymentMethod: "Credit Card",
      payment: true,
      fareNote: "Fare note 2",
    },
    {
      shipNo: "26488",
      year: 2020,
      trip: 2,
      direction: "South",
      containerNo: "ABC265",
      operator: "OperatorC",
      size: "40",
      isoSize: "50",
      status: "Active",
      yardPosition: "YP-4",
      shipPosition: "SP-4",
      setUpTem: "10°C",
      param: "P4",
      unit: "UnitC",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD1",
      plugTem: "6°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD4",
      plugOutTem: "10°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 4",
      customer: "CustomerC",
      paymentMethod: "Credit Card",
      payment: true,
      fareNote: "Fare note 2",
    },
    {
      shipNo: "26488",
      year: 2020,
      trip: 2,
      direction: "South",
      containerNo: "ABC265",
      operator: "OperatorC",
      size: "40",
      isoSize: "50",
      status: "Active",
      yardPosition: "YP-4",
      shipPosition: "SP-4",
      setUpTem: "10°C",
      param: "P4",
      unit: "UnitC",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD1",
      plugTem: "6°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD4",
      plugOutTem: "10°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 4",
      customer: "CustomerC",
      paymentMethod: "Credit Card",
      payment: true,
      fareNote: "Fare note 2",
    },
    {
      shipNo: "26488",
      year: 2020,
      trip: 2,
      direction: "South",
      containerNo: "ABC265",
      operator: "OperatorC",
      size: "40",
      isoSize: "50",
      status: "Active",
      yardPosition: "YP-4",
      shipPosition: "SP-4",
      setUpTem: "10°C",
      param: "P4",
      unit: "UnitC",
      yardDate: new Date(),
      plug: true,
      plugDirection: "PD1",
      plugTem: "6°C",
      plugDate: new Date(),
      yardOutDate: new Date(),
      plugOut: false,
      plugOutDirection: "POD4",
      plugOutTem: "10°C",
      plugOutDate: new Date(),
      usageDate: new Date(),
      note: "Test note 4",
      customer: "CustomerC",
      paymentMethod: "Credit Card",
      payment: true,
      fareNote: "Fare note 2",
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipNo", headerName: t("shipNo"), editable: true },
      { field: "year", headerName: t("year"), editable: true },
      { field: "trip", headerName: t("trip"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      { field: "shipPosition", headerName: t("shipPosition"), editable: true },
      { field: "setUpTem", headerName: t("setUpTem"), editable: true },
      { field: "param", headerName: t("param"), editable: true },
      { field: "unit", headerName: t("unit"), editable: true },
      { field: "yardDate", headerName: t("yardDate"), editable: true },
      { field: "plug", headerName: t("plug"), editable: true },
      {
        field: "plugDirection",
        headerName: t("plugDirection"),
        editable: true,
      },
      { field: "plugTem", headerName: t("plugTem"), editable: true },
      { field: "plugDate", headerName: t("plugDate"), editable: true },
      { field: "yardOutDate", headerName: t("yardOutDate"), editable: true },
      { field: "plugOut", headerName: t("plugOut"), editable: true },
      {
        field: "plugOutDirection",
        headerName: t("plugOutDirection"),
        editable: true,
      },
      { field: "plugOutTem", headerName: t("plugOutTem"), editable: true },
      { field: "plugOutDate", headerName: t("plugOutDate"), editable: true },
      { field: "usageDate", headerName: t("usageDate"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "customer", headerName: t("customer"), editable: true },
      {
        field: "paymentMethod",
        headerName: t("paymentMethod"),
        editable: true,
      },
      { field: "payment", headerName: t("payment"), editable: true },
      { field: "fareNote", headerName: t("fareNote"), editable: true },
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
      const newRows: plugAndUnPlug[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipNo: `S00${currentRowCount + i + 1}`, // Example: Unique shipNo
          year: 2024,
          trip: currentRowCount + i + 1,
          direction: "",
          containerNo: "",
          operator: "",
          size: "",
          isoSize: "",
          status: "",
          yardPosition: "",
          shipPosition: "",
          setUpTem: "",
          param: "",
          unit: "",
          yardDate: new Date(),
          plug: false,
          plugDirection: "",
          plugTem: "",
          plugDate: new Date(),
          yardOutDate: new Date(),
          plugOut: false,
          plugOutDirection: "",
          plugOutTem: "",
          plugOutDate: new Date(),
          usageDate: new Date(),
          note: "",
          customer: "",
          paymentMethod: "",
          payment: false,
          fareNote: "",
        });
      }
      setRowData((prevRowData) => [...prevRowData, ...newRows]);
      setIsModalVisible(false);
      setNewRowsCount(1);
    }
  }, [newRowsCount, rowData.length]);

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
          <div className="plug-container">
            <div className="plug-container__section1">
              <section className="first-left">
                <Row className="row-gap-left">
                  <Col className="gutter-row" span={24}>
                    <InputShip onSelectShip={() => console.log("HandleShip")} />
                  </Col>
                  <Col className="gutter-row col-gap" span={24}>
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
                </Row>
              </section>
              <section className="first-right">
                <Row className="row-gap-right">
                  <Col className="gutter-row" span={24}>
                    <CdatePicker
                      placeholder={t("fromDate")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row col-gap" span={24}>
                    <CdatePicker
                      placeholder={t("toDate")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                </Row>
              </section>
            </div>
            <div className="plug-container__section2">
              <h4>{t("plugStatus")}</h4>
              <Row gutter={12}>
                <Col className="gutter-row" span={24}>
                  <Radio.Group
                    onChange={onChangeRadio}
                    value={value}
                    className="rows-gap"
                  >
                    <CRadio value={1}>{t("all")}</CRadio>
                    <CRadio value={2}>{t("unPlugged")}</CRadio>
                    <CRadio value={3}>{t("notUnplugged")}</CRadio>
                    <CRadio value={4}>{t("notPluggedIn")}</CRadio>
                  </Radio.Group>
                </Col>
              </Row>

              <Row style={{ marginTop: "12px" }}>
                <Col className="gutter-row" span={10}>
                  <CcheckBox checked={isChecked} onChange={onChange}>
                    {t("getList")}
                  </CcheckBox>
                </Col>
              </Row>
              <Row gutter={12} style={{ marginTop: "12px" }}>
                <Col className="gutter-row" span={17}>
                  <CInputLabel
                    label={t("containerNo")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={7}>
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

export default PlugUnPlugReeferContainer;
