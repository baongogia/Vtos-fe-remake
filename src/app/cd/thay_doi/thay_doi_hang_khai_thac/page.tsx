/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cinput from "@/components/basicUI/Cinput";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, InputNumber, message, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface Operator {
  shipNo: string;
  year: Date;
  trip: string;
  containerNo: string;
  operator: string;
  size: string;
  isoSize: string;
  fe: string;
  yardPosition: string;
  newOperator: string;
  tripDate: Date;
}

function OperatorChange() {
  const t = useTranslations("OperatorChange");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Operator[]>([]);
  const formatYear = (date: Date): string => {
    return date.getFullYear().toString();
  };
  const [rowData, setRowData] = useState<Operator[]>([
    {
      shipNo: "Ship001",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship002",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship003",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship004",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship005",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship006",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship007",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship008",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship009",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship010",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
    {
      shipNo: "Ship011",
      year: new Date(),
      trip: "Trip1",
      containerNo: "ABC123",
      operator: "OperatorA",
      size: "20",
      isoSize: "ISO20",
      fe: "Export",
      yardPosition: "Position1",
      newOperator: "OperatorX",
      tripDate: new Date(),
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipNo", headerName: t("shipNo"), editable: true },
      {
        field: "year",
        headerName: t("year"),
        editable: true,
        valueFormatter: ({ value }) => formatYear(value),
      },
      { field: "trip", headerName: t("trip"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "fe", headerName: t("fe"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      { field: "newOperator", headerName: t("newOperator"), editable: true },
      { field: "tripDate", headerName: t("tripDate"), editable: true },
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
      const newRows: Operator[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipNo: `Ship${currentRowCount + i + 1}`,
          year: new Date(),
          trip: `Trip${currentRowCount + i + 1}`,
          containerNo: `C00${currentRowCount + i + 1}`,
          operator: "",
          size: "",
          isoSize: "",
          fe: "",
          yardPosition: "",
          newOperator: "",
          tripDate: new Date(),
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
          <div>
            <Row gutter={12}>
              <Col className="gutter-row" span={5}>
                <Cselect
                  placeholder={t("operator")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <Cselect
                  placeholder={t("direction")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <Cselect
                  placeholder={t("size")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={2}>
                <Cselect
                  placeholder="F/E"
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <Cinput
                  placeholder={t("inputContainer")}
                  style={{ width: "100%", height: "50px" }}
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
              maxRowsVisible={10}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default OperatorChange;
