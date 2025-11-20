"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Col, Image, Row, Tabs } from "antd";
import { EditOutlined } from "@ant-design/icons";
import AgGridComponent from "@/components/basicUI/cTableAG";
import Cselect from "@/components/basicUI/Cselect";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import "./index.scss";
import { MdZoomIn } from "react-icons/md";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";

// Mock data interfaces
interface Gate {
  id: string;
  name: string;
  type: "in" | "out";
  status: string;
  time: string;
  vehicleId: string;
  iconColor: "blue" | "orange" | "red";
}

interface OrderInfo {
  sessionId: string;
  pinId: string;
  sealNumber: string;
  timestamp: string;
  vgm: string;
  note: string;
}

interface ComparisonData {
  field: string;
  ocrValue: string;
  orderValue: string;
  match: boolean;
}

interface ImageData {
  id: string;
  label: string;
  url?: string;
}

// Mock data
const mockGates: Gate[] = [
  {
    id: "1",
    name: "Cổng vào 01",
    type: "in",
    status: "",
    time: "00:00",
    vehicleId: "",
    iconColor: "blue",
  },
  {
    id: "2",
    name: "Cổng vào 02",
    type: "in",
    status: "Chờ giám định",
    time: "00:30",
    vehicleId: "51L-88941",
    iconColor: "blue",
  },
  {
    id: "3",
    name: "Cổng vào 03",
    type: "in",
    status: "Sai số mooc",
    time: "01:43",
    vehicleId: "30C-22432",
    iconColor: "blue",
  },
  {
    id: "4",
    name: "Cổng ra 04",
    type: "out",
    status: "Sai số container",
    time: "03:14",
    vehicleId: "30C-42421",
    iconColor: "orange",
  },
  {
    id: "5",
    name: "Cổng ra 05",
    type: "out",
    status: "Không tìm thấy lệnh",
    time: "05:07",
    vehicleId: "30C-57145",
    iconColor: "red",
  },
  {
    id: "6",
    name: "Cổng ra 06",
    type: "out",
    status: "Chờ giám định",
    time: "00:17",
    vehicleId: "30C-24468",
    iconColor: "blue",
  },
];

const mockOrderInfo: Record<string, OrderInfo> = {
  "1": {
    sessionId: "",
    pinId: "",
    sealNumber: "",
    timestamp: "",
    vgm: "",
    note: "",
  },
  "2": {
    sessionId: "SMG211020250001",
    pinId: "SMG211025-001",
    sealNumber: "DS42505",
    timestamp: "13:21:44 21/10/2025",
    vgm: "",
    note: "Container chưa được giám định",
  },
  "3": {
    sessionId: "SMG211020250002",
    pinId: "SMG211025-002",
    sealNumber: "DS42506",
    timestamp: "14:30:15 21/10/2025",
    vgm: "25000",
    note: "Cần kiểm tra lại số mooc",
  },
  "4": {
    sessionId: "SMG211020250003",
    pinId: "SMG211025-003",
    sealNumber: "DS42507",
    timestamp: "15:45:22 21/10/2025",
    vgm: "28000",
    note: "Sai số container",
  },
  "5": {
    sessionId: "",
    pinId: "",
    sealNumber: "",
    timestamp: "",
    vgm: "",
    note: "Không tìm thấy lệnh",
  },
  "6": {
    sessionId: "SMG211020250004",
    pinId: "SMG211025-004",
    sealNumber: "DS42508",
    timestamp: "16:20:10 21/10/2025",
    vgm: "",
    note: "Chờ giám định",
  },
};

const mockComparisonData: Record<string, ComparisonData[]> = {
  "1": [],
  "2": [
    {
      field: "Số container",
      ocrValue: "MAGU5327080",
      orderValue: "MAGU5327080",
      match: true,
    },
    {
      field: "Kích cỡ",
      ocrValue: "45G1",
      orderValue: "45G1",
      match: true,
    },
    {
      field: "Số xe",
      ocrValue: "51L-88941",
      orderValue: "51L-88941",
      match: true,
    },
    {
      field: "Số mooc",
      ocrValue: "15R-24425",
      orderValue: "15R-24425",
      match: true,
    },
  ],
  "3": [
    {
      field: "Số container",
      ocrValue: "MAGU5327081",
      orderValue: "MAGU5327081",
      match: true,
    },
    {
      field: "Số mooc",
      ocrValue: "15R-24426",
      orderValue: "15R-24427",
      match: false,
    },
  ],
  "4": [
    {
      field: "Số container",
      ocrValue: "MAGU5327082",
      orderValue: "MAGU5327083",
      match: false,
    },
  ],
  "5": [],
  "6": [
    {
      field: "Số container",
      ocrValue: "MAGU5327084",
      orderValue: "MAGU5327084",
      match: true,
    },
  ],
};

