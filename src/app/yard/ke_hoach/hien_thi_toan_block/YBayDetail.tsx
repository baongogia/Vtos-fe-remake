/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColorBlock, ContainerData } from "@/model/yard/ke-hoach/blockdata";
import { dtoPreplaning } from "@/model/yard/ke-hoach/dtoPreplaning";
import { createPlanning } from "@/services/yard/api";
import { Popover, message } from "antd";
import React, { CSSProperties, useImperativeHandle, forwardRef } from "react";
import { FaArrowDown, FaArrowUp, FaCheckCircle } from "react-icons/fa";
import "./YBayDetail.scss";

export interface YBayDetailRef {
  undoDelete: (deleteRollbackData: any[]) => void;
}

interface BrushedItem {
  cellKey: string;
  position: {
    row: number;
    tier: number;
    block: string;
    bay: string;
  };
  containerInfo: {
    cntrNo?: string;
    oprCd?: string;
    status?: string;
    weight?: string;
    isoSztp?: string;
    vesselInfo?: string;
    pod?: string;
    cargoType?: string;
    dateIn?: string;
    cYardJob?: string;
  } | null;
  cellColorInfo: {
    type: string;
    color?: string;
    data?: any;
  } | null;
  isRestricted: boolean;
  hasContainer: boolean;
  apiData: dtoPreplaning;
}

type YBayDetailProps = {
  MXROW: number;
  MXTIER: number;
  SIZE: any;
  BLOCK: string;
  index?: number;
  isSelectDetail?: boolean;
  combinedData: ContainerData[];
  selectedColor?: string;
  isColorBrushMode?: boolean;
  selectedJob?: any;
  jobList?: any[];
  selectedJobIndex?: number | null;
  cellColors?: {
    [key: string]:
      | string
      | {
          cellType: string;
          containerInfo?: any;
          jobInfo?: any;
          color?: string;
        };
  };
  onBrushCells?: (keys: string[], color: string) => void;
  onDeleteStateChange?: (deleteRollbackData: any[]) => void;
  isDeleteMode?: boolean;
  selectedContainer?: any;
  viewMode?: "blocks" | "bays" | "bayDetail";
  radioFilter: string; // Thêm radioFilter để quản lý bộ lọc
  deg?: number; // Add rotation degree prop
  // Thêm thông tin ship để gọi API
  shipCD?: string;
  shipYear?: string;
  shipVoy?: string;
};

