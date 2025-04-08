/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { Button, Card, Col, Form, Input, Row, Segmented, Tooltip } from "antd";
import InputEquipment from "@/components/basicUI/CapiSelect/ChooseEquipment";
import "./index.scss";
import InputNumKeyboard from "@/components/basicUI/CapiSelect/SiteSearchCont";
import LayoutContent from "@/components/layoutContent";
import { toast } from "react-toastify";

const mockData = {
  YARDJOB: [
    {
      CntrNo: "TUGE7539514",
      OprID: "OCL",
      ISO_SZTP: "22G0",
      cFE: "E",
      CJMode_CD: "Nhập Tàu",
      CMDWeight: "20.00",
      ctractor: "CP6",
      cBlock: "A",
      cBay: "07",
      cRow: "04",
      cTier: "1",
      cYardJob: "DF",
      POD: null,
      ContCondition: "A",
      cOldBlock: "B",
      cOldBay: "02",
      cOldRow: "03",
      cOldTier: "2",
    },
    {
      CntrNo: "CAIU8705690",
      OprID: "VLC",
      ISO_SZTP: "45G0",
      cFE: "E",
      CJMode_CD: "Cấp Rỗng",
      CMDWeight: "4.50",
      cBlock: "A",
      cBay: "42",
      cRow: "05",
      cTier: "4",
      cYardJob: "GO",
      POD: null,
      ContCondition: "A",
    },
    {
      CntrNo: "CAIU9112549",
      OprID: "VOC",
      ISO_SZTP: "45G0",
      cFE: "E",
      CJMode_CD: "Di dời",
      CMDWeight: "4.00",
      cBlock: "A",
      cBay: "42",
      cRow: "08",
      cTier: "1",
      cYardJob: "YO",
      POD: "VNNDV",
      ContCondition: null,
    },
  ],
};

const bayMapData = { row: "8", tier: "5" };

const containerData = {
  main: [
    {
      ID: "67538",
      CntrNo: "THUU2323233",
      OprID: "OCL",
      ISO_SZTP: "22G0",
      Status: "E",
      ContCondition: "A",
      cBlock: "A",
      cBay: "02",
      cRow: "03",
      cTier: "1",
      TruckNo: "GDTW5343",
      CMDWeight: "4.00",
      POD: null,
      CntrClass: "1",
      contCode: "H",
    },
    {
      ID: "67551",
      CntrNo: "NHFY2424244",
      OprID: "OCL",
      ISO_SZTP: "22G0",
      Status: "E",
      ContCondition: null,
      cBlock: "A",
      cBay: "01",
      cRow: "01",
      cTier: "1",
      TruckNo: "GDTW5343",
      CMDWeight: "4.00",
      POD: "VNNDV",
      CntrClass: "2",
      contCode: "H",
    },
  ],
  tail: [
    {
      ID: "67538",
      CntrNo: "THUU2323233",
      OprID: "OCL",
      ISO_SZTP: "22G0",
      Status: "E",
      ContCondition: "A",
      cBlock: "A",
      cBay: "02",
      cRow: "04",
      cTier: "2",
      TruckNo: "GDTW5343",
      CMDWeight: "4.00",
      POD: null,
      CntrClass: "1",
      contCode: "H",
    },
    {
      ID: "67551",
      CntrNo: "NHFY2424244",
      OprID: "OCL",
      ISO_SZTP: "22G0",
      Status: "E",
      ContCondition: null,
      cBlock: "A",
      cBay: "01",
      cRow: "01",
      cTier: "3",
      TruckNo: "GDTW5343",
      CMDWeight: "4.00",
      POD: "VNNDV",
      CntrClass: "2",
      contCode: "H",
    },
  ],
};

interface ContainerData {
  ID: string;
  CntrNo: string;
  OprID: string;
  ISO_SZTP: string;
  Status: string;
  ContCondition: string | null;
  cBlock: string;
  cBay: string;
  cRow: string;
  cTier: string;
  TruckNo: string;
  CMDWeight: string;
  POD: string | null;
  CntrClass: string | null;
  contCode: string | null;
  cYardJob?: string;
  isFromCard?: boolean;
}