const DEFAULT_IMAGE_URL =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTy0ehBvOJTVJNvc1xS4z7XqSRkVA17j-etzA&s";

const mockImages: ImageData[] = [
  { id: "1", label: "Mặt trước" },
  { id: "2", label: "Mặt sau" },
  { id: "3", label: "Mặt nóc" },
  { id: "4", label: "Vách trái" },
  { id: "5", label: "Vách phải" },
];

const slideImages: ImageData[] = [
  {
    id: "slide-1",
    label: "Camera 01",
    url: "https://www.okbima.com/assets/uploads/kc-images/images/Dry-Storage-Container.png",
  },
  {
    id: "slide-2",
    label: "Camera 02",
    url: "https://titancontainers.ie/wp-content/uploads/2024/11/TITAN-Containers.jpg",
  },
  {
    id: "slide-3",
    label: "Camera 03",
    url: "https://dichvuthutuchaiquan.vn/images/633339546598.jpg",
  },
  {
    id: "slide-4",
    label: "Camera 04",
    url: "https://www.containex.com/-/m/resize?quality=80&image=https%3A%2F%2Fwww.containex.com%2F-%2Fm%2Fpicturepark%2Fctx%2Fstart%2Fcontainer-und-module%2Flagercontainer%2Fcontent%2Fimage-anchor-grid%2F20-fuss%2Fimage%2F8d9f216ab6a8101.png%3Fh%3D1223%26w%3D2000%26la%3Dde-flt%26la%3Den%26rev%3D56ca0eeae8113ec52f985ef3758c7d55",
  },
];

