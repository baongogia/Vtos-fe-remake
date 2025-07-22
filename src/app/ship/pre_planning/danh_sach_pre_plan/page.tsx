/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, InputNumber, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface prePlanlist {
  status: string;
  containerNo: string;
  operator: string;
  size: string;
  isoSize: string;
  fe: string;
  productWeight: string;
  vgm: boolean;
  groupWeight: string;
  loadPort: string;
  unloadPort: string;
  arrivalPort: string;
  owner: string;
  productType: string;
  product: string;
  class: string;
  unno: string;
  tem: string;
  note: string;
  oogTop: string;
  oogLeft: string;
  oogRight: string;
  oogBack: string;
  oogFront: string;
  paymentRule: string;
  stt: string;
  loadUnloadGuide: string;
}

function PrePlanList() {
  const t = useTranslations("PrePlanList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<prePlanlist[]>([]);
  function generateRandomPrePlanlistData(count: number): prePlanlist[] {
    const operators = ["HAP", "ONE", "HAC"];
    const ports = ["HAP", "ONE", "HAC"];
    const owners = ["Owner A", "Owner B", "Owner C"];
    const products = ["Product A", "Product B", "Product C"];
    const classes = ["Class A", "Class B", "Class C"];
    const rules = ["Prepaid", "Collect"];
    const loadGuides = ["Guide A", "Guide B", "Guide C"];

    return Array.from({ length: count }, (_, index) => ({
      status: Math.random() > 0.5 ? "Active" : "Inactive",
      containerNo: `AVIU${213812391 + 1}`,
      operator: operators[Math.floor(Math.random() * operators.length)],
      size: `${Math.random() > 0.5 ? "20ft" : "40ft"}`,
      isoSize: `${Math.floor(Math.random() * 10) + 20}`,
      fe: Math.random() > 0.5 ? "Full" : "Empty",
      productWeight: `${Math.floor(Math.random() * 2000) + 500}`,
      vgm: Math.random() > 0.5,
      groupWeight: `${Math.floor(Math.random() * 800) + 200}`,
      loadPort: ports[Math.floor(Math.random() * ports.length)],
      unloadPort: ports[Math.floor(Math.random() * ports.length)],
      arrivalPort: ports[Math.floor(Math.random() * ports.length)],
      owner: owners[Math.floor(Math.random() * owners.length)],
      productType: `Type ${String.fromCharCode(
        65 + Math.floor(Math.random() * 3)
      )}`,
      product: products[Math.floor(Math.random() * products.length)],
      class: classes[Math.floor(Math.random() * classes.length)],
      unno: `${Math.floor(Math.random() * 9000) + 1000}`,
      tem: Math.random() > 0.5 ? "Yes" : "No",
      note: Math.random() > 0.5 ? "Handle with care" : "None",
      oogTop: `${Math.floor(Math.random() * 10)}`,
      oogLeft: `${Math.floor(Math.random() * 10)}`,
      oogRight: `${Math.floor(Math.random() * 10)}`,
      oogBack: `${Math.floor(Math.random() * 10)}`,
      oogFront: `${Math.floor(Math.random() * 10)}`,
      paymentRule: rules[Math.floor(Math.random() * rules.length)],
      stt: `${index + 1}`,
      loadUnloadGuide:
        loadGuides[Math.floor(Math.random() * loadGuides.length)],
    }));
  }
  const [rowData, setRowData] = useState<prePlanlist[]>(
    generateRandomPrePlanlistData(20)
  );
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "status", headerName: t("status"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "fe", headerName: "F/E", editable: true },
      {
        field: "productWeight",
        headerName: t("productWeight"),
        editable: true,
      },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "groupWeight", headerName: t("groupWeight"), editable: true },
      { field: "loadPort", headerName: t("loadPort"), editable: true },
      { field: "unloadPort", headerName: t("unloadPort"), editable: true },
      { field: "arrivalPort", headerName: t("arrivalPort"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "productType", headerName: t("productType"), editable: true },
      { field: "product", headerName: t("product"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "tem", headerName: t("tem"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "oogTop", headerName: "OOG_TOP", editable: true },
      { field: "oogLeft", headerName: "OOG_LEFT", editable: true },
      { field: "oogRight", headerName: "OOG_RIGHT", editable: true },
      { field: "oogBack", headerName: "OOG_BACK", editable: true },
      { field: "oogFront", headerName: "OOG_FRONT", editable: true },
      { field: "paymentRule", headerName: t("paymentRule"), editable: true },
      { field: "stt", headerName: t("stt"), editable: true },
      {
        field: "loadUnloadGuide",
        headerName: t("loadUnloadGuide"),
        editable: true,
      },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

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
    showSuccess(t("dataSaved"));
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: prePlanlist[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          status: "New",
          containerNo: `C${rowData.length + i + 1}`,
          operator: "New Operator",
          size: "New Size",
          isoSize: "New ISO",
          fe: "New FE",
          productWeight: "0",
          vgm: false,
          groupWeight: "0",
          loadPort: "New Load Port",
          unloadPort: "New Unload Port",
          arrivalPort: "New Arrival Port",
          owner: "New Owner",
          productType: "New Type",
          product: "New Product",
          class: "New Class",
          unno: "New UNNO",
          tem: "No",
          note: "",
          oogTop: "0",
          oogLeft: "0",
          oogRight: "0",
          oogBack: "0",
          oogFront: "0",
          paymentRule: "New Rule",
          stt: `${rowData.length + i + 1}`,
          loadUnloadGuide: "New Guide",
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      showSuccess(t("rowsAdded", { count: newRowsCount }));
    } else {
      showError(t("invalidRowCount"));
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
      showSuccess(t("rowsDeleted"));
    } else {
      showWarning(t("noRowsSelected"));
    }
  }, [rowData, t]);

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
            {/* <div style={{ display: "flex", justifyContent: "space-between" }}> */}
            <Row gutter={[12, 12]}>
              <Col className="gutter-row" span={6}>
                <InputShip onSelectShip={() => console.log("HandleShip")} />
              </Col>
              <Col className="gutter-row" span={18}>
                <ActionButtons
                  hideAdd
                  hideDelete
                  hideSave
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                />
              </Col>
            </Row>
            {/* </div> */}
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={8.9}
            />
          </>
        }
      />
    </div>
  );
}

export default PrePlanList;
