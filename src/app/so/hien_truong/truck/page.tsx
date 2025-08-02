"use client";
import LayoutContent from "@/components/layoutContent";
import { Button, Modal, Table } from "antd";
import { useTranslations } from "next-intl";
import React, { useRef, useState, useEffect } from "react";
import "./index.scss";
import { Equipment } from "@/model/so/truck/dtoTrucker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import classNames from "classnames";
import { FaDownload, FaUpload, FaSyncAlt } from "react-icons/fa";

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
  const gridRef = useRef<AgGridReact>(null);
  const [isTractorModalOpen, setIsTractorModalOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<string>(
    t("selectEquipment")
  );
  const [selectedButton, setSelectedButton] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(
    null
  );

  // Kiểm tra kích thước màn hình
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);

    return () => {
      window.removeEventListener("resize", checkIsMobile);
    };
  }, []);
  const handleButtonClick = (buttonType: string) => {
    setSelectedButton(buttonType);
  };

  const columnsTable1 = [
    {
      title: t("containerNo"),
      dataIndex: "container",
      key: "container",
    },
    {
      title: t("job"),
      dataIndex: "job",
      key: "job",
    },
    {
      title: t("laPo"),
      dataIndex: "dropPosition",
      key: "dropPosition",
    },
    {
      title: t("yardCrane"),
      dataIndex: "crane",
      key: "crane",
    },
    {
      title: t("liPo"),
      dataIndex: "liftPosition",
      key: "liftPosition",
    },
  ];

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
        <>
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

          <div className="action-buttons-wrapper">
            <Button className="modern-btn equipment-btn" onClick={showModal}>
              {selectedEquipment}
            </Button>

            <div className="selection-group">
              <Button
                className={
                  "modern-btn selection-btn" +
                  (selectedButton === "import" ? " selected" : "")
                }
                onClick={() => handleButtonClick("import")}
                icon={<FaDownload className="anticon" />}
              >
                {t("import")}
              </Button>
              <Button
                className={
                  "modern-btn selection-btn" +
                  (selectedButton === "export" ? " selected" : "")
                }
                onClick={() => handleButtonClick("export")}
                icon={<FaUpload className="anticon" />}
              >
                {t("export")}
              </Button>
              <Button
                className={
                  "modern-btn selection-btn" +
                  (selectedButton === "reHandling" ? " selected" : "")
                }
                onClick={() => handleButtonClick("reHandling")}
                icon={<FaSyncAlt className="anticon" />}
              >
                {t("reHandling")}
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
            closeIcon={null}
            onCancel={handleCancel}
            footer={null}
            centered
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
            <span
              onClick={() => setIsTractorModalOpen(false)}
              className="modal-tractor__closeIcon"
            >
              ✖
            </span>
          </Modal>
        </>
      }
      content2={
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          columnFlex={isMobile ? 0 : 1}
          maxRowsVisible={12}
        />
      }
    />
  );
}
