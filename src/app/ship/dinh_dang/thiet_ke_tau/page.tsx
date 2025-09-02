/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import Loading from "@/components/LoadingPage";
import BaySelectionModal from "@/components/BaySelectionModal";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { BayDesign } from "@/model/enums";
import { BayData } from "@/model/ship/ship-definition/shipInfo";
import {
  addBayDesign,
  addShipDesign,
  deleteShipDesign,
  getBayDetail,
  getShipDesign,
  updateBayDesign,
  updateShipDesign,
} from "@/services/ship-planning/api";
import { RadioChangeEvent } from "antd/lib";
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  useLayoutEffect,
} from "react";
import { TbLockFilled } from "react-icons/tb";
import { useSelector } from "react-redux";
import "./index.scss";
import { debounce } from "lodash";
import { useTranslations } from "next-intl";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import ShipDesignSidebar from "./ShipDesignSidebar";

interface SavedData {
  cBay: string;
  cLoai: string;
  cRow: string;
  cTier: string;
  position: string;
  cCntDg?: boolean; // Optional property for danger
  cCntHc?: boolean; // Optional property for high
  cntRf?: boolean; // Optional property for snow
}
interface GroupedBay {
  bay: string;
  arr: BayData[];
}
interface Option {
  label: string;
  value: string;
}

