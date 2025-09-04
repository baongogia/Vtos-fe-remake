/* eslint-disable react/jsx-key */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { Equipment } from "@/model/so/truck/dtoTrucker";
import {
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Badge, Button, Card, Col, Input, Modal, Radio, Row, Tag } from "antd";
import { useTranslations } from "next-intl";
import React, { useMemo, useRef, useState } from "react";
import {
  MdAutorenew,
  MdLocationOn,
  MdMoveToInbox,
  MdOutbox,
  MdSelectAll,
} from "react-icons/md";
import { useSelector } from "react-redux";
import "./index.scss";

type JobItem = {
  container: string;
  job: string;
  quayCrane: string;
  yardCrane: string;
  liftPosition: string;
  dropPosition: string;
  size?: 20 | 40;
};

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

const tableRows = [
  {
    containerNo: "SEKU5534867",
    truckNo: "",
    jobType: "DS",
    dropPosition: "",
    quayCrane: "GC01",
    yardCrane: "",
    liftPosition: "",
  },
  {
    containerNo: "PCIU1234567",
    truckNo: "",
    jobType: "DS",
    dropPosition: "",
    quayCrane: "GC06",
    yardCrane: "",
    liftPosition: "",
  },
  {
    containerNo: "MSCU6660000",
    truckNo: "",
    jobType: "DS",
    dropPosition: "",
    quayCrane: "GC05",
    yardCrane: "",
    liftPosition: "",
  },
  {
    containerNo: "CAIU9288190",
    truckNo: "",
    jobType: "DS",
    dropPosition: "",
    quayCrane: "GC04",
    yardCrane: "",
    liftPosition: "",
  },
  {
    containerNo: "MSCU7852345",
    truckNo: "",
    jobType: "DS",
    dropPosition: "",
    quayCrane: "GC03",
    yardCrane: "",
    liftPosition: "",
  },
  {
    containerNo: "MSCU4789557",
    truckNo: "",
    jobType: "DS",
    dropPosition: "",
    quayCrane: "GC02",
    yardCrane: "",
    liftPosition: "",
  },
];

const noneJobs: any = [
  {
    container: "---",
    job: "---",
    quayCrane: "---",
    yardCrane: "---",
    liftPosition: "---",
    dropPosition: "---",
    size: 20,
  },
  {
    container: "---",
    job: "---",
    quayCrane: "---",
    yardCrane: "---",
    liftPosition: "---",
    dropPosition: "---",
    size: 20,
  },
];

const mockCont20Data: any = [
  {
    container: "MSCU1234567",
    job: "LD",
    quayCrane: "QC02",
    yardCrane: "RTG03",
    liftPosition: "02-03-01",
    dropPosition: "C1-03-02-2",
    size: 20 as const,
  },
  {
    container: "GMDU5534211",
    job: "DS",
    quayCrane: "QC01",
    yardCrane: "RTG01",
    liftPosition: "01-02-02",
    dropPosition: "B2-02-01-4",
    size: 20 as const,
  },
];

const mockCont40Data: any = [
  {
    container: "TEMU1122334",
    job: "DS",
    quayCrane: "QC05",
    yardCrane: "RTG06",
    liftPosition: "05-05-05",
    dropPosition: "E2-05-01-2",
    size: 40 as const,
  },
];