const YBayDetail = forwardRef<YBayDetailRef, YBayDetailProps>(({
  MXROW,
  MXTIER,
  SIZE,
  index,
  BLOCK,
  isSelectDetail,
  combinedData,
  selectedColor,
  isColorBrushMode,
  onBrushCells = () => {},
  onDeleteStateChange = () => {},
  jobList,
  selectedJobIndex = null,
  cellColors = {},
  isDeleteMode,
  viewMode,
  radioFilter,
  deg = 0, // Default to 0 degrees
  shipCD = "",
  shipYear = "",
  shipVoy = "",
}, ref) => {
  const [isBrushing, setIsBrushing] = React.useState(false);
  const [isAnimating, setIsAnimating] = React.useState(false);
  const [isApiLoading, setIsApiLoading] = React.useState(false);

  // Remove local cellColors state, use prop.cellColors instead
  const [startPoint, setStartPoint] = React.useState<{
    row: number;
    tier: number;
  } | null>(null);
  const [hoverRange, setHoverRange] = React.useState<{
    [key: string]: boolean;
  }>({});

  const getCellKey = (rowIndex: number, tierIndex: number) =>
    `${rowIndex}-${tierIndex}`;

  // Expose undoDelete function through ref
  useImperativeHandle(ref, () => ({
    undoDelete: (deleteRollbackData: any[]) => {
      undoDelete(deleteRollbackData, onBrushCells);
    }
  }));

  // Removed rollback logic - now using API-first approach

  // Hàm undo cho delete operation (có thể được gọi từ bên ngoài)
  const undoDelete = (
    deleteRollbackData: Array<{
      key: string;
      previousValue: any;
      deleteItem: any;
    }>,
    onBrushCellsCallback: (keys: string[], color: string) => void
  ) => {
    console.log("↩️ Undoing delete operation...");
    
    const cellsToRestore: Array<{ key: string; color: string }> = [];
    
    deleteRollbackData.forEach(({ key, previousValue }) => {
      if (previousValue !== null && previousValue !== undefined) {
        if (typeof previousValue === "string") {
          cellsToRestore.push({ key, color: previousValue });
        } else if (typeof previousValue === "object" && previousValue.color) {
          cellsToRestore.push({ key, color: previousValue.color });
        }
      }
    });

    if (cellsToRestore.length > 0) {
      // Nhóm theo màu
      const colorGroups = cellsToRestore.reduce((groups, { key, color }) => {
        if (!groups[color]) {
          groups[color] = [];
        }
        groups[color].push(key);
        return groups;
      }, {} as Record<string, string[]>);

      // Khôi phục từng nhóm màu
      Object.entries(colorGroups).forEach(([color, keys]) => {
        console.log(`↩️ Restoring deleted cells with color ${color}:`, keys);
        onBrushCellsCallback(keys, color);
      });
      
      message.success(`Đã khôi phục ${cellsToRestore.length} ô đã xóa`);
    }
  };

  // Brush fill returns new keys to color. Instead of updating local state, just return the keys.
  const brushFill = async (
    start: { row: number; tier: number },
    end: { row: number; tier: number }
  ): Promise<string[]> => {
    setIsAnimating(true);

    const rowMin = Math.min(start.row, end.row);
    const rowMax = Math.max(start.row, end.row);
    const tierMin = Math.min(start.tier, end.tier);
    const tierMax = Math.max(start.tier, end.tier);

    const cellRange: Array<{ row: number; tier: number }> = [];
    for (let tier = tierMin; tier <= tierMax; tier++) {
      for (let row = rowMin; row <= rowMax; row++) {
        cellRange.push({ row, tier });
      }
    }

    const newKeys: string[] = [];
    for (let i = 0; i < cellRange.length; i++) {
      const { row, tier } = cellRange[i];
      const key = getCellKey(row, tier);
      newKeys.push(key);
      await new Promise((res) => setTimeout(res, 14));
    }

    setIsAnimating(false);
    return newKeys; // Chỉ trả về cell được quét, không lấy thêm cell có cùng màu
  };
  const getCellDisplayInfo = (cellKey: string) => {
    const brushedCell = cellColors?.[cellKey];

    if (!brushedCell) return null;

    // Nếu là ô cấm, không hiển thị thông tin
    if (
      typeof brushedCell === "object" &&
      brushedCell.cellType === "restricted"
    ) {
      return null;
    }

    // Nếu cell đã được tô và có thông tin được lưu sẵn
    if (
      typeof brushedCell === "object" &&
      brushedCell !== null &&
      "cellType" in brushedCell &&
      brushedCell.cellType
    ) {
      if (
        brushedCell.cellType === "container-placement" &&
        brushedCell.containerInfo
      ) {
        return {
          type: "container-placement",
          data: {
            oprCD: brushedCell.containerInfo.oprCD,
            status: brushedCell.containerInfo.status,
            contType: brushedCell.containerInfo.contType,
            cntrNo: brushedCell.containerInfo.cntrNo,
            weight: brushedCell.containerInfo.weight,
            position: brushedCell.containerInfo.position,
            size: brushedCell.jobInfo?.size,
          },
        };
      }

      if (brushedCell.cellType === "pending" && brushedCell.jobInfo) {
        return {
          type: "pending",
          data: {
            size: brushedCell.jobInfo.size,
            contType: brushedCell.jobInfo.contType,
          },
        };
      }
    }

    return null;
  };
  const renderCellOverlay = (cellKey: string) => {
    const displayInfo = getCellDisplayInfo(cellKey);

    if (!displayInfo) return null;

    return (
      <>
        {viewMode !== "blocks" && (
          <div className="cell-overlay">
            {displayInfo.type === "pending" && (
              <div className="pending-info">
                <div className="cont-type">{displayInfo.data.contType}</div>
                <div className="size">{displayInfo.data.size}</div>
              </div>
            )}

            {displayInfo.type === "container-placement" && (
              <div className="container-info">
                {/* <div className="cont-no">{displayInfo.data.cntrNo}</div> */}
                <div className="size-opr">
                  <span className="size">{displayInfo.data.size}</span>
                  <span className="opr">{displayInfo.data.oprCD}</span>
                </div>
                <div className="status-type">
                  <span className="status">{displayInfo.data.status}</span>
                  {/* <span className="weight">{displayInfo.data.weight}T</span> */}
                </div>
                {/* <div className="position">{displayInfo.data.position}</div> */}
                <div className="contbox"></div>
              </div>
            )}
          </div>
        )}
      </>
    );
  };
  const handleCellMouseDown = (rowIndex: number, tierIndex: number) => {
    const currentJob =
      jobList && selectedJobIndex !== null ? jobList[selectedJobIndex] : null;

    const cellKey = getCellKey(rowIndex, tierIndex);
    const cellData = cellColors?.[cellKey];

    if (
      cellData &&
      typeof cellData === "object" &&
      cellData.cellType === "restricted"
    ) {
      return;
    }

    if (!isColorBrushMode || !selectedColor || !currentJob) {
      return;
    }

    setStartPoint({ row: rowIndex, tier: tierIndex });
    setIsBrushing(true);
    setHoverRange({ [cellKey]: true });
  };
  const handleCellMouseMove = (rowIndex: number, tierIndex: number) => {
    if (isColorBrushMode && selectedColor && isBrushing && startPoint) {
      const rowMin = Math.min(startPoint.row, rowIndex);
      const rowMax = Math.max(startPoint.row, rowIndex);
      const tierMin = Math.min(startPoint.tier, tierIndex);
      const tierMax = Math.max(startPoint.tier, tierIndex);

      const newHoverRange: { [key: string]: boolean } = {};
      for (let tier = tierMin; tier <= tierMax; tier++) {
        for (let row = rowMin; row <= rowMax; row++) {
          newHoverRange[getCellKey(row, tier)] = true;
        }
      }
      setHoverRange(newHoverRange);
    }
  };
  const handleCellMouseUp = async (rowIndex: number, tierIndex: number) => {
    if (isColorBrushMode && selectedColor && startPoint && !isDeleteMode) {
      const newKeys = await brushFill(startPoint, {
        row: rowIndex,
        tier: tierIndex,
      });

      if (newKeys.length > 0) {
        // Log thông tin về vùng được quét
        console.log("=== BRUSH OPERATION ===");
        console.log("Start point:", startPoint);
        console.log("End point:", { row: rowIndex, tier: tierIndex });
        console.log("All brushed keys:", newKeys);
        
        // Lấy job hiện tại trước
        const currentJob = jobList && selectedJobIndex !== null ? jobList[selectedJobIndex] : null;
        
        // Tạo mảng thông tin chi tiết cho từng cell được quét kèm dữ liệu API
        const brushedItems: BrushedItem[] = newKeys.map((key) => {
          const [row, tier] = key.split("-").map(Number);
          
          // Tìm container data nếu có
          const containerData = filteredData.find(
            (d: any) =>
              parseInt(d.row) === row + 1 && parseInt(d.tier) === tier + 1
          );
          
          // Kiểm tra cell colors
          const cellColorData = cellColors?.[key];
          
          // Tạo dữ liệu API cho cell này
          const currentSize = currentJob?.size || "20";
          
          // Calculate bay and bayIdx based on logic
          const currentIndex = index || 1; // Default to 1 if index is undefined
          
          const bayValue = currentSize === "20" 
            ? String(currentIndex * 2 - 1).padStart(2, "0")
            : String(currentIndex * 2).padStart(2, "0");
            
          const bayIdxValue = currentIndex === 1 
            ? String(currentIndex * 2 - 1)
            : String(currentIndex * 2 - 1 - 1);
          
          console.log(`🔢 Bay calculation for cell ${key}:`, {
            index: currentIndex,
            currentSize,
            bayValue,
            bayIdxValue,
            calculation: {
              bay_sz20: `${currentIndex} * 2 - 1 = ${currentIndex * 2 - 1}`,
              bay_other: `${currentIndex} * 2 = ${currentIndex * 2}`,
              bayIdx_1: currentIndex === 1 ? `${currentIndex} * 2 - 1 = ${currentIndex * 2 - 1}` : 'N/A',
              bayIdx_other: currentIndex !== 1 ? `${currentIndex} * 2 - 1 - 1 = ${currentIndex * 2 - 1 - 1}` : 'N/A'
            }
          });
          
          const apiData: dtoPreplaning = {
            shipCD: shipCD,
            shipYear: shipYear,
            shipVoy: shipVoy,
            block: BLOCK,
            bay: bayValue,
            row: (row + 1).toString().padStart(2, "0"),
            tier: (tier + 1).toString(),
            fragStime:"0",
            planSeq: "1",
            sz: currentSize,
            // Các trường khác
            shipKey: null,
            dispatchMode: null,
            ptnrCode: null,
            ixCD: null,
            fe: currentJob?.fe || null,
            tp: currentJob?.tp || null,
            hcChk: null,
            pol: null,
            pod: null,
            fdest: null,
            wgtGrp: null,
            delv: null,
            gway: null,
            cargoType: currentJob?.cargoType || null,
            equNo: null,
            equSeq: null,
            blNo: null,
            cntrCond: null,
            dmgCond: null,
            lastPos: null,
            imdg: null,
            socChk: null,
            offhireChk: null,
            handleInstr: null,
            useYn: "Y",
            cmplChk: null,
            delvSeq: null,
            bayIdx: bayIdxValue,
            rowIdx: (row + 1).toString(),
            cntrNo: null,
            cntrSeq: null,
            fireCode: null,
            refNo: null,
            baySeq: null,
            wgtL: null,
            wgtH: null,
            overDim: null,
            fpod: null,
            transType: null
          };
          
          return {
            cellKey: key,
            position: {
              row: row + 1, // +1 vì index bắt đầu từ 0
              tier: tier + 1,
              block: BLOCK,
              bay: index ? `${String(index * 2 - 1).padStart(2, "0")}(${String(index * 2).padStart(2, "0")})` : ""
            },
            containerInfo: containerData ? {
              cntrNo: containerData.cntrNo,
              oprCd: containerData.oprCd,
              status: containerData.status,
              weight: containerData.weight,
              isoSztp: containerData.isoSztp,
              vesselInfo: containerData.vesselInfo,
              pod: containerData.pod,
              cargoType: containerData.cargoType,
              dateIn: containerData.dateIn,
              cYardJob: containerData.cYardJob
            } : null,
            cellColorInfo: cellColorData ? {
              type: typeof cellColorData === "string" ? "color" : cellColorData.cellType,
              color: typeof cellColorData === "string" ? cellColorData : cellColorData.color,
              data: typeof cellColorData === "object" ? cellColorData : null
            } : null,
            isRestricted: !!(cellColorData && typeof cellColorData === "object" && cellColorData.cellType === "restricted"),
            hasContainer: !!containerData,
            // Thêm dữ liệu API trực tiếp vào item
            apiData: apiData
          };
        });
        
        console.log("📋 DETAILED BRUSHED ITEMS:", brushedItems);
        console.log("📤 API Data ready:", brushedItems.map(item => item.apiData));
       
        
        // Lọc bỏ các cell có container data thực tế và cell bị cấm
        const allowedKeys = newKeys.filter((key) => {
          const [row, tier] = key.split("-").map(Number);

          // Kiểm tra ô có container data thực tế
          const hasActualContainer = filteredData.find(
            (d: any) =>
              parseInt(d.row) === row + 1 && parseInt(d.tier) === tier + 1
          );

          if (hasActualContainer) {
            console.log(`❌ Cell ${key} blocked - has container:`, hasActualContainer);
            return false; // Không tô lên ô có container
          }

          // Kiểm tra ô bị cấm
          const cellData = cellColors?.[key];
          if (
            cellData &&
            typeof cellData === "object" &&
            cellData.cellType === "restricted"
          ) {
            console.log(`🚫 Cell ${key} blocked - restricted`);
            return false; // Không tô lên ô bị cấm
          }

          return true; // Cho phép tô
        });

        console.log("✅ Allowed keys (after filtering):", allowedKeys);
        console.log("🎨 Selected color:", selectedColor);
        console.log("📦 Containers in brushed area:", 
          filteredData.filter((d: any) => {
            const cellKey = getCellKey(parseInt(d.row) - 1, parseInt(d.tier) - 1);
            return newKeys.includes(cellKey);
          })
        );
        console.log("======================");

        if (allowedKeys.length > 0) {
          // Lưu state để chuẩn bị gọi API - CHƯA cập nhật UI
          const pendingBrushData = {
            keys: allowedKeys,
            color: selectedColor,
            brushedItems: brushedItems.filter(item => allowedKeys.includes(item.cellKey))
          };
          
          console.log("💾 Preparing brush data for API call:", pendingBrushData);
          
          // Lấy dữ liệu API từ brushedItems đã được xử lý
          const planningData: dtoPreplaning[] = pendingBrushData.brushedItems
            .map(item => item.apiData);

          console.log("📤 Sending planning data to API:", planningData);
          console.log("⏳ Waiting for API response before updating UI...");

          // Bắt đầu loading
          setIsApiLoading(true);

          // Gọi API TRƯỚC KHI cập nhật UI
          createPlanning(planningData)
            .then((response) => {
              console.log("✅ API Success:", response.data);
              
              // CHỈ KHI API THÀNH CÔNG mới cập nhật UI
              console.log("🎨 API successful - Now updating UI with brush data");
              onBrushCells(pendingBrushData.keys, pendingBrushData.color);
              
              message.success("Lưu kế hoạch thành công!");
            })
            .catch((error) => {
              console.error("❌ API Error:", error);
              message.error(error.response.data.message || "Lỗi lưu kế hoạch !!!");
              
              // KHÔNG làm gì cả - UI vẫn giữ nguyên trạng thái ban đầu
              console.log("🚫 API failed - UI remains unchanged");
            })
            .finally(() => {
              // Kết thúc loading
              setIsApiLoading(false);
            });
        }
      }

      setStartPoint(null);
      setIsBrushing(false);
      setHoverRange({});
    } else if (isDeleteMode && startPoint) {
      // Logic delete giữ nguyên
      const rowMin = Math.min(startPoint.row, rowIndex);
      const rowMax = Math.max(startPoint.row, rowIndex);
      const tierMin = Math.min(startPoint.tier, tierIndex);
      const tierMax = Math.max(startPoint.tier, tierIndex);

      const deleteKeys: string[] = [];
      for (let tier = tierMin; tier <= tierMax; tier++) {
        for (let row = rowMin; row <= rowMax; row++) {
          const key = getCellKey(row, tier);
          deleteKeys.push(key);
        }
      }

      console.log("=== DELETE OPERATION ===");
      console.log("Delete keys:", deleteKeys);
      
      // Tạo mảng thông tin chi tiết cho từng cell được xóa
      const deleteItems = deleteKeys.map((key) => {
        const [row, tier] = key.split("-").map(Number);
        
        // Tìm container data nếu có
        const containerData = filteredData.find(
          (d: any) =>
            parseInt(d.row) === row + 1 && parseInt(d.tier) === tier + 1
        );
        
        // Kiểm tra cell colors
        const cellColorData = cellColors?.[key];
        
        return {
          cellKey: key,
          position: {
            row: row + 1,
            tier: tier + 1,
            block: BLOCK,
            bay: index ? `${String(index * 2 - 1).padStart(2, "0")}(${String(index * 2).padStart(2, "0")})` : ""
          },
          containerInfo: containerData ? {
            cntrNo: containerData.cntrNo,
            oprCd: containerData.oprCd,
            status: containerData.status,
            weight: containerData.weight,
            isoSztp: containerData.isoSztp
          } : null,
          cellColorInfo: cellColorData ? {
            type: typeof cellColorData === "string" ? "color" : cellColorData.cellType,
            color: typeof cellColorData === "string" ? cellColorData : cellColorData.color,
            data: typeof cellColorData === "object" ? cellColorData : null
          } : null,
          hasContainer: !!containerData
        };
      });
      
      console.log("🗑️ DETAILED DELETE ITEMS:", deleteItems);
      console.log("========================");

      // Lưu trạng thái trước khi delete (để có thể undo nếu cần)
      const deleteRollbackData = deleteKeys.map(key => ({
        key,
        previousValue: cellColors[key] || null,
        deleteItem: deleteItems.find(item => item.cellKey === key)
      }));
      
      console.log("💾 Saving delete state for potential undo:", deleteRollbackData);
      
      // Thông báo về delete state cho component cha
      onDeleteStateChange(deleteRollbackData);

      onBrushCells(deleteKeys, "delete");
      setStartPoint(null);
      setIsBrushing(false);
      setHoverRange({});
    }
  };
  const cYardJobConfig = {
    DF: {
      color: "rgba(0,200,0,0.8)",
      icon: <FaArrowDown color="white" size={"100%"} />,
    },
    YF: {
      color: "rgba(0,200,0,0.8)",
      icon: <FaArrowDown color="white" size={"100%"} />,
    },
    YO: {
      color: "rgba(239, 27, 235, 0.8)",
      icon: <FaArrowUp color="white" size={"100%"} />,
    },
    LO: {
      color: "rgba(239, 27, 235, 0.8)",
      icon: <FaArrowUp color="white" size={"100%"} />,
    },
    C: {
      color: "rgba(0,0,0,0)",
      icon: <FaCheckCircle color="white" size={"100%"} />,
    },
  };
  const bayNumber1 = index ? String(index * 2 - 1).padStart(2, "0") : "";
  const bayNumber2 = index ? String(index * 2).padStart(2, "0") : "";
  let filteredData = combinedData.filter(
    (item: any) =>
      (item.bay === bayNumber1 || item.bay === bayNumber2) &&
      item.block === BLOCK
  );
  // Lấy dữ liệu kế thừa
  const previousBay1 = (index ? index * 2 - 3 : -1).toString().padStart(2, "0");
  const previousBay2 = (index ? index * 2 - 2 : -1).toString().padStart(2, "0");
  const inheritedData = combinedData.filter(
    (item: any) =>
      (item.bay === previousBay1 || item.bay === previousBay2) &&
      !item.isoSztp.startsWith("2") &&
      item.block === BLOCK
  );
  const inheritedCntrNos = inheritedData.map((item) => item.cntrNo);
  // Gộp dữ liệu kế thừa
  filteredData = [...filteredData, ...inheritedData];
  const getColorByOperator = (color: ColorBlock) => {
    if (radioFilter === "OPR") {
      return color.operator || "lightgray";
    } else if (radioFilter === "CARGOTYPE") {
      return color.cargoType || "lightgray";
    } else if (radioFilter === "SZTP") {
      return color.sztp || "lightgray";
    } else if (radioFilter === "FPOD") {
      return color.fpod || "lightgray";
    } else if (radioFilter === "POD") {
      return color.pod || "lightgray";
    } else if (radioFilter === "VESSEL") {
      return color.vessel || "lightgray";
    } else {
      return "lightgray"; // Mặc định nếu không có bộ lọc nào được chọn
    }
  };
  const dataRow = Array.from({ length: MXROW }, (_, i) =>
    (i + 1).toString().padStart(2, "0")
  );
  const dataTier = Array.from({ length: MXTIER }, (_, i) => (i + 1).toString());

  const renderContainerBox = (cellData: ContainerData) => {
    const backgroundColor = getColorByOperator(cellData.color as ColorBlock);
    return (
      <div
        className={`container-box ${
          cellData?.cYardJob && !inheritedCntrNos.includes(cellData?.cntrNo)
            ? "blinking"
            : ""
        }`}
        style={
          {
            backgroundColor: !inheritedCntrNos.includes(cellData?.cntrNo)
              ? backgroundColor
              : "",
            "--blink-color":
              cYardJobConfig[cellData?.cYardJob as keyof typeof cYardJobConfig]
                ?.color || "",

            // border: `1px solid ${
            //   cellData?.isSearch ? cellData.colorContainer : ""
            // }`,
          } as CSSProperties
        }
      >
        {/* Hiển thị icon nếu có cYardJob */}
        {cellData?.cYardJob && !inheritedCntrNos.includes(cellData?.cntrNo) && (
          <div className="hideshow">
            {
              cYardJobConfig[cellData?.cYardJob as keyof typeof cYardJobConfig]
                ?.icon
            }
          </div>
        )}

        {/* Nếu container thuộc inherited, hiển thị dấu gạch chéo */}
        {inheritedCntrNos.includes(cellData?.cntrNo) ? (
          <>
            <div className="cross-line"></div>
            <div className="cross-line rotated"></div>
          </>
        ) : (
          <>
            {SIZE.type === "sizeMedium" && (
              <div className="">
                <div className="flex-left">
                  <div>{cellData?.imExVoy}</div>
                  <div>{cellData?.oprCd}</div>
                </div>
                <div className="flex-right">
                  <div>
                    {cellData?.weight} {cellData?.status}
                  </div>
                </div>
              </div>
            )}

            {SIZE.type === "sizeLarge" && (
              <div className="">
                <div className="flex-left">
                  <div>{cellData?.cntrNo}</div>
                  <div>{cellData?.isoSztp}</div>
                  <div>{cellData?.oprCd}</div>
                  <div>{cellData?.vesselInfo}</div>
                  <div>{cellData?.imExVoy}</div>
                </div>
                <div className="flex-right">
                  <div>{cellData?.pod}</div>
                  <div>
                    {cellData?.weight} {cellData?.status}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };
  const content = (item: ContainerData) => (
    <div className="popover-container" style={{ visibility: "visible" }}>
      <div className="popover-header">
        <strong>Container No: </strong> <span>{item.cntrNo}</span>
      </div>
      <div className="popover-content">
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}
        >
          <div>
            <strong>Hướng:</strong> Import
          </div>
          <div>
            <strong>Trạng thái:</strong>
            <span>{item.status === "F" ? "Full" : "Empty"}</span>
          </div>
          <div>
            <strong>Vị trí Bãi:</strong> {item.block}-{item.bay}-{item.row}-
            {item.tier}
          </div>
          <div>
            <strong>OPR:</strong> {item.oprCd}
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <div>
            <strong>Tàu/Năm/Chuyến:</strong> {item.vesselInfo}
          </div>
          <div>
            <strong>Chuyến Nhập/Xuất:</strong> {item.cmdCd}
          </div>
          <div>
            <strong>Ngày nhập bãi:</strong> {item.dateIn}
          </div>
          <div>
            <strong>Số ngày tồn bãi:</strong> {item.ngayTonBai || "N/A"}
          </div>
          <div>
            <strong>Loại hàng:</strong> {item.cargoType || "General"}
          </div>
          <div>
            <strong>Hàng hóa:</strong>
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <div>
            <strong>Kích cỡ:</strong> {item.isoSztp}
          </div>
          <div>
            <strong>Hi-Cubic:</strong>
          </div>
          <div>
            <strong>Trọng lượng:</strong> {item.weight} Ton
          </div>
          <div>
            <strong>Full/Empty:</strong>
            <span>{item.status === "F" ? "Full" : "Empty"}</span>
          </div>
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <div>
            <strong>POL:</strong> {item.portCd}
          </div>
          <div>
            <strong>POD:</strong> {item.pod || "N/A"}
          </div>
          <div>
            <strong>FND:</strong> {item.fpod || "N/A"}
          </div>

          <div>
            <strong>Chủ hàng:</strong> {item.cusCd || "N/A"}
          </div>
          <div>
            <strong>Nhiệt độ:</strong> {item.temperature || "N/A"}
          </div>
          <div>
            <strong>CLASS/UNNO:</strong> {item.classUnno || "N/A"}
          </div>
          <div>
            <strong>OOG T/L/R/B/F:</strong> {item.oog || "0/0/0/0/0"}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* API Loading Indicator */}
      {isApiLoading && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            color: "white",
            padding: "20px 30px",
            borderRadius: "8px",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "16px",
          }}
        >
          <div style={{
            width: "20px",
            height: "20px",
            border: "2px solid #f3f3f3",
            borderTop: "2px solid #3498db",
            borderRadius: "50%",
            animation: "spin 1s linear infinite"
          }}></div>
          <style jsx>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
          Đang lưu kế hoạch...
        </div>
      )}
      
      {/* Tên MXBAY */}
      <div
        style={{
          display: `${SIZE.nameDisplay}`,
          fontSize: `${SIZE.nameFontSize}`,
          fontWeight: "bold",
          textAlign: "left",
          marginBottom: "10px",
          marginLeft: "35px",
        }}
      >
        <h1>
          Bay {bayNumber1}({bayNumber2})
        </h1>
      </div>
      <div
        className="grid-wrapper"
        style={{
          // Only apply rotation for 90 degrees, not for 180 and 270
          transform: deg === 90 ? `rotate(${deg}deg)` : "none",
          transformOrigin: "center center",
          transition: "transform 0.3s ease-in-out",
          // Adjust display direction based on rotation
          flexDirection: deg === 90 || deg === 270 ? "column-reverse" : "row",
          display: "flex",
        }}
      >
        {/* Hiển thị trục dọc (Tier) bên trái */}
        <div
          className="grid-tiers"
          style={{
            gap: `${SIZE.gridTiersGap}`,
            marginBottom: `${SIZE.gridTiersMarginBottom}`,
            display: `${SIZE.gridTiersDisplay}`,
          }}
        >
          {dataTier.map((tier, i) => (
            <div key={i} className="tier-label">
              {tier}
            </div>
          ))}
        </div>

        {/* Hiển thị nội dung chính */}
        <div className="grid-content">
          {[...Array(MXTIER)].map((_, tierIndex) => (
            <div key={tierIndex} className="grid-row">
              {[...Array(MXROW)].map((_, rowIndex) => {
                // Lọc dữ liệu container theo row và tier
                const cellData = filteredData.find(
                  (d: any) =>
                    parseInt(d.row) === rowIndex + 1 &&
                    parseInt(d.tier) === tierIndex + 1
                );
                const cellKey = getCellKey(rowIndex, tierIndex);
                // Trong phần render cell
                const brushedColor = (() => {
                  const cellData = cellColors?.[cellKey];
                  if (typeof cellData === "string") {
                    return cellData;
                  }
                  if (typeof cellData === "object" && cellData?.color) {
                    return cellData.color;
                  }
                  return null;
                })();
                return (
                  <>
                    {isSelectDetail ? (
                      <Popover
                        key={rowIndex}
                        content={cellData ? content(cellData) : ""}
                        overlayClassName="custom-popover"
                        placement="left"
                        autoAdjustOverflow={true}
                      >
                        <div
                          key={rowIndex}
                          className="grid-cell"
                          data-inherited={
                            inheritedData.some(
                              (d) => d.cntrNo === cellData?.cntrNo
                            )
                              ? "true"
                              : "false"
                          }
                          onMouseDown={() =>
                            handleCellMouseDown(rowIndex, tierIndex)
                          }
                          onMouseMove={() =>
                            handleCellMouseMove(rowIndex, tierIndex)
                          }
                          onMouseUp={() =>
                            handleCellMouseUp(rowIndex, tierIndex)
                          }
                          style={{
                            width: `${SIZE.gridCellsWidth}`,
                            height: `${SIZE.gridCellHeight}`,
                            border: `${SIZE.gridCellBorder}`,
                            backgroundColor: hoverRange[
                              getCellKey(rowIndex, tierIndex)
                            ]
                              ? `${selectedColor}33`
                              : brushedColor || "transparent",
                            transition: isAnimating
                              ? "background 0.7s cubic-bezier(0.4,0,0.2,1), background-color 0.7s cubic-bezier(0.4,0,0.2,1)"
                              : "background-color 0.7s cubic-bezier(0.4,0,0.2,1)",
                            cursor:
                              isColorBrushMode && selectedColor
                                ? "crosshair"
                                : "default",
                          }}
                        >
                          {cellData && renderContainerBox(cellData)}
                        </div>
                      </Popover>
                    ) : (
                      <div
                        key={rowIndex}
                        className="grid-cell"
                        data-inherited={
                          inheritedData.some(
                            (d) => d.cntrNo === cellData?.cntrNo
                          )
                            ? "true"
                            : "false"
                        }
                        onMouseDown={() =>
                          handleCellMouseDown(rowIndex, tierIndex)
                        }
                        onMouseMove={() =>
                          handleCellMouseMove(rowIndex, tierIndex)
                        }
                        onMouseUp={() => handleCellMouseUp(rowIndex, tierIndex)}
                        style={{
                          width: `${SIZE.gridCellsWidth}`,
                          height: `${SIZE.gridCellHeight}`,
                          border: `${SIZE.gridCellBorder}`,
                          backgroundColor: hoverRange[
                            getCellKey(rowIndex, tierIndex)
                          ]
                            ? `${selectedColor}33`
                            : brushedColor || "transparent",
                          transition: isAnimating
                            ? "background 0.19s, background-color 0.19s"
                            : "background-color 0.25s",
                          cursor:
                            typeof cellColors?.[cellKey] === "object" &&
                            cellColors?.[cellKey]?.cellType === "restricted"
                              ? "not-allowed"
                              : isColorBrushMode && selectedColor
                              ? "crosshair"
                              : "default",
                        }}
                      >
                        {cellData && renderContainerBox(cellData)}
                        {typeof cellColors?.[cellKey] === "object" &&
                          cellColors?.[cellKey]?.cellType === "restricted" && (
                            <>
                              <div className="container-box">
                                <div className="cross-line"></div>
                                <div className="cross-line rotated"></div>
                              </div>
                            </>
                          )}

                        {/* Overlay thông tin */}
                        {typeof cellColors?.[cellKey] === "object" &&
                          cellColors?.[cellKey]?.cellType !== "restricted" &&
                          renderCellOverlay(cellKey)}
                      </div>
                    )}
                  </>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Hiển thị trục ngang (Row) bên dưới */}
      <div className="grid-rows" style={{ display: `${SIZE.gridRowDisplay}` }}>
        {dataRow.map((row, i) => (
          <div
            key={i}
            className="row-label"
            style={{ width: `${SIZE.rowLabelWidth}` }}
          >
            {row}
          </div>
        ))}
      </div>

      <div
        style={{
          width: "100%",
          height: 12,
          borderBottom: "2px dotted #ccc",
          margin: "12px 0 12px 0",
        }}
      ></div>
    </>
  );
});

YBayDetail.displayName = 'YBayDetail';

export default YBayDetail;
