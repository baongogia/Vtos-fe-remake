/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useMemo } from "react";
import {
  Radio,
  Button,
  DatePicker,
  Row,
  Col,
  Slider,
  Tooltip,
  Divider,
  Modal,
  Spin,
  InputNumber,
} from "antd";
import {
  ReloadOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  CalendarOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  InfoCircleOutlined,
  PictureOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  RotateRightOutlined,
  CloseOutlined,
  CheckOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import "./index.scss";
import { Content } from "antd/es/layout/layout";
import ShipBlock from "./ship";
import Draggable from "react-draggable";
import AgGridComponent from "@/components/basicUI/cTableAG";
import dayjs from "dayjs";

const BerthingHeader = () => {
  const [status, setStatus] = useState("all");
  const [timeView, setTimeView] = useState("week");
  const [showVesselOperatorColor, setShowVesselOperatorColor] = useState(true);
  const [showQuayBridge, setShowQuayBridge] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isExportImageModalOpen, setIsExportImageModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const exportRef = React.useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toolbarVertical, setToolbarVertical] = useState(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const gridRef = React.useRef<any>(null);
  // Track drag offsets for each ship (index-based)
  const [shipDragOffsets, setShipDragOffsets] = useState<
    Record<number, { x: number; y: number }>
  >({});
  // Use refs to track current drag positions without causing re-renders
  const shipDragRefs = React.useRef<Record<number, { x: number; y: number }>>(
    {}
  );
  // Ship modal state
  const [isShipModalOpen, setIsShipModalOpen] = useState(false);
  const [selectedShipIndex, setSelectedShipIndex] = useState<number | null>(
    null
  );
  // Ship detail modal state
  const [isShipDetailModalOpen, setIsShipDetailModalOpen] = useState(false);
  const [selectedShipDetailIndex, setSelectedShipDetailIndex] = useState<
    number | null
  >(null);

  const ensureHtml2Canvas = async (): Promise<
    (node: HTMLElement, opts?: unknown) => Promise<HTMLCanvasElement>
  > => {
    const w = window as unknown as {
      html2canvas?: (
        node: HTMLElement,
        opts?: unknown
      ) => Promise<HTMLCanvasElement>;
    };
    if (w.html2canvas) return w.html2canvas;
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src =
        "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load html2canvas"));
      document.body.appendChild(script);
    });
    return (
      window as unknown as {
        html2canvas: (
          node: HTMLElement,
          opts?: unknown
        ) => Promise<HTMLCanvasElement>;
      }
    ).html2canvas;
  };

  const exportImage = async (mode: "multi" | "single") => {
    try {
      if (!exportRef.current) return;
      setIsExporting(true);
      const html2canvas = await ensureHtml2Canvas();
      const target = exportRef.current;
      let cleanup = () => {};
      if (mode === "single") {
        const prevClass = target.className;
        target.className = `${prevClass} exporting-capture single-row-export`;
        cleanup = () => {
          target.className = prevClass;
        };
      } else if (mode === "multi") {
        const prevClass = target.className;
        target.className = `${prevClass} exporting-capture multi-squash-export`;
        cleanup = () => {
          target.className = prevClass;
        };
      }
      const canvas = await html2canvas(target, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false,
        windowWidth: document.documentElement.clientWidth,
      });
      cleanup();
      const link = document.createElement("a");
      const date = new Date();
      const stamp = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      link.download = `Berthing Schedule Week ${stamp}${
        mode === "single" ? " (single)" : " (multi)"
      }.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // noop
    } finally {
      setIsExporting(false);
      setIsExportImageModalOpen(false);
    }
  };

  const handleLoadingAnimation = () => {
    // Ẩn toolbar
    setIsToolbarVisible(false);

    // Sau 200ms hiện overlay loading
    setTimeout(() => {
      setIsLoading(true);
      setIsReloading(true);
    }, 100);

    // Sau 900ms ẩn loading và hiện lại toolbar
    setTimeout(() => {
      setIsLoading(false);
      setIsReloading(false);
      setTimeout(() => {
        setIsToolbarVisible(true);
      }, 100);
    }, 900);
  };

  const handleReload = () => {
    if (isReloading) return;
    handleLoadingAnimation();
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    handleLoadingAnimation();
  };

  const handleTimeViewChange = (value: string) => {
    setTimeView(value);
    handleLoadingAnimation();
  };

  const sampleData = useMemo(() => {
    return {
      payload: [
        {
          Rowguid: "7D742202-DF34-48AC-B8C5-387EC2F71D56",
          TerminalCode: null,
          VesselKey: "04I11250001",
          VesselCode: "62E",
          VesselImVoy: "04I11250001",
          VesselExVoy: "04O11250001",
          LaneCode: null,
          BerthCode: null,
          BittCode: "1",
          ETA: null,
          ETB: "2025-11-04T00:00:00.000Z",
          ETD: "2025-11-04T02:00:00.000Z",
          ATA: null,
          ATB: null,
          ATD: null,
          ATW: null,
          PortCode: null,
          PortCOT: null,
          ICDCOT: null,
          VesselStatus: "0",
          OtherShipDocked: null,
          BargeCheck: false,
          Note: null,
          CreatedBy: "Admin",
          CreatedTime: "2025-11-03T17:10:14.000Z",
          ModifiedBy: "Admin",
          ModifiedTime: "2025-11-03T17:13:32.000Z",
          ALongSide: null,
          GPSID: null,
          Accept: 0,
          FullSpeedETA: null,
          isEmploy: 0,
          MonNuocMui: null,
          MonNuocLai: null,
          MonNuocMuiRoi: null,
          MonNuocLaiRoi: null,
          Deep: null,
          MaxTEU: null,
          SLXEP: 1,
          SLDO: 0,
          MaxBox: null,
          Delay: 1.5,
          Stevedore: null,
          FromMeter: null,
          FromBitt: null,
          ToBitt: null,
          BerthingTugboat: null,
          UnberthingTugboat: null,
          IsPlan: 0,
          vPOD: "",
          vPOL: "",
          SpecialNote: "",
          VesselName: "WAN HAI 625",
          OperationCode: "WHL",
          NationCode: "SG",
          CallSign: "9V7324",
          IMO: null,
          DWT: 67270,
          GRT: 66332,
          nLoa: 278.94,
          nLBP: null,
          Breadth: 40,
          Depth: null,
          CoordY: null,
          LPortCode: null,
          WorkerName: null,
          ColorHex: "#16049f",
          VesselType: "V",
          xcl: null,
          dcl: null,
          xht: null,
          dht: null,
        },
        {
          Rowguid: "FAAEECD6-35C1-4EB2-B0C6-ED9F220A8413",
          TerminalCode: null,
          VesselKey: "-",
          VesselCode: "ZHK",
          VesselImVoy: "",
          VesselExVoy: "",
          LaneCode: "AA7",
          BerthCode: null,
          BittCode: "1",
          ETA: null,
          ETB: "2025-11-06T01:00:00.000Z",
          ETD: "2025-11-08T19:00:00.000Z",
          ATA: null,
          ATB: null,
          ATD: null,
          ATW: null,
          PortCode: null,
          PortCOT: null,
          ICDCOT: null,
          VesselStatus: "0",
          OtherShipDocked: null,
          BargeCheck: false,
          Note: null,
          CreatedBy: "TBSX",
          CreatedTime: "2024-10-25T11:03:12.000Z",
          ModifiedBy: "Admin",
          ModifiedTime: "2025-11-04T16:40:05.000Z",
          ALongSide: "S",
          GPSID: null,
          Accept: 0,
          FullSpeedETA: "2025-11-07T15:00:00.000Z",
          isEmploy: 0,
          MonNuocMui: 12,
          MonNuocLai: 13,
          MonNuocMuiRoi: 12.5,
          MonNuocLaiRoi: 50,
          Deep: null,
          MaxTEU: null,
          SLXEP: 666,
          SLDO: 1000,
          MaxBox: null,
          Delay: 2,
          Stevedore: "",
          FromMeter: 20,
          FromBitt: "TCI 21",
          ToBitt: "TCI 22",
          BerthingTugboat: "",
          UnberthingTugboat: "",
          IsPlan: null,
          vPOD: null,
          vPOL: null,
          SpecialNote: null,
          VesselName: "ZIM HONG KONG",
          OperationCode: "ZIM",
          NationCode: "VIET NAM",
          CallSign: null,
          IMO: null,
          DWT: 110860,
          GRT: 107849,
          nLoa: 337,
          nLBP: null,
          Breadth: null,
          Depth: 27.2,
          CoordY: null,
          LPortCode: "USSAV-VNTCI-SGSIN-LKCMB-USNYC-USORF-USCHS",
          WorkerName: null,
          ColorHex: "#b31f05",
          VesselType: "V",
          xcl: null,
          dcl: null,
          xht: null,
          dht: null,
        },
      ],
      device: [],
      wharf: [
        {
          Rowguid: "E1188E38-B1C5-45F4-BD6F-67797C8C2C0B",
          WharfCode: "C01",
          WharfName: "Cầu dẫn số 1",
          WharfBegin: 859,
          WharfWidth: 30,
          WharfNote: "sát thượng lưu cách cầu dẫn số 2 110m",
          WharfColor: "#000000",
          CreatedBy: "Admin",
          CreatedTime: "2024-11-25T16:39:29.000Z",
          ModifiedBy: "Admin",
          ModifiedTime: "2024-12-02T07:36:05.000Z",
        },
        {
          Rowguid: "A2C25C22-799E-4149-A033-98401B6819AD",
          WharfCode: "C02",
          WharfName: "Cầu dẫn số 2",
          WharfBegin: 734,
          WharfWidth: 15,
          WharfNote: "cách cầu dẩn số 3 110m",
          WharfColor: "#000000",
          CreatedBy: "Admin",
          CreatedTime: "2024-11-25T16:51:55.000Z",
          ModifiedBy: "Admin",
          ModifiedTime: "2024-12-02T07:36:05.000Z",
        },
        {
          Rowguid: "1B3D8B17-D5E7-4A85-8937-BB1C4A072BDD",
          WharfCode: "C03",
          WharfName: "Cầu dẫn số 3",
          WharfBegin: 600,
          WharfWidth: 24,
          WharfNote: "cách cầu dẩn số 4 135m",
          WharfColor: "#000000",
          CreatedBy: "Admin",
          CreatedTime: "2024-11-25T16:51:55.000Z",
          ModifiedBy: "Admin",
          ModifiedTime: "2024-12-02T07:36:05.000Z",
        },
        {
          Rowguid: "506D1AB0-ABFB-4366-A2F2-AB909765F44C",
          WharfCode: "C04",
          WharfName: "Cầu dẫn số 4",
          WharfBegin: 450,
          WharfWidth: 15,
          WharfNote: "cách cầu dẩn số 5 145m",
          WharfColor: "#000000",
          CreatedBy: "Admin",
          CreatedTime: "2024-11-25T16:51:55.000Z",
          ModifiedBy: "Admin",
          ModifiedTime: "2024-12-02T07:36:05.000Z",
        },
        {
          Rowguid: "98BED8AE-88BC-4CC8-9481-AA20D45C080F",
          WharfCode: "C05",
          WharfName: "Cầu dẫn số 5",
          WharfBegin: 290,
          WharfWidth: 15,
          WharfNote: "cách cầu dẩn số 6 130m",
          WharfColor: "#000000",
          CreatedBy: "Admin",
          CreatedTime: "2024-11-25T16:51:55.000Z",
          ModifiedBy: "Admin",
          ModifiedTime: "2024-12-02T07:39:52.000Z",
        },
        {
          Rowguid: "77CAD562-45D0-4332-9F65-FA1EBA949598",
          WharfCode: "C06",
          WharfName: "Cầu dẫn số 6",
          WharfBegin: 160,
          WharfWidth: 160,
          WharfNote: "từ sát hạ lưu",
          WharfColor: "#000000",
          CreatedBy: "Admin",
          CreatedTime: "2024-11-25T16:51:55.000Z",
          ModifiedBy: "Admin",
          ModifiedTime: "2024-12-02T07:39:52.000Z",
        },
      ],
    };
  }, []);

  // Date
  const weekData = [
    { day: "Monday", date: "03-03-2025" },
    { day: "Tuesday", date: "04-03-2025" },
    { day: "Wednesday", date: "05-03-2025" },
    { day: "Thursday", date: "06-03-2025" },
    { day: "Friday", date: "07-03-2025" },
    { day: "Saturday", date: "08-03-2025" },
    { day: "Sunday", date: "09-03-2025" },
  ];
  // Grid
  const timeSlots = Array.from({ length: 60 }, (_, i) => i + 10 * 23);
  const rows = timeSlots.length;
  // Dot
  const timeGroups = [
    { label: "B01", dots: 20 },
    { label: "B02", dots: 20 },
    { label: "B03", dots: 18 },
  ];
  // Ship data - merge with sampleData
  const ships = useMemo(() => {
    const baseShips = [
      {
        name: "YML-FP2",
        vessel: "YM TRANQUILITY",
        code: "015E",
        time: "ICDs COT 10:30 Mar 04",
        side: "STARBOARD",
        size: { width: 280, height: 90 },
        position: { left: 300, top: 80 },
        rotate: true,
        dataIndex: 0,
      },
      {
        name: "ONE-MS2",
        vessel: "ONE FRUITION",
        code: "007E",
        time: "ICDs COT 23:59 Mar 03",
        side: "PORT",
        size: { width: 340, height: 90 },
        position: { left: 500, top: 300 },
        dataIndex: null,
      },
      {
        name: "ZIM-ZSL",
        vessel: "ZIM HONG KONG",
        code: "30E",
        time: "ICDs COT 12:00 Mar 07",
        side: "STARBOARD",
        size: { width: 430, height: 90 },
        rotate: true,
        position: { left: 800, top: 150 },
        dataIndex: 1,
      },
    ];
    // Map with sampleData.payload
    return baseShips.map((ship) => {
      if (ship.dataIndex !== null && sampleData.payload[ship.dataIndex]) {
        return {
          ...ship,
          shipData: sampleData.payload[ship.dataIndex],
        };
      }
      return ship;
    });
  }, [sampleData]);

  // Helper functions
  const formatDateTime = (dateString: string | null): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const hours = String(date.getUTCHours()).padStart(2, "0");
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = monthNames[date.getUTCMonth()];
    const year = date.getUTCFullYear();
    return `${hours}:${minutes} ${day} ${month} ${year}`;
  };

  const calculateHoursDifference = (
    date1: string | null,
    date2: string | null
  ): number | null => {
    if (!date1 || !date2) return null;
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffMs = d2.getTime() - d1.getTime();
    return Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
  };

  const calculateEstimatedProductivity = (
    etb: string | null,
    etd: string | null,
    total: number
  ): number | null => {
    if (!etb || !etd || !total) return null;
    const hours = calculateHoursDifference(etb, etd);
    if (!hours || hours <= 0) return null;
    return Math.round((total / hours) * 100) / 100;
  };

  // Column definitions
  const columnDefs = useMemo(() => {
    return [
      {
        headerName: "Vessel Operator / Service Vessel Name",
        field: "vesselName",
        width: 300,
        pinned: "left" as const,
      },
      {
        headerName: "ETB",
        field: "etb",
        width: 150,
        cellStyle: { textAlign: "center" },
      },
      {
        headerName: "ETD",
        field: "etd",
        width: 150,
        cellStyle: { textAlign: "center" },
      },
      {
        headerName: "Volume",
        children: [
          {
            headerName: "Dis",
            field: "discharge",
            width: 100,
            cellStyle: { textAlign: "right" },
            valueFormatter: (params: { value?: number }) => {
              return params.value?.toLocaleString() || "";
            },
          },
          {
            headerName: "Load",
            field: "load",
            width: 100,
            cellStyle: { textAlign: "right" },
            valueFormatter: (params: { value?: number }) => {
              return params.value?.toLocaleString() || "";
            },
          },
          {
            headerName: "Total",
            field: "total",
            width: 100,
            cellStyle: { textAlign: "right" },
            valueFormatter: (params: { value?: number }) => {
              return params.value?.toLocaleString() || "";
            },
          },
        ],
      },
      {
        headerName: "Closing Time",
        children: [
          {
            headerName: "ICDs COT",
            field: "icdsCOT",
            width: 150,
            cellStyle: { textAlign: "center" },
          },
          {
            headerName: "TCIT GATE-IN COT",
            field: "tcitGateInCOT",
            width: 180,
            cellStyle: { textAlign: "center" },
          },
        ],
      },
      {
        headerName: "ICDs COT b4 ETB (hrs)",
        field: "icdsCOTBeforeETB",
        width: 180,
        cellStyle: { textAlign: "right" },
        valueFormatter: (params: { value: number | null }) => {
          return params.value !== null ? String(params.value) : "";
        },
      },
      {
        headerName: "Full Speed ETA",
        field: "fullSpeedETA",
        width: 150,
        cellStyle: { textAlign: "center" },
      },
      {
        headerName: "Delay (hrs)",
        field: "delay",
        width: 120,
        cellStyle: { textAlign: "right" },
        valueFormatter: (params: { value: number | null | undefined }) => {
          return params.value !== null && params.value !== undefined
            ? String(params.value)
            : "";
        },
      },
      {
        headerName: "Estimated Productivity",
        field: "estimatedProductivity",
        width: 180,
        cellStyle: { textAlign: "right" },
        valueFormatter: (params: { value: number | null }) => {
          return params.value !== null ? params.value.toFixed(2) : "";
        },
      },
      {
        headerName: "Stevedore",
        field: "stevedore",
        width: 150,
      },
    ];
  }, []);

  // Row data
  const rowData = useMemo(() => {
    return sampleData.payload.map((item, index) => {
      const total = (item.SLXEP || 0) + (item.SLDO || 0);
      const estimatedProductivity = calculateEstimatedProductivity(
        item.ETB,
        item.ETD,
        total
      );
      const icdsCOTBeforeETB = calculateHoursDifference(item.ICDCOT, item.ETB);

      return {
        no: index + 1,
        vesselName: `${item.OperationCode || ""} - ${item.LaneCode || "null"} ${
          item.VesselName || ""
        }`.trim(),
        etb: formatDateTime(item.ETB),
        etd: formatDateTime(item.ETD),
        discharge: item.SLXEP || 0,
        load: item.SLDO || 0,
        total: total,
        icdsCOT: formatDateTime(item.ICDCOT),
        tcitGateInCOT: formatDateTime(item.PortCOT),
        icdsCOTBeforeETB: icdsCOTBeforeETB,
        fullSpeedETA: formatDateTime(item.FullSpeedETA),
        delay:
          item.Delay !== null && item.Delay !== undefined ? item.Delay : null,
        estimatedProductivity: estimatedProductivity,
        stevedore: item.Stevedore || "",
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleData]);

  // Render zoom toolbar component
  const renderZoomToolbar = (inFullscreen: boolean = false) => (
    <Draggable
      bounds={inFullscreen ? undefined : "body"}
      cancel=".zoom-btn, .ant-slider, .ant-slider-handle, .ant-divider, .ant-slider-rail, .ant-slider-track"
      defaultClassNameDragging="zoom-toolbar-dragging"
      scale={1}
    >
      <div
        className={`zoom-toolbar ${
          toolbarVertical ? "vertical" : "horizontal"
        } ${isToolbarVisible ? "visible" : "hidden"}`}
      >
        {toolbarVertical ? (
          <>
            <Tooltip title="Zoom In">
              <Button
                size="small"
                type="default"
                shape="circle"
                onClick={() =>
                  setZoom((z) => Math.min(2, parseFloat((z + 0.1).toFixed(2))))
                }
                className="zoom-btn"
                icon={<ZoomInOutlined />}
              />
            </Tooltip>
            <Slider
              vertical={toolbarVertical}
              min={0.5}
              max={2}
              step={0.1}
              value={zoom}
              onChange={(v) => typeof v === "number" && setZoom(v)}
              className="zoom-slider"
            />
            <Tooltip title="Zoom Out">
              <Button
                size="small"
                type="default"
                shape="circle"
                onClick={() =>
                  setZoom((z) =>
                    Math.max(0.5, parseFloat((z - 0.1).toFixed(2)))
                  )
                }
                className="zoom-btn"
                icon={<ZoomOutOutlined />}
              />
            </Tooltip>
          </>
        ) : (
          <>
            <Tooltip title="Zoom Out">
              <Button
                size="small"
                type="default"
                shape="circle"
                onClick={() =>
                  setZoom((z) =>
                    Math.max(0.5, parseFloat((z - 0.1).toFixed(2)))
                  )
                }
                className="zoom-btn"
                icon={<ZoomOutOutlined />}
              />
            </Tooltip>
            <Slider
              vertical={toolbarVertical}
              min={0.5}
              max={2}
              step={0.1}
              value={zoom}
              onChange={(v) => typeof v === "number" && setZoom(v)}
              className="zoom-slider"
            />
            <Tooltip title="Zoom In">
              <Button
                size="small"
                type="default"
                shape="circle"
                onClick={() =>
                  setZoom((z) => Math.min(2, parseFloat((z + 0.1).toFixed(2))))
                }
                className="zoom-btn"
                icon={<ZoomInOutlined />}
              />
            </Tooltip>
          </>
        )}
        <Divider
          type={toolbarVertical ? "horizontal" : "vertical"}
          className="zoom-divider"
        />
        <Tooltip title="Information">
          <Button
            size="small"
            type="default"
            shape="circle"
            className="zoom-btn"
            icon={<InfoCircleOutlined />}
          />
        </Tooltip>
        <Tooltip title="Save to image file">
          <Button
            size="small"
            type="default"
            shape="circle"
            className="zoom-btn"
            icon={<PictureOutlined />}
            onClick={() => setIsExportImageModalOpen(true)}
          />
        </Tooltip>
        <Tooltip title={isFullscreen ? "Exit full screen" : "Full screen"}>
          <Button
            size="small"
            type="default"
            shape="circle"
            className="zoom-btn"
            onClick={() => setIsFullscreen((v) => !v)}
            icon={
              isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />
            }
          />
        </Tooltip>
        <Tooltip
          title={toolbarVertical ? "Horizontal toolbar" : "Vertical toolbar"}
        >
          <Button
            size="small"
            type="default"
            shape="circle"
            className="zoom-btn"
            onClick={() => setToolbarVertical((v) => !v)}
            icon={<RotateRightOutlined />}
          />
        </Tooltip>
      </div>
    </Draggable>
  );

  return (
    <>
      {/* Zoom toolbar (draggable) - only show when not fullscreen */}
      {!isFullscreen && renderZoomToolbar(false)}
      {/* Header */}
      <div className="berthing-header">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div
              style={{ borderBottom: "1.2px solid black" }}
              className="header-left"
            >
              <CalendarOutlined className="icon" />
              <div className="week-picker">
                <DatePicker
                  picker="week"
                  style={{
                    borderRadius: 0,
                    outline: "none",
                    width: 200,
                  }}
                  suffixIcon={null}
                  className="week-picker-input"
                />
              </div>
            </div>
            <span className="filter-label">Status:</span>
            <Radio.Group
              value={status}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              <Radio value="all">All</Radio>
              <Radio value="planning">Planning</Radio>
              <Radio value="berthing">Berthing</Radio>
              <Radio value="departed">Departed</Radio>
            </Radio.Group>
          </div>

          <div className="header-filters">
            <span className="filter-label">Time:</span>
            <Radio.Group
              value={timeView}
              onChange={(e) => handleTimeViewChange(e.target.value)}
            >
              <Radio value="day">Day</Radio>
              <Radio value="week">Week</Radio>
              <Radio value="month">Month</Radio>
              <Radio value="quarter">Quarter</Radio>
            </Radio.Group>
          </div>
        </div>

        <div className="header-actions">
          <Button
            icon={
              showVesselOperatorColor ? (
                <EyeOutlined />
              ) : (
                <EyeInvisibleOutlined />
              )
            }
            className="action-btn"
            onClick={() => setShowVesselOperatorColor((prev) => !prev)}
          >
            {showVesselOperatorColor
              ? "Hide Vessel Operator Color"
              : "Show Vessel Operator Color"}
          </Button>
          <Button
            icon={showQuayBridge ? <EyeOutlined /> : <EyeInvisibleOutlined />}
            className="action-btn"
            onClick={() => setShowQuayBridge((prev) => !prev)}
          >
            {showQuayBridge ? "Hide Quay Bridge" : "Show Quay Bridge"}
          </Button>
          <Button
            icon={<ReloadOutlined className={isReloading ? "spin" : ""} />}
            className="action-btn"
            onClick={handleReload}
          >
            Reload
          </Button>
        </div>
      </div>
      {/* Title + Export target wrapper */}
      <div
        ref={exportRef}
        className={`export-target ${isFullscreen ? "fullscreen-mode" : ""}`}
      >
        {/* Zoom toolbar (draggable) - only show when fullscreen, render on top */}
        {isFullscreen && renderZoomToolbar(true)}
        <div className="berthing-title">
          <div className="berthing-title_title">
            BERTHING SCHEDULE IN WEEK 10
          </div>
        </div>
        {/* Schedule */}
        <Content className="berthing-content">
          <Row gutter={12} className="week-row">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                flex: "0 0 7%",
                borderRight: "1px solid #d9d9d9",
                width: 8,
              }}
            >
              <div style={{ fontWeight: 700 }} className="day-name">
                WEEK
              </div>
              <div className="day-date">10 of 2025</div>
            </div>
            {weekData.map((day, index) => (
              <Col key={index} className="day-column">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    justifyContent: "center",
                  }}
                >
                  <div className="day-name">{day.day}</div>
                  <div className="day-date">{day.date}</div>
                </div>
                <div className="hour-grid">
                  {[...Array(12)].map((_, i) => (
                    <span key={i} className="hour">
                      {i * 2}
                    </span>
                  ))}
                </div>
              </Col>
            ))}
          </Row>
        </Content>
        {/* Grid */}
        <Content className="berthing-grid">
          <div
            className="zoom-container"
            style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
          >
            <Row className="grid-container">
              <Col span={2} className="time-column">
                <div style={{ flexDirection: "column" }} className="">
                  {timeGroups.map((group, index) => (
                    <div key={index} className="time-group">
                      <div>
                        {Array.from({ length: group.dots }).map((_, i) => (
                          <div key={i} className="dot"></div>
                        ))}
                      </div>
                      <div className="time-text">
                        {group.label.split("").map((char, index) => (
                          <span key={index}>{char}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Number */}
                <div style={{ flexDirection: "column" }} className="">
                  {timeSlots.map((time, index) => (
                    <div key={index} className="time-slot">
                      <div className="dot"></div>
                      <div style={{ fontSize: 10 }} className="time-text">
                        {time}
                      </div>
                    </div>
                  ))}
                </div>
              </Col>
              {/* Grid */}
              <Col
                span={22}
                flex="auto"
                className={`grid ${showQuayBridge ? "with-quay-bridge" : ""}`}
              >
                {Array.from({ length: rows * 1000 }).map((_, index) => (
                  <div key={index} className="grid-cell" />
                ))}
              </Col>
            </Row>
            {/* Ship */}
            {ships.map((ship, index) => {
              const savedOffset = shipDragOffsets[index] || { x: 0, y: 0 };
              const initialPosition = {
                x: ship.position.left,
                y: ship.position.top,
              };

              return (
                <Draggable
                  key={index}
                  defaultPosition={savedOffset}
                  handle=".ship-drag-handle-top, .ship-drag-handle-bottom, .ship-drag-handle-left, .ship-drag-handle-right"
                  onDrag={(e, data) => {
                    // Update ref for tracking, but don't update state to avoid re-render
                    shipDragRefs.current[index] = { x: data.x, y: data.y };
                  }}
                  onStop={(e, data) => {
                    shipDragRefs.current[index] = { x: data.x, y: data.y };
                    setShipDragOffsets((prev) => ({
                      ...prev,
                      [index]: { x: data.x, y: data.y },
                    }));
                  }}
                  bounds=".zoom-container"
                >
                  <div
                    style={{
                      position: "absolute",
                      left: initialPosition.x,
                      top: initialPosition.y,
                    }}
                    className="ship-draggable-wrapper"
                  >
                    <ShipBlock
                      name={ship.name}
                      vessel={ship.vessel}
                      code={ship.code}
                      time={ship.time}
                      side={ship.side}
                      size={ship.size}
                      rotate={ship.rotate}
                      position={{ left: 0, top: 0 }}
                      altColor={!showVesselOperatorColor}
                      reloading={isReloading}
                      onVesselClick={(e) => {
                        e.stopPropagation();
                        setSelectedShipIndex(index);
                        setIsShipModalOpen(true);
                      }}
                      onCodeClick={(e) => {
                        e.stopPropagation();
                        setSelectedShipDetailIndex(index);
                        setIsShipDetailModalOpen(true);
                      }}
                    />
                  </div>
                </Draggable>
              );
            })}
          </div>
        </Content>
        <div style={{ marginTop: 20 }}>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={11.5}
            columnFlex={1}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
            }}
            showActionButtons={false}
          />
        </div>
      </div>
      {/* Export Image Modal */}
      <Modal
        open={isExportImageModalOpen}
        onCancel={() => setIsExportImageModalOpen(false)}
        footer={null}
        className="export-image-modal"
        centered
      >
        <div className="export-image-modal-content">
          <h2 className="export-image-title">Xuất hình ảnh</h2>
          <p className="export-image-question">Chọn phương thức ?</p>
          <div className="export-image-buttons">
            <Button
              className="export-btn export-btn-close"
              onClick={() => setIsExportImageModalOpen(false)}
            >
              ĐÓNG!
            </Button>
            <Button
              className="export-btn export-btn-split"
              onClick={() => {
                exportImage("multi");
              }}
            >
              CHIA NHIỀU HÀNG
            </Button>
            <Button
              className="export-btn export-btn-single"
              onClick={() => {
                exportImage("single");
              }}
            >
              TRÊN MỘT HÀNG
            </Button>
          </div>
        </div>
      </Modal>
      {/* Export Loading Overlay */}
      {isExporting && (
        <div className="export-loading-overlay">
          <Spin size="large" tip="Đang xuất hình ảnh..." />
          <div className="export-loading-text">Đang xuất hình ảnh...</div>
        </div>
      )}
      {/* Loading Overlay for Reload and Filter */}
      {isLoading && (
        <div className="reload-loading-overlay">
          <Spin size="large" />
        </div>
      )}
      {/* Ship Information Modal */}
      <Modal
        open={isShipModalOpen}
        onCancel={() => {
          setIsShipModalOpen(false);
          setSelectedShipIndex(null);
        }}
        footer={null}
        className="ship-info-modal"
        closeIcon={<CloseOutlined />}
        width={400}
      >
        {selectedShipIndex !== null && ships[selectedShipIndex] && (
          <div className="ship-info-modal-content">
            <div className="ship-info-header">
              <h2 className="ship-info-title">
                Xác nhận cập nhật thông tin tàu
              </h2>
              <div className="ship-info-vessel-name">
                {ships[selectedShipIndex].vessel} (
                {ships[selectedShipIndex].code})
              </div>
            </div>
            <div className="ship-info-fields">
              <div className="ship-info-field">
                <div className="ship-info-field-label">
                  <CalendarOutlined className="ship-info-icon" />
                  <span>CHỌN THỜI GIAN ETB</span>
                </div>
                <DatePicker
                  showTime
                  format="HH:mm DD/MM/YYYY"
                  className="ship-info-datepicker"
                  value={
                    (ships[selectedShipIndex] as any)?.shipData?.ETB
                      ? dayjs((ships[selectedShipIndex] as any).shipData.ETB)
                      : null
                  }
                />
              </div>
              <div className="ship-info-divider" />
              <div className="ship-info-field">
                <div className="ship-info-field-label">
                  <CalendarOutlined className="ship-info-icon" />
                  <span>CHỌN THỜI GIAN ETD</span>
                </div>
                <DatePicker
                  showTime
                  format="HH:mm DD/MM/YYYY"
                  className="ship-info-datepicker"
                  value={
                    (ships[selectedShipIndex] as any)?.shipData?.ETD
                      ? dayjs((ships[selectedShipIndex] as any).shipData.ETD)
                      : null
                  }
                />
              </div>
              <div className="ship-info-divider" />
              <div className="ship-info-field">
                <div className="ship-info-field-label">
                  <UnorderedListOutlined className="ship-info-icon" />
                  <span>VỊ TRÍ CẬP CẦU</span>
                </div>
                <InputNumber
                  className="ship-info-input"
                  value={
                    (ships[selectedShipIndex] as any)?.shipData?.FromMeter ||
                    null
                  }
                  min={0}
                />
              </div>
            </div>
            <div className="ship-info-actions">
              <Button
                type="primary"
                icon={<CheckOutlined />}
                className="ship-info-confirm-btn"
                onClick={() => {
                  setIsShipModalOpen(false);
                  setSelectedShipIndex(null);
                }}
              >
                Xác nhận
              </Button>
            </div>
          </div>
        )}
      </Modal>
      {/* Ship Detail Sidebar */}
      {isShipDetailModalOpen && (
        <div className="ship-detail-sidebar">
          <div className="ship-detail-sidebar-header">
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={() => {
                setIsShipDetailModalOpen(false);
                setSelectedShipDetailIndex(null);
              }}
              className="ship-detail-close-btn"
            />
          </div>
          <div className="ship-detail-sidebar-content">
            {selectedShipDetailIndex !== null &&
              ships[selectedShipDetailIndex] && (
                <div className="ship-detail-content">
                  <div className="ship-detail-sections">
                    {/* DETAILS Section */}
                    <div className="ship-detail-section">
                      <h3 className="ship-detail-section-title">DETAILS</h3>
                      <div className="ship-detail-grid">
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Vessel Name:
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.VesselName ||
                              ships[selectedShipDetailIndex].vessel}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Service Lane:
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.LaneCode || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Vessel Code / Voyage:
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.VesselCode ||
                              ships[selectedShipDetailIndex].code}
                            /
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.VesselImVoy || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            ImVoy / ExVoy:
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.VesselImVoy || "-"}
                            /
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.VesselExVoy || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Vessel Owner:
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.OperationCode || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">CallSign:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.CallSign || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">IMO:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.IMO || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">DWT:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.DWT
                              ? (
                                  ships[selectedShipDetailIndex] as any
                                ).shipData.DWT.toLocaleString()
                              : "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">GRT:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.GRT
                              ? (
                                  ships[selectedShipDetailIndex] as any
                                ).shipData.GRT.toLocaleString()
                              : "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">Max TEU:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.MaxTEU || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">LOA(m):</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.nLoa || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">Depth(m):</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.Depth || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Fore draft(m):
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.MonNuocMui || "-"}
                            /
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.MonNuocMuiRoi || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Aft draft(m):
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.MonNuocLai || "-"}
                            /
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.MonNuocLaiRoi || "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">Status:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.VesselStatus === "0"
                              ? "Planning"
                              : "-"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* VOLUME Section */}
                    <div className="ship-detail-section">
                      <h3 className="ship-detail-section-title">VOLUME</h3>
                      <div className="ship-detail-grid">
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">Discharge:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.SLXEP
                              ? (
                                  ships[selectedShipDetailIndex] as any
                                ).shipData.SLXEP.toLocaleString()
                              : "0"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">Loading:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.SLDO
                              ? (
                                  ships[selectedShipDetailIndex] as any
                                ).shipData.SLDO.toLocaleString()
                              : "0"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">Total:</span>
                          <span className="ship-detail-value">
                            {(() => {
                              const shipData = (
                                ships[selectedShipDetailIndex] as any
                              )?.shipData;
                              const total =
                                (shipData?.SLXEP || 0) + (shipData?.SLDO || 0);
                              return total.toLocaleString();
                            })()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ROTATION Section */}
                    <div className="ship-detail-section">
                      <h3 className="ship-detail-section-title">ROTATION</h3>
                      <div className="ship-detail-item">
                        <span className="ship-detail-value">
                          {(ships[selectedShipDetailIndex] as any)?.shipData
                            ?.LPortCode || "-"}
                        </span>
                      </div>
                    </div>

                    {/* ESTIMATE Section */}
                    <div className="ship-detail-section">
                      <h3 className="ship-detail-section-title">ESTIMATE</h3>
                      <div className="ship-detail-grid">
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Estimate Time Berth (ETB):
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.ETB
                              ? formatDateTime(
                                  (ships[selectedShipDetailIndex] as any)
                                    .shipData.ETB
                                )
                              : "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Estimate Time Depart (ETD):
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.ETD
                              ? formatDateTime(
                                  (ships[selectedShipDetailIndex] as any)
                                    .shipData.ETD
                                )
                              : "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Full Speed ETA:
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.FullSpeedETA
                              ? formatDateTime(
                                  (ships[selectedShipDetailIndex] as any)
                                    .shipData.FullSpeedETA
                                )
                              : "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">Delay:</span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.Delay !== null &&
                            (ships[selectedShipDetailIndex] as any)?.shipData
                              ?.Delay !== undefined
                              ? (ships[selectedShipDetailIndex] as any).shipData
                                  .Delay
                              : "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Estimated Productivity:
                          </span>
                          <span className="ship-detail-value">
                            {(() => {
                              const shipData = (
                                ships[selectedShipDetailIndex] as any
                              )?.shipData;
                              const total =
                                (shipData?.SLXEP || 0) + (shipData?.SLDO || 0);
                              const productivity =
                                calculateEstimatedProductivity(
                                  shipData?.ETB,
                                  shipData?.ETD,
                                  total
                                );
                              return productivity !== null
                                ? productivity.toFixed(2)
                                : "-";
                            })()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ACTUAL Section */}
                    <div className="ship-detail-section">
                      <h3 className="ship-detail-section-title">ACTUAL</h3>
                      <div className="ship-detail-grid">
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Actual Time Berth (ATB):
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.ATB
                              ? formatDateTime(
                                  (ships[selectedShipDetailIndex] as any)
                                    .shipData.ATB
                                )
                              : "-"}
                          </span>
                        </div>
                        <div className="ship-detail-item">
                          <span className="ship-detail-label">
                            Actual Time Depart (ATD):
                          </span>
                          <span className="ship-detail-value">
                            {(ships[selectedShipDetailIndex] as any)?.shipData
                              ?.ATD
                              ? formatDateTime(
                                  (ships[selectedShipDetailIndex] as any)
                                    .shipData.ATD
                                )
                              : "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visual Block */}
                  <div className="ship-detail-visual-block">
                    <div className="ship-detail-visual-content">
                      <div className="ship-detail-visual-name">
                        {(ships[selectedShipDetailIndex] as any)?.shipData
                          ?.OperationCode ||
                          ships[selectedShipDetailIndex].code}
                        -
                        {(ships[selectedShipDetailIndex] as any)?.shipData
                          ?.LaneCode || "-"}
                      </div>
                      <div className="ship-detail-visual-vessel">
                        {(ships[selectedShipDetailIndex] as any)?.shipData
                          ?.VesselName || ships[selectedShipDetailIndex].vessel}
                      </div>
                      <div className="ship-detail-visual-side">
                        {ships[selectedShipDetailIndex].side}
                      </div>
                    </div>
                  </div>
                </div>
              )}
          </div>
        </div>
      )}
    </>
  );
};

export default BerthingHeader;