function CHE() {
  const [form] = Form.useForm();
  // const t = useTranslations("CHE");
  const [yardJobs] = useState(mockData.YARDJOB);
  const bayList = Array.from(
    new Set(yardJobs.map((job) => job.cBay).filter(Boolean))
  ).sort((a, b) => parseInt(a) - parseInt(b));
  const [filteredJobs, setFilteredJobs] = useState(mockData.YARDJOB);
  const [selectedContainer, setSelectedContainer] =
    useState<ContainerData | null>(null);
  const [equip, setEquip] = useState("");
  const [block, setBlock] = useState("");
  const [bay, setBay] = useState("");
  const [hasFetchedJob, setHasFetchedJob] = useState(false);

  const handleSelectEquip = (selectedEquip: string) => {
    form.setFieldsValue({ equip: selectedEquip });
    setEquip(selectedEquip);
  };

  const handleSelectBlock = (selectedBlock: string) => {
    form.setFieldsValue({ block: selectedBlock });
    setBlock(selectedBlock);
  };

  const handleSelectBay = (selectedBay: string) => {
    form.setFieldsValue({ bay: selectedBay });
    setBay(selectedBay);
  };

  // Hàm lọc dữ liệu khi tìm kiếm
  const onSearch = (searchText: string) => {
    const filtered = yardJobs.filter((job: any) =>
      job.CntrNo.toLowerCase().includes(searchText.toLowerCase())
    );
    setFilteredJobs(filtered);
  };

  const renderBayMap = (
    tier: string,
    row: string,
    containerData: { main: ContainerData[]; tail: ContainerData[] }
  ) => {
    const tierNum = parseInt(tier, 10);
    const rowNum = parseInt(row, 10);

    return (
      <div style={{ display: "flex", flexDirection: "column" }}>
        {/* Bảng chính */}
        <div
          className="grid-container"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-end",
          }}
        >
          {/* Cột số bên trái (Tier) */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginRight: "15px",
            }}
          >
            {[...Array(tierNum)].map((_, tierIndex) => (
              <div
                key={tierIndex}
                style={{
                  height: "80px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                }}
              >
                {tierNum - tierIndex} {/* Đếm ngược từ trên xuống dưới */}
              </div>
            ))}
          </div>

          {/* Lưới chính */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {
              [...Array(tierNum)]
                .map((_, tierIndex) => (
                  <div key={tierIndex} style={{ display: "flex" }}>
                    {[...Array(rowNum)].map((_, rowIndex) => {
                      const mainData = containerData.main.find(
                        (container) =>
                          parseInt(container.cTier) === tierIndex + 1 &&
                          parseInt(container.cRow) === rowIndex + 1
                      );

                      const tailData = containerData.tail.find(
                        (container) =>
                          parseInt(container.cTier) === tierIndex + 1 &&
                          parseInt(container.cRow) === rowIndex + 1
                      );

                      return (
                        <div
                          key={rowIndex}
                          className="grid-cell"
                          onClick={() => {
                            if (selectedContainer) {
                              // Kiểm tra xem container đã được gán chưa
                              const hasAssigned = containerData.main.some(
                                (c) => c.CntrNo === selectedContainer.CntrNo
                              );

                              if (hasAssigned) {
                                // Di chuyển container nếu đã gán trước đó
                                containerData.main = containerData.main.filter(
                                  (c) => c.CntrNo !== selectedContainer.CntrNo
                                );
                              }

                              containerData.main.push({
                                ...selectedContainer,
                                cTier: (tierIndex + 1).toString(),
                                cRow: (rowIndex + 1).toString(),
                                cYardJob: selectedContainer.cYardJob,
                                isFromCard: true,
                              });

                              toast.success("Thay đổi công việc thành công");
                              setFilteredJobs((prev) => [...prev]);
                            }
                          }}
                          style={{
                            width: "180px",
                            height: "80px",
                            border: "1px solid #3eb5e0",
                            display: "flex",
                            flexDirection: "column",
                            background: tailData
                              ? "rgb(220, 220, 220)"
                              : "white", // Nếu là tail thì tô xám
                            fontFamily: "Arial, sans-serif",
                            fontSize: "16px",
                            position: "relative",
                            justifyContent: "space-between",
                            overflow: "hidden",
                          }}
                        >
                          {mainData ? (
                            <>
                              {/* Container Number */}
                              <div
                                style={{
                                  backgroundColor: "lightblue",
                                  width: "90%",
                                  position: "relative",
                                  left: "-1vw",
                                  top: "0",
                                  borderRight: "1px solid #0056b3",
                                  borderBottom: "1px solid #0056b3",
                                  padding: "0.2em 0.1em",
                                  display: "inline-block",
                                  transform: "skew(-30deg)",
                                  fontSize: "20px",
                                  fontWeight: "bold",
                                  paddingLeft: "1vw",
                                  zIndex: 1,
                                }}
                              >
                                <strong
                                  style={{
                                    fontSize: "20px",
                                    fontWeight: "bold",
                                    alignSelf: "flex-start",
                                    transform: "skew(30deg)",
                                    display: "inline-block",
                                  }}
                                >
                                  {mainData.CntrNo}
                                </strong>
                              </div>

                              {mainData?.isFromCard ? (
                                <div
                                  style={{
                                    backgroundColor: containerData.main.some(
                                      (c) =>
                                        parseInt(c.cTier) === tierIndex + 2 &&
                                        parseInt(c.cRow) === rowIndex + 1 &&
                                        c.ISO_SZTP !== mainData?.ISO_SZTP
                                    )
                                      ? "rgba(255, 0, 0, 0.5)"
                                      : "rgba(0, 128, 0, 0.5)",
                                  }}
                                  className="che-icon"
                                >
                                  {["LO", "GO", "YO"].includes(
                                    mainData.cYardJob as string
                                  ) ? (
                                    <FaChevronUp color="white" size={50} />
                                  ) : (
                                    <FaChevronDown color="white" size={50} />
                                  )}
                                </div>
                              ) : null}

                              {/* Operator & ISO Code */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  width: "100%",
                                }}
                              >
                                <span style={{ fontWeight: "bold" }}>
                                  {mainData.OprID}
                                </span>
                                <span>{mainData.ISO_SZTP}</span>
                                <span>
                                  {mainData.Status}
                                  <span style={{ fontWeight: "bold" }}>
                                    ({mainData.ContCondition ?? "-"})
                                  </span>
                                </span>
                              </div>

                              {/* Status & Condition */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  width: "100%",
                                  alignContent: "center",
                                }}
                              >
                                <span
                                  style={{ fontWeight: "bold", width: "40%" }}
                                >
                                  {mainData.POD ?? ""}
                                </span>
                                <span style={{ width: "25%" }}>
                                  {mainData.CMDWeight}
                                </span>
                                <span style={{ width: "20%" }}>
                                  {mainData.CntrClass === "1"
                                    ? "IM"
                                    : mainData.CntrClass === "2"
                                    ? "EX"
                                    : ""}
                                </span>
                                <div
                                  style={{
                                    fontWeight: "bold",
                                    backgroundColor: "lightblue",
                                    width: "33px",
                                    textAlign: "end",
                                    position: "relative",
                                    right: "-0.5em",
                                    bottom: "0px",
                                    borderTop: "1px solid #0056b3",
                                    borderLeft: "1px solid #0056b3",
                                    padding: "0.2em 0.5em",
                                    transform: "skew(-30deg)",
                                    display: "inline-block",
                                  }}
                                >
                                  <strong
                                    style={{
                                      fontSize: "20px",
                                      fontWeight: "bold",
                                      alignSelf: "flex-start",
                                      transform: "skew(30deg)",
                                      display: "inline-block",
                                    }}
                                  >
                                    {mainData.contCode ?? ""}
                                  </strong>
                                </div>
                              </div>
                            </>
                          ) : tailData ? (
                            <div
                              style={{
                                width: "100%",
                                height: "100%",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "24px",
                                fontWeight: "bold",
                              }}
                            >
                              <div
                                style={{
                                  width: "194px",
                                  height: "1px",
                                  backgroundColor: "gray",
                                  transform: "rotate(23deg)",
                                  transformOrigin: "-1px 0px",
                                }}
                              ></div>
                              <div
                                style={{
                                  width: "193px",
                                  height: "1px",
                                  backgroundColor: "gray",
                                  transform: "rotate(-23deg)",
                                  transformOrigin: "96% 38px",
                                }}
                              ></div>
                            </div>
                          ) : (
                            <></>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))
                .reverse() /* Đảo ngược để lấy từ dưới lên */
            }
          </div>
        </div>

        {/* Dòng số bên dưới (Row) */}
        <div
          style={{
            display: "flex",
            marginTop: "5px",
            marginLeft: "23px",
          }}
        >
          {[...Array(rowNum)].map((_, rowIndex) => (
            <div
              key={rowIndex}
              style={{
                width: "180px",
                flexShrink: 0,
                textAlign: "center",
                fontWeight: "bold",
              }}
            >
              {rowIndex + 1}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="cheArea">
      <LayoutContent
        layoutType={15}
        content1={
          <Form form={form}>
            <Row
              style={{
                display: "flex",
                alignItems: "center",
                background: "#0056b3",
                padding: "10px",
                borderRadius: "8px",
              }}
              gutter={[12, 12]}
            >
              {/* Chọn thiết bị */}
              <Col span={6}>
                <Form.Item
                  name="equipment"
                  style={{ margin: 0, width: "100% !important" }}
                >
                  <InputEquipment
                    onSelectEquip={handleSelectEquip}
                    onSelectBlock={handleSelectBlock}
                    onSelectBay={handleSelectBay}
                  />
                </Form.Item>
              </Col>

              {/* Thông tin thiết bị */}
              <Col span={9}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    color: "white",
                    padding: "5px 10px",
                    borderLeft: "1px solid #fff",
                    borderRight: "1px solid #fff",
                    width: "100%",
                    height: "36px",
                    justifyContent: "space-between",
                  }}
                >
                  <button
                    onClick={() => {
                      const currentIndex = bayList.findIndex(
                        (b) => `Bay ${b}` === bay
                      );
                      const prevIndex = currentIndex > 0 ? currentIndex - 1 : 0;
                      const newBay = `Bay ${bayList[prevIndex]}`;
                      setBay(newBay);
                      form.setFieldsValue({ bay: newBay });
                    }}
                    style={{
                      background: "transparent",
                      border: "1px solid #fff",
                      color: "white",
                      padding: "5px",
                      height: 36,
                      cursor: "pointer",
                      width: 36,
                      fontWeight: "bold",
                      borderRadius: "4px",
                    }}
                  >
                    {"<"}
                  </button>
                  <div
                    style={{
                      display: "flex",
                      flexGrow: 1,
                      justifyContent: "center",
                      gap: "10px",
                    }}
                  >
                    <Form.Item name="block" style={{ margin: 0, width: "30%" }}>
                      <Input
                        defaultValue="Block"
                        style={{
                          width: "100%",
                          height: 36,
                          textAlign: "center",
                          fontStyle: "italic",
                          borderRadius: "4px",
                          backgroundColor: "rgba(255,255,255,0.1)",
                          fontWeight: "bold",
                          color: "white",
                        }}
                      />
                    </Form.Item>
                    <Form.Item name="bay" style={{ margin: 0, width: "30%" }}>
                      <Input
                        defaultValue="Bay"
                        style={{
                          width: "100%",
                          height: 36,
                          textAlign: "center",
                          fontStyle: "italic",
                          borderRadius: "4px",
                          backgroundColor: "rgba(255,255,255,0.1)",
                          fontWeight: "bold",
                          color: "white",
                        }}
                      />
                    </Form.Item>
                    <Form.Item name="area" style={{ margin: 0, width: "30%" }}>
                      <Input
                        defaultValue="Area"
                        style={{
                          width: "100%",
                          height: 36,
                          textAlign: "center",
                          fontStyle: "italic",
                          borderRadius: "4px",
                          backgroundColor: "rgba(255,255,255,0.1)",
                          fontWeight: "bold",
                          color: "white",
                        }}
                      />
                    </Form.Item>
                    <Form.Item name="cntrNo" style={{ margin: 0, flexGrow: 1 }}>
                      <Input
                        defaultValue="Container No"
                        style={{
                          width: "100%",
                          height: 36,
                          textAlign: "center",
                          fontStyle: "italic",
                          borderRadius: "4px",
                          backgroundColor: "rgba(255,255,255,0.1)",
                          fontWeight: "bold",
                          color: "white",
                        }}
                      />
                    </Form.Item>
                  </div>
                  <button
                    onClick={() => {
                      const currentIndex = bayList.findIndex(
                        (b) => `Bay ${b}` === bay
                      );
                      const nextIndex =
                        currentIndex < bayList.length - 1
                          ? currentIndex + 1
                          : currentIndex;
                      const newBay = `Bay ${bayList[nextIndex]}`;
                      setBay(newBay);
                      form.setFieldsValue({ bay: newBay });
                    }}
                    style={{
                      background: "transparent",
                      border: "1px solid #fff",
                      color: "white",
                      padding: "5px",
                      height: 36,
                      width: 36,
                      fontWeight: "bold",
                      cursor: "pointer",
                      borderRadius: "4px",
                    }}
                  >
                    {">"}
                  </button>
                </div>
              </Col>

              {/* Chọn thao tác bằng Segmented */}
              <Col span={9}>
                <Form.Item name="selection" style={{ margin: 0 }}>
                  <Segmented
                    options={[
                      "Tất cả",
                      "Nhập tàu",
                      "Xuất tàu",
                      "Hạ bãi",
                      "Xuất bãi",
                      "Đảo chuyển",
                    ]}
                    style={{
                      background: "#0056b3",
                      border: "1px solid #fff",
                      borderRadius: "8px",
                      padding: "5px",
                      width: "100%",
                      textAlign: "center",
                      color: "#fff",
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <Form form={form}>
            <Row gutter={[12, 12]}>
              {/* Ô tìm kiếm */}
              <Col span={24}>
                <InputNumKeyboard onSearch={onSearch} />
              </Col>
              <Col span={24}>
                <Button
                  style={{
                    height: 36,
                    width: "100%",
                    backgroundColor: "#0056b3",
                    borderRadius: "8px",
                    textAlign: "center",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontWeight: "bold",
                  }}
                  onClick={() => {
                    if (hasFetchedJob) return;
                    const newJobs = [
                      {
                        CntrNo: "UACM1212123",
                        OprID: "VLC",
                        ISO_SZTP: "45G0",
                        cFE: "E",
                        CJMode_CD: "Cấp Rỗng",
                        CMDWeight: "4.00",
                        ctractor: "12345",
                        cBlock: "A",
                        cBay: "02",
                        cRow: "01",
                        cTier: "1",
                        cYardJob: "GO",
                        POD: null,
                        ContCondition: "A",
                        cOldBlock: "B",
                        cOldBay: "01",
                        cOldRow: "01",
                        cOldTier: "1",
                      },
                      {
                        CntrNo: "VOSU8805043",
                        OprID: "VOC",
                        ISO_SZTP: "45G0",
                        cFE: "E",
                        CJMode_CD: "Đào chuyển",
                        CMDWeight: "4.00",
                        ctractor: "...",
                        cBlock: "A",
                        cBay: "42",
                        cRow: "08",
                        cTier: "2",
                        cYardJob: "YY",
                        POD: null,
                        ContCondition: "A",
                        cOldBlock: "B",
                        cOldBay: "03",
                        cOldRow: "02",
                        cOldTier: "3",
                      },
                      {
                        CntrNo: "VOSU8803170",
                        OprID: "VOC",
                        ISO_SZTP: "45G0",
                        cFE: "E",
                        CJMode_CD: "Đào chuyển",
                        CMDWeight: "4.00",
                        ctractor: "...",
                        cBlock: "A",
                        cBay: "36",
                        cRow: "02",
                        cTier: "3",
                        cYardJob: "YO",
                        POD: null,
                        ContCondition: "A",
                        cOldBlock: "C",
                        cOldBay: "05",
                        cOldRow: "04",
                        cOldTier: "2",
                      },
                    ];
                    setFilteredJobs((prev) => [...prev, ...newJobs]);
                    setHasFetchedJob(true);
                    toast.success("Lấy công việc thành công");
                  }}
                >
                  Lấy công việc
                </Button>
              </Col>

              {/* Danh sách công việc */}
              {equip === "Thiết bị A" &&
              block === "Block 1" &&
              bay === "Bay A" ? (
                <Col span={24}>
                  <Form.Item name="operationCode" style={{ margin: 0 }}>
                    {filteredJobs.map((job: any, index: any) => (
                      <Card
                        key={index}
                        className="tally-container-card"
                        onClick={() => setSelectedContainer(job)}
                        style={{
                          boxShadow:
                            selectedContainer?.CntrNo === job.CntrNo
                              ? "0 0 10px #0056b3"
                              : "",
                        }}
                        bordered={true}
                        hoverable
                      >
                        {/* All badges are positioned as stickers with animation class */}
                        <Tooltip
                          title="Job Type"
                          placement="bottom"
                          overlayClassName="container-tooltip"
                        >
                          <div
                            className="job-type-badge badge"
                            style={{
                              backgroundColor:
                                selectedContainer?.CntrNo === job.CntrNo
                                  ? "#0056b3"
                                  : "",
                            }}
                          >
                            {job.cYardJob}
                          </div>
                        </Tooltip>

                        <div className="container-card-content">
                          {/* Container number (split display) */}
                          <div className="container-number">
                            {job.CntrNo ? (
                              <>
                                <span className="prefix">
                                  {job.CntrNo.substring(0, 4)}
                                </span>
                                <span className="suffix">
                                  {job.CntrNo.substring(4)}
                                </span>
                              </>
                            ) : (
                              "N/A"
                            )}
                          </div>

                          {/* Condensed details in just 2 rows */}
                          <div className="container-details">
                            {/* Row 1: Size, Type, Operator, Weight */}
                            <div className="detail-row">
                              <div className="detail-item">
                                <Tooltip
                                  title="Hãng khai thác"
                                  placement="top"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value">
                                    {job.OprID || "N/A"}
                                  </span>
                                </Tooltip>

                                <Tooltip
                                  title="Kích cỡ ISO"
                                  placement="top"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value">
                                    {job.ISO_SZTP || "N/A"}
                                  </span>
                                </Tooltip>

                                <Tooltip
                                  title="Full/Empty"
                                  placement="top"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value">
                                    {job.cFE || "N/A"}
                                  </span>
                                </Tooltip>
                                <Tooltip
                                  title="Phương án"
                                  placement="top"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value">
                                    {job.CJMODE_CD || "N/A"}
                                  </span>
                                </Tooltip>
                              </div>
                            </div>

                            {/* Row 2: PODs, Position, Seal, etc. */}
                            <div className="detail-row">
                              <div className="detail-item">
                                <Tooltip
                                  title="Cảng"
                                  placement="top"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value">
                                    {job.POD || "N/A"}
                                  </span>
                                </Tooltip>
                                <Tooltip
                                  title="Trọng lượng"
                                  placement="top"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value">
                                    {job.CMDWeight || "N/A"}
                                  </span>
                                </Tooltip>

                                <Tooltip
                                  title="Mã kéo"
                                  placement="bottom"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value">
                                    {job.ctractor || "..."}
                                  </span>
                                </Tooltip>

                                <Tooltip
                                  title="Điều kiện Container"
                                  placement="bottom"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value">
                                    {job.ContCondition || "..."}
                                  </span>
                                </Tooltip>

                                <Tooltip
                                  title="Vị trí tàu"
                                  placement="bottom"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value emphasized">
                                    {job.cBlock &&
                                    job.cBay &&
                                    job.cRow &&
                                    job.cTier
                                      ? `${job.cBlock}-${job.cBay}-${job.cRow}-${job.cTier}`
                                      : "..."}
                                  </span>
                                </Tooltip>
                                <Tooltip
                                  title="Vị trí bãi"
                                  placement="bottom"
                                  overlayClassName="container-tooltip"
                                >
                                  <span className="detail-value emphasized">
                                    {job.cBlock &&
                                    job.cBay &&
                                    job.cRow &&
                                    job.cTier
                                      ? `${job.cBlock}-${job.cBay}-${job.cRow}-${job.cTier}`
                                      : "..."}
                                  </span>
                                </Tooltip>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </Form.Item>
                </Col>
              ) : (
                ""
              )}
            </Row>
          </Form>
        }
        content3={
          <div style={{ overflowX: "auto" }}>
            {equip === "Thiết bị A" &&
            block === "Block 1" &&
            bay === "Bay A" ? (
              renderBayMap(bayMapData.tier, bayMapData.row, containerData)
            ) : (equip === "Thiết bị A" && block === "APRON") ||
              block === "MR" ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "67.3vw",
                    height: 140,
                  }}
                ></div>
                <div
                  style={{
                    width: "67.3vw",
                    height: 140,
                    backgroundColor: "rgb(35, 85, 173)",
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    padding: 12,
                    justifyContent: "space-between",
                    position: "fixed",
                  }}
                >
                  <div style={{ color: "white", fontWeight: "500" }}>
                    <p>Sức chứa: 10000</p>
                    <p> Sử dụng: 38</p>
                    <p>Còn lại: 9962</p>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexDirection: "column",
                    }}
                  >
                    <InputNumKeyboard onSearch={onSearch} />
                    <Button
                      style={{
                        backgroundColor: "rgba(0, 180, 255)",
                        color: "white",
                        border: "none",
                      }}
                    >
                      Đảo chuyển vào vùng
                    </Button>
                    <Button
                      style={{
                        backgroundColor: "rgba(0, 180, 255)",
                        color: "white",
                        border: "none",
                      }}
                    >
                      Hạ công việc vào vùng
                    </Button>
                  </div>
                </div>
                {renderBayMap(bayMapData.tier, bayMapData.row, containerData)}
              </div>
            ) : (
              <></>
            )}
          </div>
        }
      />
    </div>
  );
}

export default CHE;