function ShipDesign() {
  const [selectedValues, setSelectedValues] = useState<any>([]);
  const data = { row: 24, tier: 17 };
  const dataNap = { rowNap: 118, tierNap: 2 };
  const [dataBay, setDataBay] = useState<BayData[]>([]);
  const { DECK, COVER, HOLD } = BayDesign;
  const t = useTranslations("ShipDesign");

  const [blockedDivs, setBlockedDivs] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false); // Thêm state loading
  const [selectedBay, setSelectedBay] = useState<string>(
    dataBay[0]?.bayAmount || ""
  );
  const [hamTier, setHamTier] = useState<number | null>(
    dataBay[0]?.maxHoldTier || null
  );
  const [soKhoang, setSoKhoang] = useState<number | null>(
    dataBay[0]?.hatchAmount || null
  );
  const [isDragging, setIsDragging] = useState(false); // Trạng thái đang kéo chuột
  const [dragStart, setDragStart] = useState<string | null>(null); // Vị trí bắt đầu kéo
  const [isRightMouseDown, setIsRightMouseDown] = useState(false); // Trạng thái chuột phải đang được nhấn

  const [selectedDivs, setSelectedDivs] = useState<Set<string>>(new Set()); // Để lưu các vị trí đã chọn
  const [addedBays, setAddedBays] = useState<any[]>([]); // Danh sách các mục đã thêm
  const [editedBays, setEditedBays] = useState<any[]>([]); // Danh sách các mục đã chỉnh sửa
  const [deletedBays, setDeletedBays] = useState<any[]>([]); // Danh sách các mục đã xóa
  //Tùy chọn Copy
  const [isCopyActive, setIsCopyActive] = useState(false);
  const [isPasteActive, setIsPasteActive] = useState(false);
  //Tùy chọn Tính năng
  const [isChoose, setIsChoose] = useState(false);
  const [isBlock, setIsBlock] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  // BaySelectionModal state
  const [isBaySelectionModalVisible, setIsBaySelectionModalVisible] =
    useState(false);
  const [dataHam, setDataHam] = useState({ rowHam: 24, tierHam: 2 });
  useEffect(() => {
    if (hamTier !== null) {
      setDataHam((prevDataHam) => ({ ...prevDataHam, tierHam: hamTier }));
    }
  }, [hamTier]);
  const shipData = useSelector(selectShipData);
  const [shipCD, setShipCD] = useState<string>("");

  const fetchShipDesign = async () => {
    try {
      if (shipData.shipData?.shipCD) {
        setShipCD(shipData.shipData.shipCD);
        const response = await getShipDesign(shipData.shipData?.shipCD || "");

        // Lưu lại dữ liệu paste hiện tại
        const currentPastedData = pastedData;
        const currentPastedBays = pastedBays;

        setLoadedBays([]);
        setShipDesignData([]);
        setInitialBayData([]);
        setDataBay(response.data);
        const firstBay = response.data[0]?.bayAmount || "";
        setSelectedBay(firstBay);

        // Khôi phục dữ liệu paste sau khi cập nhật dữ liệu server
        setPastedData(currentPastedData);
        setPastedBays(currentPastedBays);

        // Fetch dữ liệu cho bay đầu tiên ngay lập tức
        if (firstBay) {
          setTimeout(() => {
            fetchBayDetail(firstBay);
          }, 0);
        }

        // Kết hợp dữ liệu server với dữ liệu paste
        if (currentPastedData.length > 0) {
          setShipDesignData((prev) => {
            const combinedData = [...prev, ...currentPastedData];
            return combinedData;
          });
        }
      }
    } catch (error) {
      console.log("❌ fetchShipDesign error:", error);
    }
  };
  useEffect(() => {
    fetchShipDesign();
  }, [shipCD, shipData.shipData?.shipCD]);
  const [shipDesignData, setShipDesignData] = useState<any[]>([]); // ship-design
  const [loadedBays, setLoadedBays] = useState<string[]>([]); // loaded-bays
  const [initialBayData, setInitialBayData] = useState<any[]>([]);
  const [isLoadingBay, setIsLoadingBay] = useState(false); // Track bay loading state
  const [pastedData, setPastedData] = useState<SavedData[]>([]); // State to store pasted data temporarily
  const [pastedBays, setPastedBays] = useState<Set<string>>(new Set()); // Track which bays have pasted data

  const fetchBayDetail = async (bayAmount: string) => {
    if (!bayAmount || !shipData.shipData?.shipCD || isLoadingBay) return;

    setIsLoadingBay(true);
    try {
      // Luôn fetch dữ liệu mới từ server để đảm bảo tính chính xác
      const res = await getBayDetail(shipData.shipData?.shipCD, bayAmount);

      // Cập nhật initialBayData
      setInitialBayData((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.bayAmount === bayAmount
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            bayAmount,
            fetchedBayData:
              res.data.data && Array.isArray(res.data.data)
                ? res.data.data
                : [],
          };
          return updated;
        } else {
          return [
            ...prev,
            {
              bayAmount,
              fetchedBayData:
                res.data.data && Array.isArray(res.data.data)
                  ? res.data.data
                  : [],
            },
          ];
        }
      });

      // Cập nhật shipDesignData - ưu tiên dữ liệu tạm thời và paste
      setShipDesignData((prev) => {
        // Loại bỏ dữ liệu cũ của bay này
        const filteredData = prev.filter((data) => data.cBay !== bayAmount);

        // Kiểm tra xem bay này có dữ liệu tạm thời không
        const hasTempData = bayTempData[bayAmount];

        // Kiểm tra xem bay này có dữ liệu paste không
        const hasPastedData = pastedBays.has(bayAmount);
        const bayPastedData = pastedData.filter(
          (data) => data.cBay === bayAmount
        );

        // Kết hợp dữ liệu tạm thời và paste
        let combinedData: SavedData[] = [];

        // Nếu có dữ liệu tạm thời, thêm vào combinedData
        if (hasTempData) {
          // Chuyển đổi dữ liệu tạm thời thành format SavedData
          const tempDataArray: SavedData[] = [];

          // Thêm selected divs với dữ liệu input fields
          hasTempData.selectedDivs.forEach((position) => {
            const [, tier, row] = position.split("-");
            const section = position.split("-")[0];
            const rowIndex = parseInt(row, 10);
            const tierIndex = parseInt(tier, 10);

            // Xử lý dữ liệu dựa trên section (DECK hoặc HOLD)
            let cRow = "";
            let cTier = "";

            if (section === DECK) {
              cRow = hasTempData.cBayRow[rowIndex] || "";
              cTier = hasTempData.cBayTier[tierIndex] || "";
            } else if (section === HOLD) {
              cRow = hasTempData.cBayHamRow[rowIndex] || "";
              cTier = hasTempData.cBayHamTier[tierIndex] || "";
            }

            tempDataArray.push({
              cBay: bayAmount,
              cLoai: section,
              cRow: cRow,
              cTier: cTier,
              position: position,
            });
          });

          // Thêm blocked divs
          hasTempData.blockedDivs.forEach((position) => {
            const [, tier, row] = position.split("-");
            const section = position.split("-")[0];
            const rowIndex = parseInt(row, 10);
            const tierIndex = parseInt(tier, 10);

            // Xử lý dữ liệu dựa trên section (DECK hoặc HOLD)
            let cRow = "";
            let cTier = "";

            if (section === DECK) {
              cRow = hasTempData.cBayRow[rowIndex] || "";
              cTier = hasTempData.cBayTier[tierIndex] || "";
            } else if (section === HOLD) {
              cRow = hasTempData.cBayHamRow[rowIndex] || "";
              cTier = hasTempData.cBayHamTier[tierIndex] || "";
            }

            tempDataArray.push({
              cBay: bayAmount,
              cLoai: "block",
              cRow: cRow,
              cTier: cTier,
              position: position,
            });
          });

          // Thêm dangered divs
          hasTempData.dangeredDivs.forEach((position) => {
            const [, tier, row] = position.split("-");
            const section = position.split("-")[0];
            const rowIndex = parseInt(row, 10);
            const tierIndex = parseInt(tier, 10);

            // Xử lý dữ liệu dựa trên section (DECK hoặc HOLD)
            let cRow = "";
            let cTier = "";

            if (section === DECK) {
              cRow = hasTempData.cBayRow[rowIndex] || "";
              cTier = hasTempData.cBayTier[tierIndex] || "";
            } else if (section === HOLD) {
              cRow = hasTempData.cBayHamRow[rowIndex] || "";
              cTier = hasTempData.cBayHamTier[tierIndex] || "";
            }

            tempDataArray.push({
              cBay: bayAmount,
              cLoai: section,
              cRow: cRow,
              cTier: cTier,
              position: position,
              cCntDg: true,
            });
          });

          // Thêm highed divs
          hasTempData.highedDivs.forEach((position) => {
            const [, tier, row] = position.split("-");
            const section = position.split("-")[0];
            const rowIndex = parseInt(row, 10);
            const tierIndex = parseInt(tier, 10);

            // Xử lý dữ liệu dựa trên section (DECK hoặc HOLD)
            let cRow = "";
            let cTier = "";

            if (section === DECK) {
              cRow = hasTempData.cBayRow[rowIndex] || "";
              cTier = hasTempData.cBayTier[tierIndex] || "";
            } else if (section === HOLD) {
              cRow = hasTempData.cBayHamRow[rowIndex] || "";
              cTier = hasTempData.cBayHamTier[tierIndex] || "";
            }

            tempDataArray.push({
              cBay: bayAmount,
              cLoai: section,
              cRow: cRow,
              cTier: cTier,
              position: position,
              cCntHc: true,
            });
          });

          // Thêm snowed divs
          hasTempData.snowedDivs.forEach((position) => {
            const [, tier, row] = position.split("-");
            const section = position.split("-")[0];
            const rowIndex = parseInt(row, 10);
            const tierIndex = parseInt(tier, 10);

            // Xử lý dữ liệu dựa trên section (DECK hoặc HOLD)
            let cRow = "";
            let cTier = "";

            if (section === DECK) {
              cRow = hasTempData.cBayRow[rowIndex] || "";
              cTier = hasTempData.cBayTier[tierIndex] || "";
            } else if (section === HOLD) {
              cRow = hasTempData.cBayHamRow[rowIndex] || "";
              cTier = hasTempData.cBayHamTier[tierIndex] || "";
            }

            tempDataArray.push({
              cBay: bayAmount,
              cLoai: section,
              cRow: cRow,
              cTier: cTier,
              position: position,
              cntRf: true,
            });
          });

          combinedData = [...combinedData, ...tempDataArray];
        }

        // Nếu có dữ liệu paste, thêm vào combinedData (ưu tiên paste nếu trùng position)
        if (hasPastedData && bayPastedData.length > 0) {
          // Tạo map để kiểm tra trùng lặp position
          const tempDataPositions = new Set();
          if (hasTempData) {
            hasTempData.selectedDivs.forEach((pos) =>
              tempDataPositions.add(pos)
            );
            hasTempData.blockedDivs.forEach((pos) =>
              tempDataPositions.add(pos)
            );
            hasTempData.dangeredDivs.forEach((pos) =>
              tempDataPositions.add(pos)
            );
            hasTempData.highedDivs.forEach((pos) => tempDataPositions.add(pos));
            hasTempData.snowedDivs.forEach((pos) => tempDataPositions.add(pos));
          }

          // Lọc dữ liệu paste để loại bỏ những position đã có trong temp data
          const filteredPasteData = bayPastedData.filter(
            (data) => !tempDataPositions.has(data.position)
          );
          combinedData = [...combinedData, ...filteredPasteData];
        }

        // Nếu không có dữ liệu tạm thời và paste, sử dụng dữ liệu từ server
        if (combinedData.length === 0) {
          combinedData =
            res.data.data && Array.isArray(res.data.data) ? res.data.data : [];
        }

        const newData = [...filteredData, ...combinedData];

        return newData;
      });

      // Cập nhật loadedBays
      if (!loadedBays.includes(bayAmount)) {
        setLoadedBays((prev) => [...prev, bayAmount]);
      }

      // Không cần cập nhật trạng thái ở đây vì useEffect sẽ tự động cập nhật khi shipDesignData thay đổi
    } catch (error) {
      console.error("❌ [DEBUG] Lỗi khi fetch dữ liệu bay:", error);
      // Không cần cập nhật trạng thái ở đây vì useEffect sẽ tự động cập nhật
    } finally {
      setIsLoadingBay(false);
    }
  };

  // Cơ chế duy nhất để cập nhật bay state và configurations
  useEffect(() => {
    if (selectedBay) {
      // Kết hợp dữ liệu server với dữ liệu paste cho bay hiện tại
      const serverData = shipDesignData.filter(
        (data) => data.cBay === selectedBay
      );
      const pastedDataForBay = pastedData.filter(
        (data) => data.cBay === selectedBay
      );

      // Kết hợp dữ liệu server với dữ liệu paste để đảm bảo không mất dữ liệu
      let currentBayData: SavedData[] = [];

      if (pastedDataForBay.length > 0) {
        // Nếu có dữ liệu paste, kết hợp với server data
        const serverPositions = new Set(
          serverData.map((item) => item.position)
        );

        // Lấy tất cả dữ liệu server
        currentBayData = [...serverData];

        // Thêm dữ liệu paste cho những position chưa có trong server
        pastedDataForBay.forEach((pasteItem) => {
          if (!serverPositions.has(pasteItem.position)) {
            currentBayData.push(pasteItem);
          }
        });
      } else {
        // Nếu không có dữ liệu paste, chỉ dùng server data
        currentBayData = serverData;
      }

      // Cập nhật trạng thái bay hiện tại
      updateBayState(selectedBay, currentBayData);
      // Cập nhật configurations
      updateBayConfigurations(shipDesignData);
    }
  }, [shipDesignData, selectedBay, pastedData]);

  //hàm sử dụng cho checkbox tùy Chỉnh Copy
  const handleChange = (checkedValues: Option[]) => {
    setSelectedValues(checkedValues); // Update selected values based on options
  };

  const [value, setValue] = useState();
  //hàm sử dụng cho radio Xem lại
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };

  // Function to handle the addition of new bay inputs
  const handleAddBay = () => {
    // Tạo số bay mới dựa trên bay cuối cùng trong danh sách
    const lastBay = dataBay[dataBay.length - 1]?.bayAmount || "00";
    let nextBayNumber = parseInt(lastBay);

    // Kiểm tra xem bay hiện tại là cuối của nhóm 3 không (03, 07, 11, etc.)
    if (nextBayNumber % 4 === 3) {
      // Nếu là cuối nhóm, tăng lên 2 đơn vị để bắt đầu nhóm mới
      nextBayNumber += 2;
    } else {
      // Nếu không phải cuối nhóm, tăng lên 1 đơn vị
      nextBayNumber += 1;
    }
    const newBayNumber = nextBayNumber.toString().padStart(2, "0");
    const newBay = {
      bayAmount: newBayNumber,
      maxHoldTier: 0,
      hatchAmount: 0,
      uniqueKey: `${Date.now()}`,
    };
    setDataBay((prevDataBay) => [...prevDataBay, newBay]);
    setAddedBays((prev) => [...prev, newBay]); // Lưu vào danh sách các mục đã thêm
    setIsEditing(newBay.bayAmount);
    setEditableValue(newBay.bayAmount);
    setSelectedBay(newBay.bayAmount);
    // Add setTimeout to ensure DOM has updated before focusing
    setTimeout(() => {
      if (editInputRef.current) {
        editInputRef.current.focus();
        editInputRef.current.select(); // Optional: selects all text in the input
      }
    }, 0);
  };

  const [copiedData, setCopiedData] = useState<SavedData[]>([]); // State to store copied data

  const handleCopyClick = () => {
    setIsCopyActive((prev) => !prev);
    setIsPasteActive(false);
    setCopiedData([]); // Clear previous copied data

    // Filter to include only data from the selected bay and matching position prefixes
    const dataToCopy: SavedData[] = shipDesignData.filter((data: SavedData) => {
      const posxiosPrefix = data.cLoai; // Get prefix from position

      return (
        data.cBay === selectedBay &&
        selectedValues.map((v: any) => v.value).includes(posxiosPrefix)
      );
    });

    // Set the copied data state and provide feedback
    setCopiedData(dataToCopy);

    if (dataToCopy.length > 0) {
      showSuccess(t("dataCopy"));
    } else {
      showWarning(t("noMatchingData"));
    }
  };

  const handlePasteClick = () => {
    setIsPasteActive((prev) => !prev); // Toggle paste state
    setIsCopyActive(false);
    if (copiedData.length === 0) {
      showWarning(t("noDataPaste"));
      return;
    }

    // Show bay selection modal instead of directly pasting
    setIsBaySelectionModalVisible(true);
  };

  const handlePasteToBays = (selectedBays: string[]) => {
    if (copiedData.length === 0) {
      showWarning(t("noDataPaste"));
      return;
    }

    // Create new data for each selected bay
    const newPastedData: SavedData[] = [];

    selectedBays.forEach((bay) => {
      const newData = copiedData.map((data) => ({
        ...data,
        cBay: bay, // Update to the selected bay
        // Đảm bảo giữ nguyên tất cả thông tin quan trọng
        cRow: data.cRow || "",
        cTier: data.cTier || "",
        position: data.position,
        cLoai: data.cLoai,
        cCntDg: data.cCntDg || false,
        cCntHc: data.cCntHc || false,
        cntRf: data.cntRf || false,
      }));

      newPastedData.push(...newData);
    });

    // Update pasted data state
    setPastedData((prev) => {
      // Remove existing pasted data for selected bays
      const filtered = prev.filter((data) => !selectedBays.includes(data.cBay));
      return [...filtered, ...newPastedData];
    });

    // Update pasted bays tracking
    setPastedBays((prev) => {
      const newSet = new Set(prev);
      selectedBays.forEach((bay) => newSet.add(bay));
      return newSet;
    });

    // Combine server data with pasted data for display
    const combinedData = [...shipDesignData, ...newPastedData];
    setShipDesignData(combinedData);

    // Immediately update current bay state if it was pasted to
    if (selectedBays.includes(selectedBay)) {
      const currentBayData = combinedData.filter(
        (data: SavedData) => data.cBay === selectedBay
      );
      // Update immediately without waiting for useEffect
      updateBayState(selectedBay, currentBayData);

      // Force immediate UI update by updating all state sets
      const baySelectedDivs = new Set(
        currentBayData
          .filter(
            (data: SavedData) =>
              data.cLoai === DECK || data.cLoai === HOLD || data.cLoai === COVER
          )
          .map((data: SavedData) => data.position)
      );
      const bayBlockedDivs = new Set(
        currentBayData
          .filter((data: SavedData) => data.cLoai === "block")
          .map((data: SavedData) => data.position)
      );
      const bayDangeredDivs = new Set(
        currentBayData
          .filter((data: SavedData) => data.cCntDg)
          .map((data: SavedData) => data.position)
      );
      const bayHighedDivs = new Set(
        currentBayData
          .filter((data: SavedData) => data.cCntHc)
          .map((data: SavedData) => data.position)
      );
      const baySnowedDivs = new Set(
        currentBayData
          .filter((data: SavedData) => data.cntRf)
          .map((data: SavedData) => data.position)
      );

      setSelectedDivs(baySelectedDivs);
      setBlockedDivs(bayBlockedDivs);
      setDangeredDivs(bayDangeredDivs);
      setHighedDivs(bayHighedDivs);
      setSnowedDivs(baySnowedDivs);

      // Xử lý dữ liệu input fields từ dữ liệu paste cho bay hiện tại
      const tempCBayRow: { [pos: number]: string } = {
        ...(cBayRow[selectedBay] || {}),
      };
      const tempCBayTier: { [pos: number]: string } = {
        ...(cBayTier[selectedBay] || {}),
      };
      const tempCBayHamRow: { [pos: number]: string } = {
        ...(cBayHamRow[selectedBay] || {}),
      };
      const tempCBayHamTier: { [pos: number]: string } = {
        ...(cBayHamTier[selectedBay] || {}),
      };

      // Cập nhật dữ liệu input fields từ dữ liệu paste
      currentBayData.forEach((data: SavedData) => {
        if (data.position) {
          const [, tier, row] = data.position.split("-");
          const section = data.position.split("-")[0];
          const rowIndex = parseInt(row, 10);
          const tierIndex = parseInt(tier, 10);

          if (section === DECK) {
            if (data.cRow) tempCBayRow[rowIndex] = data.cRow;
            if (data.cTier) tempCBayTier[tierIndex] = data.cTier;
          } else if (section === HOLD) {
            if (data.cRow) tempCBayHamRow[rowIndex] = data.cRow;
            if (data.cTier) tempCBayHamTier[tierIndex] = data.cTier;
          }
        }
      });

      // Cập nhật dữ liệu tạm thời cho bay hiện tại
      setBayTempData((prev) => ({
        ...prev,
        [selectedBay]: {
          selectedDivs: baySelectedDivs,
          blockedDivs: bayBlockedDivs,
          dangeredDivs: bayDangeredDivs,
          highedDivs: bayHighedDivs,
          snowedDivs: baySnowedDivs,
          cBayRow: tempCBayRow,
          cBayTier: tempCBayTier,
          cBayHamRow: tempCBayHamRow,
          cBayHamTier: tempCBayHamTier,
        },
      }));
    }

    // Update configurations with the new data
    updateBayConfigurations(combinedData);

    // Save to localStorage for temporary storage
    localStorage.setItem("ship-design", JSON.stringify(combinedData));
    localStorage.setItem("ship-design-main", JSON.stringify(combinedData));

    // Force refresh print component to pick up new data immediately
    setPrintVersion((v) => {
      const newVersion = v + 1;

      return newVersion;
    });

    // Mark pasted bays as loaded for UI and update temp data
    selectedBays.forEach((bay) => {
      if (!loadedBays.includes(bay)) {
        setLoadedBays((prev) => [...prev, bay]);
      }

      // Cập nhật dữ liệu tạm thời cho tất cả các bay được paste
      const bayData = combinedData.filter(
        (data: SavedData) => data.cBay === bay
      );
      if (bayData.length > 0) {
        const baySelectedDivs = new Set(
          bayData
            .filter(
              (data: SavedData) =>
                data.cLoai === DECK ||
                data.cLoai === HOLD ||
                data.cLoai === COVER
            )
            .map((data: SavedData) => data.position)
        );
        const bayBlockedDivs = new Set(
          bayData
            .filter((data: SavedData) => data.cLoai === "block")
            .map((data: SavedData) => data.position)
        );
        const bayDangeredDivs = new Set(
          bayData
            .filter((data: SavedData) => data.cCntDg)
            .map((data: SavedData) => data.position)
        );
        const bayHighedDivs = new Set(
          bayData
            .filter((data: SavedData) => data.cCntHc)
            .map((data: SavedData) => data.position)
        );
        const baySnowedDivs = new Set(
          bayData
            .filter((data: SavedData) => data.cntRf)
            .map((data: SavedData) => data.position)
        );

        // Xử lý dữ liệu input fields từ dữ liệu paste
        const tempCBayRow: { [pos: number]: string } = {
          ...(cBayRow[bay] || {}),
        };
        const tempCBayTier: { [pos: number]: string } = {
          ...(cBayTier[bay] || {}),
        };
        const tempCBayHamRow: { [pos: number]: string } = {
          ...(cBayHamRow[bay] || {}),
        };
        const tempCBayHamTier: { [pos: number]: string } = {
          ...(cBayHamTier[bay] || {}),
        };

        // Cập nhật dữ liệu input fields từ dữ liệu paste
        bayData.forEach((data: SavedData) => {
          if (data.position) {
            const [, tier, row] = data.position.split("-");
            const section = data.position.split("-")[0];
            const rowIndex = parseInt(row, 10);
            const tierIndex = parseInt(tier, 10);

            if (section === DECK) {
              if (data.cRow) tempCBayRow[rowIndex] = data.cRow;
              if (data.cTier) tempCBayTier[tierIndex] = data.cTier;
            } else if (section === HOLD) {
              if (data.cRow) tempCBayHamRow[rowIndex] = data.cRow;
              if (data.cTier) tempCBayHamTier[tierIndex] = data.cTier;
            }
          }
        });

        // Cập nhật dữ liệu tạm thời cho bay này
        setBayTempData((prev) => ({
          ...prev,
          [bay]: {
            selectedDivs: baySelectedDivs,
            blockedDivs: bayBlockedDivs,
            dangeredDivs: bayDangeredDivs,
            highedDivs: bayHighedDivs,
            snowedDivs: baySnowedDivs,
            cBayRow: tempCBayRow,
            cBayTier: tempCBayTier,
            cBayHamRow: tempCBayHamRow,
            cBayHamTier: tempCBayHamTier,
          },
        }));
      }
    });

    // Update initialBayData for pasted bays to ensure save detection works correctly
    // This ensures pasted data is recognized as "new" and will be saved
    setInitialBayData((prev) => {
      const updated = [...prev];
      selectedBays.forEach((bay) => {
        const existingIndex = updated.findIndex(
          (item) => item.bayAmount === bay
        );
        if (existingIndex >= 0) {
          // Update existing bay data to mark as changed
          updated[existingIndex] = { bayAmount: bay, fetchedBayData: [] };
        } else {
          // Add new bay data
          updated.push({ bayAmount: bay, fetchedBayData: [] });
        }
      });
      return updated;
    });

    // Close the modal after paste is complete
    setIsBaySelectionModalVisible(false);

    showSuccess(t("dataPasteSuccess"));
  };

  const handleChoose = () => {
    setIsChoose((prev) => {
      const newState = !prev;
      if (newState) {
        setIsBlock(false);
        setIsHigh(false);
        setIsSnow(false);
        setIsDanger(false);
        setIsDelete(false);
      }
      return newState;
    });
  };

  const handleBlock = () => {
    setIsBlock((prev) => {
      const newState = !prev;
      if (newState) {
        setIsChoose(false);
        setIsHigh(false);
        setIsSnow(false);
        setIsDanger(false);
        setIsDelete(false);
      }
      return newState;
    });
  };
  const handleDelete = () => {
    setIsDelete((prev) => {
      const newState = !prev;
      if (newState) {
        setIsChoose(false);
        setIsHigh(false);
        setIsSnow(false);
        setIsDanger(false);
        setIsBlock(false);
      }
      return newState;
    });
  };
  const [dangeredDivs, setDangeredDivs] = useState<Set<string>>(new Set());
  const [highedDivs, setHighedDivs] = useState<Set<string>>(new Set());
  const [snowedDivs, setSnowedDivs] = useState<Set<string>>(new Set());
  const [isDanger, setIsDanger] = useState(false);
  const [isHigh, setIsHigh] = useState(false);
  const [isSnow, setIsSnow] = useState(false);
  // Print version key to force print component refresh
  const [printVersion, setPrintVersion] = useState<number>(0);

  // Auto-scaling for ship design content
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState<number>(1);

  const updateScale = useCallback(() => {
    const containerEl = containerRef.current;
    const contentEl = contentRef.current;
    if (!containerEl || !contentEl) return;

    // Give time for layout to settle
    setTimeout(() => {
      try {
        // Measure available space in container
        const containerRect = containerEl.getBoundingClientRect();
        const availableWidth = Math.max(0, containerRect.width - 20); // Account for padding
        const availableHeight = Math.max(0, containerRect.height - 20);

        // Get the scroll-container element to measure actual content size
        const scrollContainer = contentEl.querySelector(
          ".scroll-container"
        ) as HTMLElement;
        if (!scrollContainer) {
          setScale(1);
          return;
        }

        // Measure content's natural size
        const contentWidth =
          scrollContainer.scrollWidth || scrollContainer.offsetWidth;
        const contentHeight =
          scrollContainer.scrollHeight || scrollContainer.offsetHeight;

        if (
          contentWidth === 0 ||
          contentHeight === 0 ||
          availableWidth === 0 ||
          availableHeight === 0
        ) {
          setScale(1);
          return;
        }

        // Calculate scale to fit within container
        const scaleX = availableWidth / contentWidth;
        const scaleY = availableHeight / contentHeight;

        // Strategy: Always try to fill the container as much as possible
        // Use minimum scale to ensure content fits, but prioritize using available space
        let nextScale = Math.min(scaleX, scaleY);

        // If content is much smaller than container, allow scaling up to use more space
        if (nextScale > 1.2) {
          // Content is small, scale up to use more space but not too much
          nextScale = Math.min(nextScale, 1.8);
        }

        // Allow both scale up and scale down, but with reasonable limits
        // Min: 0.2 (scale down to 20% minimum)
        // Max: 2.0 (scale up to 200% maximum)
        const clampedScale = Math.max(0.2, Math.min(nextScale, 2.0));

        setScale(clampedScale);
      } catch (error) {
        console.error("Error in updateScale:", error);
        setScale(1);
      }
    }, 50);
  }, []);

  const handleDanger = () => {
    setIsDanger((prev) => {
      const newState = !prev;
      if (newState) {
        setIsChoose(false);
        setIsHigh(false);
        setIsBlock(false);
        setIsSnow(false);
        setIsDelete(false);
      }
      return newState;
    });
  };

  const handleHigh = () => {
    setIsHigh((prev) => {
      const newState = !prev;
      if (newState) {
        setIsChoose(false);
        setIsDanger(false);
        setIsBlock(false);
        setIsSnow(false);
        setIsDelete(false);
      }
      return newState;
    });
  };

  const handleSnow = () => {
    setIsSnow((prev) => {
      const newState = !prev;
      if (newState) {
        setIsChoose(false);
        setIsDanger(false);
        setIsBlock(false);
        setIsHigh(false);
        setIsDelete(false);
      }
      return newState;
    });
  };

  // Define state for each bay configuration object
  const [cBayRow, setCBayRow] = useState<{
    [bay: string]: { [pos: number]: string };
  }>({});
  const [cBayTier, setCBayTier] = useState<{
    [bay: string]: { [pos: number]: string };
  }>({});
  const [cBayHamRow, setCBayHamRow] = useState<{
    [bay: string]: { [pos: number]: string };
  }>({});
  const [cBayHamTier, setCBayHamTier] = useState<{
    [bay: string]: { [pos: number]: string };
  }>({});
  const validateInputs = (): boolean => {
    const rows = Object.entries(cBayRow[selectedBay] || {});
    const tiers = Object.entries(cBayTier[selectedBay] || {});
    const rowsHam = Object.entries(cBayHamRow[selectedBay] || {});
    const tiersHam = Object.entries(cBayHamTier[selectedBay] || {});

    // Kiểm tra các input hàng boong
    const allRowsFilled = Array.from({ length: data.row }).every(
      (_, rowIndex) => {
        if (isRowSelected(rowIndex)) {
          return rows.some(
            ([key, value]) =>
              parseInt(key, 10) === rowIndex && value.trim() !== ""
          );
        }
        return true; // Không kiểm tra nếu hàng không được chọn
      }
    );

    // Kiểm tra các input tầng boong
    const allTiersFilled = Array.from({ length: data.tier }).every(
      (_, tierIndex) => {
        if (isTierSelected(tierIndex)) {
          return tiers.some(
            ([key, value]) =>
              parseInt(key, 10) === tierIndex && value.trim() !== ""
          );
        }
        return true; // Không kiểm tra nếu tầng không được chọn
      }
    );

    // Kiểm tra các input hàng hầm
    const allRowsHamFilled = Array.from({ length: dataHam.rowHam }).every(
      (_, rowIndex) => {
        if (isHamRowSelected(rowIndex)) {
          return rowsHam.some(
            ([key, value]) =>
              parseInt(key, 10) === rowIndex && value.trim() !== ""
          );
        }
        return true; // Không kiểm tra nếu hàng không được chọn
      }
    );

    // Kiểm tra các input tầng hầm
    const allTiersHamFilled = Array.from({ length: dataHam.tierHam }).every(
      (_, tierIndex) => {
        if (isHamTierSelected(tierIndex)) {
          return tiersHam.some(
            ([key, value]) =>
              parseInt(key, 10) === tierIndex && value.trim() !== ""
          );
        }
        return true; // Không kiểm tra nếu tầng không được chọn
      }
    );

    if (!allRowsFilled) {
      showWarning(t("validateDeckRowsError"));
      return false;
    }

    if (!allTiersFilled) {
      showWarning(t("validateDeckTiersError"));
      return false;
    }

    if (!allRowsHamFilled) {
      showWarning(t("validateHoldRowsError"));
      return false;
    }

    if (!allTiersHamFilled) {
      showWarning(t("validateHoldTiersError"));
      return false;
    }

    return true;
  };

  // Function to update bay configurations from localStorage data
  const updateBayConfigurations = (DesignData: any) => {
    // Temporary storage for processing data before setting state
    const tempCBayRow: { [bay: string]: { [pos: number]: string } } = {};
    const tempCBayTier: { [bay: string]: { [pos: number]: string } } = {};
    const tempCBayHamRow: { [bay: string]: { [pos: number]: string } } = {};
    const tempCBayHamTier: { [bay: string]: { [pos: number]: string } } = {};

    // Load saved data from localStorage, assuming cBay is an array of SavedData objects
    const cBay: SavedData[] = DesignData;

    // Iterate through cBay to categorize data into respective bay configurations based on cLoai
    cBay.forEach((data) => {
      const { cBay: bay, cRow, cTier, position } = data;

      if (!bay || !position) return; // Ensure bay and position exist
      const type = position.split("-")[0];
      const posValue = parseInt(position.split("-").pop() || "0", 10);
      const posKey = parseInt(position.split("-")[1], 10);

      if (type === DECK) {
        if (cRow) {
          if (!tempCBayRow[bay]) tempCBayRow[bay] = {};
          tempCBayRow[bay][posValue] = cRow;
        }
        if (cTier) {
          if (!tempCBayTier[bay]) tempCBayTier[bay] = {};
          if (!Object.values(tempCBayTier[bay]).includes(cTier)) {
            tempCBayTier[bay][posKey] = cTier;
          }
        }
      } else if (type === HOLD) {
        if (cRow) {
          if (!tempCBayHamRow[bay]) tempCBayHamRow[bay] = {};
          tempCBayHamRow[bay][posValue] = cRow;
        }
        if (cTier) {
          if (!tempCBayHamTier[bay]) tempCBayHamTier[bay] = {};
          if (!Object.values(tempCBayHamTier[bay]).includes(cTier)) {
            tempCBayHamTier[bay][posKey] = cTier;
          }
        }
      }
    });

    // Sort only the entries in tempCBayRow and tempCBayHamRow based on the posValue
    const sortEntries = (obj: { [key: string]: { [key: number]: string } }) => {
      Object.keys(obj).forEach((bay) => {
        obj[bay] = Object.keys(obj[bay])
          .sort((a, b) => parseInt(a) - parseInt(b))
          .reduce<{ [key: number]: string }>((sortedObj, key) => {
            sortedObj[parseInt(key, 10)] = obj[bay][parseInt(key, 10)];
            return sortedObj;
          }, {});
      });
    };

    // Apply sorting to tempCBayRow and tempCBayHamRow
    sortEntries(tempCBayRow);
    sortEntries(tempCBayHamRow);

    // Set the state with sorted data
    setCBayRow(tempCBayRow);
    setCBayTier(tempCBayTier);
    setCBayHamRow(tempCBayHamRow);
    setCBayHamTier(tempCBayHamTier);
  };
  const handleSave = async () => {
    // Kiểm tra dữ liệu đầu vào trước khi tiếp tục
    if (!validateInputs()) return;

    // Lưu dữ liệu của bay hiện tại và lấy dữ liệu sơ đồ tàu đã được cập nhật
    const updatedShipDesignData = saveBayData(shipDesignData);

    // Danh sách quản lý các thay đổi của các bay
    const baysToAdd: any[] = []; // Danh sách bay mới cần thêm
    const baysToUpdate: any[] = []; // Danh sách bay cần cập nhật
    const changedBayIds: string[] = []; // ID của các bay có  không thay đổi
    const groupedBayData: GroupedBay[] = []; // Dữ liệu bay được nhóm

    // Nhóm và xử lý các bay để cập nhật hoặc thêm mới
    updatedShipDesignData.forEach((bay) => {
      const initialBay = initialBayData.find(
        (item) => item.bayAmount === bay.cBay && item.fetchedBayData.length > 0
      );

      if (!initialBay) {
        // Bay mới chưa có trong dữ liệu ban đầu (add)
        baysToAdd.push(bay);
      } else {
        // Bay đã tồn tại => kiểm tra sự khác biệt
        const fetchedBayData = updatedShipDesignData.filter(
          (item) => item.cBay === bay.cBay
        );

        // So sánh nội dung chi tiết thay vì chỉ so sánh độ dài
        const normalize = (arr: any[]) =>
          arr
            .map((d) => ({
              position: d.position,
              cRow: d.cRow || "",
              cTier: d.cTier || "",
              cLoai: d.cLoai || "",
              cCntDg: !!d.cCntDg,
              cCntHc: !!d.cCntHc,
              cntRf: !!d.cntRf,
            }))
            .sort((a, b) => a.position.localeCompare(b.position));

        const updatedNorm = normalize(fetchedBayData);
        const initialNorm = normalize(initialBay.fetchedBayData);
        const isSameContent =
          updatedNorm.length === initialNorm.length &&
          JSON.stringify(updatedNorm) === JSON.stringify(initialNorm);

        if (!isSameContent) {
          baysToUpdate.push(bay); // Thêm vào danh sách cần cập nhật
        } else if (!changedBayIds.includes(initialBay.bayAmount)) {
          changedBayIds.push(initialBay.bayAmount); // Lưu ID của các bay không thay đổi
        }
      }
    });

    // Tìm các bay bị thiếu dựa trên dữ liệu ban đầu
    const findMissingBayAmounts = (): string[] => {
      // Lấy tất cả các cBay từ data
      const updatedBayIds = new Set(baysToUpdate.map((item) => item.cBay));

      // Tìm các bayAmount không có trong data dựa trên cBay
      return initialBayData
        .filter(
          (bay) =>
            // Bỏ qua nếu fetchedBayData rỗng
            bay.fetchedBayData.length > 0 &&
            bay.fetchedBayData.every(
              (fetched: any) => !updatedBayIds.has(fetched.cBay)
            )
        )
        .map((bay) => bay.bayAmount);
    };

    const missingBayAmounts = findMissingBayAmounts();
    // Nhóm dữ liệu theo `cBay`
    baysToUpdate.forEach((item: any) => {
      const existingBay = groupedBayData.find(
        (bay: any) => bay.bay === item.cBay
      );
      if (existingBay) {
        existingBay.arr.push(item);
      } else {
        groupedBayData.push({
          bay: item.cBay,
          arr: [item],
        });
      }
    });

    const missingChangedBays = missingBayAmounts.filter(
      (item) => !changedBayIds.includes(item)
    );
    // Nhóm lại dữ liệu bay sau khi xử lý
    missingChangedBays.forEach((missingBay) => {
      const existingBay = groupedBayData.find(
        (group) => group.bay === missingBay
      );
      if (!existingBay) {
        groupedBayData.push({
          bay: missingBay,
          arr: [],
        });
      }
    });

    try {
      const dataBayAmount: any = {
        bays: addedBays,
      };
      const dataBayAmountUpdate: any = {
        bays: editedBays,
      };
      const dataBayAmountDelete: any = {
        bayHatchIds: deletedBays,
      };
      const dataAddBayDesgin: any = {
        bays: baysToAdd,
      };
      const dataUpdateBayDesgin: any = {
        bays: groupedBayData,
      };

      setLoading(true);
      if (dataBayAmount.bays.length > 0) {
        await addShipDesign(shipCD, dataBayAmount);
        setAddedBays([]);
        showSuccess(t("toastAddBaySuccess"));
      }
      if (dataBayAmountUpdate.bays.length > 0) {
        await updateShipDesign(shipCD, dataBayAmountUpdate);
        setEditedBays([]);
        showSuccess(`${t("toastUpdateBaySuccess")}`);
      }
      if (dataBayAmountDelete.bayHatchIds.length > 0) {
        await deleteShipDesign(dataBayAmountDelete);
        setDeletedBays([]);
        showSuccess(`${t("toastDeleteBaySuccess")}`);
      }
      if (baysToAdd.length > 0) {
        await addBayDesign(shipCD, dataAddBayDesgin);
        showSuccess(`${t("toastAddBayDesignSuccess")}`);
      }

      if (baysToUpdate.length >= 0) {
        await updateBayDesign(shipCD, dataUpdateBayDesgin);
        showSuccess(`${t("toastUpdateBayDesignSuccess")}`);
      }

      // Lưu thông tin bay hiện tại
      const currentSelectedBay = selectedBay;

      // Xác định các bay đã được save (có trong baysToUpdate hoặc baysToAdd)
      const savedBays = new Set([
        ...baysToUpdate.map((bay) => bay.cBay),
        ...baysToAdd.map((bay) => bay.cBay),
        ...deletedBays, // Các bay bị xóa cũng cần xóa dữ liệu paste
      ]);

      // Lưu lại dữ liệu paste cho các bay chưa được save
      const remainingPastedData = pastedData.filter(
        (data) => !savedBays.has(data.cBay)
      );
      const remainingPastedBays = new Set(pastedBays);
      savedBays.forEach((bay) => remainingPastedBays.delete(bay));

      // Refresh ship design data to ensure all bay information is up to date
      await fetchShipDesign();

      // Khôi phục dữ liệu paste cho các bay chưa được save
      setPastedData(remainingPastedData);
      setPastedBays(remainingPastedBays);

      // Kết hợp dữ liệu server với dữ liệu paste còn lại
      setShipDesignData((prev) => {
        const combinedData = [...prev, ...remainingPastedData];
        return combinedData;
      });

      // Fetch lại dữ liệu cho bay hiện tại sau khi save
      if (currentSelectedBay) {
        await fetchBayDetail(currentSelectedBay);
      }

      // Bump print version so print component reloads fresh data
      setPrintVersion((v) => {
        const newVersion = v + 1;
        return newVersion;
      });
    } catch (error) {
      console.log(error);
      showError(`${t("toastErrorSaveBay")}`);
    } finally {
      setLoading(false);
    }
    // Reset lists after saving
    setEditedBays([]);
    setDeletedBays([]);
  };
  const handleClear = () => {
    if (!selectedBay) {
      showWarning(`${t("toastWarningClear")}`);
      return;
    }
    // Lọc ra các dữ liệu không thuộc bay đang chọn
    const updatedBayData = shipDesignData.filter(
      (data) => data.cBay !== selectedBay
    );

    // Lưu lại dữ liệu đã lọc
    setShipDesignData(updatedBayData);

    // Xóa dữ liệu paste cho bay bị clear
    setPastedData((prev) => prev.filter((data) => data.cBay !== selectedBay));
    setPastedBays((prev) => {
      const newSet = new Set(prev);
      newSet.delete(selectedBay);
      return newSet;
    });

    // Cập nhật giao diện bằng cách xóa các ô thuộc bay hiện tại
    setSelectedDivs(new Set());
    setBlockedDivs(new Set());
    setDangeredDivs(new Set());
    setHighedDivs(new Set());
    setSnowedDivs(new Set());

    showSuccess(`${t("toast")} ${selectedBay}.`);
  };

  //updateBay
  const updateBayState = useCallback(
    (bayAmount: string, bayDetails: SavedData[]) => {
      const selectedBayData = bayDetails.filter(
        (data) => data.cBay === bayAmount
      );

      const newSelectedDivs = new Set(
        selectedBayData
          .filter(
            (data) =>
              data.cLoai === DECK || data.cLoai === HOLD || data.cLoai === COVER
          )
          .map((data) => data.position)
      );
      const newBlockedDivs = new Set(
        selectedBayData
          .filter((data) => data.cLoai === "block")
          .map((data) => data.position)
      );
      const newDangeredDivs = new Set(
        selectedBayData
          .filter((data) => data.cCntDg)
          .map((data) => data.position)
      );
      const newHighedDivs = new Set(
        selectedBayData
          .filter((data) => data.cCntHc)
          .map((data) => data.position)
      );
      const newSnowedDivs = new Set(
        selectedBayData
          .filter((data) => data.cntRf)
          .map((data) => data.position)
      );

      setSelectedDivs(newSelectedDivs);
      setBlockedDivs(newBlockedDivs);
      setDangeredDivs(newDangeredDivs);
      setHighedDivs(newHighedDivs);
      setSnowedDivs(newSnowedDivs);

      // Lưu dữ liệu tạm thời cho bay này
      setBayTempData((prev) => ({
        ...prev,
        [bayAmount]: {
          selectedDivs: newSelectedDivs,
          blockedDivs: newBlockedDivs,
          dangeredDivs: newDangeredDivs,
          highedDivs: newHighedDivs,
          snowedDivs: newSnowedDivs,
          cBayRow: { ...(cBayRow[bayAmount] || {}) },
          cBayTier: { ...(cBayTier[bayAmount] || {}) },
          cBayHamRow: { ...(cBayHamRow[bayAmount] || {}) },
          cBayHamTier: { ...(cBayHamTier[bayAmount] || {}) },
        },
      }));
    },
    [DECK, HOLD, COVER]
  );

  // Load data from localStorage on component mount to restore pasted data
  useEffect(() => {
    try {
      const savedData = localStorage.getItem("ship-design");
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        if (Array.isArray(parsedData) && parsedData.length > 0) {
          // Update shipDesignData with saved data
          setShipDesignData(parsedData);

          // Update configurations
          updateBayConfigurations(parsedData);

          // Update loadedBays
          const savedBays = Array.from(
            new Set(parsedData.map((item: SavedData) => item.cBay))
          );
          setLoadedBays(savedBays);

          // Update initialBayData
          const bayDataMap = new Map();
          parsedData.forEach((item: SavedData) => {
            if (!bayDataMap.has(item.cBay)) {
              bayDataMap.set(item.cBay, []);
            }
            bayDataMap.get(item.cBay).push(item);
          });

          const newInitialBayData = Array.from(bayDataMap.entries()).map(
            ([bayAmount, fetchedBayData]) => ({
              bayAmount,
              fetchedBayData,
            })
          );
          setInitialBayData(newInitialBayData);
        }
      }
    } catch (error) {
      console.error("Error loading data from localStorage:", error);
    }
  }, []); // Chỉ chạy một lần khi component mount

  const createSavedDataEntry = (
    key: string,
    cLoai: string,
    cCntDg: boolean,
    cCntHc: boolean,
    cntRf: boolean
  ): SavedData | null => {
    const [section, tierIndex, rowIndex] = key.split("-");
    const cRow =
      section === HOLD
        ? cBayHamRow[selectedBay]?.[parseInt(rowIndex, 10)] || ""
        : cBayRow[selectedBay]?.[parseInt(rowIndex, 10)] || "";
    const cTier =
      section === HOLD
        ? cBayHamTier[selectedBay]?.[parseInt(tierIndex, 10)] || ""
        : cBayTier[selectedBay]?.[parseInt(tierIndex, 10)] || "";

    // // Bỏ qua nếu cả cRow và cTier đều trống
    // if (!cRow && !cTier) {
    //   return null;
    // }

    return {
      cBay: selectedBay,
      cLoai: cLoai,
      cRow: cRow,
      cTier: cTier,
      position: key,
      cCntDg: cCntDg,
      cCntHc: cCntHc,
      cntRf: cntRf,
    };
  };
  // Function to save data for the selected bay
  const saveBayData = (DesignData: any[]) => {
    // Prepare new `savedData` for the current selected bay
    let savedData: SavedData[] = [];

    // Hàm trợ giúp để thêm các mục hợp lệ
    const addValidEntry = (
      key: string,
      cLoai: string,
      cCntDg: boolean,
      cCntHc: boolean,
      cntRf: boolean
    ) => {
      if (!key) return; // Bỏ qua nếu key không xác định
      // Xóa mục cũ với cùng position trong savedData
      savedData = savedData.filter((entry) => entry.position !== key);
      const entry = createSavedDataEntry(key, cLoai, cCntDg, cCntHc, cntRf);
      if (entry) {
        savedData.push(entry);
      }
    };

    // Thêm các mục cho vị trí đã chọn (selected)
    selectedDivs.forEach((key) => {
      if (!key) return; // Bỏ qua nếu key không xác định
      const [section] = key.split("-");
      addValidEntry(key, section, false, false, false);
    });

    // Thêm các mục cho vị trí nguy hiểm (danger)
    dangeredDivs.forEach((key) => {
      if (!key) return; // Bỏ qua nếu key không xác định
      const [section] = key.split("-");
      addValidEntry(key, section, true, false, false);
    });

    // Thêm các mục cho vị trí ưu tiên cao (high)
    highedDivs.forEach((key) => {
      if (!key) return; // Bỏ qua nếu key không xác định
      const [section] = key.split("-");
      addValidEntry(key, section, false, true, false);
    });

    // Thêm các mục cho vị trí lạnh (snow/cntRf)
    snowedDivs.forEach((key) => {
      if (!key) return; // Bỏ qua nếu key không xác định
      const [section] = key.split("-");
      addValidEntry(key, section, false, false, true);
    });

    // Thêm các mục cho vị trí đã khóa (blocked)
    blockedDivs.forEach((key) => {
      if (!key) return; // Bỏ qua nếu key không xác định
      addValidEntry(key, "block", false, false, false);
    });

    // Lọc bỏ dữ liệu thuộc về bay đang chọn trong allBayData
    const updatedAllBayData = DesignData.filter(
      (data) => data.cBay !== selectedBay
    );
    // Thêm dữ liệu đã cập nhật của bay hiện tại vào allBayData
    updatedAllBayData.push(...savedData);

    // Lưu tất cả dữ liệu vào localStorage với key "ship-design"
    setShipDesignData(updatedAllBayData);
    return updatedAllBayData;
  };

  // Call `saveBayData` whenever you need to save the data for the selected bay

  const handleBayClick = (bayItem: BayData) => {
    if (!validateInputs()) return; // Stop if validation fails

    // Lưu dữ liệu tạm thời của bay hiện tại trước khi chuyển
    saveCurrentBayTempData();

    // Cập nhật thông tin bay
    setSelectedBay(bayItem.bayAmount);
    setHamTier(bayItem.maxHoldTier);
    setSoKhoang(bayItem.hatchAmount);
    setDataHam((prevDataHam) => ({
      ...prevDataHam,
      tierHam: bayItem.maxHoldTier,
    }));

    // Kiểm tra xem bay này có dữ liệu paste không
    const hasPastedData = pastedBays.has(bayItem.bayAmount);
    if (hasPastedData) {
      // Nếu có dữ liệu paste, xử lý kết hợp dữ liệu paste với dữ liệu tạm thời
      const bayPastedData = pastedData.filter(
        (data) => data.cBay === bayItem.bayAmount
      );
      const currentTempData = bayTempData[bayItem.bayAmount];

      if (bayPastedData.length > 0) {
        // Đầu tiên khôi phục dữ liệu tạm thời hiện tại (nếu có)
        if (currentTempData) {
          setSelectedDivs(new Set(currentTempData.selectedDivs));
          setBlockedDivs(new Set(currentTempData.blockedDivs));
          setDangeredDivs(new Set(currentTempData.dangeredDivs));
          setHighedDivs(new Set(currentTempData.highedDivs));
          setSnowedDivs(new Set(currentTempData.snowedDivs));

          setCBayRow((prev) => ({
            ...prev,
            [bayItem.bayAmount]: currentTempData.cBayRow,
          }));
          setCBayTier((prev) => ({
            ...prev,
            [bayItem.bayAmount]: currentTempData.cBayTier,
          }));
          setCBayHamRow((prev) => ({
            ...prev,
            [bayItem.bayAmount]: currentTempData.cBayHamRow,
          }));
          setCBayHamTier((prev) => ({
            ...prev,
            [bayItem.bayAmount]: currentTempData.cBayHamTier,
          }));
        } else {
          // Reset về trạng thái ban đầu nếu không có dữ liệu tạm thời
          setSelectedDivs(new Set());
          setBlockedDivs(new Set());
          setDangeredDivs(new Set());
          setHighedDivs(new Set());
          setSnowedDivs(new Set());

          setCBayRow((prev) => ({
            ...prev,
            [bayItem.bayAmount]: {},
          }));
          setCBayTier((prev) => ({
            ...prev,
            [bayItem.bayAmount]: {},
          }));
          setCBayHamRow((prev) => ({
            ...prev,
            [bayItem.bayAmount]: {},
          }));
          setCBayHamTier((prev) => ({
            ...prev,
            [bayItem.bayAmount]: {},
          }));
        }

        // Sau đó thêm dữ liệu paste vào
        const baySelectedDivs = new Set(
          bayPastedData
            .filter(
              (data) =>
                data.cLoai === DECK ||
                data.cLoai === HOLD ||
                data.cLoai === COVER
            )
            .map((data) => data.position)
        );
        const bayBlockedDivs = new Set(
          bayPastedData
            .filter((data) => data.cLoai === "block")
            .map((data) => data.position)
        );
        const bayDangeredDivs = new Set(
          bayPastedData
            .filter((data) => data.cCntDg)
            .map((data) => data.position)
        );
        const bayHighedDivs = new Set(
          bayPastedData
            .filter((data) => data.cCntHc)
            .map((data) => data.position)
        );
        const baySnowedDivs = new Set(
          bayPastedData
            .filter((data) => data.cntRf)
            .map((data) => data.position)
        );

        // Kết hợp với dữ liệu hiện tại
        setSelectedDivs((prev) => {
          const combined = new Set(prev);
          baySelectedDivs.forEach((pos) => combined.add(pos));
          return combined;
        });
        setBlockedDivs((prev) => {
          const combined = new Set(prev);
          bayBlockedDivs.forEach((pos) => combined.add(pos));
          return combined;
        });
        setDangeredDivs((prev) => {
          const combined = new Set(prev);
          bayDangeredDivs.forEach((pos) => combined.add(pos));
          return combined;
        });
        setHighedDivs((prev) => {
          const combined = new Set(prev);
          bayHighedDivs.forEach((pos) => combined.add(pos));
          return combined;
        });
        setSnowedDivs((prev) => {
          const combined = new Set(prev);
          baySnowedDivs.forEach((pos) => combined.add(pos));
          return combined;
        });

        // Cập nhật dữ liệu input fields từ paste
        bayPastedData.forEach((data) => {
          if (data.position) {
            const [, tier, row] = data.position.split("-");
            const section = data.position.split("-")[0];
            const rowIndex = parseInt(row, 10);
            const tierIndex = parseInt(tier, 10);

            if (section === DECK) {
              if (data.cRow) {
                setCBayRow((prev) => ({
                  ...prev,
                  [bayItem.bayAmount]: {
                    ...prev[bayItem.bayAmount],
                    [rowIndex]: data.cRow,
                  },
                }));
              }
              if (data.cTier) {
                setCBayTier((prev) => ({
                  ...prev,
                  [bayItem.bayAmount]: {
                    ...prev[bayItem.bayAmount],
                    [tierIndex]: data.cTier,
                  },
                }));
              }
            } else if (section === HOLD) {
              if (data.cRow) {
                setCBayHamRow((prev) => ({
                  ...prev,
                  [bayItem.bayAmount]: {
                    ...prev[bayItem.bayAmount],
                    [rowIndex]: data.cRow,
                  },
                }));
              }
              if (data.cTier) {
                setCBayHamTier((prev) => ({
                  ...prev,
                  [bayItem.bayAmount]: {
                    ...prev[bayItem.bayAmount],
                    [tierIndex]: data.cTier,
                  },
                }));
              }
            }
          }
        });

        // Cập nhật dữ liệu tạm thời với dữ liệu đã kết hợp
        setTimeout(() => {
          setBayTempData((prev) => {
            const combinedSelectedDivs = new Set(
              currentTempData?.selectedDivs || []
            );
            const combinedBlockedDivs = new Set(
              currentTempData?.blockedDivs || []
            );
            const combinedDangeredDivs = new Set(
              currentTempData?.dangeredDivs || []
            );
            const combinedHighedDivs = new Set(
              currentTempData?.highedDivs || []
            );
            const combinedSnowedDivs = new Set(
              currentTempData?.snowedDivs || []
            );

            baySelectedDivs.forEach((pos) => combinedSelectedDivs.add(pos));
            bayBlockedDivs.forEach((pos) => combinedBlockedDivs.add(pos));
            bayDangeredDivs.forEach((pos) => combinedDangeredDivs.add(pos));
            bayHighedDivs.forEach((pos) => combinedHighedDivs.add(pos));
            baySnowedDivs.forEach((pos) => combinedSnowedDivs.add(pos));

            return {
              ...prev,
              [bayItem.bayAmount]: {
                selectedDivs: combinedSelectedDivs,
                blockedDivs: combinedBlockedDivs,
                dangeredDivs: combinedDangeredDivs,
                highedDivs: combinedHighedDivs,
                snowedDivs: combinedSnowedDivs,
                cBayRow: { ...(currentTempData?.cBayRow || {}) },
                cBayTier: { ...(currentTempData?.cBayTier || {}) },
                cBayHamRow: { ...(currentTempData?.cBayHamRow || {}) },
                cBayHamTier: { ...(currentTempData?.cBayHamTier || {}) },
              },
            };
          });
        }, 0);
      }
    } else {
      restoreBayTempData(bayItem.bayAmount);
    }

    // Fetch dữ liệu mới cho bay được chọn (nếu cần)
    fetchBayDetail(bayItem.bayAmount);
  };

  const [tempSelectedDivs, setTempSelectedDivs] = useState<Set<string>>(
    new Set()
  );
  const handleMouseMove = (key: string) => {
    if (isDragging && dragStart) {
      const [startSection, startTier, startRow] = dragStart.split("-");
      const [currentSection, currentTier, currentRow] = key.split("-");

      if (startSection === currentSection) {
        const minTier = Math.min(Number(startTier), Number(currentTier));
        const maxTier = Math.max(Number(startTier), Number(currentTier));
        const minRow = Math.min(Number(startRow), Number(currentRow));
        const maxRow = Math.max(Number(startRow), Number(currentRow));

        const tempDivs = new Set<string>();
        for (let tier = minTier; tier <= maxTier; tier++) {
          for (let row = minRow; row <= maxRow; row++) {
            tempDivs.add(`${startSection}-${tier}-${row}`);
          }
        }
        setTempSelectedDivs(tempDivs); // Cập nhật vùng tạm thời
      }
    }
  };
  const handleMouseDown = (key: string, event?: React.MouseEvent) => {
    // Kiểm tra nếu là chuột phải (button === 2)
    const isRightClick = event?.button === 2;

    // Kiểm tra xem người dùng đã chọn một trong các chức năng công cụ chưa
    const hasToolSelected =
      isChoose || isBlock || isDelete || isDanger || isHigh || isSnow;

    // Chỉ cho phép chuột phải hoạt động khi đã chọn công cụ
    if (isRightClick && !hasToolSelected) {
      event?.preventDefault();
      return; // Thoát sớm nếu chưa chọn công cụ
    }

    setIsRightMouseDown(isRightClick);

    // Ngăn chặn context menu mặc định
    if (isRightClick) {
      event?.preventDefault();
    }

    setIsDragging(true); // Bật trạng thái kéo chuột
    setDragStart(key); // Lưu vị trí bắt đầu kéo
    setTempSelectedDivs(new Set([key])); // Khởi tạo vùng tạm thời
  };

  const handleMouseUp = () => {
    if (dragStart) {
      // Kiểm tra xem người dùng đã chọn một trong các chức năng công cụ chưa
      const hasToolSelected =
        isChoose || isBlock || isDelete || isDanger || isHigh || isSnow;

      // Chỉ xử lý nếu đã chọn công cụ
      if (hasToolSelected) {
        // Kiểm tra nếu đang ở chế độ chuột phải (xóa) hoặc chế độ xóa thông thường
        const shouldDelete = isRightMouseDown || isDelete;

        if (shouldDelete) {
          // Xóa ô khỏi các trạng thái
          setSelectedDivs((prev) => {
            const updated = new Set(prev);
            tempSelectedDivs.forEach((key) => updated.delete(key));
            return updated;
          });
          setBlockedDivs((prev) => {
            const updated = new Set(prev);
            tempSelectedDivs.forEach((key) => updated.delete(key));
            return updated;
          });
          setDangeredDivs((prev) => {
            const updated = new Set(prev);
            tempSelectedDivs.forEach((key) => updated.delete(key));
            return updated;
          });
          setHighedDivs((prev) => {
            const updated = new Set(prev);
            tempSelectedDivs.forEach((key) => updated.delete(key));
            return updated;
          });
          setSnowedDivs((prev) => {
            const updated = new Set(prev);
            tempSelectedDivs.forEach((key) => updated.delete(key));
            return updated;
          });
        } else {
          // Các logic khác cho isChoose, isBlock, isDanger, isHigh, isSnow
          const updateState = (
            setState: React.Dispatch<React.SetStateAction<Set<string>>>,
            removeFromStates: React.Dispatch<
              React.SetStateAction<Set<string>>
            >[],
            skipIfBlocked: boolean = false
          ) => {
            setState((prev) => {
              const newDivs = new Set([
                ...Array.from(prev),
                ...Array.from(tempSelectedDivs),
              ]);

              if (skipIfBlocked) {
                tempSelectedDivs.forEach((key) => {
                  if (blockedDivs.has(key)) {
                    newDivs.delete(key);
                  }
                });
              }

              removeFromStates.forEach((removeState) => {
                removeState((otherState) => {
                  const updatedState = new Set(otherState);
                  tempSelectedDivs.forEach((key) => {
                    if (!blockedDivs.has(key)) {
                      updatedState.delete(key);
                    }
                  });
                  return updatedState;
                });
              });

              return newDivs;
            });
          };

          if (isChoose) {
            updateState(
              setSelectedDivs,
              [setDangeredDivs, setHighedDivs, setSnowedDivs],
              true
            );
          } else if (isBlock) {
            updateState(setBlockedDivs, [
              setSelectedDivs,
              setDangeredDivs,
              setHighedDivs,
              setSnowedDivs,
            ]);
          } else if (isDanger) {
            updateState(
              setDangeredDivs,
              [setSelectedDivs, setBlockedDivs, setHighedDivs, setSnowedDivs],
              true
            );
          } else if (isHigh) {
            updateState(
              setHighedDivs,
              [setSelectedDivs, setBlockedDivs, setDangeredDivs, setSnowedDivs],
              true
            );
          } else if (isSnow) {
            updateState(
              setSnowedDivs,
              [setSelectedDivs, setBlockedDivs, setDangeredDivs, setHighedDivs],
              true
            );
          }
        }
      }
    }

    setTempSelectedDivs(new Set());
    setIsDragging(false);
    setDragStart(null);
    setIsRightMouseDown(false); // Reset trạng thái chuột phải
  };

  // // Khi quét qua các ô bằng cách kéo chuột
  // const handleMouseEnter = (key: string) => {
  //   if (isDragging) {
  //     handleMouseDown(key); // Call handleMouseDown logic when dragging
  //   }
  // };
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false); // Đảm bảo trạng thái kéo chuột được reset
      setIsRightMouseDown(false); // Reset trạng thái chuột phải
    };

    const handleContextMenu = (e: MouseEvent) => {
      // Ngăn chặn context menu mặc định khi ở trong vùng thiết kế
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Thêm phím tắt để chuyển đổi chế độ (tùy chọn)
      if (e.key === "Delete" && e.ctrlKey) {
        setIsDelete(!isDelete);
      }
    };

    document.addEventListener("mouseup", handleGlobalMouseUp);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDelete]);

  // Auto-scaling effect with ResizeObserver
  useLayoutEffect(() => {
    const containerEl = containerRef.current;
    const contentEl = contentRef.current;
    if (!containerEl || !contentEl) return;

    const resizeObserver = new ResizeObserver(() => {
      updateScale();
    });

    try {
      resizeObserver.observe(containerEl);
      resizeObserver.observe(contentEl);
    } catch (e) {
      console.error("ResizeObserver error:", e);
    }

    const raf = requestAnimationFrame(updateScale);

    return () => {
      try {
        resizeObserver.disconnect();
      } catch (e) {
        console.error("ResizeObserver error:", e);
      }
      cancelAnimationFrame(raf);
    };
  }, [updateScale]);

  // Recalculate on browser zoom changes (visual viewport)
  useEffect(() => {
    const handleVisualViewportChange = () => {
      updateScale();
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener(
        "resize",
        handleVisualViewportChange
      );
      return () => {
        if (window.visualViewport) {
          window.visualViewport.removeEventListener(
            "resize",
            handleVisualViewportChange
          );
        }
      };
    }
  }, [updateScale]);

  // Trigger scaling when data changes or component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      updateScale();
    }, 100); // Small delay to ensure DOM has updated

    return () => clearTimeout(timer);
  }, [selectedBay, dataBay, data, dataHam, updateScale]);

  // Handle window resize to recalculate scaling
  useEffect(() => {
    const handleWindowResize = () => {
      updateScale();
    };

    window.addEventListener("resize", handleWindowResize);
    return () => window.removeEventListener("resize", handleWindowResize);
  }, [updateScale]);

  // Test scaling manually (can remove later)
  useEffect(() => {
    const testScaling = () => {
      updateScale();
    };

    // Test after 2 seconds
    const testTimer = setTimeout(testScaling, 2000);
    return () => clearTimeout(testTimer);
  }, [updateScale]);
  const debouncedInputChange = useCallback(
    debounce((value: string, field: "maxHoldTier" | "hatchAmount") => {
      const parsedValue = parseInt(value, 10);
      if (!isNaN(parsedValue)) {
        if (field === "maxHoldTier") {
          setHamTier(parsedValue);
        } else {
          setSoKhoang(parsedValue);
        }

        // Update dataBay
        setDataBay((prevDataBay) =>
          prevDataBay.map((bayItem) =>
            bayItem.bayAmount === selectedBay
              ? {
                  ...bayItem,
                  [field]: parsedValue,
                }
              : bayItem
          )
        );

        // Handle addedBays and editedBays updates
        const bayItem = dataBay.find((bay) => bay.bayAmount === selectedBay);
        if (bayItem) {
          if (bayItem.uniqueKey) {
            setAddedBays((prev) =>
              prev.map((addedBay) =>
                addedBay.uniqueKey === bayItem.uniqueKey
                  ? {
                      ...addedBay,
                      [field]: parsedValue,
                    }
                  : addedBay
              )
            );
          } else {
            setEditedBays((prev) =>
              prev.some((editBay) => editBay.bayAmount === selectedBay)
                ? prev.map((editBay) =>
                    editBay.bayAmount === selectedBay
                      ? {
                          ...editBay,
                          [field]: parsedValue,
                        }
                      : editBay
                  )
                : [
                    ...prev,
                    {
                      ...bayItem,
                      [field]: parsedValue,
                    },
                  ]
            );
          }
        }
      }
    }, 500), // 500ms delay
    [
      selectedBay,
      dataBay,
      setAddedBays,
      setEditedBays,
      setDataBay,
      setHamTier,
      setSoKhoang,
    ]
  );

  // Modify the handleInputChange function
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "maxHoldTier" | "hatchAmount"
  ) => {
    debouncedInputChange(e.target.value, field);
  };

  const handleInputKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: "maxHoldTier" | "hatchAmount"
  ) => {
    if (e.key === "Enter" && selectedBay) {
      setDataBay((prevDataBay) =>
        prevDataBay.map((bayItem) =>
          bayItem.bayAmount === selectedBay
            ? {
                ...bayItem,
                [field]: field === "maxHoldTier" ? hamTier : soKhoang,
              }
            : bayItem
        )
      );
    }
  };
  useEffect(() => {
    if (selectedBay) {
      const bayData = dataBay.find((bay) => bay.bayAmount === selectedBay);
      if (bayData) {
        setHamTier(bayData.maxHoldTier);
        setSoKhoang(bayData.hatchAmount);
      }
    }
  }, [selectedBay, dataBay]);
  const [isEditing, setIsEditing] = useState<string | null>(null); // Bay đang chỉnh sửa
  const [editableValue, setEditableValue] = useState<string>(""); // Giá trị đang chỉnh sửa
  const [editableValueBay, setEditableValueBay] = useState<BayData>(); // Giá trị đang chỉnh sửa
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleEditClick = (bay: string, value: string) => {
    setIsEditing(bay); // Đặt bay đang chỉnh sửa
    setEditableValue(value); // Lưu giá trị hiện tại để chỉnh sửa
    setTimeout(() => {
      editInputRef.current?.focus(); // Focus vào input khi chỉnh sửa
    }, 0);
  };
  const handleBayChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    bayItem: any
  ) => {
    const newValue = e.target.value;
    setEditableValueBay(bayItem);
    setEditableValue(newValue); // Cập nhật giá trị mới cho input
  };

  const handleEditBlur = () => {
    setIsEditing(null);
    handleSaveEdit(); // Gọi hàm lưu chỉnh sửa
  };

  const handleSaveEdit = () => {
    if (isEditing) {
      if (!editableValue.trim()) {
        showWarning(t("validateBayNumber"));
        return;
      }

      let updatedDataBay = [...dataBay];
      let updatedAddedBays = [...addedBays];

      // Nếu có `uniqueKey`, kiểm tra và cập nhật trong `addedBays`
      if (editableValueBay?.uniqueKey) {
        const existsInAddedBays = addedBays.some(
          (bayItem) => bayItem.uniqueKey === editableValueBay.uniqueKey
        );

        if (existsInAddedBays) {
          // Cập nhật `addedBays` nếu đã tồn tại
          updatedAddedBays = addedBays.map((bayItem) =>
            bayItem.uniqueKey === editableValueBay.uniqueKey
              ? {
                  ...bayItem,
                  bayAmount: editableValue.trim(),
                  maxHoldTier: hamTier || 0,
                  hatchAmount: soKhoang || 0,
                }
              : bayItem
          );
          updatedDataBay = dataBay.map((bayItem) =>
            bayItem.uniqueKey === editableValueBay.uniqueKey
              ? {
                  ...bayItem,
                  bayAmount: editableValue.trim(),
                  maxHoldTier: hamTier || 0,
                  hatchAmount: soKhoang || 0,
                }
              : bayItem
          );
        } else {
          // Thêm mới vào `addedBays` nếu chưa tồn tại
          updatedAddedBays.push({
            ...editableValueBay,
            bayAmount: editableValue.trim(),
          });
        }
      } else if (editableValueBay?.id) {
        // Nếu không có `uniqueKey` nhưng có `id`, cập nhật trong `dataBay`
        updatedDataBay = dataBay.map((bayItem) =>
          bayItem.id === editableValueBay.id
            ? {
                ...bayItem,
                bayAmount: editableValue.trim(),
                maxHoldTier: hamTier || 0,
                hatchAmount: soKhoang || 0,
              }
            : bayItem
        );
      }

      setDataBay(updatedDataBay);
      setAddedBays(updatedAddedBays);

      // Thêm vào `editedBays` nếu có `id`
      if (editableValueBay?.id) {
        const editedBay = updatedDataBay.find(
          (bayItem) => bayItem.id === editableValueBay.id
        );
        if (editedBay) {
          setEditedBays((prev) => [
            ...prev.filter((item) => item.id !== editedBay.id), // Tránh trùng lặp
            editedBay,
          ]);
        }
      }

      setSelectedBay(editableValue.trim()); // Cập nhật bay đã chọn
      setIsEditing(null); // Tắt chế độ chỉnh sửa sau khi lưu
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSaveEdit(); // Gọi hàm tắt chế độ chỉnh sửa khi nhấn Enter
    }
  };
  const handleDeleteBay = (bayToDelete: string) => {
    const deletedBay = dataBay.find(
      (bayItem) => bayItem.bayAmount === bayToDelete
    );
    setDataBay((prevDataBay) =>
      prevDataBay.filter((bayItem) => bayItem.bayAmount !== bayToDelete)
    );
    setSoKhoang(null);
    setHamTier(null);

    if (deletedBay) {
      setDeletedBays((prev) => [...prev, deletedBay.id]); // Lưu vào danh sách các mục đã xóa
    }

    if (selectedBay === bayToDelete) {
      setSelectedBay(dataBay.length > 1 ? dataBay[0].bayAmount : "");
    }
  };

  const handleInputChangeT = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
    type: "row" | "tier" | "row-ham" | "tier-ham"
  ) => {
    const value = e.target.value;

    if (selectedBay) {
      switch (type) {
        case "row":
          setCBayRow((prev) => ({
            ...prev,
            [selectedBay]: { ...prev[selectedBay], [index]: value },
          }));
          break;
        case "tier":
          setCBayTier((prev) => ({
            ...prev,
            [selectedBay]: { ...prev[selectedBay], [index]: value },
          }));
          break;
        case "row-ham":
          setCBayHamRow((prev) => ({
            ...prev,
            [selectedBay]: { ...prev[selectedBay], [index]: value },
          }));
          break;
        case "tier-ham":
          setCBayHamTier((prev) => ({
            ...prev,
            [selectedBay]: { ...prev[selectedBay], [index]: value },
          }));
          break;
        default:
          break;
      }
    }
  };

  const isRowSelected = (rowIndex: number) =>
    Array.from({ length: data.tier }).some((_, tierIndex) => {
      const key = `${DECK}-${tierIndex}-${rowIndex}`;
      return (
        selectedDivs.has(key) ||
        dangeredDivs.has(key) ||
        highedDivs.has(key) ||
        snowedDivs.has(key) ||
        blockedDivs.has(key)
      );
    });

  const isTierSelected = (tierIndex: number) =>
    Array.from({ length: data.row }).some((_, rowIndex) => {
      const key = `${DECK}-${tierIndex}-${rowIndex}`;
      return (
        selectedDivs.has(key) ||
        dangeredDivs.has(key) ||
        highedDivs.has(key) ||
        snowedDivs.has(key) ||
        blockedDivs.has(key)
      );
    });

  const isHamRowSelected = (rowIndex: number) =>
    Array.from({ length: dataHam.tierHam }).some((_, tierIndex) => {
      const key = `${HOLD}-${tierIndex}-${rowIndex}`;
      return (
        selectedDivs.has(key) ||
        dangeredDivs.has(key) ||
        highedDivs.has(key) ||
        snowedDivs.has(key) ||
        blockedDivs.has(key)
      );
    });

  const isHamTierSelected = (tierIndex: number) =>
    Array.from({ length: dataHam.rowHam }).some((_, rowIndex) => {
      const key = `${HOLD}-${tierIndex}-${rowIndex}`;
      return (
        selectedDivs.has(key) ||
        dangeredDivs.has(key) ||
        highedDivs.has(key) ||
        snowedDivs.has(key) ||
        blockedDivs.has(key)
      );
    });

  // Thêm state để lưu trữ dữ liệu tạm thời cho từng bay
  const [bayTempData, setBayTempData] = useState<{
    [bay: string]: {
      selectedDivs: Set<string>;
      blockedDivs: Set<string>;
      dangeredDivs: Set<string>;
      highedDivs: Set<string>;
      snowedDivs: Set<string>;
      cBayRow: { [pos: number]: string };
      cBayTier: { [pos: number]: string };
      cBayHamRow: { [pos: number]: string };
      cBayHamTier: { [pos: number]: string };
    };
  }>({});

  // Hàm lưu dữ liệu tạm thời cho bay hiện tại
  const saveCurrentBayTempData = useCallback(() => {
    if (selectedBay) {
      setBayTempData((prev) => ({
        ...prev,
        [selectedBay]: {
          selectedDivs: new Set(selectedDivs),
          blockedDivs: new Set(blockedDivs),
          dangeredDivs: new Set(dangeredDivs),
          highedDivs: new Set(highedDivs),
          snowedDivs: new Set(snowedDivs),
          cBayRow: { ...(cBayRow[selectedBay] || {}) },
          cBayTier: { ...(cBayTier[selectedBay] || {}) },
          cBayHamRow: { ...(cBayHamRow[selectedBay] || {}) },
          cBayHamTier: { ...(cBayHamTier[selectedBay] || {}) },
        },
      }));
    }
  }, [
    selectedBay,
    selectedDivs,
    blockedDivs,
    dangeredDivs,
    highedDivs,
    snowedDivs,
    cBayRow,
    cBayTier,
    cBayHamRow,
    cBayHamTier,
  ]);

  // Hàm khôi phục dữ liệu tạm thời cho bay được chọn
  const restoreBayTempData = useCallback(
    (bayAmount: string) => {
      const tempData = bayTempData[bayAmount];
      if (tempData) {
        setSelectedDivs(new Set(tempData.selectedDivs));
        setBlockedDivs(new Set(tempData.blockedDivs));
        setDangeredDivs(new Set(tempData.dangeredDivs));
        setHighedDivs(new Set(tempData.highedDivs));
        setSnowedDivs(new Set(tempData.snowedDivs));

        // Khôi phục dữ liệu input fields
        setCBayRow((prev) => ({
          ...prev,
          [bayAmount]: tempData.cBayRow,
        }));
        setCBayTier((prev) => ({
          ...prev,
          [bayAmount]: tempData.cBayTier,
        }));
        setCBayHamRow((prev) => ({
          ...prev,
          [bayAmount]: tempData.cBayHamRow,
        }));
        setCBayHamTier((prev) => ({
          ...prev,
          [bayAmount]: tempData.cBayHamTier,
        }));
      } else {
        setSelectedDivs(new Set());
        setBlockedDivs(new Set());
        setDangeredDivs(new Set());
        setHighedDivs(new Set());
        setSnowedDivs(new Set());

        // Reset dữ liệu input fields
        setCBayRow((prev) => ({
          ...prev,
          [bayAmount]: {},
        }));
        setCBayTier((prev) => ({
          ...prev,
          [bayAmount]: {},
        }));
        setCBayHamRow((prev) => ({
          ...prev,
          [bayAmount]: {},
        }));
        setCBayHamTier((prev) => ({
          ...prev,
          [bayAmount]: {},
        }));
      }
    },
    [bayTempData]
  );

  // Lưu dữ liệu tạm thời khi có thay đổi
  useEffect(() => {
    if (selectedBay) {
      saveCurrentBayTempData();
    }
  }, [
    selectedDivs,
    blockedDivs,
    dangeredDivs,
    highedDivs,
    snowedDivs,
    selectedBay,
    saveCurrentBayTempData,
  ]);

  // Lưu dữ liệu input fields khi có thay đổi
  useEffect(() => {
    if (selectedBay) {
      saveCurrentBayTempData();
    }
  }, [
    cBayRow,
    cBayTier,
    cBayHamRow,
    cBayHamTier,
    selectedBay,
    saveCurrentBayTempData,
  ]);

  // Fetch bay detail khi cần thiết
  useEffect(() => {
    // Chỉ fetch khi cần thiết và không đang loading
    if (selectedBay && !isLoadingBay && shipData.shipData?.shipCD) {
      // Kiểm tra xem dữ liệu đã có sẵn chưa
      const existingData = shipDesignData.filter(
        (data) => data.cBay === selectedBay
      );

      // Kiểm tra xem bay có dữ liệu tạm thời không
      const hasTempData = bayTempData[selectedBay];

      // Chỉ fetch nếu chưa có dữ liệu, chưa được load và không có dữ liệu tạm thời
      if (
        existingData.length === 0 &&
        !loadedBays.includes(selectedBay) &&
        !hasTempData
      ) {
        fetchBayDetail(selectedBay);
      }
    }
  }, [
    selectedBay,
    shipCD,
    shipData.shipData?.shipCD,
    bayTempData,
    isLoadingBay,
    shipDesignData,
    loadedBays,
    fetchBayDetail,
  ]);

  return (
    <div className="ship-design-container">
      <LayoutContent
        layoutType={5}
        content1={
          <ShipDesignSidebar
            selectedValues={selectedValues}
            handleChange={handleChange}
            value={value}
            onChangeRadio={onChangeRadio}
            dataBay={dataBay}
            selectedBay={selectedBay}
            hamTier={hamTier}
            soKhoang={soKhoang}
            handleInputChange={handleInputChange}
            handleInputKeyDown={handleInputKeyDown}
            handleCopyClick={handleCopyClick}
            handlePasteClick={handlePasteClick}
            isCopyActive={isCopyActive}
            isPasteActive={isPasteActive}
            isChoose={isChoose}
            isBlock={isBlock}
            isDelete={isDelete}
            isDanger={isDanger}
            isHigh={isHigh}
            isSnow={isSnow}
            handleChoose={handleChoose}
            handleDelete={handleDelete}
            handleBlock={handleBlock}
            handleDanger={handleDanger}
            handleHigh={handleHigh}
            handleSnow={handleSnow}
            handleAddBay={handleAddBay}
            handleBayClick={handleBayClick}
            isEditing={isEditing}
            editableValue={editableValue}
            editInputRef={editInputRef}
            handleBayChange={handleBayChange}
            handleEditBlur={handleEditBlur}
            handleKeyDown={handleKeyDown}
            handleEditClick={handleEditClick}
            handleDeleteBay={handleDeleteBay}
            handleClear={handleClear}
            handleSave={handleSave}
            shipCD={shipCD}
            onRefreshBayData={fetchShipDesign}
            printVersion={printVersion}
            // Pass current unsaved shipDesignData so print reflects latest edits
          />
        }
        content2={
          <div className="scale-container section__bay" ref={containerRef}>
            <div
              className="scale-content"
              ref={contentRef}
              style={{
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                display: "inline-block",
                willChange: "transform",
              }}
            >
              <div className="scroll-container">
                {loading && (
                  <Loading fullscreen={true} message={t("savingMessage")} />
                )}
                <div className="position_top_or_bottom">
                  <div>
                    {Array.from({ length: data.row }).map((_, rowIndex) => (
                      <input
                        key={rowIndex}
                        type="text"
                        placeholder=""
                        className="row-input"
                        value={cBayRow[selectedBay]?.[rowIndex] || ""}
                        onChange={(e) => handleInputChangeT(e, rowIndex, "row")}
                        disabled={!isRowSelected(rowIndex)} // Disable if no cells in this row are selected
                      />
                    ))}
                  </div>
                  <div className="position_right">
                    <div
                      className="boong"
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      {Array.from({ length: data.tier }).map((_, tierIndex) => (
                        <div key={tierIndex} className="tier">
                          {Array.from({ length: data.row }).map(
                            (_, rowIndex) => {
                              const key = `${DECK}-${tierIndex}-${rowIndex}`;
                              const isTempSelected = tempSelectedDivs.has(key);
                              const isBlocked = blockedDivs.has(key);
                              const isSelected = selectedDivs.has(key);
                              const isDangered = dangeredDivs.has(key);
                              const isHighed = highedDivs.has(key);
                              const isSnowed = snowedDivs.has(key);

                              return (
                                <div
                                  key={rowIndex}
                                  onMouseDown={(e) => handleMouseDown(key, e)}
                                  onMouseMove={() => handleMouseMove(key)}
                                  onMouseUp={handleMouseUp}
                                  className={`item1 ${
                                    isTempSelected
                                      ? `temp-selected ${
                                          isDelete || isRightMouseDown
                                            ? "delete-active"
                                            : ""
                                        }` // Vùng tạm thời
                                      : isBlocked
                                      ? "blocked"
                                      : isSelected
                                      ? "selected"
                                      : isDangered
                                      ? "danger"
                                      : isHighed
                                      ? "high"
                                      : isSnowed
                                      ? "snow"
                                      : ""
                                  }`}
                                >
                                  {blockedDivs.has(key) ? (
                                    <TbLockFilled
                                      size={18}
                                      style={{ color: "#8E979F" }}
                                    />
                                  ) : dangeredDivs.has(key) ? (
                                    <span
                                      style={{
                                        color: " #C00202",
                                        fontWeight: "bold",
                                      }}
                                    >
                                      DG
                                    </span> // Display "DG" for dangered cells
                                  ) : highedDivs.has(key) ? (
                                    <span
                                      style={{
                                        color: "#FF5F09",
                                        fontWeight: "bold",
                                      }}
                                    >
                                      HI
                                    </span> // Display "HI" for high priority cells
                                  ) : snowedDivs.has(key) ? (
                                    <span
                                      style={{
                                        color: "#0000FF",
                                        fontWeight: "bold",
                                      }}
                                    >
                                      RF
                                    </span> // Display "RF" for snowed cells
                                  ) : (
                                    ""
                                  )}
                                </div>
                              );
                            }
                          )}
                        </div>
                      ))}
                    </div>
                    {/* Các ô input cho tier (bên phải của boong) */}
                    <div className="inputs-right">
                      {Array.from({ length: data.tier }).map((_, tierIndex) => (
                        <input
                          key={tierIndex}
                          type="text"
                          placeholder=""
                          className="tier-input"
                          value={cBayTier[selectedBay]?.[tierIndex] || ""}
                          onChange={(e) =>
                            handleInputChangeT(e, tierIndex, "tier")
                          }
                          disabled={!isTierSelected(tierIndex)} // Disable if no cells in this tier are selected
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="nap" onMouseDown={(e) => e.preventDefault()}>
                  {Array.from({ length: dataNap.tierNap }).map(
                    (_, tierIndex) => (
                      <div key={tierIndex} className="tier">
                        {Array.from({ length: dataNap.rowNap }).map(
                          (_, rowIndex) => {
                            const key = `${COVER}-${tierIndex}-${rowIndex}`;
                            return (
                              <div
                                key={rowIndex}
                                onMouseDown={(e) => handleMouseDown(key, e)}
                                onMouseMove={() => handleMouseMove(key)}
                                onMouseUp={handleMouseUp}
                                className={`nap_ham ${
                                  tempSelectedDivs.has(key)
                                    ? `temp-selected ${
                                        isDelete || isRightMouseDown
                                          ? "delete-active"
                                          : ""
                                      }`
                                    : blockedDivs.has(key)
                                    ? "blocked"
                                    : selectedDivs.has(key)
                                    ? "selected"
                                    : ""
                                }`}
                              ></div>
                            );
                          }
                        )}
                      </div>
                    )
                  )}
                </div>

                <div className="position_top_or_bottom">
                  <div className="position_right_ham">
                    <div
                      className="ham"
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      {Array.from({ length: dataHam.tierHam }).map(
                        (_, tierIndex) => (
                          <div key={tierIndex} className="tier">
                            {Array.from({ length: dataHam.rowHam }).map(
                              (_, rowIndex) => {
                                const key = `${HOLD}-${tierIndex}-${rowIndex}`;
                                const isTempSelected =
                                  tempSelectedDivs.has(key);
                                const isBlocked = blockedDivs.has(key);
                                const isSelected = selectedDivs.has(key);
                                const isDangered = dangeredDivs.has(key);
                                const isHighed = highedDivs.has(key);
                                const isSnowed = snowedDivs.has(key);

                                // Log debug cho ô quan trọng (ví dụ: ô đầu tiên của mỗi tier)

                                return (
                                  <div
                                    key={rowIndex}
                                    // onClick={() =>
                                    //   handleDivClick(tierIndex, rowIndex, "ham")
                                    // }
                                    onMouseDown={(e) => handleMouseDown(key, e)}
                                    onMouseMove={() => handleMouseMove(key)}
                                    onMouseUp={handleMouseUp}
                                    className={`item1 ${
                                      isTempSelected
                                        ? `temp-selected ${
                                            isDelete || isRightMouseDown
                                              ? "delete-active"
                                              : ""
                                          }` // Vùng tạm thời
                                        : isBlocked
                                        ? "blocked"
                                        : isSelected
                                        ? "selected"
                                        : isDangered
                                        ? "danger"
                                        : isHighed
                                        ? "high"
                                        : isSnowed
                                        ? "snow"
                                        : ""
                                    }`}
                                  >
                                    {blockedDivs.has(key) ? (
                                      <TbLockFilled
                                        size={18}
                                        style={{ color: "#8E979F" }}
                                      />
                                    ) : dangeredDivs.has(key) ? (
                                      <span
                                        style={{
                                          color: " #C00202",
                                          fontWeight: "bold",
                                        }}
                                      >
                                        DG
                                      </span> // Display "DG" for dangered cells
                                    ) : highedDivs.has(key) ? (
                                      <span
                                        style={{
                                          color: "#FF5F09",
                                          fontWeight: "bold",
                                        }}
                                      >
                                        HI
                                      </span> // Display "HI" for high priority cells
                                    ) : snowedDivs.has(key) ? (
                                      <span
                                        style={{
                                          color: "#0000FF",
                                          fontWeight: "bold",
                                        }}
                                      >
                                        RF
                                      </span> // Display "RF" for snowed cells
                                    ) : (
                                      ""
                                    )}
                                  </div>
                                );
                              }
                            )}
                          </div>
                        )
                      )}
                    </div>
                    <div className="inputs-right">
                      {Array.from({ length: dataHam.tierHam }).map(
                        (_, tierIndex) => (
                          <input
                            key={tierIndex}
                            type="text"
                            placeholder=""
                            className="tier-input"
                            value={cBayHamTier[selectedBay]?.[tierIndex] || ""}
                            onChange={(e) =>
                              handleInputChangeT(e, tierIndex, "tier-ham")
                            }
                            disabled={!isHamTierSelected(tierIndex)} // Disable if no cells in this "ham" tier are selected
                          />
                        )
                      )}
                    </div>
                  </div>
                  <div>
                    {Array.from({ length: dataHam.rowHam }).map(
                      (_, rowIndex) => (
                        <input
                          key={rowIndex}
                          type="text"
                          placeholder=""
                          className="row-input-ham"
                          value={cBayHamRow[selectedBay]?.[rowIndex] || ""}
                          onChange={(e) =>
                            handleInputChangeT(e, rowIndex, "row-ham")
                          }
                          disabled={!isHamRowSelected(rowIndex)} // Disable if no cells in this "ham" row are selected
                        />
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      />

      {/* BaySelectionModal for paste functionality */}
      <BaySelectionModal
        visible={isBaySelectionModalVisible}
        onCancel={() => setIsBaySelectionModalVisible(false)}
        onConfirm={handlePasteToBays}
        availableBays={dataBay.map((bay) => bay.bayAmount)}
      />
    </div>
  );
}

export default ShipDesign;
