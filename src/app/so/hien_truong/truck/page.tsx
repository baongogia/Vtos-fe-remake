"use client";
import LayoutContent from "@/components/layoutContent";
import { Button, Modal, Table } from "antd";
import { useTranslations } from "next-intl";
import React, { useRef, useState } from "react";
import "./index.scss";
import { Equipment } from "@/model/so/truck/dtoTrucker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import classNames from "classnames";

const equipmentList: Equipment[] = [
  { EQU_NO: "CP1", MKR_NAME: "DK CP1" },
  { EQU_NO: "CP10", MKR_NAME: "DK CP10" },
  { EQU_NO: "CP2", MKR_NAME: "DK CP2" },
  { EQU_NO: "CP3", MKR_NAME: "DK CP3" },
  { EQU_NO: "CP4", MKR_NAME: "DK CP4" },
  { EQU_NO: "CP6", MKR_NAME: "DK CP6" },
  { EQU_NO: "CP7", MKR_NAME: "DK CP7" },
  { EQU_NO: "CP8", MKR_NAME: "DK CP8" },
  { EQU_NO: "CP9", MKR_NAME: "DK CP9" },
  { EQU_NO: "T22", MKR_NAME: "DK T22" },
  { EQU_NO: "T24", MKR_NAME: "DK T24" },
  { EQU_NO: "TB3", MKR_NAME: "DK TB3" },
  { EQU_NO: "TB4", MKR_NAME: "DK TB4" },
  { EQU_NO: "TB5", MKR_NAME: "DK TB5" },
  { EQU_NO: "TB7", MKR_NAME: "DK TB7" },
  { EQU_NO: "TL1", MKR_NAME: "DK TL1" },
  { EQU_NO: "TL2", MKR_NAME: "DK TL2" },
];

const dataSourceTable1 = [
  {
    key: "1",
    container: "HHCU9088761",
    job: "DF",
    dropPosition: "---",
    crane: "---",
    liftPosition: "---",
  },
  {
    key: "2",
    container: "MSCU0998778",
    job: "DF",
    dropPosition: "B-03-05-4",
    crane: "KM02",
    liftPosition: "---",
  },
];

const columnsTable1 = [
  {
    title: "Số Container",
    dataIndex: "container",
    key: "container",
  },
  {
    title: "Công việc",
    dataIndex: "job",
    key: "job",
  },
  {
    title: "Vị trí hạ",
    dataIndex: "dropPosition",
    key: "dropPosition",
  },
  {
    title: "Cẩu bãi",
    dataIndex: "crane",
    key: "crane",
  },
  {
    title: "Vị trí nâng",
    dataIndex: "liftPosition",
    key: "liftPosition",
  },
];

interface RowData {
  CntrNo: string;
  ctractor: string;
  cYardJob: string;
  laPo: string;
  EQU: string;
  EQU_Pre: string;
  cArea: string;
}

const rowData: RowData[] = [];

export default function Trucker() {
  const t = useTranslations("Trucker");
  const [isTractorModalOpen, setIsTractorModalOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] =
    useState<string>("Chọn thiết bị....");
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(
    null
  );
  const [selectedButton, setSelectedButton] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  const handleButtonClick = (buttonType: string) => {
    setSelectedButton(buttonType);
  };

  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = [
    {
      field: "CntrNo",
      headerName: t("containerNo"),
      editable: false,
      width: 250,
    },
    {
      field: "ctractor",
      headerName: t("truckNo"),
      editable: false,
      width: 190,
    },
    {
      field: "cYardJob",
      headerName: t("job"),
      editable: false,
      width: 190,
    },
    {
      field: "laPo",
      headerName: t("laPo"),
      editable: false,
      width: 200,
    },
    {
      field: "EQU",
      headerName: t("quayCrane"),
      editable: false,
      width: 190,
    },
    {
      field: "EQU_Pre",
      headerName: t("yardCrane"),
      editable: false,
      width: 190,
    },
    {
      field: "cArea",
      headerName: t("liPo"),
      editable: false,
      width: 200,
    },
  ];

  const showModal = () => {
    setIsTractorModalOpen(true);
  };

  const handleCheck = (equipment: Equipment) => {
    setSelectedEquipmentId(equipment.EQU_NO); // Lưu ID của thiết bị được chọn
    setSelectedEquipment(equipment.MKR_NAME);
    setIsTractorModalOpen(false);
  };

  const handleCancel = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <div>
          <div
            className=""
            style={{
              fontWeight: "bold",
              fontSize: "1.2rem",
              marginBottom: "12px",
            }}
          >
            Tác vụ
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Button
              style={{
                padding: "0 40px",
                fontSize: "1.2rem",
                backgroundColor: "#265b8e",
                color: "white",
                boxShadow: "0 0 5px #265b8e",
                border: "none",
              }}
              onClick={showModal}
            >
              {selectedEquipment}
            </Button>

            <div style={{ display: "flex", gap: "12px" }}>
              <Button
                style={{
                  padding: "0 40px",
                  fontSize: "1rem",
                  backgroundColor: "#265b8e",
                  color: "white",
                  border: "none",
                }}
                className="selection-button"
                onClick={() => handleButtonClick("import")}
              >
                {t("import")}
                <input
                  className="selection-checkbox"
                  type="checkbox"
                  checked={selectedButton === "import"}
                  readOnly
                />
              </Button>

              <Button
                style={{
                  padding: "0 40px",
                  fontSize: "1rem",
                  backgroundColor: "#265b8e",
                  color: "white",
                  border: "none",
                }}
                className="selection-button"
                onClick={() => handleButtonClick("export")}
              >
                {t("export")}
                <input
                  className="selection-checkbox"
                  type="checkbox"
                  checked={selectedButton === "export"}
                  readOnly
                />
              </Button>

              <Button
                style={{
                  padding: "0 40px",
                  fontSize: "1rem",
                  backgroundColor: "#265b8e",
                  color: "white",
                  border: "none",
                }}
                className="selection-button"
                onClick={() => handleButtonClick("reHandling")}
              >
                {t("reHandling")}
                <input
                  className="selection-checkbox"
                  type="checkbox"
                  checked={selectedButton === "reHandling"}
                  readOnly
                />
              </Button>
            </div>
          </div>

          <div className="container-table">
            <Table
              dataSource={dataSourceTable1}
              columns={columnsTable1}
              pagination={false}
              bordered
            />
          </div>

          <Modal
            className={classNames("modal-tractor", {
              "modal-shake": isShaking,
            })}
            title={t("tractor")}
            open={isTractorModalOpen}
            onCancel={handleCancel}
            closeIcon={
              <span
                onClick={() => setIsTractorModalOpen(false)}
                className="modal-tractor__closeIcon"
              >
                ✖
              </span>
            }
            footer={null}
          >
            <ul className="equipment-list">
              {equipmentList.map((equipment, idx) => (
                <li
                  key={`${equipment.EQU_NO}-${idx}`}
                  className="equipment-box"
                  onClick={() => handleCheck(equipment)}
                >
                  <div>{equipment.MKR_NAME}</div>
                  <input
                    className="equipment-checkbox"
                    type="checkbox"
                    checked={selectedEquipmentId === equipment.EQU_NO}
                    onChange={() => setSelectedEquipmentId(equipment.EQU_NO)}
                  />
                </li>
              ))}
            </ul>
          </Modal>
        </div>
      }
      content2={
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          // onCellValueChanged={onCellValueChanged}
          gridRef={gridRef}
          // onSelectionChanged={onSelectionChanged}
          maxRowsVisible={12}
          columnFlex={0}
        />
      }
    />
  );
}