export default function Trucker() {
  const t = useTranslations("Trucker");
  const mes = useTranslations("HandleNotion");
  const [isTractorModalOpen, setIsTractorModalOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<string>(
    t("selectEquipment")
  );
  const [rows, setRows] = useState<any[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

  // dữ liệu mẫu trước đó đã thay bằng danh sách render động phía dưới
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(
    null
  );
  const [searchEqu, setSearchEqu] = useState("");
  const [equipmentJobs, setEquipmentJobs] = useState<JobItem[]>(noneJobs);
  const [radioFilterValue, setRadioFilterValue] = useState<string>("all");

  const Pill: React.FC<{ color: string; label: string; value: string }> = ({
    color,
    label,
    value,
  }) => (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 2,
        background: color,
        color: "#0f172a",
        borderRadius: 8,
        padding: "4px 10px",
        fontWeight: 700,
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
      }}
    >
      <MdLocationOn style={{ opacity: 0.9 }} /> {label}: <span>{value}</span>
    </div>
  );

  const showModal = () => {
    setIsTractorModalOpen(true);
  };

  const handleCheck = (equipment: Equipment, idx: number) => {
    setSelectedEquipmentId(equipment.EQU_NO);
    setSelectedEquipment(equipment.MKR_NAME);
    setIsTractorModalOpen(false);
    setEquipmentJobs(
      idx === 0 ? noneJobs : idx % 2 === 0 ? mockCont20Data : mockCont40Data
    );
    setRows(tableRows);
  };

  const handleCancel = () => {
    setIsTractorModalOpen(false);
  };

  const JobCard: React.FC<{ item: JobItem }> = ({ item }) => {
    const is40 = item.size === 40;
    const cardStyle = is40
      ? {
          background: "linear-gradient(180deg, #fff4e5, #ffffff)",
          border: "1px solid #ffcc80",
        }
      : {
          background:
            item?.container && item.container !== "---"
              ? "linear-gradient(180deg, #e0f7fa, #ffffff)"
              : "#ffff",
          border:
            item?.container && item.container !== "---"
              ? "1px solid #80deea"
              : "#ffff",
        };
    return (
      <Card
        size="small"
        className="job-card"
        style={{
          margin: 0,
          boxShadow: "rgba(135, 128, 128, 0.69) 3px 2px 4px",
          ...cardStyle,
        }}
        bodyStyle={{ padding: 6 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            marginBottom: 2,
            lineHeight: 1.1,
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 19 }}>
            {t("containerNo")}: {item.container}
          </div>
          <Tag color="geekblue" style={{ fontWeight: 700, margin: 0 }}>
            {item.job}
          </Tag>
        </div>
        <div
          style={{ display: "flex", justifyContent: "space-between", gap: 6 }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, lineHeight: 1.1 }}>
              {t("quayCrane")}:{" "}
              <span style={{ fontWeight: 800 }}>{item.quayCrane || "---"}</span>
            </div>
            <div style={{ marginTop: 4 }}>
              <Pill
                color="#fde68a"
                label={t("liPo")}
                value={item.liftPosition || "---"}
              />
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
            <div style={{ fontWeight: 700, lineHeight: 1.1 }}>
              {t("yardCrane")}:{" "}
              <span style={{ fontWeight: 800 }}>{item.yardCrane || "---"}</span>
            </div>
            <div
              style={{
                marginTop: 4,
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <Pill
                color="#bbf7d0"
                label={t("laPo")}
                value={item.dropPosition || "---"}
              />
            </div>
          </div>
        </div>
      </Card>
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNo",
        headerName: "Số Container",
      },
      {
        field: "truckNo",
        headerName: "Số xe",
      },
      {
        field: "jobType",
        headerName: "Công việc",
      },
      {
        field: "dropPosition",
        headerName: "Vị trí hạ",
      },
      {
        field: "quayCrane",
        headerName: "Cẩu bờ",
      },
      {
        field: "yardCrane",
        headerName: "Cẩu bãi",
      },
      {
        field: "liftPosition",
        headerName: "Vị trí nâng",
      },
    ],
    [t, itemErrorCellStyle, rows] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  const onChangeRadioFilter = (val: string) => {
    setRadioFilterValue(val);
  };

  return (
    <>
      <Row gutter={[4, 4]} style={{ marginTop: "4px" }}>
        <Col span={24}>
          <Card className="truck-toolbar" bodyStyle={{ padding: 12 }}>
            <div className="bar">
              <Button className="equipment-btn" onClick={showModal}>
                {!selectedEquipmentId
                  ? selectedEquipment
                  : `Thiết bị ${selectedEquipment}`}
              </Button>
              <div className="actions">
                <Radio.Group
                  onChange={(e) => {
                    onChangeRadioFilter(e.target.value);
                  }}
                  value={radioFilterValue}
                  options={[
                    {
                      value: "all",
                      label: (
                        <Button
                          onClick={() => {
                            onChangeRadioFilter("all");
                          }}
                          icon={<MdSelectAll />}
                        >
                          Tất cả
                        </Button>
                      ),
                    },
                    {
                      value: "import",
                      label: (
                        <Button
                          onClick={() => {
                            onChangeRadioFilter("import");
                          }}
                          icon={<MdMoveToInbox />}
                        >
                          {t("import")}
                        </Button>
                      ),
                    },
                    {
                      value: "export",
                      label: (
                        <Button
                          onClick={() => {
                            onChangeRadioFilter("export");
                          }}
                          icon={<MdOutbox />}
                        >
                          {t("export")}
                        </Button>
                      ),
                    },
                    {
                      value: "reHandling",
                      label: (
                        <Button
                          onClick={() => {
                            onChangeRadioFilter("reHandling");
                          }}
                          icon={<MdAutorenew />}
                        >
                          {t("reHandling")}
                        </Button>
                      ),
                    },
                  ]}
                />
              </div>
            </div>
          </Card>
        </Col>
        <Col span={24}>
          <Row gutter={[8, 8]}>
            <Col span={24}>
              <Row gutter={[12, 12]}>
                {equipmentJobs.map((item) => {
                  return (
                    <Col span={item?.size === 40 ? 24 : 12}>
                      <JobCard item={item} />
                    </Col>
                  );
                })}
              </Row>
            </Col>
            <Col span={24}>
              <Card bodyStyle={{ padding: 12 }}>
                <AgGridComponent
                  showSearch={false}
                  rowData={rows}
                  columnDefs={columnDefs}
                  gridRef={gridRef}
                  maxRowsVisible={4}
                  columnFlex={1}
                  showExportExcel={false}
                  showActionButtons={false}
                />
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>

      <Modal
        title={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              width: "100%",
            }}
          >
            <div style={{ fontWeight: 800 }}>{t("tractor")}</div>
            {selectedEquipmentId && (
              <Badge
                color="#1677ff"
                text={selectedEquipment}
                style={{ marginLeft: 8 }}
              />
            )}
            <div style={{ marginLeft: "auto", width: 260 }}>
              <Input
                allowClear
                size="middle"
                placeholder={mes("search")}
                value={searchEqu}
                onChange={(e) => setSearchEqu(e.target.value)}
              />
            </div>
          </div>
        }
        open={isTractorModalOpen}
        onCancel={handleCancel}
        footer={null}
        centered
        closable
        maskClosable
        width={800}
      >
        <div className="equipment-grid">
          {equipmentList
            .filter(
              (e) =>
                !searchEqu ||
                e.EQU_NO.toLowerCase().includes(searchEqu.toLowerCase()) ||
                e.MKR_NAME.toLowerCase().includes(searchEqu.toLowerCase())
            )
            .map((equipment, idx) => {
              const active = selectedEquipmentId === equipment.EQU_NO;
              return (
                <button
                  key={`${equipment.EQU_NO}-${idx}`}
                  className={`equipment-item${active ? " active" : ""}`}
                  onClick={() => handleCheck(equipment, idx)}
                >
                  <span className="equ-name">{equipment.MKR_NAME}</span>
                  <span className="equ-code">{equipment.EQU_NO}</span>
                </button>
              );
            })}
        </div>
      </Modal>
    </>
  );
}
