/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  getBlNo,
  getBlockName,
  getBlockPreplan,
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
} from "@/services/yard/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, Modal, Segmented, Switch } from "antd";
import ColorPicker, { Color } from "antd/lib/color-picker";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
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
  
  // Tính toán màu nền từ giá trị của ColorPicker
  const bgColor = useMemo<string>(
    () =>
      typeof color === "string" ? color : color?.toHexString() || "#ffffff",
    [color]
  );


  // CSS cho nút
  const imgStyle: React.CSSProperties = {
    backgroundColor: bgColor,
    borderRadius: "4px",
    padding: "5px",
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
  const [YP_HNO, setYpHno] = useState<LayoutData[]>([]);
  const [YP_VNO, setYpVno] = useState<LayoutData[]>([]);
 const [blockNameMain , setBlockNameMain] = useState<string[]>([]); // Danh sách tên block

  const [loadedBlocks, setLoadedBlocks] = useState<string[]>([]);

  const fetBlockName = async () => {
    try {
      const response = await getBlockName();
      const blockData = response.data;
      setBlockNameMain(blockData);
      fetchLayout(blockData);
    } catch (error: any) {
      console.error("Lỗi khi tải dữ liệu cho block A3:", error);
    }
  }
  // Hàm fetch layout từ API với loading từng block
  const fetchLayout = async (blockNameMain:string[]) => {
    try {
      // Khởi tạo trạng thái loading cho tất cả các block
      const initialLoadingState: {[key: string]: boolean} = {};
      blockNameMain.forEach(block => {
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
          console.log(`Bắt đầu tải dữ liệu cho block ${blockName}...`);
          
          // Gọi API lấy dữ liệu cho block
          const response = await getLayoutPrePlanning(blockName);
          
          // Kiểm tra dữ liệu trả về
          if (response && response.data) {
            const blockData = response.data;
            console.log(`Xử lý dữ liệu cho block ${blockName}...`);
            const hnoData = blockData.ypHnoBno2;
            const vnoData = blockData.ypVno;
            console.log("Dữ liệu HNO:", hnoData);
            console.log("Dữ liệu VNO:", vnoData);
            
            // Tạo các Set để lưu trữ giá trị đã xử lý
            // const processedBno2Keys = new Set<string>();
            // const processedRnoKeys = new Set<string>();
            
            // // Xử lý dữ liệu HNO và loại bỏ các bản ghi trùng bno2 trong cùng một block
            // const hnoData = blockData
            //   .filter((item: any) => item.bno2)
            //   .filter((item: any) => {
            //     const key = `${item.block}-${item.bno2}`;
            //     if (processedBno2Keys.has(key)) return false;
            //     processedBno2Keys.add(key);
            //     return true;
            //   })
            //   .map((item: any) => ({
            //     idHno: item.idHno,
            //     block: item.block,
            //     bno2: item.bno2,
            //   }));
            
            // // Xử lý dữ liệu VNO và loại bỏ các bản ghi trùng rno trong cùng một block
            // const vnoData = blockData
            //   .filter((item: any) => item.rno)
            //   .filter((item: any) => {
            //     const key = `${item.block}-${item.rno}`;
            //     if (processedRnoKeys.has(key)) return false;
            //     processedRnoKeys.add(key);
            //     return true;
            //   })
            //   .map((item: any) => ({
            //     idVno: item.idVno,
            //     block: item.block,
            //     rno: item.rno,
            //   }));
              
            // Cập nhật state một lần và đánh dấu block đã tải xong
            // Sử dụng callback để đảm bảo cập nhật dựa trên state mới nhất
            setYpHno(prevHno => {
              // Lọc ra các dữ liệu không thuộc block hiện tại
              const filteredData = prevHno.filter(item => item.block !== blockName);
              return [...filteredData, ...hnoData];
            });
            
            setYpVno(prevVno => {
              // Lọc ra các dữ liệu không thuộc block hiện tại
              const filteredData = prevVno.filter(item => item.block !== blockName);
              return [...filteredData, ...vnoData];
            });
            
            // Đánh dấu block này đã tải xong ngay lập tức sau khi cập nhật dữ liệu
            // để giao diện hiển thị ngay mà không đợi các block khác
            setLoadedBlocks(prev => [...prev, blockName]);
            
            console.log(`Block ${blockName} đã tải xong thành công!`);
            
            // Không cần delay, để mỗi block hiển thị ngay khi sẵn sàng
          } else {
            console.log(`Không có dữ liệu cho block ${blockName}`);
          }
        } catch (error: any) {
          console.error(`Lỗi khi tải dữ liệu cho block ${blockName}:`, error);
        }
      }
      
      console.log("Tất cả các block đã được tải xong");
    } catch (error: any) {
      toast.error(error.response?.message || "Lỗi khi tải dữ liệu layout");
      console.error("Lỗi trong fetchLayout:", error);
    }
  };
  // Hàm fetch dữ liệu tùy chọn từ các API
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

  // Hàm lấy dữ liệu block preplan
  const fetchDataBlockPreView = useCallback(
    async (shipCd?: string, cntrClass?: string) => {
      try {
        const resBlockPreplan = await getBlockPreplan(shipCd, cntrClass);
        setRowDataBlockPreplan(resBlockPreplan.data.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  // Hàm lấy dữ liệu thống kê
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
    fetchSelection(bargeCD, bargeYear, bargeVoy, vesselCode);
    fetBlockName();
  }, [
  ]);

  // Xử lý khi submit form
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

  // Xử lý khi chọn hàng trong bảng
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
      cellStyle: (params: { value: string }) => ({
        backgroundColor: "#" + params.value,
        color: "#FFFFFF",
      }),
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

  // Modal Setup SEQ
  const showModalSetupSEQ = useCallback(() => {
    setIsModalVisibleSetupSEQ(true);
  }, []);

  const handleModalCancelSetupSEQ = useCallback(() => {
    // Xử lý khi nhấn Cancel trên Modal
    setIsModalVisibleSetupSEQ(false); // Đóng modal
  }, []);

  // Select Barge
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
 
  const [YP_PREPLAN, setYP_PREPLAN] = useState<any[]>([
    {
      id: "6D805E8E-69FA-4D1B-9143-1B098D14DBF4",
      block: "A3",
      CBAY: "01",
      CROW: "01",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "1EA21DF1-A4E3-4A7F-91DF-84CCAB92DF8B",
      block: "A3",
      CBAY: "01",
      CROW: "02",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "3DF7DA70-53D2-4010-9897-1B276E4850C0",
      block: "A3",
      CBAY: "01",
      CROW: "03",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "5203F098-0FD4-42D4-BD01-F738557A3116",
      block: "A3",
      CBAY: "01",
      CROW: "04",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "C86A73CE-3B95-44E7-8028-4CDDA1360D6B",
      block: "A3",
      CBAY: "01",
      CROW: "05",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "DCE25134-0443-482D-9E9F-F5B359C15282",
      block: "A3",
      CBAY: "03",
      CROW: "01",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "56F4DFA3-448C-4072-B974-B834AAC0EA8D",
      block: "A3",
      CBAY: "03",
      CROW: "02",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "8D91502E-B003-4DDF-A4C9-62EF3CF355A9",
      block: "A3",
      CBAY: "03",
      CROW: "03",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "0C7C00E9-B61A-4C28-A62D-B147F01A0449",
      block: "A3",
      CBAY: "03",
      CROW: "04",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "6D679154-DA2E-4268-BF5C-1B48739BEF53",
      block: "A3",
      CBAY: "03",
      CROW: "05",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "BDC4E928-0FEA-4A4F-B157-DE17731AC737",
      block: "A3",
      CBAY: "05",
      CROW: "01",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "7CF7BAC6-27CA-47C8-B399-144D387B6DEE",
      block: "A3",
      CBAY: "05",
      CROW: "02",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "7800BFD7-D464-4483-B612-FCB6769114BA",
      block: "A3",
      CBAY: "05",
      CROW: "03",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "43E658A3-6C73-4E4B-B1B4-F3A552B4DE7C",
      block: "A3",
      CBAY: "05",
      CROW: "04",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "D566387A-2AD4-4B51-97CF-E162AD2BE728",
      block: "A3",
      CBAY: "05",
      CROW: "05",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "17376EEF-95EC-4790-9D26-9F1485303AD5",
      block: "A3",
      CBAY: "07",
      CROW: "01",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "9314CF8A-32E0-491B-BBB5-6EE8AE88A64C",
      block: "A3",
      CBAY: "07",
      CROW: "02",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "C28B485F-6117-462F-8B80-168F88377988",
      block: "A3",
      CBAY: "07",
      CROW: "03",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "876A5E2A-6D0B-47B8-8625-61F134256F6E",
      block: "A3",
      CBAY: "07",
      CROW: "04",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
    {
      id: "2E72E6A3-44FB-4A42-A785-01350A400AB8",
      block: "A3",
      CBAY: "07",
      CROW: "05",
      COLOR: "#FF80FF80",
      SZ: "20",
    },
  ]);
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
            padding: "20px"
          }}
        >
          <h2>{blockName}</h2>
          <div style={{ marginTop: "20px", textAlign: "center" }}>
            <div className="loading-spinner" style={{ 
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              margin: "0 auto",
              fontSize: "10px",
              position: "relative",
              border: "3px solid rgba(93, 201, 239, 0.3)",
              borderTop: "3px solid #5dc9ef",
              animation: "spin 1s linear infinite"
            }}></div>
            <p style={{ marginTop: "15px" }}>Đang tải dữ liệu block {blockName}...</p>
          </div>
        </div>
      );
    }
    
    // Lấy dữ liệu liên quan đến block từ YP_HNO và YP_VNO
    const rows = YP_HNO.filter((item) => item.block === blockName);
    const tiers = YP_VNO.filter((item) => item.block === blockName); 
    const preplanData = YP_PREPLAN.filter((item) => item.block === blockName);
    
    // Xử lý sự kiện khi bắt đầu kéo chuột trên ô
    const handleMouseDown = (blockName: string, row: string, tier: string) => {
      // Kiểm tra nếu màu là trắng (#ffffff) thì hiển thị thông báo và không cho quét
      if (bgColor === "#ffffff") {
        toast.warning("Vui lòng chọn màu để quét vùng chọn!");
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

      // Kiểm tra lại nếu màu là trắng thì không xử lý
      if (bgColor === "#ffffff") {
        setIsDragging(false);
        setSelectionArea({
          blockName: null,
          startRow: null,
          endRow: null,
          startTier: null,
          endTier: null,
        });
        toast.warning("Vui lòng chọn màu khác trắng để quét vùng chọn!");
        return;
      }

      const { blockName, startRow, endRow, startTier, endTier } = selectionArea;

      if (blockName && startRow && endRow && startTier && endTier) {
        // Lọc các hàng (rows) trong vùng chọn
        const selectedRows = rows
          .filter(
            (row) =>
              row.block === blockName &&
              parseInt(row.bno2) >= parseInt(startRow) &&
              parseInt(row.bno2) <= parseInt(endRow)
          )
          .map((row) => row.bno2);

        // Lọc các cột (tiers) trong vùng chọn
        const selectedTiers = tiers
          .filter(
            (tier) =>
              tier.block === blockName &&
              parseInt(tier.rno) >= parseInt(startTier) &&
              parseInt(tier.rno) <= parseInt(endTier)
          )
          .map((tier) => tier.rno);

        // Lọc bỏ các ô đã tồn tại trong vùng chọn để tránh trùng lặp
        const filteredPreplan = YP_PREPLAN.filter(item => {
          // Kiểm tra ô này có nằm trong vùng đã chọn không
          const isInSelection = 
            item.block === blockName &&
            selectedRows.includes(String(item.CBAY)) && 
            selectedTiers.includes(String(item.CROW));
          
          // Giữ lại các ô KHÔNG nằm trong vùng chọn
          return !isInSelection;
        });

        // Thêm các ô mới với màu đã chọn vào danh sách
        selectedRows.forEach((row) => {
          selectedTiers.forEach((tier) => {
            filteredPreplan.push({
              // Tạo ID ngẫu nhiên để tránh trùng lặp
              id: `${blockName}-${row}-${tier}-${Date.now()}-${Math.random().toString(36).substring(2,9)}`,
              block: blockName,
              CBAY: row,
              CROW: tier,
              COLOR: bgColor, // Màu đã chọn từ ColorPicker
              SZ: size, // Kích thước container từ state
            });
          });
        });

        // Cập nhật danh sách plan với dữ liệu mới
        setYP_PREPLAN(filteredPreplan);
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
                    // Tìm dữ liệu COLOR từ YP_PREPLAN
                    const cellData = preplanData.find(
                      (item) => item.CBAY === row.bno2 && item.CROW === tier.rno
                    );
                    const isSelected =
                      selectionArea.blockName === blockName &&
                      selectionArea.startRow &&
                      selectionArea.endRow &&
                      selectionArea.startTier &&
                      selectionArea.endTier &&
                      parseInt(row.bno2) >= parseInt(selectionArea.startRow) &&
                      parseInt(row.bno2) <= parseInt(selectionArea.endRow) &&
                      parseInt(tier.rno) >= parseInt(selectionArea.startTier) &&
                      parseInt(tier.rno) <= parseInt(selectionArea.endTier);

                    return (
                      <div
                        key={`${blockName}-cell-${rowIndex}-${tierIndex}-${row.bno2}-${tier.rno}`}
                        className={`grid-cell ${
                          isSelected ? "selected-cell" : ""
                        }`}
                        style={{
                          width: "40px",
                          height: "40px",
                          border: "1px solid black",
                          backgroundColor: cellData
                            ? cellData.COLOR
                            : isSelected
                            ? "rgba(0, 123, 255, 0.3)" // Màu vùng quét
                            : "#FFF",
                          // Thêm overlay hiển thị màu vùng chọn phủ lên ô đã có dữ liệu
                          position: "relative"
                        }}
                        onMouseDown={() =>
                          handleMouseDown(blockName, row.bno2, tier.rno)
                        } // Bắt đầu kéo
                        onMouseMove={() =>
                          handleMouseMove(blockName, row.bno2, tier.rno)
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
                              backgroundColor: "rgba(0, 123, 255, 0.3)",
                              zIndex: 2
                            }}
                          ></div>
                        )}
                        {cellData && cellData.SZ !== "20" ? cellData.SZ : ""}{" "}
                        {/* Hiển thị SZ nếu không phải "20" */}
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
                    key={`${blockName}-row-${rowIndex}-${row.bno2}`}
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
                    {row.bno2} {/* Hiển thị giá trị bno2 */}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <>
      <div className="mainScreen-area">
        <div style={{ width: "20%", gap: "12px" }}>
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <div className="filter-container">
              <div className="setting-form" style={{ padding: "10px 12px" }}>
                <div className="row-action">
                  <div className="design-area">
                    <div style={{ padding: "0px" }}>
                      <Form.Item name="profile">
                        <Image
                          quality={100}
                          width={20}
                          height={20}
                          src="/assets/image/action/tsContextHelp.png"
                          alt="qq"
                        />
                      </Form.Item>
                    </div>
                    <div style={{ padding: "0px" }}>
                      <Form.Item name="color">
                        <ColorPicker value={color} onChange={setColor}>
                          <Image
                            quality={100}
                            width={30}
                            height={30}
                            src="/assets/image/action/tsColor.png"
                            alt="color-icon"
                            style={imgStyle} // Thay đổi màu nền của nút
                          />
                        </ColorPicker>
                      </Form.Item>
                    </div>
                  </div>

                  <div>
                    <ChooseBarge onSelectShip={handleSelectShip} />
                  </div>
                </div>
              </div>

              <div className="setting-form">
                <h4>Setting</h4>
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
                      disabled={lockField.isLockVessel === true ? false : true}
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
                      disabled={lockField.isLockOpr === true ? false : true}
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
                      disabled={lockField.isLockBl === true ? false : true}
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
                      disabled={lockField.isLockType === true ? false : true}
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
                      disabled={lockField.isLockCargo === true ? false : true}
                    />
                  </Form.Item>
                  <Form.Item name="classMode" style={{ width: "50%" }}>
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("enterdirection")}`}
                      disabled={lockField.isLockClass === true ? false : true}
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
                      disabled={lockField.isLockFe === true ? false : true}
                    />
                  </Form.Item>
                  <Form.Item name="wgtGroup" style={{ width: "50%" }}>
                    <Cselect
                      label={t("weightGroup")}
                      style={{ height: "36px" }}
                      showSearch
                      options={[{ value: "all", label: "*" }]}
                      disabled={lockField.isLockWgtGrp === true ? false : true}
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
                      disabled={lockField.isLockPod === true ? false : true}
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
                      disabled={lockField.isLockFpod === true ? false : true}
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
                      disabled={
                        lockField.isLockLaneCode === true ? false : true
                      }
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
                      disabled={
                        lockField.isLockSoundGrade === true ? false : true
                      }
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
                      backgroundColor: "#b9e7f8",
                      color: "black",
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
                <h4>{t("size")}</h4>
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
                        disabled={lockField.isLockSize === true ? false : true}
                      />
                    </Form.Item>
                  </div>

                  <div className="hc-switch">
                    <span>HC</span>
                    <Form.Item name="hc">
                      <Switch
                        defaultChecked
                        onChange={onChange}
                        disabled={lockField.isLockHcChk === true ? false : true}
                      />
                    </Form.Item>
                  </div>
                </div>
                <div style={{ width: "100%" }}>
                  <Button
                    onClick={() => setIsOverlayVisible(true)}
                    className="btn-query"
                    htmlType="submit"
                    style={{
                      height: "36px",
                      border: "1px solid #b9e7f8",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#b9e7f8",
                      color: "black",
                      opacity: "1",
                      width: "100%",
                    }}
                  >
                    <GrView size={20} />
                    {t("blockPreplanView")}
                  </Button>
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

        {isOverlayVisible && (
          <div className="mainScreen-area2">
            <Modal
              title={t("setupSEQ")}
              visible={isModalVisibleSetupSEQ}
              // onOk={handleModalOk}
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
                  // width: "100%"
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
                  // width: "100%"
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
      </div>
    </>
  );
};

export default MainScreen;
