/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColorBlock, ContainerData } from "@/model/yard/ke-hoach/blockdata";
import { dtoPreplaning } from "@/model/yard/ke-hoach/dtoPreplaning";
import { createPlanning, deletePlanning } from "@/services/yard/api";
import { Popover, message } from "antd";
import React, { CSSProperties, forwardRef, useImperativeHandle } from "react";
import { FaArrowDown, FaArrowUp, FaCheckCircle } from "react-icons/fa";
import "./YBayDetail.scss";

export interface YBayDetailRef {
  undoDelete: (deleteRollbackData: any[]) => void;
}

interface BrushedItem {
  cellKey: string;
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
  // Callback để refresh JobTable data sau khi delete
  onRefreshJobTableData?: () => void;
  // Callback để refresh toàn bộ job data sau khi delete
  onRefreshJobData?: () => void;
  // Callback để refresh container data sau khi delete
  onRefreshContainerData?: () => void;
  // Callback để xóa container khỏi combinedData dựa trên vị trí
  onRemoveContainerFromData?: (
    positions: Array<{ block: string; bay: string; row: string; tier: string }>
  ) => void;
};

const YBayDetail = forwardRef<YBayDetailRef, YBayDetailProps>(
  (
    {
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
      selectedContainer,
      onRefreshJobTableData,
      onRefreshJobData,
      onRefreshContainerData,
      onRemoveContainerFromData,
    },
    ref
  ) => {
    const [isBrushing, setIsBrushing] = React.useState(false);
    const [isAnimating, setIsAnimating] = React.useState(false);
    const [isApiLoading, setIsApiLoading] = React.useState(false);
    console.log("selectedContainer:", selectedContainer);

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
      },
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
              cntrClass: brushedCell.containerInfo.cntrClass,
              hcChk: brushedCell.containerInfo.hcChk,
              tp: brushedCell.containerInfo.tp,
              pod: brushedCell.containerInfo.pod,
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
      const cellKey = getCellKey(rowIndex, tierIndex);
      const cellData = cellColors?.[cellKey];

      // Ngăn cản thao tác trên ô bị cấm
      if (
        cellData &&
        typeof cellData === "object" &&
        cellData.cellType === "restricted"
      ) {
        return;
      }

      // Trong delete mode, kiểm tra xem có container thực tế không
      if (isDeleteMode) {
        const actualContainer = filteredData.find(
          (d: any) =>
            parseInt(d.row) === rowIndex + 1 && 
            parseInt(d.tier) === tierIndex + 1 &&
            !(d as any).isYardPlan // Không phải yard plan
        );
        
        // Nếu có container thực tế, không cho phép delete
        if (actualContainer) {
          console.log(`Cannot delete actual container at ${rowIndex}-${tierIndex}:`, actualContainer.cntrNo);
          return;
        }
      }

      // Cho phép bắt đầu brush/delete trong các trường hợp hợp lệ
      if (isColorBrushMode || isDeleteMode) {
        setStartPoint({ row: rowIndex, tier: tierIndex });
        setIsBrushing(true);
        setHoverRange({ [cellKey]: true });
      }
    };
    const handleCellMouseMove = (rowIndex: number, tierIndex: number) => {
      if ((isColorBrushMode || isDeleteMode) && isBrushing && startPoint) {
        const rowMin = Math.min(startPoint.row, rowIndex);
        const rowMax = Math.max(startPoint.row, rowIndex);
        const tierMin = Math.min(startPoint.tier, tierIndex);
        const tierMax = Math.max(startPoint.tier, tierIndex);

        const newHoverRange: { [key: string]: boolean } = {};
        for (let tier = tierMin; tier <= tierMax; tier++) {
          for (let row = rowMin; row <= rowMax; row++) {
            // Trong delete mode, kiểm tra xem có container thực tế không
            if (isDeleteMode) {
              const actualContainer = filteredData.find(
                (d: any) =>
                  parseInt(d.row) === row + 1 && 
                  parseInt(d.tier) === tier + 1 &&
                  !(d as any).isYardPlan // Không phải yard plan
              );
              
              // Nếu có container thực tế, bỏ qua cell này
              if (actualContainer) {
                continue;
              }
            }
            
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
          // Lấy job hiện tại trước
          const currentJob =
            jobList && selectedJobIndex !== null
              ? jobList[selectedJobIndex]
              : null;

          // Tạo mảng thông tin chi tiết cho từng cell được quét kèm dữ liệu API
          // Sử dụng selectedContainer nếu có, nếu không thì dùng pending planning
          const availableSelectedContainers =
            selectedContainer && selectedContainer.length > 0
              ? [...selectedContainer]
              : [];

          const brushedItems: BrushedItem[] = newKeys.map((key, keyIndex) => {
            const [row, tier] = key.split("-").map(Number);

            // Lấy container từ selectedContainer theo thứ tự nếu có
            const containerFromSelected =
              availableSelectedContainers.length > keyIndex
                ? availableSelectedContainers[keyIndex]
                : null;

            // Tìm container data hiện có trong bãi (để kiểm tra conflict)
            const existingContainerData = filteredData.find(
              (d: any) =>
                parseInt(d.row) === row + 1 && parseInt(d.tier) === tier + 1
            );

            console.log("Container from selected:", containerFromSelected);
            console.log("Existing container data:", existingContainerData);

            // Tạo dữ liệu API cho cell này
            const currentSize = currentJob?.sz || "20"; // Sử dụng sz thay vì size

            // Calculate bay and bayIdx based on logic
            const currentIndex = index || 1; // Default to 1 if index is undefined

            const bayValue =
              currentSize === "20"
                ? String(currentIndex * 2 - 1).padStart(2, "0")
                : String(currentIndex * 2).padStart(2, "0");

            const bayIdxValue =
              currentIndex === 1
                ? String(currentIndex * 2 - 1)
                : String(currentIndex * 2 - 1 - 1);

            // Sử dụng thông tin từ selectedContainer nếu có, nếu không thì pending
            const apiData: dtoPreplaning = {
              shipCD: shipCD,
              shipYear: shipYear,
              shipVoy: shipVoy,
              block: BLOCK,
              bay: bayValue,
              row: (row + 1).toString().padStart(2, "0"),
              tier: (tier + 1).toString(),
              fragStime: "0",
              planSeq: "0",
              sz: currentSize,
              fe: containerFromSelected?.status || currentJob?.fe || null,
              pol: containerFromSelected?.pol || currentJob?.pol || undefined,
              pod: containerFromSelected?.pod || currentJob?.pod || undefined,
              bayIdx: bayIdxValue,
              rowIdx: (row + 1).toString(),
              cntrNo: containerFromSelected?.cntrNo || undefined,
              fpod:
                containerFromSelected?.fpod || currentJob?.fpod || undefined,
            };

            return {
              cellKey: key,
              apiData: apiData,
            };
          });
          // Lọc bỏ các cell có container data thực tế và cell bị cấm
          const allowedKeys = newKeys.filter((key) => {
            const [row, tier] = key.split("-").map(Number);

            // Kiểm tra ô có container data thực tế
            const hasActualContainer = filteredData.find(
              (d: any) =>
                parseInt(d.row) === row + 1 && parseInt(d.tier) === tier + 1
            );

            if (hasActualContainer) {
              return false; // Không tô lên ô có container
            }

            // Kiểm tra ô bị cấm
            const cellData = cellColors?.[key];
            if (
              cellData &&
              typeof cellData === "object" &&
              cellData.cellType === "restricted"
            ) {
              return false; // Không tô lên ô bị cấm
            }

            return true; // Cho phép tô
          });
          if (allowedKeys.length > 0) {
            // Lưu state để chuẩn bị gọi API - CHƯA cập nhật UI
            const pendingBrushData = {
              keys: allowedKeys,
              color: selectedColor,
              brushedItems: brushedItems.filter((item) =>
                allowedKeys.includes(item.cellKey)
              ),
            };

            // Lấy dữ liệu API từ brushedItems đã được xử lý
            // Nếu có selectedContainer, chỉ lấy số lượng API data tương ứng
            let planningData: dtoPreplaning[] =
              pendingBrushData.brushedItems.map((item) => item.apiData);

            if (selectedContainer && selectedContainer.length > 0) {
              // Chỉ lấy số lượng API data bằng với số container đã chọn
              planningData = planningData.slice(0, selectedContainer.length);
              console.log(
                `Limiting API data to ${selectedContainer.length} containers:`,
                planningData
              );
            }
            // Bắt đầu loading
            setIsApiLoading(true);
            console.log("Pending brush data:", planningData);

            // Gọi API TRƯỚC KHI cập nhật UI
            createPlanning(planningData)
              .then((response) => {
                console.log(" API Success:", response.data);
                onBrushCells(pendingBrushData.keys, pendingBrushData.color);
                message.success("Lưu kế hoạch thành công!");
              })
              .catch((error) => {
                console.error(" API Error:", error);
                message.error(
                  error.response.data.message || "Lỗi lưu kế hoạch !!!"
                );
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
        // Logic delete với API call
        const rowMin = Math.min(startPoint.row, rowIndex);
        const rowMax = Math.max(startPoint.row, rowIndex);
        const tierMin = Math.min(startPoint.tier, tierIndex);
        const tierMax = Math.max(startPoint.tier, tierIndex);

        const deleteKeys: string[] = [];
        for (let tier = tierMin; tier <= tierMax; tier++) {
          for (let row = rowMin; row <= rowMax; row++) {
            // Kiểm tra xem có container thực tế không
            const actualContainer = filteredData.find(
              (d: any) =>
                parseInt(d.row) === row + 1 && 
                parseInt(d.tier) === tier + 1 &&
                !(d as any).isYardPlan // Không phải yard plan
            );
            
            // Chỉ thêm vào deleteKeys nếu không có container thực tế
            if (!actualContainer) {
              const key = getCellKey(row, tier);
              deleteKeys.push(key);
            }
          }
        }

        console.log("=== DELETE OPERATION ===");
        console.log("Delete keys:", deleteKeys);

        // Tạo mảng thông tin chi tiết cho từng cell được xóa và chuẩn bị API data
        const deleteApiData: dtoPreplaning[] = [];
        const containerPositionsToRemove: Array<{
          block: string;
          bay: string;
          row: string;
          tier: string;
        }> = []; // Thu thập vị trí containers cần xóa
        const deleteItems = deleteKeys.map((key) => {
          const [row, tier] = key.split("-").map(Number);

          // Tìm container data nếu có
          const containerData = filteredData.find(
            (d: any) =>
              parseInt(d.row) === row + 1 && parseInt(d.tier) === tier + 1
          );

          // Kiểm tra cell colors
          const cellColorData = cellColors?.[key];
          console.log(
            `🔍 Cell ${key} - cellColorData:`,
            cellColorData,
            `type: ${typeof cellColorData}`
          );

          // Thu thập vị trí container để xóa khỏi combinedData
          const currentIndex = index || 1;
          const currentSize =
            (cellColorData &&
              typeof cellColorData === "object" &&
              cellColorData.jobInfo?.sz) ||
            (containerData as any)?.sz ||
            "20";
          const bayValue =
            currentSize === "20"
              ? String(currentIndex * 2 - 1).padStart(2, "0")
              : String(currentIndex * 2).padStart(2, "0");

          const position = {
            block: BLOCK,
            bay: bayValue,
            row: (row + 1).toString().padStart(2, "0"),
            tier: (tier + 1).toString(),
          };

          containerPositionsToRemove.push(position);
          console.log(
            `Will remove container at position:`,
            position,
            containerData ? `(${containerData.cntrNo})` : "(no container data)"
          );

          // Chỉ cho phép xóa planning data, không cho xóa container thực tế
          if (
            cellColorData || // Có planning data (màu brush hoặc container placement)
            (containerData && (containerData as any).isYardPlan) // Hoặc là yard plan container
          ) {
            // Lấy size từ cellColorData, containerData, hoặc mặc định là "20"
            const currentSize =
              (cellColorData &&
                typeof cellColorData === "object" &&
                cellColorData.jobInfo?.sz) ||
              (containerData as any)?.sz ||
              "20";
            const currentIndex = index || 1;

            const bayValue =
              currentSize === "20"
                ? String(currentIndex * 2 - 1).padStart(2, "0")
                : String(currentIndex * 2).padStart(2, "0");

            // const bayIdxValue =
            //   currentIndex === 1
            //     ? String(currentIndex * 2 - 1)
            //     : String(currentIndex * 2 - 1 - 1);

            // Tạo API data với thông tin tàu mặc định hoặc từ props nếu có
            const apiData: any = {
              shipCD: shipCD || "DEFAULT",
              shipYear: shipYear || "2024", 
              shipVoy: shipVoy || "001",
              block: BLOCK,
              bay: bayValue,
              row: (row + 1).toString().padStart(2, "0"),
              tier: (tier + 1).toString(),
              fragStime: "0",
              planSeq: "0",
              sz: currentSize,
            };

            console.log(`✅ Adding API data for cell ${key}:`, apiData);
            console.log(`   - Container data:`, containerData ? containerData.cntrNo : 'No container');
            console.log(`   - Cell color data:`, cellColorData);
            console.log(`   - Is yard plan:`, containerData ? (containerData as any).isYardPlan : false);
            deleteApiData.push(apiData);
          }

          return {
            cellKey: key,
          };
        });

        console.log("DETAILED DELETE ITEMS:", deleteItems);
        console.log("DELETE API DATA:", deleteApiData);

        // Lưu trạng thái trước khi delete (để có thể undo nếu cần)
        const deleteRollbackData = deleteKeys.map((key) => ({
          key,
          previousValue: cellColors[key] || null,
          deleteItem: deleteItems.find((item) => item.cellKey === key),
        }));

        console.log(
          "Saving delete state for potential undo:",
          deleteRollbackData
        );

        // Nếu có API data để delete, gọi API trước
        if (deleteApiData.length > 0) {
          setIsApiLoading(true);
          console.log("Calling deletePrePlanning API with:", deleteApiData);

          deletePlanning(deleteApiData)
            .then((response) => {
              console.log("Delete API Success:", response.data);

              // Sau khi API thành công, cập nhật tất cả dữ liệu liên quan
              console.log(
                "🔄 Updating all related data after successful delete..."
              );

              // 1. Cập nhật UI - xóa cell colors
              onDeleteStateChange(deleteRollbackData);
              onBrushCells(deleteKeys, "delete");

              // 2. Refresh JobTable container assignment data
              if (onRefreshJobTableData) {
                console.log(
                  "🔄 Refreshing JobTable container assignment data..."
                );
                onRefreshJobTableData();
              }

              // 3. Refresh toàn bộ job data (planQty, remainQty sẽ tự động cập nhật qua useEffect)
              if (onRefreshJobData) {
                console.log("🔄 Refreshing job data...");
                // Delay một chút để đảm bảo UI đã cập nhật
                setTimeout(() => {
                  onRefreshJobData();
                }, 100);
              }

              // 4. Xóa containers khỏi combinedData dựa trên vị trí
              if (
                onRemoveContainerFromData &&
                containerPositionsToRemove.length > 0
              ) {
                console.log(
                  "🗑️ Removing containers from combinedData by position:",
                  containerPositionsToRemove
                );
                onRemoveContainerFromData(containerPositionsToRemove);
              }

              // 5. Refresh container data nếu cần
              if (onRefreshContainerData) {
                console.log("🔄 Refreshing container data...");
                onRefreshContainerData();
              }

              console.log("✅ All data refresh completed after delete");
              message.success("Xóa kế hoạch thành công!");
            })
            .catch((error) => {
              console.error("Delete API Error:", error);
              message.error(
                error.response?.data?.message || "Lỗi xóa kế hoạch !!!"
              );
            })
            .finally(() => {
              setIsApiLoading(false);
            });
        } else {
          // Nếu không có API data, chỉ cập nhật UI
          onDeleteStateChange(deleteRollbackData);
          onBrushCells(deleteKeys, "delete");
        }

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
    const previousBay1 = (index ? index * 2 - 3 : -1)
      .toString()
      .padStart(2, "0");
    const previousBay2 = (index ? index * 2 - 2 : -1)
      .toString()
      .padStart(2, "0");
    const inheritedData = combinedData.filter(
      (item: any) =>
        (item.bay === previousBay1 || item.bay === previousBay2) &&
        item.sz !== "20" &&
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
    const dataTier = Array.from({ length: MXTIER }, (_, i) =>
      (i + 1).toString()
    );

    const renderContainerBox = (cellData: ContainerData) => {
      // Xử lý background color
      let backgroundColor = "";

      if (
        cellData &&
        "isYardPlan" in cellData &&
        (cellData as any).isYardPlan
      ) {
        // Nếu là yard plan, mặc định màu đỏ
        backgroundColor = "#c80a85";
      } else if (!inheritedCntrNos.includes(cellData?.cntrNo)) {
        // Nếu không phải inherited container, sử dụng color theo operator
        backgroundColor = getColorByOperator(cellData.color as ColorBlock);
      }

      return (
        <div
          className={`container-box ${
            cellData?.cYardJob && !inheritedCntrNos.includes(cellData?.cntrNo)
              ? "blinking"
              : ""
          }`}
          style={
            {
              backgroundColor: backgroundColor,
              "--blink-color":
                cYardJobConfig[
                  cellData?.cYardJob as keyof typeof cYardJobConfig
                ]?.color || "",

              // border: `1px solid ${
              //   cellData?.isSearch ? cellData.colorContainer : ""
              // }`,
            } as CSSProperties
          }
        >
          {/* Hiển thị icon nếu có cYardJob */}
          {cellData?.cYardJob &&
            !inheritedCntrNos.includes(cellData?.cntrNo) && (
              <div className="hideshow">
                {
                  cYardJobConfig[
                    cellData?.cYardJob as keyof typeof cYardJobConfig
                  ]?.icon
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
                    <div>{cellData?.cntrClass}</div>
                  </div>
                  <div className="flex-right">
                    <div>{cellData?.hcChk}</div>
                    <div>{cellData?.tp}</div>
                    <div>{cellData?.sz}</div>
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
            <div
              style={{
                width: "20px",
                height: "20px",
                border: "2px solid #f3f3f3",
                borderTop: "2px solid #3498db",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            ></div>
            <style jsx>{`
              @keyframes spin {
                0% {
                  transform: rotate(0deg);
                }
                100% {
                  transform: rotate(360deg);
                }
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
                            className={`grid-cell ${
                              hoverRange[getCellKey(rowIndex, tierIndex)] &&
                              isDeleteMode
                                ? "delete-hover"
                                : ""
                            } ${
                              hoverRange[getCellKey(rowIndex, tierIndex)]
                                ? "has-hover-range"
                                : ""
                            }`}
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
                          className={`grid-cell ${
                            hoverRange[getCellKey(rowIndex, tierIndex)] &&
                            isDeleteMode
                              ? "delete-hover"
                              : ""
                          } ${
                            hoverRange[getCellKey(rowIndex, tierIndex)]
                              ? "has-hover-range"
                              : ""
                          }`}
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
                              ? "background 0.19s, background-color 0.19s"
                              : "background-color 0.25s",
                            cursor: (() => {
                              // Ô bị cấm
                              if (typeof cellColors?.[cellKey] === "object" &&
                                  cellColors?.[cellKey]?.cellType === "restricted") {
                                return "not-allowed";
                              }
                              
                              // Trong delete mode, kiểm tra container thực tế
                              if (isDeleteMode) {
                                const actualContainer = filteredData.find(
                                  (d: any) =>
                                    parseInt(d.row) === rowIndex + 1 && 
                                    parseInt(d.tier) === tierIndex + 1 &&
                                    !(d as any).isYardPlan
                                );
                                return actualContainer ? "not-allowed" : "crosshair";
                              }
                              
                              return isColorBrushMode && selectedColor ? "crosshair" : "default";
                            })(),
                          }}
                        >
                          {cellData && renderContainerBox(cellData)}
                          {typeof cellColors?.[cellKey] === "object" &&
                            cellColors?.[cellKey]?.cellType ===
                              "restricted" && (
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
        <div
          className="grid-rows"
          style={{ display: `${SIZE.gridRowDisplay}` }}
        >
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
  }
);

YBayDetail.displayName = "YBayDetail";

export default YBayDetail;
