/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CBayRowTierSelect from "@/components/basicUI/CapiSelect/TierByBlockSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import ChooseShip from "@/components/modalChooseShip";
import { Ship } from "@/model/ship/ship-definition/ship";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, InputNumber, message, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface exportContainer {
  containerNo: string;
  bay: string;
  row: string;
  tier: string;
  unloadPort: string;
  isoSize: string;
  productType: string;
  containerSeq: string;
  yardPosition: string;
}

function UpdateListContainerExport() {
  const t = useTranslations("UpdateListContainerExport");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<exportContainer[]>([]);
  const [rowData, setRowData] = useState<exportContainer[]>([
    {
      containerNo: "C001",
      bay: "1",
      row: "1",
      tier: "1",
      unloadPort: "Port B",
      isoSize: "ISO20",
      productType: "Electronics",
      containerSeq: "Seq001",
      yardPosition: "Area 1",
    },
    {
      containerNo: "C002",
      bay: "2",
      row: "2",
      tier: "2",
      unloadPort: "Port E",
      isoSize: "ISO40",
      productType: "Textiles",
      containerSeq: "Seq002",
      yardPosition: "Area 2",
    },
    {
      containerNo: "C003",
      bay: "3",
      row: "3",
      tier: "3",
      unloadPort: "Port H",
      isoSize: "ISO45",
      productType: "Pharmaceuticals",
      containerSeq: "Seq003",
      yardPosition: "Area 3",
    },
    {
      containerNo: "C004",
      bay: "4",
      row: "4",
      tier: "4",
      unloadPort: "Port K",
      isoSize: "ISO20",
      productType: "Furniture",
      containerSeq: "Seq004",
      yardPosition: "Area 4",
    },
    {
      containerNo: "C005",
      bay: "5",
      row: "5",
      tier: "5",
      unloadPort: "Port N",
      isoSize: "ISO40",
      productType: "Machinery",
      containerSeq: "Seq005",
      yardPosition: "Area 5",
    },
    {
      containerNo: "C006",
      bay: "6",
      row: "6",
      tier: "6",
      unloadPort: "Port Q",
      isoSize: "ISO45",
      productType: "Chemicals",
      containerSeq: "Seq006",
      yardPosition: "Area 6",
    },
    {
      containerNo: "C007",
      bay: "7",
      row: "7",
      tier: "7",
      unloadPort: "Port T",
      isoSize: "ISO20",
      productType: "Glassware",
      containerSeq: "Seq007",
      yardPosition: "Area 7",
    },
    {
      containerNo: "C008",
      bay: "8",
      row: "8",
      tier: "8",
      unloadPort: "Port W",
      isoSize: "ISO40",
      productType: "Oils",
      containerSeq: "Seq008",
      yardPosition: "Area 8",
    },
    {
      containerNo: "C009",
      bay: "9",
      row: "9",
      tier: "9",
      unloadPort: "Port Z",
      isoSize: "ISO45",
      productType: "Electronics",
      containerSeq: "Seq009",
      yardPosition: "Area 9",
    },
    {
      containerNo: "C010",
      bay: "10",
      row: "10",
      tier: "10",
      unloadPort: "Port AC",
      isoSize: "ISO20",
      productType: "Household Goods",
      containerSeq: "Seq010",
      yardPosition: "Area 10",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNo",
        headerName: t("containerNo"),
        editable: true,
      },
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "row", headerName: t("row"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "unloadPort", headerName: t("unloadPort"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "productType", headerName: t("productType"), editable: true },
      { field: "containerSeq", headerName: t("containerSeq"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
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
      const newRows: exportContainer[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          containerNo: "",
          bay: "",
          row: "",
          tier: "",
          unloadPort: "",
          isoSize: "",
          productType: "",
          containerSeq: "",
          yardPosition: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, t]);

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

  const handleSelectShip = (selectedShip: Ship) => {
    localStorage.setItem("selectedData", JSON.stringify(selectedShip));
    window.location.reload();
  };

  const storedShipData = localStorage.getItem("selectedData");
  const selectedData = storedShipData ? JSON.parse(storedShipData) : null;

  if (!selectedData) {
    return <ChooseShip onSelectShip={handleSelectShip} />;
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
        layoutType={3}
        content1={
          <>
            <Row gutter={12}>
              <Col className="gutter-row" span={6}>
                <CBayRowTierSelect
                  type="bay"
                  placeholder={t("chooseBay")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={6}>
                <CBayRowTierSelect
                  type="row"
                  placeholder={t("chooseRow")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={6}>
                <CBayRowTierSelect
                  type="tier"
                  placeholder={t("chooseTier")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={6}>
                <Cselect
                  placeholder={t("chooseSize")}
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
            </Row>
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "right" }}>
              {/* <InputSearch placeholder={t("search")} /> */}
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

export default UpdateListContainerExport;
