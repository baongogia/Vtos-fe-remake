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
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MdAutorenew,
  MdLocationOn,
  MdMoveToInbox,
  MdOutbox,
  // MdSelectAll,
} from "react-icons/md";
import { useSelector } from "react-redux";
import "./index.scss";
import { getCurrentJob, getDevice, getJobListTruck } from "@/services/so/api";
import { showError } from "@/hooks/useNotification";

type JobItem = {
  container: string;
  job: string;
  quayCrane: string;
  yardCrane: string;
  liftPosition: string;
  dropPosition: string;
  size?: 20 | 40;
};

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
  const [radioFilterValue, setRadioFilterValue] = useState<string>("NTAU");
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  // Định nghĩa các loại công việc
  const JOB_CODES = {
    NHAP: new Set(["DS", "SD", "SS", "DF", "GF"]), // Job Nhập: chỉ hiển thị vị trí hạ
    XUAT: new Set(["LD", "SL", "LO", "GO"]), // Job Xuất: chỉ hiển thị vị trí nâng
    DAO_CHUYEN: new Set(["YO", "YY", "YF"]), // Đảo chuyển: hiển thị cả 2
  };

  // Xác định size cont từ ISO (vd: "22G1" -> 20, "45R1" -> 40)
  const getContainerSize = (iso?: string): 20 | 40 | undefined => {
    const code = String(iso || "").slice(0, 2);
    const num = parseInt(code, 10);
    return num >= 40 ? 40 : num >= 20 ? 20 : undefined;
  };

  // Chuỗi vị trí yard hiện tại (BLOCK-BAY-ROW-TIER)
  const getYardPos = (row: any) =>
    [row?.cBlock, row?.cBay, row?.cRow, row?.cTier].filter(Boolean).join("-") ||
    row?.cArea ||
    "---";

  // Chuỗi vị trí yard cũ (dùng cho đảo chuyển - vị trí nâng)
  const getOldYardPos = (row: any) =>
    [row?.cOldBlock, row?.cOldBay, row?.cOldRow, row?.cOldTier]
      .filter(Boolean)
      .join("-") ||
    row?.cOldArea ||
    "---";

  // Job card trống (placeholder)
  const createEmptyJobCard = (): JobItem => ({
    container: "---",
    job: "---",
    quayCrane: "---",
    yardCrane: "---",
    liftPosition: "---",
    dropPosition: "---",
    size: 20,
  });

  // Chuyển 1 record API -> JobCardItem hiển thị
  const mapJobData = (row: any, jobType: string): JobItem => {
    const code = (row?.jobTypeRf ?? row?.cYardJob ?? jobType ?? "")
      .toString()
      .toUpperCase();
    const yardPos = getYardPos(row);
    const oldYardPos = getOldYardPos(row);

    // Mặc định: không hiển thị
    let liftPosition = "---";
    let dropPosition = "---";

    // Rule:
    // - Job Nhập (DS, SD, SS, DF, GF): chỉ hiển thị vị trí hạ
    // - Job Xuất (LD, SL, LO, GO): chỉ hiển thị vị trí nâng
    // - Đảo chuyển (YO, YY, YF): hiển thị cả 2 (nâng = vị trí cũ, hạ = vị trí mới)
    if (JOB_CODES.NHAP.has(code)) {
      liftPosition = "---";
      dropPosition = yardPos;
    } else if (JOB_CODES.XUAT.has(code)) {
      liftPosition = yardPos;
      dropPosition = "---";
    } else if (JOB_CODES.DAO_CHUYEN.has(code)) {
      liftPosition = oldYardPos; // Vị trí nâng = vị trí cũ
      dropPosition = yardPos; // Vị trí hạ = vị trí mới
    }

    return {
      container: row?.cntrNo ?? "---",
      job: code || "---",
      quayCrane: row?.cMaLoaiPT1 ?? "---",
      yardCrane: row?.equPre ?? "---",
      liftPosition,
      dropPosition,
      size: getContainerSize(row?.isoSztp) ?? 20, // fallback 20 nếu không rõ
    };
  };

  // Chọn tối đa 1 cont 40 hoặc 2 cont 20 để hiển thị trên card
  // Luôn hiển thị 2 thẻ cho cont 20' (thẻ trống nếu chỉ có 1 cont)
  const pickEquipmentJobs = (rows: any[], jobType: string): JobItem[] => {
    const jobs = rows.map((r) => mapJobData(r, jobType));
    const cont40 = jobs.find((j) => j.size === 40);

    // Nếu có cont 40', chỉ hiển thị 1 thẻ
    if (cont40) return [cont40];

    // Lấy tối đa 2 cont 20'
    const cont20Jobs = jobs.filter((j) => j.size === 20).slice(0, 2);

    // Luôn trả về 2 thẻ cho cont 20' (thêm thẻ trống nếu cần)
    if (cont20Jobs.length === 0) {
      return [createEmptyJobCard(), createEmptyJobCard()];
    } else if (cont20Jobs.length === 1) {
      return [cont20Jobs[0], createEmptyJobCard()];
    }

    return cont20Jobs;
  };

  const handleFetchDevice = useCallback(async () => {
    try {
      const searchFilters: any[] = [];
      const response = await getDevice(searchFilters);
      const listEquipment = response.data.data;
      setEquipmentList(listEquipment);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
      showError(t("errorFetchingEquipmentData"));
    }
  }, [t]);

  const handleFetchJobList = useCallback(
    async (equNo: string, jobType: string) => {
      try {
        const searchFilters: any[] = [];

        const response = await getJobListTruck(searchFilters, jobType);
        const jobList = response?.data?.data ?? [];
        setRows(jobList);

        const resCurrent = await getCurrentJob(searchFilters, equNo);
        const currentJob = resCurrent?.data?.data;
        console.log(currentJob);

        if (!currentJob.length) {
          setEquipmentJobs(noneJobs);
        } else {
          const cards = pickEquipmentJobs(currentJob, jobType);
          setEquipmentJobs(cards.length ? cards : noneJobs);
        }
      } catch (error) {
        console.error("Error fetching job list:", error);
        showError(t("errorFetchingJobData"));
        setRows([]);
        setEquipmentJobs(noneJobs);
      }
    },
    [t]
  );

  useEffect(() => {
    handleFetchDevice();
  }, [handleFetchDevice]);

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

  const handleCheck = (equipment: Equipment) => {
    setSelectedEquipmentId(equipment.equNo);
    setSelectedEquipment(equipment.mkrName);
    setIsTractorModalOpen(false);
    handleFetchJobList(equipment.equNo, radioFilterValue);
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

  // Mapping cho AG Grid columns dựa trên loại job
  // - NTAU (Job Nhập): chỉ hiển thị vị trí hạ
  // - XTAU (Job Xuất): chỉ hiển thị vị trí nâng
  // - DAOCHUYEN (Đảo chuyển): hiển thị cả 2 (nâng = vị trí cũ, hạ = vị trí mới)
  const getJobTypeMapping = (jobType: string) => {
    switch (jobType) {
      case "NTAU": // Job Nhập: DS, SD, SS, DF, GF - chỉ hiển thị vị trí hạ
        return {
          dropPosition: (params: any) => {
            const { cBlock, cBay, cRow, cTier, cArea } = params.data;
            return cBlock
              ? `${cBlock}-${cBay}-${cRow}-${cTier}`
              : cArea || "---";
          },
          liftPosition: () => "---",
          quayCrane: (params: any) => params.data.equPre || "---",
          yardCrane: () => "---",
          jobTypeField: "jobTypeRf",
        };
      case "XTAU": // Job Xuất: LD, SL, LO, GO - chỉ hiển thị vị trí nâng
        return {
          dropPosition: () => "---",
          liftPosition: (params: any) => {
            const { cBlock, cBay, cRow, cTier, cArea } = params.data;
            return cBlock
              ? `${cBlock}-${cBay}-${cRow}-${cTier}`
              : cArea || "---";
          },
          quayCrane: (params: any) => params.data.equ || "---",
          yardCrane: (params: any) => params.data.equPre || "---",
          jobTypeField: "cYardJob",
        };
      case "DAOCHUYEN": // Đảo chuyển: YO, YY, YF - hiển thị cả 2
        return {
          dropPosition: (params: any) => {
            const { cBlock, cBay, cRow, cTier, cArea } = params.data;
            return cBlock
              ? `${cBlock}-${cBay}-${cRow}-${cTier}`
              : cArea || "---";
          },
          liftPosition: (params: any) => {
            const { cOldBlock, cOldBay, cOldRow, cOldTier, cOldArea } =
              params.data;
            return cOldBlock
              ? `${cOldBlock}-${cOldBay}-${cOldRow}-${cOldTier}`
              : cOldArea || "---";
          },
          quayCrane: (params: any) => params.data.cMaLoaiPT1 || "---",
          yardCrane: (params: any) => params.data.equPre || "---",
          jobTypeField: "cYardJob",
        };
      default:
        return {
          dropPosition: (params: any) => {
            const { cBlock, cBay, cRow, cTier, cArea } = params.data;
            return cBlock
              ? `${cBlock}-${cBay}-${cRow}-${cTier}`
              : cArea || "---";
          },
          liftPosition: () => "---",
          quayCrane: (params: any) => params.data.cMaLoaiPT1 || "---",
          yardCrane: () => "---",
          jobTypeField: "jobTypeRf",
        };
    }
  };

  const columnDefs: ColDef[] = useMemo(() => {
    const mapping = getJobTypeMapping(radioFilterValue);

    return [
      {
        field: "cntrNo",
        headerName: "Số Container",
      },
      {
        field: "truckNo",
        headerName: "Số xe",
      },
      {
        field: mapping.jobTypeField,
        headerName: "Công việc",
      },
      {
        field: "dropPosition",
        headerName: "Vị trí hạ",
        valueGetter: mapping.dropPosition,
      },
      {
        field: "equPre",
        headerName: "Cẩu bờ",
        valueGetter: mapping.quayCrane,
      },
      {
        field: "yardCrane",
        headerName: "Cẩu bãi",
        valueGetter: mapping.yardCrane,
      },
      {
        field: "liftPosition",
        headerName: "Vị trí nâng",
        valueGetter: mapping.liftPosition,
      },
    ];
  }, [radioFilterValue, t, itemErrorCellStyle, rows]);

  const onChangeRadioFilter = (val: string) => {
    setRadioFilterValue(val);
    if (selectedEquipmentId) {
      handleFetchJobList(selectedEquipmentId, val);
    }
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
                  onChange={(e) => onChangeRadioFilter(e.target.value)}
                  value={radioFilterValue}
                >
                  {[
                    // { value: "ALL", label: "Tất cả", icon: <MdSelectAll /> },
                    {
                      value: "NTAU",
                      label: t("import"),
                      icon: <MdMoveToInbox />,
                    },
                    { value: "XTAU", label: t("export"), icon: <MdOutbox /> },
                    {
                      value: "DAOCHUYEN",
                      label: t("reHandling"),
                      icon: <MdAutorenew />,
                    },
                  ].map((item) => (
                    <Radio
                      key={item.value}
                      value={item.value}
                      style={{ display: "inline-flex", alignItems: "center" }}
                    >
                      <span style={{ display: "none" }} />
                      <Button
                        type={
                          radioFilterValue === item.value
                            ? "primary"
                            : "default"
                        }
                        icon={item.icon}
                        onClick={() => onChangeRadioFilter(item.value)}
                      >
                        {item.label}
                      </Button>
                    </Radio>
                  ))}
                </Radio.Group>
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
                  maxRowsVisible={10}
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
                e.equNo.toLowerCase().includes(searchEqu.toLowerCase()) ||
                e.mkrName.toLowerCase().includes(searchEqu.toLowerCase())
            )
            .map((equipment, idx) => {
              const active = selectedEquipmentId === equipment.equNo;
              return (
                <button
                  key={`${equipment.equNo}-${idx}`}
                  className={`equipment-item${active ? " active" : ""}`}
                  onClick={() => handleCheck(equipment)}
                >
                  <span className="equ-name">{equipment.mkrName}</span>
                  <span className="equ-code">{equipment.equNo}</span>
                </button>
              );
            })}
        </div>
      </Modal>
    </>
  );
}