export default function GateMonitoringPage() {
  const [selectedGate, setSelectedGate] = useState<string>("2");
  const [activeTab, setActiveTab] = useState<string>("image");
  const [selectedDetailImage, setSelectedDetailImage] = useState<string>(
    mockImages[0]?.id || ""
  );
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [previewVisible, setPreviewVisible] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<string>(DEFAULT_IMAGE_URL);
  const [previewTitle, setPreviewTitle] = useState<string>("Hình ảnh");
  const autoSlidePauseRef = useRef<number>(0);
  const [slideDirection, setSlideDirection] = useState<"left" | "right">(
    "right"
  );
  const [vehicleId, setVehicleId] = useState<string>("");
  const [containerId, setContainerId] = useState<string>("");
  const gridRef = useRef<AgGridReact>(null);

  const currentOrderInfo = mockOrderInfo[selectedGate] || mockOrderInfo["1"];
  const currentComparisonData =
    mockComparisonData[selectedGate] || mockComparisonData["1"];

  // AgGrid column definitions for comparison table
  const comparisonColumnDefs: ColDef[] = [
    {
      headerName: "",
      field: "field",
      flex: 1,
      minWidth: 150,
      cellStyle: {
        fontWeight: 500,
        color: "#4b5563",
      },
    },
    {
      headerName: "Thông tin OCR",
      field: "ocrValue",
      flex: 1,
      minWidth: 200,
      cellStyle: (params) => {
        return {
          backgroundColor: params.data.match ? "#f0f9ff" : "#fff1f0",
        };
      },
    },
    {
      headerName: "Thông tin lệnh",
      field: "orderValue",
      flex: 1,
      minWidth: 200,
      cellStyle: (params) => {
        return {
          backgroundColor: params.data.match ? "#f0f9ff" : "#fff1f0",
        };
      },
    },
  ];

  const handleGateClick = (gateId: string) => {
    setSelectedGate(gateId);
    // Update form data based on selected gate
    const gate = mockGates.find((g) => g.id === gateId);
    if (gate) {
      setVehicleId(gate.vehicleId || "");
    }
  };

  const getStatusDisplay = (status: string) => {
    return status || "---";
  };

  const getVehicleIdDisplay = (vehicleId: string) => {
    return vehicleId || "---";
  };

  const slideCount = slideImages.length;

  const getSlideByIndex = (index: number) => {
    if (!slideCount) return null;
    const normalizedIndex = ((index % slideCount) + slideCount) % slideCount;
    return slideImages[normalizedIndex];
  };

  const getPreviewSlides = () => {
    // Hiển thị slide trước, slide hiện tại, và slide sau
    return [-1, 0, 1]
      .map((offset) => getSlideByIndex(currentSlideIndex + offset))
      .filter(Boolean) as ImageData[];
  };

  const handlePrevSlide = () => {
    autoSlidePauseRef.current = Date.now() + 7000;
    setSlideDirection("left");
    setCurrentSlideIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleNextSlide = () => {
    autoSlidePauseRef.current = Date.now() + 7000;
    setSlideDirection("right");
    setCurrentSlideIndex((prev) => (prev + 1) % slideCount);
  };

  const handleSlideSelection = (image: ImageData) => {
    const index = slideImages.findIndex((img) => img.id === image.id);
    if (index !== -1) {
      autoSlidePauseRef.current = Date.now() + 7000;
      // Xác định hướng chuyển slide
      const currentIndex = currentSlideIndex;
      let diff = index - currentIndex;
      // Xử lý wrap around
      if (Math.abs(diff) > slideCount / 2) {
        diff = diff > 0 ? diff - slideCount : diff + slideCount;
      }
      setSlideDirection(diff > 0 ? "right" : "left");
      setCurrentSlideIndex(index);
    }
  };

  const handleSlidePreview = (image: ImageData, openModal = true) => {
    handleSlideSelection(image);
    autoSlidePauseRef.current = Date.now() + 7000;
    setPreviewImage(image.url || DEFAULT_IMAGE_URL);
    setPreviewTitle(image.label);
    if (openModal) {
      setPreviewVisible(true);
    }
  };

  const handleDetailPreview = (image: ImageData) => {
    setSelectedDetailImage(image.id);
    autoSlidePauseRef.current = Date.now() + 7000;
    setPreviewImage(image.url || DEFAULT_IMAGE_URL);
    setPreviewTitle(image.label);
    setPreviewVisible(true);
  };

  useEffect(() => {
    if (!slideCount) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => {
        if (Date.now() < autoSlidePauseRef.current) {
          return prev;
        }
        setSlideDirection("right");
        return (prev + 1) % slideCount;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [slideCount]);

  return (
    <div className="gate-monitoring-container">
      <Image
        src={previewImage}
        alt={previewTitle}
        preview={{
          visible: previewVisible,
          onVisibleChange: setPreviewVisible,
          title: previewTitle,
        }}
        style={{ display: "none" }}
      />
      <div className="gate-monitoring-layout">
        {/* Left Panel */}
        <div className="left-panel">
          {/* Gate Status Section */}
          <div className="gate-status-section">
            <div className="gate-list">
              {mockGates.map((gate) => (
                <div
                  key={gate.id}
                  className={`gate-item ${
                    selectedGate === gate.id ? "active" : ""
                  }`}
                  onClick={() => handleGateClick(gate.id)}
                >
                  <div className={`gate-icon gate-icon-${gate.iconColor}`}>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="#295587"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4 18V6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V18"
                        stroke="#295587"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M4 12H20"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M4 15H20"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M8 8H16"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div className="gate-info">
                    <div className="gate-name">{gate.name}</div>
                    <div className="gate-status">
                      Tình trạng: {getStatusDisplay(gate.status)}
                    </div>
                  </div>
                  <div className="gate-right-info">
                    <div className={`gate-time gate-time-${gate.iconColor}`}>
                      {gate.time}
                    </div>
                    <div className="gate-vehicle">
                      Số xe: {getVehicleIdDisplay(gate.vehicleId)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Information Section */}
          <div className="order-info-section">
            <Row gutter={12} style={{ marginBottom: 12 }}>
              <Col span={10}>
                <Cselect
                  label="Số xe"
                  value={vehicleId}
                  onChange={(val) => setVehicleId(val as string)}
                  options={[]}
                  style={{ width: "100%" }}
                />
              </Col>
              <Col span={10}>
                <Cselect
                  label="Số Container"
                  value={containerId}
                  onChange={(val) => setContainerId(val as string)}
                  options={[]}
                  style={{ width: "100%" }}
                />
              </Col>
              <Col span={4}>
                <Button
                  style={{
                    height: 36,
                    width: "100%",
                  }}
                  type="primary"
                  className="load-button"
                >
                  Nạp
                </Button>
              </Col>
            </Row>
            <div className="section-title">Thông tin lệnh</div>
            <div className="order-form">
              <div className="order-details">
                <Row gutter={12}>
                  <Col span={12}>
                    <span className="detail-label">Số Phiên: </span>
                    <span className="detail-value">
                      {currentOrderInfo.sessionId || "---"}
                    </span>
                  </Col>
                  <Col span={12} style={{ textAlign: "right" }}>
                    <span className="detail-value">
                      {currentOrderInfo.timestamp || "---"}
                    </span>
                  </Col>
                </Row>
                <Row gutter={12}>
                  <Col span={8}>
                    <span className="detail-label">Số Pin: </span>
                    <span className="detail-value">
                      {currentOrderInfo.pinId || "---"}
                    </span>
                  </Col>
                  <Col span={8}>
                    <span className="detail-label">Số seal: </span>
                    <span className="detail-value">
                      {currentOrderInfo.sealNumber || "---"}
                    </span>
                  </Col>
                  <Col span={8}>
                    <span className="detail-label">VGM: </span>
                    <span className="detail-value">
                      {currentOrderInfo.vgm || "---"}
                    </span>
                  </Col>
                </Row>
                <Row gutter={12}>
                  <Col span={12}>
                    <span className="detail-label">Ghi chú: </span>
                    <span className="detail-value">
                      {currentOrderInfo.note || "---"}
                    </span>
                  </Col>
                  <Col span={12}>
                    <div style={{ textAlign: "right" }}>
                      <span className="detail-value">{"Trả rỗng"}</span>
                    </div>
                  </Col>
                </Row>
              </div>

              <div
                className="order-actions"
                style={{ display: "flex", justifyContent: "flex-end" }}
              >
                <Col span={5}>
                  <Button
                    type="primary"
                    icon={<EditOutlined />}
                    className="adjust-button"
                  >
                    Điều chỉnh
                  </Button>
                </Col>
              </div>
            </div>

            <div className="section-title">Thông tin đối chiếu</div>
            <AgGridComponent
              rowData={currentComparisonData}
              columnDefs={comparisonColumnDefs}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={1}
              showSTT={false}
              showExportExcel={false}
              rowSelection="single"
            />
          </div>
        </div>

        {/* Right Panel */}
        <div className="right-panel">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: "image",
                label: "Hình ảnh",
              },
              {
                key: "video",
                label: "Video",
              },
            ]}
          />

          {activeTab === "image" && (
            <div className="image-gallery">
              {/* Main Image */}
              <div className="main-image-container">
                <button
                  className="slide-nav-button slide-nav-prev"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevSlide();
                  }}
                  aria-label="Previous slide"
                >
                  <LeftOutlined />
                </button>
                <div
                  className={`main-image-placeholder slide-${slideDirection}`}
                  onClick={() =>
                    handleSlidePreview(
                      getSlideByIndex(currentSlideIndex) || slideImages[0]
                    )
                  }
                  style={{
                    backgroundImage: `url("${
                      getSlideByIndex(currentSlideIndex)?.url ||
                      DEFAULT_IMAGE_URL
                    }")`,
                    backgroundSize: "contain",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                  }}
                >
                  <span>
                    {getSlideByIndex(currentSlideIndex)?.label || "Hình ảnh"}
                  </span>
                </div>
                <button
                  className="slide-nav-button slide-nav-next"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextSlide();
                  }}
                  aria-label="Next slide"
                >
                  <RightOutlined />
                </button>
              </div>

              {/* Thumbnail Images */}
              <div className="thumbnail-container">
                {getPreviewSlides().map((image) => (
                  <div
                    key={image.id}
                    className={`thumbnail ${
                      getSlideByIndex(currentSlideIndex)?.id === image.id
                        ? "active"
                        : ""
                    }`}
                    onClick={() => handleSlideSelection(image)}
                  >
                    <div
                      className="thumbnail-placeholder"
                      style={{
                        backgroundImage: `url("${
                          image.url || DEFAULT_IMAGE_URL
                        }")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                      }}
                    >
                      <span>{image.label}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Detailed Image Views */}
              <div className="detailed-images">
                {/* Row 1: Mặt trước, Mặt sau, Mặt nóc */}
                <div className="detailed-images-row">
                  {mockImages.slice(0, 3).map((image) => (
                    <div
                      key={image.id}
                      className={`detailed-image-item ${
                        selectedDetailImage === image.id ? "active" : ""
                      }`}
                      onClick={() => handleDetailPreview(image)}
                    >
                      <div
                        className="detailed-image-placeholder"
                        style={{
                          backgroundImage: `url("${
                            image.url || DEFAULT_IMAGE_URL
                          }")`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          backgroundRepeat: "no-repeat",
                        }}
                      >
                        <span>{image.label}</span>
                      </div>
                      <div className="image-label">
                        <span>{image.label}</span>
                        <span className="zoom-icon">
                          <MdZoomIn size={20} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Row 2: Vách trái, Vách phải */}
                <div className="detailed-images-row">
                  {mockImages.slice(3, 5).map((image) => (
                    <div
                      key={image.id}
                      className={`detailed-image-item ${
                        selectedDetailImage === image.id ? "active" : ""
                      }`}
                      onClick={() => handleDetailPreview(image)}
                    >
                      <div
                        className="detailed-image-placeholder"
                        style={{
                          backgroundImage: `url("${
                            image.url || DEFAULT_IMAGE_URL
                          }")`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          backgroundRepeat: "no-repeat",
                        }}
                      >
                        <span>{image.label}</span>
                      </div>
                      <div className="image-label">
                        <span>{image.label}</span>
                        <span className="zoom-icon">
                          {" "}
                          <MdZoomIn size={20} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "video" && (
            <div className="video-container">
              <div className="video-placeholder">
                <span>Video Player</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
