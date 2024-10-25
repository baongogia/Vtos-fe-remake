/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CRadio from "@/components/basicUI/Cradio";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, InputNumber, message, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface ReportReferOutput {
  Id: number;
  select: boolean;
  shipNo: string;
  trip: string;
  containerNo: string;
  operator: string;
  type20: string;
  type40: string;
  isoSize: string;
  status: string;
  direction: string;
  plugDate: Date;
  unplugDate: Date;
  realTimePlug: number;
}

function ReportElectricalOutput() {
  const t = useTranslations("ReportElectricalOutput");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ReportReferOutput[]>([]);
  const [rowData, setRowData] = useState<ReportReferOutput[]>([
    {
      Id: 1,
      select: true,
      shipNo: "VN12345",
      trip: "03",
      containerNo: "CONT1234567",
      operator: "OPR001",
      type20: "4",
      type40: "1",
      isoSize: "22G1",
      status: "Active",
      direction: "Import",
      plugDate: new Date("2024-10-01T08:00:00Z"),
      unplugDate: new Date("2024-10-05T14:00:00Z"),
      realTimePlug: 96,
    },
    {
      Id: 2,
      select: false,
      shipNo: "VN98765",
      trip: "07",
      containerNo: "CONT7654321",
      operator: "OPR002",
      type20: "2",
      type40: "2",
      isoSize: "45G1",
      status: "Inactive",
      direction: "Export",
      plugDate: new Date("2024-10-10T12:00:00Z"),
      unplugDate: new Date("2024-10-15T16:00:00Z"),
      realTimePlug: 120,
    },
    {
      Id: 3,
      select: true,
      shipNo: "VN45678",
      trip: "05",
      containerNo: "CONT4567890",
      operator: "OPR003",
      type20: "3",
      type40: "1",
      isoSize: "22R1",
      status: "Active",
      direction: "Import",
      plugDate: new Date("2024-10-12T09:00:00Z"),
      unplugDate: new Date("2024-10-14T11:00:00Z"),
      realTimePlug: 50,
    },
    {
      Id: 4,
      select: false,
      shipNo: "VN65432",
      trip: "01",
      containerNo: "CONT6543210",
      operator: "OPR004",
      type20: "1",
      type40: "3",
      isoSize: "42G1",
      status: "Inactive",
      direction: "Export",
      plugDate: new Date("2024-10-18T10:00:00Z"),
      unplugDate: new Date("2024-10-20T13:00:00Z"),
      realTimePlug: 75,
    },
    {
      Id: 5,
      select: true,
      shipNo: "VN11111",
      trip: "09",
      containerNo: "CONT1111222",
      operator: "OPR005",
      type20: "5",
      type40: "0",
      isoSize: "22U1",
      status: "Active",
      direction: "Import",
      plugDate: new Date("2024-10-21T15:00:00Z"),
      unplugDate: new Date("2024-10-22T17:00:00Z"),
      realTimePlug: 30,
    },
    {
      Id: 6,
      select: false,
      shipNo: "Odyssey",
      trip: "Trip6",
      containerNo: "PQR678",
      operator: "Operator6",
      type20: "TypeK",
      type40: "TypeL",
      isoSize: "ISO6",
      status: "Inactive",
      direction: "South",
      plugDate: new Date(),
      unplugDate: new Date(),
      realTimePlug: 144,
    },
    {
      Id: 7,
      select: false,
      shipNo: "Seafarer",
      trip: "Trip7",
      containerNo: "STU901",
      operator: "Operator7",
      type20: "TypeM",
      type40: "TypeN",
      isoSize: "ISO7",
      status: "Active",
      direction: "East",
      plugDate: new Date(),
      unplugDate: new Date(),
      realTimePlug: 168,
    },
    {
      Id: 8,
      select: false,
      shipNo: "Navigator",
      trip: "Trip8",
      containerNo: "VWX234",
      operator: "Operator8",
      type20: "TypeO",
      type40: "TypeP",
      isoSize: "ISO8",
      status: "Inactive",
      direction: "West",
      plugDate: new Date(),
      unplugDate: new Date(),
      realTimePlug: 192,
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "Id", headerName: "Id", hide: true },
      { field: "select", headerName: t("select") },
      { field: "shipNo", headerName: t("shipNo"), editable: true },
      { field: "trip", headerName: t("trip"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "type20", headerName: "20", editable: true },
      { field: "type40", headerName: "40", editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "plugDate", headerName: t("plugDate"), editable: true },
      { field: "unplugDate", headerName: t("unplugDate"), editable: true },
      { field: "realTimePlug", headerName: t("realTimePlug"), editable: true },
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
      const existingRow = prev.find((row) => row.Id === event.data.Id);
      if (existingRow) {
        return prev.map((row) =>
          row.Id === event.data.Id ? { ...event.data } : row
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
      const newRows: ReportReferOutput[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Id: currentRowCount + i + 1,
          select: false,
          shipNo: `Ship${currentRowCount + i + 1}`,
          trip: "",
          containerNo: "",
          operator: "",
          type20: "",
          type40: "",
          isoSize: "",
          status: "",
          direction: "",
          plugDate: new Date(),
          unplugDate: new Date(),
          realTimePlug: 24,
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
          <>
            <h4 style={{ marginBottom: "12px" }}>Thời gian tập hợp</h4>
            <div className="container">
              <div className="container__section1">
                <Row gutter={12} className="container__rows">
                  <Col className="gutter-row" span={1}>
                    <div className="container__radio">
                      <CRadio></CRadio>
                    </div>
                  </Col>
                  <Col className="gutter-row" span={11}>
                    <CdatePicker
                      placeholder="Từ ngày"
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row" span={11}>
                    <CdatePicker
                      placeholder="Đến ngày"
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                </Row>
                <Row gutter={12}>
                  <Col className="gutter-row" span={1}>
                    <div className="container__radio">
                      <CRadio></CRadio>
                    </div>
                  </Col>
                  <Col className="gutter-row" span={11}>
                    <CdatePicker
                      placeholder="Chọn tháng"
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row" span={11}>
                    <CdatePicker
                      placeholder="Chọn năm"
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                </Row>
              </div>
              <div className="container__section2">
                <Row gutter={12} className="rows">
                  <Col className="gutter-row" span={6}>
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
                  <Col className="gutter-row" span={6}>
                    <Cselect
                      placeholder={t("isoSize")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: "jack", label: "Jack" },
                        { value: "lucy", label: "Lucy" },
                        { value: "Yiminghe", label: "Yiminghe" },
                      ]}
                    />
                  </Col>
                  <Col className="gutter-row" span={6}>
                    <Cselect
                      placeholder={t("status")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: "jack", label: "Jack" },
                        { value: "lucy", label: "Lucy" },
                        { value: "Yiminghe", label: "Yiminghe" },
                      ]}
                    />
                  </Col>
                  <Col className="gutter-row" span={6}>
                    <Cselect
                      placeholder={t("direction")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: "jack", label: "Jack" },
                        { value: "lucy", label: "Lucy" },
                        { value: "Yiminghe", label: "Yiminghe" },
                      ]}
                    />
                  </Col>
                  <Col className="gutter-row col-space" span={6}>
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
                  <Col className="gutter-row" span={18}>
                    <Button
                      className="query-button"
                      icon={<AiOutlineLoading3Quarters />}
                      style={{
                        left: "816px",
                        marginTop: "12px",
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
          </>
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
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default ReportElectricalOutput;
