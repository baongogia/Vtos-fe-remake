/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Checkbox, Col, InputNumber, message, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface reportOutput {
  containerNo: string;
  isoSize: string;
  shipName: string;
  trip: string;
  operator: string;
  direction: string;
  arrivalDate: Date;
  plugDate: Date;
  unPlugDate: Date;
  yardOutDate: Date;
  plugPaidHour: number;
  realTimePlug: number;
  solnv: number;
  httt: string;
}

function ReportReeferContOutput() {
  const t = useTranslations("ReportReeferContOutput");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<reportOutput[]>([]);
  const [rowData, setRowData] = useState<reportOutput[]>([
    {
      containerNo: "CONT001",
      isoSize: "20",
      shipName: "Ship A",
      trip: "Trip 001",
      operator: "Operator A",
      direction: "Inbound",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unPlugDate: new Date(),
      yardOutDate: new Date(),
      plugPaidHour: 48,
      realTimePlug: 45,
      solnv: 100,
      httt: "Paid",
    },
    {
      containerNo: "CONT426",
      isoSize: "40",
      shipName: "Ship B",
      trip: "Trip 008",
      operator: "Operator F",
      direction: "Outbound",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unPlugDate: new Date(),
      yardOutDate: new Date(),
      plugPaidHour: 36,
      realTimePlug: 34,
      solnv: 95,
      httt: "Unpaid",
    },
    {
      containerNo: "CONT426",
      isoSize: "40",
      shipName: "Ship B",
      trip: "Trip 008",
      operator: "Operator B",
      direction: "Outbound",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unPlugDate: new Date(),
      yardOutDate: new Date(),
      plugPaidHour: 36,
      realTimePlug: 34,
      solnv: 95,
      httt: "Unpaid",
    },
    {
      containerNo: "CONT426",
      isoSize: "40",
      shipName: "Ship B",
      trip: "Trip 008",
      operator: "Operator E",
      direction: "Outbound",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unPlugDate: new Date(),
      yardOutDate: new Date(),
      plugPaidHour: 36,
      realTimePlug: 34,
      solnv: 95,
      httt: "Unpaid",
    },
    {
      containerNo: "CONT426",
      isoSize: "40",
      shipName: "Ship B",
      trip: "Trip 008",
      operator: "Operator C",
      direction: "Outbound",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unPlugDate: new Date(),
      yardOutDate: new Date(),
      plugPaidHour: 36,
      realTimePlug: 34,
      solnv: 95,
      httt: "Unpaid",
    },
    {
      containerNo: "CONT426",
      isoSize: "40",
      shipName: "Ship B",
      trip: "Trip 008",
      operator: "Operator D",
      direction: "Outbound",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unPlugDate: new Date(),
      yardOutDate: new Date(),
      plugPaidHour: 36,
      realTimePlug: 34,
      solnv: 95,
      httt: "Paid",
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  // Updated column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "trip", headerName: t("trip"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "arrivalDate", headerName: t("arrivalDate"), editable: true },
      { field: "plugDate", headerName: t("plugDate"), editable: true },
      { field: "unPlugDate", headerName: t("unPlugDate"), editable: true },
      { field: "yardOutDate", headerName: t("yardOutDate"), editable: true },
      { field: "plugPaidHour", headerName: t("plugPaidHour"), editable: true },
      { field: "realTimePlug", headerName: t("realTimePlug"), editable: true },
      { field: "solnv", headerName: "Solnv", editable: true },
      { field: "httt", headerName: "HTTT", editable: true },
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
      const newRows: reportOutput[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          containerNo: `CONT${currentRowCount + i + 1}`,
          isoSize: "",
          shipName: "",
          trip: "",
          operator: "",
          direction: "",
          arrivalDate: new Date(),
          plugDate: new Date(),
          unPlugDate: new Date(),
          yardOutDate: new Date(),
          plugPaidHour: 0,
          realTimePlug: 0,
          solnv: 0,
          httt: "",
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
          <div className="report-container">
            <div className="report-container__section1">
              <h4 style={{ marginBottom: "12px" }}>{t("time")}</h4>
              <Row gutter={12}>
                <Col className="gutter-row" span={12}>
                  <CdatePicker
                    placeholder={t("fromDate")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={12}>
                  <CdatePicker
                    placeholder={t("toDate")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
              </Row>
              <Row gutter={12}>
                <Col className="gutter-row" span={12}>
                  <h4 style={{ marginBottom: "12px", marginTop: "12px" }}>
                    {t("type")}
                  </h4>
                </Col>
                <Col className="gutter-row" span={12}>
                  <h4 style={{ marginBottom: "12px", marginTop: "12px" }}>
                    {t("containerSize")}
                  </h4>
                </Col>
                <Col className="gutter-row" span={12}>
                  <Cselect
                    placeholder={t("selectType")}
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { value: "1", label: t("currentlyPlugged") },
                      { value: "2", label: t("unplugged") },
                      { value: "3", label: t("plugged") },
                      { value: "4", label: t("pluggedIn") },
                    ]}
                  />
                </Col>
                <Col className="gutter-row" span={12}>
                  <Checkbox.Group>
                    <Row>
                      <Col style={{ marginBottom: "8px" }} span={24}>
                        <CcheckBox>{t("all")}</CcheckBox>
                      </Col>
                      <Col className="gutter-row" span={8}>
                        <CcheckBox value="20">20'</CcheckBox>
                      </Col>
                      <Col className="gutter-row" span={8}>
                        <CcheckBox value="40">40'</CcheckBox>
                      </Col>
                      <Col className="gutter-row" span={8}>
                        <CcheckBox value="45">45'</CcheckBox>
                      </Col>
                    </Row>
                  </Checkbox.Group>
                </Col>
              </Row>
            </div>
            <div className="report-container__section2">
              <h4 style={{ marginBottom: "12px" }}>{t("status")}</h4>
              <Row gutter={12}>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder={t("selectStatus")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder={t("selectDirection")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder={t("selectPayment")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
              </Row>
              <h4 style={{ marginBottom: "12px", marginTop: "12px" }}>
                {t("payment")}
              </h4>
              <Row gutter={12}>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder={t("selectMethod")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder={t("selectObjectType")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={8}>
                  <Cselect
                    placeholder={t("selectType")}
                    style={{ width: "100%", height: "36px" }}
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
              maxRowsVisible={12}
            />
          </>
        }
      />
    </div>
  );
}

export default ReportReeferContOutput;
