/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  createPrePlanning,
  deletePrePlanning,
  getBlNo,
  getBlockName,
  getBlockPreplan,
  getColorBlock,
  getDistinctFpod,
  getDistinctLaneCode,
  getDistinctOpr,
  getDistinctPod,
  getLayoutPrePlanning,
  getLockField,
  getPreBlockSetupSeq,
  getPreBlockVessel,
  getSoundGrade,
  getStatistic,
  getVesselCode,
  updatePrePlanning,
} from "@/services/yard/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Modal, Row, Segmented, Spin, Switch } from "antd";
import ColorPicker, { Color } from "antd/lib/color-picker";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLineChart } from "react-icons/ai";
import { FaSortAmountDown } from "react-icons/fa";
import { GrView } from "react-icons/gr";
import { RiArrowGoBackFill } from "react-icons/ri";
import { toast } from "react-toastify";
import ChooseBarge, { SelectBarge } from "./chooseBarge";
import "./index.scss";

export interface BlockPreplanView {
  seq: number; // Thứ tự
  block: string; // Block
  cBay: string; // Bay
  cRow: string; // Row
  color: string; // Màu
  size: string; // Kích cỡ
  hcCHK: string;
  type: string;
  fullEmpty: string;
  shipID: string;
  cargoType: string;
  blNo: string; // Số vận đơn
  ctnCondition: string;
  ptnrCode: string;
  slotStacking: string;
  planed: string;
}

export interface LayoutData {
  idHno: string;
  idVno: string;
  block: string;
  bno2: string;
  bno4: string;
  ndx: string;
  rno: string;
}

export interface Sequence {
  cBay: string;
  seq: number;
}

interface FormValues {
  shipCD: string;
  status: string;
  size: string;
}

const MainScreen: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("MainScreen");
  const [form] = Form.useForm();
  const [formBlockPre] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const gridRefSequence = useRef<AgGridReact>(null);
  const gridRefBlockPreplan = useRef<AgGridReact>(null);
  const [color, setColor] = useState<Color>(); // Màu mặc định
  const [isDeleteMode, setIsDeleteMode] = useState(false); // State for delete mode
  const [isOverallLoading, setIsOverallLoading] = useState(false);
  //! Function to toggle between delete and add modes
  const toggleDeleteMode = () => {
    setIsDeleteMode((prev) => !prev);
    toast.info(
      isDeleteMode ? mes("switchToAddMode") : mes("switchToDeleteMode")
    );
  };

  //! Tính toán màu nền từ giá trị của ColorPicker
  const bgColor = useMemo<string>(
    () =>
      typeof color === "string" ? color : color?.toHexString() || "#ffffff",
    [color]
  );

  //! CSS cho nút
  const imgStyle: React.CSSProperties = {
    backgroundColor: bgColor,
    borderRadius: "4px",
  };

  //! New styles for delete button with dynamic class
  const deleteButtonStyle: React.CSSProperties = {
    cursor: "pointer",
    scale: "1.2",
    marginRight: 5,
    backgroundColor: "white",
    borderRadius: "50%",
    padding: 0,
  };

  const [isModalVisibleSetupSEQ, setIsModalVisibleSetupSEQ] = useState(false); // Hiển thị Modal SetupSEQ
  useState(false); // Hiển thị Modal Chọn Sà lan
  const [size, setSize] = useState<"20" | "40" | "45" | "48">("20");
  const [isOverlayVisible, setIsOverlayVisible] = useState(false); // Trạng thái hiển thị overlay
  const [vesselCode, setVesselCode] = useState("");
  const [vessel, setVessel] = useState<any[]>([]);
  const [distinctPod, setDistinctPod] = useState<any[]>([]);
  const [distinctFpod, setDistinctFpod] = useState<any[]>([]);
  const [distinctOpr, setDistinctOpr] = useState<any[]>([]);
  const [distinctLaneCode, setDistinctLaneCode] = useState<any[]>([]);
  const [soundGrade, setSoundGrade] = useState<any[]>([]);
  const [rowDataBlockPreplan, setRowDataBlockPreplan] = useState<
    BlockPreplanView[]
  >([]);
  const [rowDataSequence, setRowDataSequence] = useState<Sequence[]>([]);
  const [vesselBlockPreplanSelect, setVesselBlockPreplanSelect] = useState<
    any[]
  >([]);
  const [vesselBlockPreplan, setVesselBlockPreplan] = useState("");
  const [classBlockPreplan, setClassBlockPreplan] = useState("");
  const [feStatus, setFeStatus] = useState<"F" | "E" | "*">("F");
  const [bargeCD, setBargeCD] = useState("");
  const [bargeYear, setBargeYear] = useState("");
  const [bargeVoy, setBargeVoy] = useState("");
  const [blNo, setBlNo] = useState<any[]>([]);
  const [lockField, setLockField] = useState<any>({});
  const [YP_HNO, setYpHno] = useState<LayoutData[]>([]); //bay
  const [YP_VNO, setYpVno] = useState<LayoutData[]>([]); // row
  const [bno4, setBno4] = useState<LayoutData[]>([]); //bay cont40
  const [blockNameMain, setBlockNameMain] = useState<string[]>([]); // Danh sách tên block
  const [YP_PREPLAN, setYP_PREPLAN] = useState<{ [key: string]: any[] }>();
  const [initialYP_PREPLAN, setInitialYP_PREPLAN] = useState<object>();
  const [loadedBlocks, setLoadedBlocks] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false); // Trạng thái lưu
  const [isPickingColor, setIsPickingColor] = useState(false);

  const fetBlockName = async () => {
    try {
      const response = await getBlockName();
      const blockData = response.data;
      setBlockNameMain(blockData);
      fetchLayout(blockData);
    } catch (error: any) {
      console.error("Lỗi khi tải dữ liệu cho block A3:", error);
    }
  };

  const fetchColorBlock = async () => {
    try {
      setIsOverallLoading(true);
      const response = await getColorBlock();
      const blockData = response.data;
      setYP_PREPLAN(blockData);
      setInitialYP_PREPLAN(blockData);
      fetchSelection(bargeCD, bargeYear, bargeVoy, vesselCode);
      fetBlockName();
    } catch (error: any) {
      console.error("Lỗi khi tải dữ liệu cho block :", error);
    }
  };

  // Hàm fetch layout từ API với loading từng block
  const fetchLayout = async (blockNameMain: string[]) => {
    try {
      // Khởi tạo trạng thái loading cho tất cả các block
      const initialLoadingState: { [key: string]: boolean } = {};
      blockNameMain.forEach((block) => {
        initialLoadingState[block] = true;
      });

      // Sử dụng Set để theo dõi các block đã được xử lý
      const processedBlocks = new Set<string>();

      // Xử lý các block một cách tuần tự để tránh gọi API đồng thời
      for (let i = 0; i < blockNameMain.length; i++) {
        const blockName = blockNameMain[i];

        // Bỏ qua nếu block đã được xử lý
        if (processedBlocks.has(blockName)) {
          console.log(`Block ${blockName} đã được xử lý trước đó, bỏ qua...`);
          continue;
        }

        // Đánh dấu block này đã được xử lý
        processedBlocks.add(blockName);

        try {
          // Gọi API lấy dữ liệu cho block
          const response = await getLayoutPrePlanning(blockName);

          // Kiểm tra dữ liệu trả về
          if (response && response.data) {
            const blockData = response.data;
            const hnoData = blockData.ypHnoBno2;
            const vnoData = blockData.ypVno;
            const bno4Data = blockData.ypHnoBno4;
            // Sử dụng callback để đảm bảo cập nhật dựa trên state mới nhất
            setYpHno((prevHno) => {
              // Lọc ra các dữ liệu không thuộc block hiện tại
              const filteredData = prevHno.filter(
                (item) => item.block !== blockName
              );
              return [...filteredData, ...hnoData];
            });

            setYpVno((prevVno) => {
              // Lọc ra các dữ liệu không thuộc block hiện tại
              const filteredData = prevVno.filter(
                (item) => item.block !== blockName
              );
              return [...filteredData, ...vnoData];
            });

            setBno4((prevBno4) => {
              // Lọc ra các dữ liệu không thuộc block hiện tại
              const filteredData = prevBno4.filter(
                (item) => item.block !== blockName
              );
              return [...filteredData, ...bno4Data];
            });

            // Đánh dấu block này đã tải xong ngay lập tức sau khi cập nhật dữ liệu
            // để giao diện hiển thị ngay mà không đợi các block khác
            setLoadedBlocks((prev) => {
              if (prev.length >= 1) setIsOverallLoading(false);
              return [...prev, blockName];
            });

            // console.log(`Block ${blockName} đã tải xong thành công!`);

            // Không cần delay, để mỗi block hiển thị ngay khi sẵn sàng
          } else {
            console.log(`Không có dữ liệu cho block ${blockName}`);
          }
        } catch (error: any) {
          console.error(`Lỗi khi tải dữ liệu cho block ${blockName}:`, error);
        }
      }

      // console.log("Tất cả các block đã được tải xong");
    } catch (error: any) {
      toast.error(error.response?.message || "Lỗi khi tải dữ liệu layout");
      console.error("Lỗi trong fetchLayout:", error);
    }
  };
  //! Hàm fetch dữ liệu tùy chọn từ các API
  const fetchSelection = useCallback(
    async (
      bargeCD: string,
      bargeYear: string,
      bargeVoy: string,
      vesselCode?: string
    ) => {
      try {
        // Lấy cấu hình khóa trường
        const resLock = await getLockField();
        setLockField(resLock.data);
        // Lấy danh sách tàu
        const resVessel = await getVesselCode();
        setVessel(resVessel.data);

        // Lấy danh sách cảng đích
        const resPod = await getDistinctPod(vesselCode);
        setDistinctPod(resPod.data);

        // Lấy danh sách cảng đích cuối cùng
        const resFpod = await getDistinctFpod(vesselCode);
        setDistinctFpod(resFpod.data);

        // Lấy danh sách nhà khai thác
        const resOpr = await getDistinctOpr(vesselCode);
        setDistinctOpr(resOpr.data);

        // Lấy danh sách mã làn
        const resLaneCode = await getDistinctLaneCode();
        setDistinctLaneCode(resLaneCode.data);

        // Lấy danh sách cấp âm thanh
        const resSoundGrade = await getSoundGrade();
        setSoundGrade(resSoundGrade.data);

        // Lấy danh sách tàu cho block preplan
        const resVesselBlockPreplan = await getPreBlockVessel();
        setVesselBlockPreplanSelect(resVesselBlockPreplan.data);

        // Lấy danh sách vận đơn
        const resBlNo = await getBlNo(bargeCD, bargeYear, bargeVoy);
        setBlNo(resBlNo.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  //! Hàm lấy dữ liệu block preplan
  const fetchDataBlockPreView = useCallback(
    async (shipCd?: string, cntrClass?: string) => {
      try {
        const resBlockPreplan = await getBlockPreplan(shipCd, cntrClass);
        setRowDataBlockPreplan(resBlockPreplan.data.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [feStatus]
  );

  //! Hàm lấy dữ liệu thống kê
  const fetchDataStatistic = useCallback(
    async (shipCD: string, status: string, size: string) => {
      try {
        const resBlockPreplan = await getStatistic(shipCD, status, size);
        setRowDataBlockPreplan(resBlockPreplan.data);
        return resBlockPreplan.data;
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  useEffect(() => {
    fetchColorBlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //! Xử lý khi submit form
  const onFinish = async (values: FormValues) => {
    if (isOverlayVisible === true) {
      // Nếu đang ở màn hình overlay, gọi API block preplan
      fetchDataBlockPreView(vesselBlockPreplan, classBlockPreplan);
    } else {
      try {
        // Nếu đang ở màn hình chính, gọi API thống kê
        const result = await fetchDataStatistic(values.shipCD, feStatus, size);
        form.setFieldsValue({ qty: result });
      } catch (error) {
        console.error("Failed to fetch statistic:", error);
      }
    }
  };

  //! Xử lý khi chọn hàng trong bảng
  const onRowSelect = async () => {
    const selectedRows = gridRefBlockPreplan.current?.api.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) {
      toast.warning("No row selected.");
      return;
    }

    const rowData = selectedRows[0];
    const block = rowData.block;
    const cbay = rowData.cbay;
    const seq = rowData.seq;

    try {
      // Gọi API lấy dữ liệu thứ tự setup
      const responseShipSchedule = await getPreBlockSetupSeq(block, cbay, seq);
      setRowDataSequence(responseShipSchedule.data);
    } catch (error: any) {
      console.error("Error fetching ship schedule:", error);
      toast.error("Unable to fetch ship schedule data.");
    }
  };

  const [columnDefsBlockPreplan] = useState<ColDef[]>([
    { field: "seq", headerName: t("seq"), editable: false },
    { field: "block", headerName: t("block"), editable: false },
    { field: "cbay", headerName: t("cBay"), editable: false },
    { field: "crow", headerName: t("cRow"), editable: false },
    {
      headerName: t("color"),
      field: "color",
      editable: false,
      cellRenderer: (params: { value: string }) => {
        const color = params.value;
        const validHex = /^([0-9A-Fa-f]{6})$/;
        if (!validHex.test(color)) return color;
        return (
          <div
            style={{
              backgroundColor: `#${color}`,
              color: "white",
              height: "100%",
              display: "flex",
              width: "100%",
              alignItems: "center",
              justifyContent: "center",
            }}
          ></div>
        );
      },
    },
    { field: "sz", headerName: t("size"), editable: false },
    { field: "hcChk", headerName: t("hcCHK"), editable: false },
    { field: "tp", headerName: t("type"), editable: false },
    { field: "fe", headerName: t("fullEmpty"), editable: false },
    { field: "shipID", headerName: t("shipID"), editable: false }, //
    { field: "cargoType", headerName: t("cargoType"), editable: false },
    { field: "blNo", headerName: t("blNo"), editable: false },
    { field: "cntrCond", headerName: t("ctnCondition"), editable: false },
    { field: "ptnrCode", headerName: t("ptnrCode"), editable: false },
    { field: "slotStacking", headerName: t("slotStacking"), editable: false },
    { field: "planed", headerName: t("planed"), editable: false },
  ]);

  const [columnDefsSequence] = useState<ColDef[]>([
    { field: "cbay", headerName: t("cBay"), editable: false },
    { field: "equSeq", headerName: t("seq"), editable: false },
  ]);

  // const onChangeRadio = (e: RadioChangeEvent) => {
  //     setValue(e.target.value);
  // };

  const onChange = (checked: boolean) => {
    console.log(`switch to ${checked}`);
  };

  //! Modal Setup SEQ
  const showModalSetupSEQ = useCallback(() => {
    setIsModalVisibleSetupSEQ(true);
  }, []);

  const handleModalCancelSetupSEQ = useCallback(() => {
    // Xử lý khi nhấn Cancel trên Modal
    setIsModalVisibleSetupSEQ(false); // Đóng modal
  }, []);

  //! Select Barge
  const handleSelectShip = (selectedShip: SelectBarge) => {
    if (selectedShip && selectedShip.shipCD) {
      // form.setFieldsValue({ shipKey: selectedShip.shipCD });
      setBargeCD(selectedShip.shipCD);
      setBargeYear(selectedShip.shipYear);
      setBargeVoy(selectedShip.shipVoy);
    } else {
      toast.warning(mes("warning.selectShipFirst"));
    }
  };

  const [isDragging, setIsDragging] = useState(false);
  const [selectionArea, setSelectionArea] = useState<{
    blockName: string | null;
    startRow: string | null;
    endRow: string | null;
    startTier: string | null;
    endTier: string | null;
  }>({
    blockName: null,
    startRow: null,
    endRow: null,
    startTier: null,
    endTier: null,
  });
  const renderBlock = (blockName: any) => {
    // Kiểm tra xem block này đã tải xong chưa
    if (!loadedBlocks.includes(blockName)) {
      // Hiển thị trạng thái loading nếu block chưa tải xong
      return (
        <div
          key={blockName}
          style={{
            margin: "20px 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "200px",
            backgroundColor: "#f5f5f5",
            borderRadius: "8px",
            padding: "20px",
          }}
        >
          <h2>{blockName}</h2>
          <div style={{ marginTop: "20px", textAlign: "center" }}>
            <div
              className="loading-spinner"
              style={{
                borderRadius: "50%",
                width: "40px",
                height: "40px",
                margin: "0 auto",
                fontSize: "10px",
                position: "relative",
                border: "3px solid rgba(93, 201, 239, 0.3)",
                borderTop: "3px solid #5dc9ef",
                animation: "spin 1s linear infinite",
              }}
            ></div>
            <p style={{ marginTop: "15px" }}>
              Đang tải dữ liệu block {blockName}...
            </p>
          </div>
        </div>
      );
    }

    // Lấy dữ liệu liên quan đến block từ YP_HNO và YP_VNO
    // Chọn rows dựa trên size: nếu size khác 20 thì sử dụng rowsBno4, ngược lại sử dụng rows thông thường
    const rows =
      size === "20"
        ? YP_HNO.filter((item) => item.block === blockName)
        : bno4.filter((item) => item.block === blockName);

    const tiers = YP_VNO.filter((item) => item.block === blockName);
    // Sửa lại để lấy dữ liệu từ khóa blockName trong đối tượng YP_PREPLAN
    const preplanData = YP_PREPLAN?.[blockName] || [];

    // Xử lý sự kiện khi bắt đầu kéo chuột trên ô
    const handleMouseDown = (blockName: string, row: string, tier: string) => {
      if (isDeleteMode) {
        // Start area selection for deletion
        setIsDragging(true);
        setSelectionArea({
          blockName,
          startRow: row,
          endRow: row,
          startTier: tier,
          endTier: tier,
        });

        // For single click deletion, handle immediately
        const currentBlockData = [...(YP_PREPLAN?.[blockName] || [])];

        // Find the container at this position
        const containerIndex = currentBlockData.findIndex((item) => {
          return item.cBay === row && item.cRow === tier;
        });

        if (containerIndex !== -1) {
          // Remove the container
          currentBlockData.splice(containerIndex, 1);

          // Update the preplan data with the specific block's updated data
          setYP_PREPLAN((prevState) => ({
            ...prevState,
            [blockName]: currentBlockData,
          }));

          // Show notification
          // toast.success(`Container at ${blockName}-${row}-${tier} removed`);
        }
        return;
      }

      // Kiểm tra nếu màu là trắng (#ffffff) thì hiển thị thông báo và không cho quét
      if (bgColor === "#ffffff") {
        toast.warning("Vui lòng chọn màu để quét vùng chọn!");
        return;
      }

      // Fix: Kiểm tra xem ô hiện tại có container với size không khớp không
      const cellData = preplanData.find((item) => {
        const currentRowField = size === "20" ? row.toString() : row.toString();
        const containerRowField = item.cBay.toString();

        // Check for exact match at the position
        if (containerRowField === currentRowField && item.cRow === tier) {
          return true;
        }

        // Check for size 40 container starting at previous bay when viewing size 20
        if (size === "20" && item.sz === "40") {
          const prevBay = (parseInt(containerRowField) - 1)
            .toString()
            .padStart(2, "0");
          if (prevBay === row && item.cRow === tier) {
            return true;
          }
        }

        // Check for size 20 container when viewing at a position that could be part of a size 40
        if (size !== "20" && item.sz === "20") {
          const nextBay = (parseInt(containerRowField) + 1)
            .toString()
            .padStart(2, "0");
          if (nextBay === row && item.cRow === tier) {
            return true;
          }
        }

        return false;
      });

      // Nếu đã có container với size khác với size hiện tại, không cho phép quét
      if (
        cellData &&
        ((size === "20" && cellData.sz !== "20") ||
          (size !== "20" && cellData.sz !== "40"))
      ) {
        toast.warning(
          `Không thể quét lên container size ${cellData.sz} khi đang chọn size ${size}`
        );
        return;
      }

      // Thiết lập trạng thái bắt đầu kéo
      setIsDragging(true);
      setSelectionArea({
        blockName,
        startRow: row,
        endRow: row,
        startTier: tier,
        endTier: tier,
      });
    };

    // Xử lý sự kiện khi di chuyển chuột trong quá trình kéo
    const handleMouseMove = (blockName: string, row: string, tier: string) => {
      // Nếu không đang kéo hoặc đã chuyển sang block khác thì bỏ qua
      if (!isDragging || selectionArea.blockName !== blockName) return;

      // Cập nhật vùng chọn theo vị trí chuột hiện tại
      setSelectionArea((prev) => ({
        ...prev,
        endRow: row,
        endTier: tier,
      }));
    };

    // Xử lý sự kiện khi thả chuột sau khi kéo xong
    const handleMouseUp = () => {
      // Kiểm tra không phải đang kéo thì bỏ qua
      if (!isDragging) return;

      const { blockName, startRow, endRow, startTier, endTier } = selectionArea;

      if (
        isDeleteMode &&
        blockName &&
        startRow &&
        endRow &&
        startTier &&
        endTier
      ) {
        // Get current block data
        const currentBlockData = [...(YP_PREPLAN?.[blockName] || [])];

        // Find all containers in the selected area
        const containersToRemove = currentBlockData.filter((item) => {
          // Check if container is within the selection area
          const rowInRange =
            parseInt(item.cBay) >= parseInt(startRow) &&
            parseInt(item.cBay) <= parseInt(endRow);
          const tierInRange =
            parseInt(item.cRow) >= parseInt(startTier) &&
            parseInt(item.cRow) <= parseInt(endTier);

          return rowInRange && tierInRange;
        });

        if (containersToRemove.length > 0) {
          // Remove all containers in the selected area
          const updatedBlockData = currentBlockData.filter((item) => {
            // Keep containers NOT in the selection area
            const rowInRange =
              parseInt(item.cBay) >= parseInt(startRow) &&
              parseInt(item.cBay) <= parseInt(endRow);
            const tierInRange =
              parseInt(item.cRow) >= parseInt(startTier) &&
              parseInt(item.cRow) <= parseInt(endTier);

            return !(rowInRange && tierInRange);
          });

          // Update state with filtered data
          setYP_PREPLAN((prevState) => ({
            ...prevState,
            [blockName]: updatedBlockData,
          }));

          // Show notification
          // toast.success(
          //   `Removed ${containersToRemove.length} containers from ${blockName}`
          // );
        }
      } else if (
        !isDeleteMode &&
        blockName &&
        startRow &&
        endRow &&
        startTier &&
        endTier
      ) {
        // Get the existing containers for this block
        const currentBlockData = [...(YP_PREPLAN?.[blockName] || [])];

        // Calculate min/max to handle user dragging in any direction
        const minRow = Math.min(parseInt(startRow), parseInt(endRow));
        const maxRow = Math.max(parseInt(startRow), parseInt(endRow));
        const minTier = Math.min(parseInt(startTier), parseInt(endTier));
        const maxTier = Math.max(parseInt(startTier), parseInt(endTier));

        // Get the current block rows and tiers from YP_HNO and YP_VNO
        const blockRows =
          size === "20"
            ? YP_HNO.filter((item) => item.block === blockName)
            : bno4.filter((item) => item.block === blockName);

        const blockTiers = YP_VNO.filter((item) => item.block === blockName);

        // Create arrays of all row and tier values in the selection
        const selectedRows = blockRows
          .filter((row) => {
            const rowValue =
              size === "20" ? parseInt(row.bno2) : parseInt(row.bno4);
            return rowValue >= minRow && rowValue <= maxRow;
          })
          .map((row) => (size === "20" ? row.bno2 : row.bno4));

        const selectedTiers = blockTiers
          .filter((tier) => {
            const tierValue = parseInt(tier.rno);
            return tierValue >= minTier && tierValue <= maxTier;
          })
          .map((tier) => tier.rno);

        // Track which positions already have containers
        const updatedPositions = new Set();

        // First, update existing containers in the selection area
        for (let i = 0; i < currentBlockData.length; i++) {
          const item = currentBlockData[i];

          // Check if this container is in the selected area
          if (
            selectedRows.includes(item.cBay) &&
            selectedTiers.includes(item.cRow)
          ) {
            // Update the existing container with the new color
            currentBlockData[i] = {
              ...item,
              color: bgColor.substring(1), // Remove # from hex color
            };

            // Mark this position as updated
            updatedPositions.add(`${item.cBay}-${item.cRow}`);
          }
        }

        // Now add new containers for any positions that didn't have existing ones
        selectedRows.forEach((row) => {
          selectedTiers.forEach((tier) => {
            const positionKey = `${row}-${tier}`;
            //check nếu row có trong blockRows và tier có trong blockTiers nếu r.rno === tier thì lấy nInx ra
            // Tìm rowObj từ blockRows nơi rno === row
            const rowObj = blockRows.find(
              (r) => (size === "20" ? r.bno2 : r.bno4) === row
            );

            // Tìm tierObj từ blockTiers nơi rno === tier
            const tierObj = blockTiers.find((t) => t.rno === tier);
            console.log("rowObj", rowObj);
            console.log("tierObj", tierObj);

            // Skip positions that already have containers
            if (!updatedPositions.has(positionKey)) {
              // Create a new container for this position
              currentBlockData.push({
                id: `${blockName}-${row}-${tier}-${Date.now()}-${Math.random()
                  .toString(36)
                  .substring(2, 9)}`,
                bayIndex: rowObj ? rowObj.ndx : "",
                tierIndex: tierObj ? tierObj.ndx : "",
                cBay: row,
                cRow: tier,
                color: bgColor.substring(1),
                sz: size,
              });
            }
          });
        });

        // Update the state with the modified data
        setYP_PREPLAN((prevState) => ({
          ...prevState,
          [blockName]: currentBlockData,
        }));

        // Show success notification
        const newContainersCount =
          selectedRows.length * selectedTiers.length - updatedPositions.size;
        const updatedContainersCount = updatedPositions.size;

        if (newContainersCount > 0 || updatedContainersCount > 0) {
          // toast.success(
          //   `Block ${blockName}: Added ${newContainersCount} new containers, updated ${updatedContainersCount} existing containers`
          // );
        }
      }

      // Reset trạng thái kéo chuột sau khi hoàn thành
      setIsDragging(false);
      setSelectionArea({
        blockName: null,
        startRow: null,
        endRow: null,
        startTier: null,
        endTier: null,
      });
    };

    return (
      <div
        key={blockName}
        style={{ margin: "20px 0", display: "flex", gap: "12px" }}
        onMouseUp={handleMouseUp} // Gắn sự kiện thả chuột
      >
        {/* Tên Block */}
        <div
          style={{
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "10px",
          }}
        >
          <h1>{blockName}</h1>
        </div>

        {/* Container tổng */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* Lưới chính và Trục Y */}
          <div style={{ display: "flex" }}>
            {/* Trục Y (Tier) */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginRight: "5px",
                gap: "2px",
              }}
            >
              {tiers.map((tier, tierIndex) => (
                <div
                  key={`${blockName}-tier-${tierIndex}-${tier.rno}`}
                  style={{
                    height: "40px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                  }}
                >
                  {tier.rno} {/* Số thứ tự của Tier */}
                </div>
              ))}
            </div>

            {/* Lưới chính */}
            <div>
              {/* Lưới (rows x tiers) */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${rows.length}, 40px)`,
                  gridTemplateRows: `repeat(${tiers.length}, 40px)`,
                  gap: "2px",
                }}
              >
                {tiers.map((tier, tierIndex) =>
                  rows.map((row, rowIndex) => {
                    // Tìm dữ liệu color từ YP_PREPLAN cho blockName cụ thể
                    // Sử dụng trường bno4 khi size khác 20, ngược lại sử dụng bno2
                    const cellData = preplanData.find((item) => {
                      const rowField = size === "20" ? row.bno2 : row.bno4;
                      return (
                        (item.cBay === rowField && item.cRow === tier.rno) ||
                        (size === "20"
                          ? (parseInt(item.cBay) - 1)
                              .toString()
                              .padStart(2, "0") === rowField &&
                            item.sz === "40" &&
                            item.cRow === tier.rno
                          : (parseInt(item.cBay) + 1)
                              .toString()
                              .padStart(2, "0") === rowField &&
                            item.sz === "20" &&
                            item.cRow === tier.rno)
                      );
                    });

                    const isSelected =
                      selectionArea.blockName === blockName &&
                      selectionArea.startRow &&
                      selectionArea.endRow &&
                      selectionArea.startTier &&
                      selectionArea.endTier &&
                      // Sử dụng trường phù hợp với size để so sánh
                      parseInt(size === "20" ? row.bno2 : row.bno4) >=
                        parseInt(selectionArea.startRow) &&
                      parseInt(size === "20" ? row.bno2 : row.bno4) <=
                        parseInt(selectionArea.endRow) &&
                      parseInt(tier.rno) >= parseInt(selectionArea.startTier) &&
                      parseInt(tier.rno) <= parseInt(selectionArea.endTier);

                    return (
                      <div
                        key={`${blockName}-cell-${rowIndex}-${tierIndex}-${row.bno2}-${tier.rno}`}
                        className={`grid-cell ${
                          isSelected ? "selected-cell" : ""
                        } ${
                          isDeleteMode && cellData ? "delete-mode-cell" : ""
                        }`}
                        style={{
                          width: "40px",
                          height: "40px",
                          border: "1px solid var(--border-color)",
                          backgroundColor: cellData
                            ? (size === "20" && cellData.sz === "20") ||
                              (size !== "20" && cellData.sz === "40")
                              ? isDeleteMode && isSelected
                                ? "rgba(255, 71, 71, 0.7)" // Highlight with red for delete selection
                                : `#${cellData.color}` // Normal display with color
                              : "rgba(211, 211, 211, 0.5)" // Light gray for non-matching size containers
                            : isSelected
                            ? isDeleteMode
                              ? "rgba(255, 99, 71, 0.3)" // Light red for empty cells in delete mode
                              : "rgba(0, 123, 255, 0.3)" // Blue for regular selection
                            : "",
                          // Thêm overlay hiển thị màu vùng chọn phủ lên ô đã có dữ liệu
                          position: "relative",
                          cursor:
                            isDeleteMode && cellData
                              ? "not-allowed"
                              : "pointer",
                          transition: "all 0.2s ease", // Smooth transition for visual effects
                        }}
                        onMouseDown={() => {
                          if (isPickingColor && cellData && cellData.color) {
                            setColor(`#${cellData.color}` as unknown as Color);
                            setIsPickingColor(false);
                            return;
                          }
                          handleMouseDown(
                            blockName,
                            size === "20" ? row.bno2 : row.bno4,
                            tier.rno
                          );
                        }}
                        onMouseMove={() =>
                          handleMouseMove(
                            blockName,
                            size === "20" ? row.bno2 : row.bno4,
                            tier.rno
                          )
                        } // Kéo qua ô
                      >
                        {isSelected && cellData && (
                          <div
                            style={{
                              position: "absolute",
                              top: 0,
                              left: 0,
                              width: "100%",
                              height: "100%",
                              backgroundColor: isDeleteMode
                                ? "rgba(249, 10, 18, 0.5)" // Red overlay for delete mode
                                : "rgba(0, 123, 255, 0.3)", // Blue overlay for add mode
                              zIndex: 2,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {isDeleteMode && (
                              <div
                                style={{
                                  fontSize: "16px",
                                  fontWeight: "bold",
                                  color: "white",
                                }}
                              >
                                ×
                              </div>
                            )}
                          </div>
                        )}
                        {/* Only show size "20" when current size is not "20", or show other sizes when current size is "20" */}
                        {cellData &&
                          ((size === "20" && cellData.sz !== "20") ||
                            (size !== "20" && cellData.sz === "20")) &&
                          cellData.sz}
                        {/* Hiển thị sz nếu không phải "20" */}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Trục X (Row) nằm dưới */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${rows.length}, 42px)`,
                  marginTop: "5px",
                }}
              >
                {rows.map((row, rowIndex) => (
                  <div
                    key={`${blockName}-row-${rowIndex}-${
                      size === "20" ? row.bno2 : row.bno4
                    }`}
                    style={{
                      width: "40px",
                      height: "20px",
                      textAlign: "center",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {size === "20" ? row.bno2 : row.bno4}{" "}
                    {/* Hiển thị giá trị bno2 hoặc bno4 tùy vào size */}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  //! Function to handle saving changes
  const handleSave = async () => {
    if (!initialYP_PREPLAN || !YP_PREPLAN) {
      toast.error("No data to save");
      return;
    }

    setIsSaving(true);

    try {
      // Arrays to store the containers to be added, updated, or deleted
      const containersToAdd: any[] = [];
      const containersToUpdate: any[] = [];
      const containersToDelete: any[] = [];

      // Get all block names from both objects
      const allBlocks = new Set([
        ...Object.keys(initialYP_PREPLAN),
        ...Object.keys(YP_PREPLAN),
      ]);

      // Process each block
      allBlocks.forEach((blockName) => {
        const initialBlockContainers =
          (initialYP_PREPLAN as any)[blockName] || [];
        const currentBlockContainers = YP_PREPLAN[blockName] || [];

        // Find containers to add or update
        currentBlockContainers.forEach((currentContainer: any) => {
          // Check if this container exists in the initial data
          const initialContainer = initialBlockContainers.find(
            (container: any) => container.id === currentContainer.id
          );

          if (!initialContainer) {
            // Container doesn't exist in initial data - it's new
            containersToAdd.push({
              ...currentContainer,
              blockName,
            });
          } else {
            // Container exists - check if it has changed
            if (
              JSON.stringify(initialContainer) !==
              JSON.stringify(currentContainer)
            ) {
              containersToUpdate.push({
                ...currentContainer,
                blockName,
              });
            }
          }
        });

        // Find containers to delete
        initialBlockContainers.forEach((initialContainer: any) => {
          const stillExists = currentBlockContainers.some(
            (container: any) => container.id === initialContainer.id
          );

          if (!stillExists) {
            // Container existed in initial data but not in current data - it's deleted
            containersToDelete.push({
              ...initialContainer,
              blockName,
            });
          }
        });
      });
      console.log("Containers to Add:", containersToAdd);
      console.log("Containers to Update:", containersToUpdate);
      console.log("Containers to Delete:", containersToDelete);

      // Example: transform containersToAdd to match API payload structure
      const payloadAdd = containersToAdd.map((item) => ({
        block: item.blockName,
        bay: item.bayIndex.toString(),
        row: item.tierIndex.toString(),
        shipCD: form.getFieldValue("shipCD") || "*",
        ptnrCode: form.getFieldValue("oprCD") || "*",
        sz: item.sz,
        hcChk: form.getFieldValue("hcChk") || "NonHC",
        pod: form.getFieldValue("pod") || "*",
        laneCD: form.getFieldValue("laneCode") || "*",
        dmgCond: form.getFieldValue("dmgCond") || "*",
        dispatchMode: "*",
        fe: feStatus || "*",
        owner: "*",
        cntrCond: form.getFieldValue("soundGrade") || "*",
        tp: form.getFieldValue("type") || "*",
        ixCd: form.getFieldValue("classMode") || "*",
        cargoType: form.getFieldValue("cargo") || "*",
        fdest: "*",
        wgtGrp: form.getFieldValue("wgtGrp") || "*",
        fpod: form.getFieldValue("fpod") || "*",
        blNo: form.getFieldValue("blNo") || "*",
        cBay: item.cBay,
        cRow: item.cRow,
        color: item.color,
      }));
      console.log(" payloadAdd ~ payloadAdd:", payloadAdd);
      const updatePayload = containersToUpdate.map((item) => ({
        ypPrePlanId: item.id,
        bay: item.bayIndex,
        row: item.tierIndex,
        shipCD: form.getFieldValue("shipCD") || "*",
        ptnrCode: form.getFieldValue("oprCD") || "*",
        sz: item.sz,
        hcChk: form.getFieldValue("hcChk") || "NonHC",
        pod: form.getFieldValue("pod") || "*",
        laneCD: form.getFieldValue("laneCode") || "*",
        dmgCond: form.getFieldValue("dmgCond") || "*",
        dispatchMode: "*",
        fe: feStatus || "*",
        owner: "*",
        cntrCond: form.getFieldValue("soundGrade") || "*",
        tp: form.getFieldValue("type") || "*",
        ixCd: form.getFieldValue("classMode") || "*",
        cargoType: form.getFieldValue("cargo") || "*",
        fdest: "*",
        wgtGrp: form.getFieldValue("wgtGrp") || "*",
        fpod: form.getFieldValue("fpod") || "*",
        blNo: form.getFieldValue("blNo") || "*",
        cBay: item.cBay,
        cRow: item.cRow,
        color: item.color,
      }));
      const deletePayload = containersToDelete.map((item) => ({
        ypPreplanId: Number(item.id),
      }));

      // Add
      if (payloadAdd.length > 0) {
        try {
          const res = await createPrePlanning(payloadAdd);
          if (res.data) {
            toast.success(`Thêm ${payloadAdd.length} container thành công!`);
          }
        } catch (error: any) {
          toast.error(
            error?.response?.data?.message || "Lỗi khi thêm container"
          );
        }
      }

      // Update
      if (updatePayload.length > 0) {
        try {
          const res = await updatePrePlanning(updatePayload);
          if (res.data) {
            toast.success(
              `Cập nhật ${updatePayload.length} container thành công!`
            );
          }
        } catch (error: any) {
          toast.error(
            error?.response?.data?.message || "Lỗi khi cập nhật container"
          );
        }
      }

      // Delete
      if (deletePayload.length > 0) {
        try {
          const res = await deletePrePlanning(deletePayload);

          if (res.status === 204) {
            toast.success(`Xóa ${deletePayload.length} container thành công!`);
          }
        } catch (error: any) {
          toast.error(
            error?.response?.data?.message || "Lỗi khi xóa container"
          );
        }
      }
      // Update initialYP_PREPLAN to match current state after saving
      setInitialYP_PREPLAN({ ...YP_PREPLAN });
    } catch (error) {
      console.error("Error while saving:", error);
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  //! Disable overflowX on body
  useEffect(() => {
    document.body.classList.add("no-overflow-x");
    return () => {
      document.body.classList.remove("no-overflow-x");
    };
  }, []);

  if (!isClient) {
    return null;
  }
  /* Mode indicator */
  {
    /* <div
          className={`mode-indicator ${
            isDeleteMode ? "delete-mode" : "add-mode"
          }`}
        >
          {isDeleteMode ? "Delete Mode" : "Add Mode"}
        </div> */
  }
  return (
    <div className={`mainScreen-area ${isDeleteMode ? "delete-mode" : ""}`}>
      <div
        style={{
          width: "20%",
          gap: "12px",
          position: "sticky",
          top: 12,
          alignSelf: "flex-start",
          zIndex: 1,
          backgroundColor: "var(--background-color)",
          boxShadow: "0 2px 8px #eaf5fa33",
        }}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <div className="filter-container">
            <div className="setting-form" style={{ padding: "10px 12px" }}>
              <div className="row-action">
                <div className="design-area">
                  <div style={{ padding: "0px", cursor: "pointer" }}>
                    <Form.Item name="profile" style={{ height: 30 }}>
                      <Image
                        quality={100}
                        width={30}
                        height={30}
                        style={{
                          scale: "1.2",
                          backgroundColor: "white",
                          borderRadius: "50%",
                        }}
                        src="/assets/image/action/tsContextHelp.png"
                        alt="help-icon"
                      />
                    </Form.Item>
                  </div>
                  <div style={{ padding: "0px", cursor: "pointer" }}>
                    <Form.Item name="color" style={{ height: 30 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <ColorPicker
                          value={color}
                          onChange={setColor}
                          disabled={isDeleteMode || isPickingColor}
                        >
                          <Image
                            quality={100}
                            width={30}
                            height={30}
                            src="/assets/image/action/tsColor.png"
                            alt="color-icon"
                            style={{
                              ...imgStyle,
                              opacity: isDeleteMode ? 0.5 : 1,
                              scale: "1.2",
                              backgroundColor: "white",
                              padding: 0,
                              borderRadius: "50%",
                              marginRight: 12,
                            }}
                          />
                        </ColorPicker>
                        {color && (
                          <ColorPicker
                            value={color}
                            onChange={setColor}
                            disabled={isDeleteMode || isPickingColor}
                          >
                            <span
                              style={{
                                fontFamily: "monospace",
                                color: "#222",
                                fontWeight: 600,
                                background: "#ffffff",
                                border: `1.1px solid ${
                                  typeof color === "string"
                                    ? `${color}`
                                    : color.toHexString()
                                }`,
                                borderRadius: 4,
                                padding: "2px 8px",
                                fontSize: 15,
                                display: "flex",
                                alignItems: "center",
                                textTransform: "uppercase",
                                gap: 8,
                                cursor:
                                  isDeleteMode || isPickingColor
                                    ? "not-allowed"
                                    : "pointer",
                              }}
                            >
                              <div
                                style={{
                                  width: 15,
                                  height: 15,
                                  borderRadius: "25%",
                                  display: "inline-block",
                                  backgroundColor:
                                    typeof color === "string"
                                      ? `${color}`
                                      : color?.toHexString(),
                                }}
                              ></div>
                              {typeof color === "string"
                                ? `${color}`
                                : color.toHexString()}
                            </span>
                          </ColorPicker>
                        )}
                      </div>
                    </Form.Item>
                  </div>
                  <div
                    className={`${
                      isPickingColor ? "color-picker-animated" : ""
                    }`}
                    style={{ padding: "0px", cursor: "pointer" }}
                  >
                    <Form.Item name="pickColor" style={{ height: 30 }}>
                      <Image
                        quality={100}
                        width={30}
                        height={30}
                        src="/assets/image/action/tsPickColor.png"
                        alt="pick-color"
                        style={{
                          borderRadius: "50%",
                          border: isPickingColor
                            ? "2px solid #5dc9ef"
                            : "2px solid transparent",
                          backgroundColor: "white",
                          scale: "1.2",
                          opacity: isDeleteMode ? 0.4 : 1,
                          cursor: isDeleteMode ? "not-allowed" : "pointer",
                          padding: 0,
                        }}
                        onClick={() =>
                          !isDeleteMode && setIsPickingColor((prev) => !prev)
                        }
                        title="Lấy màu từ ô đã có màu"
                      />
                    </Form.Item>
                  </div>

                  <div
                    style={{ padding: "0px", cursor: "pointer" }}
                    onClick={toggleDeleteMode}
                  >
                    <Form.Item name="delete" style={{ height: 30 }}>
                      <Image
                        quality={100}
                        width={30}
                        height={30}
                        src="/assets/image/action/tsDelete.png"
                        alt="delete-icon"
                        style={deleteButtonStyle}
                        className={isDeleteMode ? "delete-mode-active" : ""}
                        title={
                          isDeleteMode
                            ? "Switch to Add Mode"
                            : "Switch to Delete Mode"
                        }
                      />
                    </Form.Item>
                  </div>
                </div>
              </div>
              <div>
                <ChooseBarge onSelectShip={handleSelectShip} />
              </div>
              <div style={{ width: "100%" }}>
                <Row gutter={12}>
                  <Col span={18}>
                    <Button
                      onClick={() => setIsOverlayVisible(true)}
                      className="btn-query"
                      htmlType="submit"
                      style={{
                        height: "36px",
                        border: "1px solid #b9e7f8",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "#5dc9ef",
                        color: "black",
                        opacity: "1",
                        width: "100%",
                        fontSize: "0.92vw",
                      }}
                    >
                      <GrView size={20} />
                      {t("blockPreplanView")}
                    </Button>
                  </Col>
                  <Col span={6}>
                    <Button
                      onClick={handleSave}
                      loading={isSaving}
                      disabled={isSaving}
                      className="btn-save-pre"
                    >
                      {isSaving ? <Spin /> : "Lưu"}
                    </Button>
                  </Col>
                </Row>
              </div>
            </div>

            <div className="setting-form">
              <h4
                style={{
                  color: "var(--text-color)",
                  backgroundColor: "var(--background-color)",
                }}
              >
                Setting
              </h4>
              <div className="row-group">
                <Form.Item name="shipCD" style={{ width: "50%" }}>
                  <Cselect
                    label={t("vesselCode")}
                    style={{ height: "36px" }}
                    showSearch
                    allowClear
                    options={[
                      { key: "0", value: null, label: "*" },
                      ...vessel.map((vessel, index) => {
                        return {
                          key: `${vessel}-${index}`,
                          value: vessel,
                          label: vessel,
                        };
                      }),
                    ]}
                    onChange={(value) => {
                      setVesselCode(value);
                    }}
                    disabled={Boolean(lockField.isLockVessel)}
                  />
                </Form.Item>
                <Form.Item name="oprCD" style={{ width: "50%" }}>
                  <Cselect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("operator")}`}
                    allowClear
                    options={[
                      { key: "0", value: null, label: "*" },
                      ...distinctOpr.map((opr, index) => {
                        return {
                          key: `${opr}-${index}`,
                          value: opr,
                          label: opr,
                        };
                      }),
                    ]}
                    disabled={Boolean(lockField.isLockOpr)}
                  />
                </Form.Item>
              </div>
              <div className="row-group">
                <Form.Item name="blNo" style={{ width: "50%" }}>
                  <Cselect
                    label={t("blNo")}
                    style={{ height: "36px" }}
                    showSearch
                    allowClear
                    options={[
                      { key: "0", value: null, label: "*" },
                      ...blNo.map((blNo, index) => {
                        return {
                          key: `${blNo}-${index}`,
                          value: blNo,
                          label: blNo,
                        };
                      }),
                    ]}
                    disabled={Boolean(lockField.isLockBl)}
                  />
                </Form.Item>
                <Form.Item name="type" style={{ width: "50%" }}>
                  <Cselect
                    label={t("type")}
                    style={{ height: "36px" }}
                    showSearch
                    options={[
                      { value: "all", label: "*" },
                      { value: "dry", label: t("dry") },
                      { value: "reefer", label: t("reefer") },
                      { value: "openTop", label: t("openTop") },
                      { value: "tank", label: t("tank") },
                      { value: "flatRack", label: t("flatRack") },
                    ]}
                    disabled={Boolean(lockField.isLockType)}
                  />
                </Form.Item>
              </div>
              <div className="row-group">
                <Form.Item name="cargo" style={{ width: "50%" }}>
                  <Cselect
                    label={t("cargo")}
                    style={{ height: "36px" }}
                    showSearch
                    options={[{ value: "all", label: "*" }]}
                    disabled={Boolean(lockField.isLockCargo)}
                  />
                </Form.Item>
                <Form.Item name="classMode" style={{ width: "50%" }}>
                  <CntrClassSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("enterdirection")}`}
                    disabled={Boolean(lockField.isLockClass)}
                  />
                </Form.Item>
              </div>
              <div className="row-group">
                <Form.Item name="status" style={{ width: "50%" }}>
                  <CFESelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("feType")}`}
                    defaultValue="F"
                    onChange={(value: any) => setFeStatus(value)}
                    disabled={Boolean(lockField.isLockFe)}
                  />
                </Form.Item>
                <Form.Item name="wgtGroup" style={{ width: "50%" }}>
                  <Cselect
                    label={t("weightGroup")}
                    style={{ height: "36px" }}
                    showSearch
                    options={[{ value: "all", label: "*" }]}
                    disabled={Boolean(lockField.isLockWgtGrp)}
                  />
                </Form.Item>
              </div>
              <div className="row-group">
                <Form.Item name="pod" style={{ width: "50%" }}>
                  <Cselect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("portOfLoading")}`}
                    allowClear
                    options={[
                      { key: "0", value: null, label: "*" },
                      ...distinctPod.map((pod, index) => {
                        return {
                          key: `${pod}-${index}`,
                          value: pod,
                          label: pod,
                        };
                      }),
                    ]}
                    disabled={Boolean(lockField.isLockPod)}
                  />
                </Form.Item>
                <Form.Item name="fpod" style={{ width: "50%" }}>
                  <Cselect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("destinationPort")}`}
                    allowClear
                    options={[
                      { key: "0", value: null, label: "*" },
                      ...distinctFpod.map((fpod, index) => {
                        return {
                          key: `${fpod}-${index}`,
                          value: fpod,
                          label: fpod,
                        };
                      }),
                    ]}
                    disabled={Boolean(lockField.isLockFpod)}
                  />
                </Form.Item>
              </div>
              <div className="row-group">
                <Form.Item name="laneCode" style={{ width: "50%" }}>
                  <Cselect
                    label={t("laneCode")}
                    style={{ height: "36px" }}
                    showSearch
                    allowClear
                    options={[
                      ...distinctLaneCode.map((laneCode, index) => {
                        return {
                          key: `${laneCode}-${index}`,
                          value: laneCode,
                          label: laneCode,
                        };
                      }),
                    ]}
                    disabled={Boolean(lockField.isLockLaneCode)}
                  />
                </Form.Item>
                <Form.Item name="soundGrade" style={{ width: "50%" }}>
                  <Cselect
                    label={t("soundGrade")}
                    style={{ height: "36px" }}
                    showSearch
                    allowClear
                    options={[
                      ...soundGrade.map((soundGrade, index) => {
                        return {
                          key: `${soundGrade}-${index}`,
                          value: soundGrade,
                          label: soundGrade,
                        };
                      }),
                    ]}
                    disabled={Boolean(lockField.isLockSoundGrade)}
                  />
                </Form.Item>
              </div>
              <div style={{ width: "100%" }}>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    height: "36px",
                    border: "1px solid #b9e7f8",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "#5dc9ef",
                    opacity: "1",
                    width: "100%",
                  }}
                >
                  <AiOutlineLineChart size={20} />
                  {t("statitic")} {/* Statistics */}
                </Button>
              </div>
              <div style={{ width: "100%" }} className="qty-note">
                <Form.Item name="qty">
                  <CInputLabel label={t("qty")} disabled />
                </Form.Item>
                <span>(VESSEL CODE, FE, SIZE, CLASS)</span>
              </div>
            </div>
            <div className="setting-form">
              <h4
                style={{
                  color: "var(--text-color)",
                  backgroundColor: "var(--background-color)",
                }}
              >
                {t("size")}
              </h4>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "22px",
                  justifyContent: "center",
                }}
              >
                <div style={{ width: "max-content" }}>
                  <Form.Item name="size">
                    <Segmented
                      options={[
                        { value: "20", label: "20'" },
                        { value: "40", label: "40'" },
                        { value: "45", label: "45'" },
                        { value: "48", label: "48'" },
                      ]}
                      className="segmented-grid"
                      defaultValue="20"
                      onChange={(size: any) => setSize(size)}
                      disabled={Boolean(lockField.isLockSize)}
                    />
                  </Form.Item>
                </div>

                <div className="hc-switch">
                  <span>HC</span>
                  <Form.Item name="hc">
                    <Switch
                      defaultChecked
                      onChange={onChange}
                      disabled={Boolean(lockField.isLockHcChk)}
                    />
                  </Form.Item>
                </div>
              </div>
            </div>
          </div>
        </Form>
      </div>

      <div style={{ width: "80%", paddingLeft: "100px" }}>
        {/* Thay đổi cách hiển thị block */}
        {/* Hiển thị tất cả các block trong blockNameMain, không phụ thuộc vào blockNames */}
        {blockNameMain.map((blockName) => (
          <React.Fragment key={blockName}>
            {renderBlock(blockName)}
          </React.Fragment>
        ))}
      </div>

      {/* Xem trước kế hoạch block */}
      {isOverlayVisible && (
        <div className="mainScreen-area2">
          <Modal
            title={t("setupSEQ")}
            visible={isModalVisibleSetupSEQ}
            onCancel={handleModalCancelSetupSEQ}
          >
            <AgGridComponent
              rowData={rowDataSequence}
              columnDefs={columnDefsSequence}
              gridRef={gridRefSequence}
              maxRowsVisible={5}
              columnFlex={1}
            />
          </Modal>
          <div className="overlay-header">
            <Button
              onClick={() => setIsOverlayVisible(false)}
              className="btn-query"
              style={{
                height: "36px",
                border: "1px solid #5dc9ef",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#5dc9ef",
                opacity: "1",
              }}
            >
              <RiArrowGoBackFill size={20} />
              {t("back")} {/* Nút Đóng */}
            </Button>

            <Button
              onClick={showModalSetupSEQ}
              className="btn-query"
              htmlType="submit"
              style={{
                height: "36px",
                border: "1px solid #5dc9ef",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#5dc9ef",
                opacity: "1",
              }}
            >
              <FaSortAmountDown size={20} />
              {t("setupSEQ")} {/* Statistics */}
            </Button>
          </div>
          <Form form={formBlockPre} layout="vertical" onFinish={onFinish}>
            <div className="filter2-container">
              <Form.Item name="vesselCode" style={{ width: "50%" }}>
                <Cselect
                  label={t("vesselCode")}
                  style={{ height: "36px" }}
                  showSearch
                  allowClear
                  options={[
                    { key: "0", value: null, label: "*" },
                    ...vesselBlockPreplanSelect.map((vessel, index) => {
                      return {
                        key: `${vessel}-${index}`,
                        value: vessel.shipCD,
                        label: vessel.shipCD,
                      };
                    }),
                  ]}
                  onChange={(value) => {
                    setVesselBlockPreplan(value);
                  }}
                />
              </Form.Item>

              <Form.Item name="classMode" style={{ width: "50%" }}>
                <CntrClassSelect
                  style={{ width: "100%", height: "36px" }}
                  label={`${t("enterdirection")}`}
                  onChange={(value) => {
                    setClassBlockPreplan(value);
                  }}
                />
              </Form.Item>

              <div>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    height: "36px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    opacity: "1",
                    width: "100%",
                  }}
                >
                  <AiOutlineLineChart size={20} />
                  {t("query")} {/* Statistics */}
                </Button>
              </div>
            </div>
          </Form>

          <AgGridComponent
            rowData={rowDataBlockPreplan}
            columnDefs={columnDefsBlockPreplan}
            gridRef={gridRefBlockPreplan}
            maxRowsVisible={12}
            onSelectionChanged={() => {
              onRowSelect();
            }}
          />
        </div>
      )}
      {/* First loading */}
      {isOverallLoading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 150,
            width: "100vw",
            height: "100vh",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
            fontWeight: "bold",
          }}
        >
          <div style={{ scale: 2.0 }} className="">
            <Spin size="large" />
          </div>
        </div>
      )}
    </div>
  );
};

export default MainScreen;
