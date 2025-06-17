/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import LayoutContent from "@/components/layoutContent";
import Loading from "@/components/LoadingPage";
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
import { Col, message, Popconfirm, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import Image from "next/image";
import { useEffect, useRef, useState, useCallback } from "react";
import { FaPencilAlt } from "react-icons/fa";
import { FcUnlock } from "react-icons/fc";
import { PiRectangleDashedDuotone } from "react-icons/pi";
import { TbLockFilled } from "react-icons/tb";
import { TiDelete } from "react-icons/ti";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import "./index.scss";
import { debounce } from "lodash";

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
  const options: Option[] = [
    { label: "Boong", value: DECK },
    { label: "Hầm", value: HOLD },
    { label: "Nắp Hầm", value: COVER },
  ];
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
        setLoadedBays([]);
        setShipDesignData([]);
        setInitialBayData([]);
        setDataBay(response.data);
        setSelectedBay(response.data[0]?.bayAmount || "");
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchShipDesign();
  }, [shipCD, shipData.shipData?.shipCD]);
  const [shipDesignData, setShipDesignData] = useState<any[]>([]); // ship-design
  const [loadedBays, setLoadedBays] = useState<string[]>([]); // loaded-bays
  const [initialBayData, setInitialBayData] = useState<any[]>([]);
  const fetchBayDetail = async (bayAmount: string) => {
    // if (!bayAmount) return;
    if (!loadedBays.includes(bayAmount) && shipData.shipData?.shipCD) {
      // Fetch bay details only if the bayAmount is not already in loadedBays
      try {
        const res = await getBayDetail(shipData.shipData?.shipCD, bayAmount);
        if (res.data.data && Array.isArray(res.data.data)) {
          const fetchedBayData: SavedData[] = res.data.data;
          // Lưu dữ liệu ban đầu vào state để so sánh
          setInitialBayData((prev) => [...prev, { bayAmount, fetchedBayData }]);
          // Lưu tất cả dữ liệu vào localStorage với key "ship-design"
          setShipDesignData((prev) => [...prev, ...res.data.data]);
          setLoadedBays((prev) => [...prev, bayAmount]);
          updateBayState(selectedBay, fetchedBayData);
          updateBayConfigurations(shipDesignData);
        } else {
          console.error("Invalid response from getBayDetail");
        }
      } catch (error) {
        console.error("Error fetching bay details:", error);
      }
    } else {
      console.log(`Bay ${bayAmount} is already loaded.`);
      updateBayConfigurations(shipDesignData);
    }
  };
  useEffect(() => {
    fetchBayDetail(selectedBay);
  }, [selectedBay, shipDesignData, shipCD, shipData.shipData?.shipCD]);
  //hàm sử dụng cho checkbox tùy Chỉnh Copy
  const handleChange = (checkedValues: Option[]) => {
    setSelectedValues(checkedValues); // Update selected values based on options
  };

  const [value, setValue] = useState();
  //hàm sử dụng cho radio Xem lại
  const onChangeRadio = (e: RadioChangeEvent) => {
    // console.log("radio checked", e.target.value);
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
      const posxiosPrefix = data.position.split("-")[0]; // Get prefix from position

      return (
        data.cBay === selectedBay && selectedValues.includes(posxiosPrefix)
      );
    });

    // Set the copied data state and provide feedback
    setCopiedData(dataToCopy);

    if (dataToCopy.length > 0) {
      message.success("Data copied successfully for selected bay and options.");
    } else {
      message.warning(
        "No matching data found for the selected bay and options."
      );
    }

    console.log("Copied data:", dataToCopy);
  };

  const handlePasteClick = () => {
    setIsPasteActive((prev) => !prev); // Toggle paste state
    setIsCopyActive(false);
    if (copiedData.length === 0) {
      message.warning("No data to paste. Please copy data first.");
      return;
    }

    const newData = copiedData.map((data) => ({
      ...data,
      cBay: selectedBay, // Update to the currently selected bay
    }));
    const updatedData = shipDesignData.filter(
      (data: SavedData) => data.cBay !== selectedBay
    );

    updatedData.push(...newData);

    setShipDesignData(updatedData);

    console.log("Data pasted into bay:", selectedBay, newData);
    message.success("Data pasted successfully.");
    updateBayState(selectedBay, updatedData);
    updateBayConfigurations(shipDesignData);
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
      message.warning(
        "Vui lòng điền đầy đủ dữ liệu cho các hàng boong đã chọn."
      );
      return false;
    }

    if (!allTiersFilled) {
      message.warning(
        "Vui lòng điền đầy đủ dữ liệu cho các tầng boong đã chọn."
      );
      return false;
    }

    if (!allRowsHamFilled) {
      message.warning("Vui lòng điền đầy đủ dữ liệu cho các hàng hầm đã chọn.");
      return false;
    }

    if (!allTiersHamFilled) {
      message.warning("Vui lòng điền đầy đủ dữ liệu cho các tầng hầm đã chọn.");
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

    // console.log(shipDesignData);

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

        const isSameLength =
          fetchedBayData.length === initialBay.fetchedBayData.length;
        // console.log(initialBay.bayAmount);

        // console.log(fetchedBayData);
        // console.log(isSameLength);

        if (!isSameLength) {
          baysToUpdate.push(bay); // Thêm vào danh sách cần cập nhật
        } else if (!changedBayIds.includes(initialBay.bayAmount)) {
          changedBayIds.push(initialBay.bayAmount); // Lưu ID của các bay không thay đổi
        }
      }
    });

    // console.log("Bays to add:", baysToAdd);
    // console.log("Bays to update:", baysToUpdate);
    // // localStorage.setItem("ship-design-main", JSON.stringify(allBayData));
    // console.log(changedBayIds);
    // console.log("Added Bays:", addedBays);
    // console.log("Edited Bays:", editedBays);
    // console.log("Deleted Bays:", deletedBays);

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

    // // Log the updated result for debugging
    // console.log("Final Result:", groupedBayData);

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
      console.log(dataUpdateBayDesgin);

      setLoading(true);
      if (dataBayAmount.bays.length > 0) {
        await addShipDesign(shipCD, dataBayAmount);
        setAddedBays([]);
        toast.success("Thêm thông tin sơ đồ tàu thành công");
      }
      if (dataBayAmountUpdate.bays.length > 0) {
        await updateShipDesign(shipCD, dataBayAmountUpdate);
        setEditedBays([]);
        toast.success("Cập nhật thông tin sơ đồ tàu thành công");
      }
      if (dataBayAmountDelete.bayHatchIds.length > 0) {
        await deleteShipDesign(dataBayAmountDelete);
        setDeletedBays([]);
        toast.success("Xóa thông tin sơ đồ tàu thành công");
      }
      if (baysToAdd.length > 0) {
        await addBayDesign(shipCD, dataAddBayDesgin);
        toast.success("Thêm bay mới thành công.");
      }

      if (baysToUpdate.length >= 0) {
        await updateBayDesign(shipCD, dataUpdateBayDesgin);
        toast.success("Cập nhật bay thành công.");
      }
      setShipDesignData([]);
      setInitialBayData([]);
      setLoadedBays([]);
      fetchBayDetail(dataBay[0]?.bayAmount || "");
    } catch (error) {
      console.log(error);
      toast.error("Lưu thất bại !!!");
    } finally {
      setLoading(false);
    }
    // Reset lists after saving

    setEditedBays([]);
    setDeletedBays([]);
  };
  const handleClear = () => {
    if (!selectedBay) {
      message.warning("Không có bay nào được chọn để xóa.");
      return;
    }
    // Lọc ra các dữ liệu không thuộc bay đang chọn
    const updatedBayData = shipDesignData.filter(
      (data) => data.cBay !== selectedBay
    );

    // Lưu lại dữ liệu đã lọc
    setShipDesignData(updatedBayData);

    // Cập nhật giao diện bằng cách xóa các ô thuộc bay hiện tại
    setSelectedDivs(new Set());
    setBlockedDivs(new Set());
    setDangeredDivs(new Set());
    setHighedDivs(new Set());
    setSnowedDivs(new Set());

    message.success(`Đã xóa tất cả dữ liệu trong bay ${selectedBay}.`);

    console.log(`Bay ${selectedBay} đã được xóa hoàn toàn.`);
  };

  //updateBay
  const updateBayState = (bayAmount: string, bayDetails: SavedData[]) => {
    const selectedBayData = bayDetails.filter(
      (data) => data.cBay === bayAmount
    );

    setSelectedDivs(
      new Set(
        selectedBayData
          .filter(
            (data) =>
              data.cLoai === DECK || data.cLoai === HOLD || data.cLoai === COVER
          )
          .map((data) => data.position)
      )
    );
    setBlockedDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cLoai === "block")
          .map((data) => data.position)
      )
    );
    setDangeredDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cCntDg)
          .map((data) => data.position)
      )
    );
    setHighedDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cCntHc)
          .map((data) => data.position)
      )
    );
    setSnowedDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cntRf)
          .map((data) => data.position)
      )
    );
  };

  // useEffect(() => {
  //   const allBayDataMain: SavedData[] = JSON.parse(
  //     localStorage.getItem("ship-design-main") || "[]"
  //   );
  //   localStorage.setItem("ship-design", JSON.stringify(allBayDataMain));

  //   const allBayData: SavedData[] = JSON.parse(
  //     localStorage.getItem("ship-design") || "[]"
  //   );

  //   if (allBayData.length > 0) {
  //     const firstBay = allBayData[0].cBay;
  //     setSelectedBay(firstBay); // Set the first bay as the selected bay on load
  //     const selectedBayData = allBayData.filter(
  //       (data) => data.cBay === firstBay
  //     );

  //     setSelectedDivs(
  //       new Set(
  //         selectedBayData
  //           .filter(
  //             (data) =>
  //               data.cLoai === DECK ||
  //               data.cLoai === HOLD ||
  //               data.cLoai === COVER
  //           )
  //           .map((data) => data.position)
  //       )
  //     );
  //     setBlockedDivs(
  //       new Set(
  //         selectedBayData
  //           .filter((data) => data.cLoai === "block")
  //           .map((data) => data.position)
  //       )
  //     );
  //     setDangeredDivs(
  //       new Set(
  //         selectedBayData
  //           .filter((data) => data.cCntDg)
  //           .map((data) => data.position)
  //       )
  //     );
  //     setHighedDivs(
  //       new Set(
  //         selectedBayData
  //           .filter((data) => data.cCntHc)
  //           .map((data) => data.position)
  //       )
  //     );
  //     setSnowedDivs(
  //       new Set(
  //         selectedBayData
  //           .filter((data) => data.cntRf)
  //           .map((data) => data.position)
  //       )
  //     );
  //   }
  // }, []);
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
    console.log("Updated bay data:", updatedAllBayData);

    // Lưu tất cả dữ liệu vào localStorage với key "ship-design"
    setShipDesignData(updatedAllBayData);
    return updatedAllBayData;
  };

  // Call `saveBayData` whenever you need to save the data for the selected bay

  const handleBayClick = (bayItem: BayData) => {
    if (!validateInputs()) return; // Stop if validation fails
    setSelectedBay(bayItem.bayAmount);
    setHamTier(bayItem.maxHoldTier);
    setSoKhoang(bayItem.hatchAmount);
    setDataHam((prevDataHam) => ({
      ...prevDataHam,
      tierHam: bayItem.maxHoldTier,
    }));

    const selectedBayData = shipDesignData.filter(
      (data) => data.cBay === bayItem.bayAmount
    );

    setSelectedDivs(
      new Set(
        selectedBayData
          .filter(
            (data) =>
              data.cLoai === DECK || data.cLoai === HOLD || data.cLoai === COVER
          )
          .map((data) => data.position)
      )
    );
    setBlockedDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cLoai === "block")
          .map((data) => data.position)
      )
    );
    setDangeredDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cCntDg)
          .map((data) => data.position)
      )
    );
    setHighedDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cCntHc)
          .map((data) => data.position)
      )
    );
    setSnowedDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cntRf)
          .map((data) => data.position)
      )
    );

    saveBayData(shipDesignData);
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
  const handleMouseDown = (key: string) => {
    setIsDragging(true); // Bật trạng thái kéo chuột
    setDragStart(key); // Lưu vị trí bắt đầu kéo
    setTempSelectedDivs(new Set([key])); // Khởi tạo vùng tạm thời
  };

  const handleMouseUp = () => {
    if (dragStart) {
      if (isDelete) {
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
          removeFromStates: React.Dispatch<React.SetStateAction<Set<string>>>[],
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

    setTempSelectedDivs(new Set());
    setIsDragging(false);
    setDragStart(null);
  };

  // // Khi quét qua các ô bằng cách kéo chuột
  // const handleMouseEnter = (key: string) => {
  //   if (isDragging) {
  //     handleMouseDown(key); // Call handleMouseDown logic when dragging
  //   }
  // };
  useEffect(() => {
    document.addEventListener("mouseup", () => {
      setIsDragging(false); // Đảm bảo trạng thái kéo chuột được reset
    });

    return () => {
      document.removeEventListener("mouseup", () => {
        setIsDragging(false);
      });
    };
  }, []);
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
    // console.log("Editable Value:", editableValue);
    // console.log("Editable Value Bay:", editableValueBay);
    // console.log("Is Editing:", isEditing);

    if (isEditing) {
      if (!editableValue.trim()) {
        message.warning("Vui lòng nhập số bay hợp lệ.");
        return;
      }

      // // Kiểm tra trùng lặp số bay
      // const isDuplicate = dataBay.some(
      //   (bayItem) => bayItem.bayAmount === editableValue.trim()
      // );

      // if (isDuplicate) {
      //   message.warning("Bay đã tồn tại. Vui lòng nhập bay khác.");
      //   return;
      // }

      console.log("Before update:", dataBay);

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
      console.log("Updated dataBay:", updatedDataBay);
      console.log("Updated addedBays:", updatedAddedBays);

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

  return (
    <>
      <LayoutContent
        layoutType={5}
        content1={
          <>
            <div className="option-coppy-feature">
              <div
                onClick={handleChoose}
                className={`tick ${isChoose ? "active" : ""}`}
              >
                <PiRectangleDashedDuotone size={40} />
              </div>
              <div
                onClick={handleDelete}
                className={`tick ${isDelete ? "active" : ""}`}
              >
                <PiRectangleDashedDuotone size={40} color="#fff" />
              </div>
              <div
                onClick={handleBlock}
                className={`tick ${isBlock ? "active" : ""}`}
              >
                <FcUnlock size={35} />
              </div>
              <div
                onClick={handleDanger}
                className={`tick ${isDanger ? "active" : ""}`}
              >
                DG
              </div>
              <div
                onClick={handleHigh}
                className={`tick ${isHigh ? "active" : ""}`}
              >
                HI
              </div>
              <div
                onClick={handleSnow}
                className={`tick ${isSnow ? "active" : ""}`}
              >
                RF
              </div>
            </div>
            <hr />
            <div className="numner_bay">
              <h4
                style={{
                  marginTop: "10px",
                  marginLeft: "8px",
                  color: "#5DC9EF",
                }}
              >
                Số bay
              </h4>
              <Row style={{ textAlign: "center" }}>
                {dataBay.map((bayItem, index) => (
                  <Col key={index} span={8}>
                    <input
                      type="text"
                      placeholder={`Bay ${bayItem.bayAmount}`}
                      className={`row-bay ${
                        selectedBay === bayItem.bayAmount ? "selected" : ""
                      }`}
                      value={
                        isEditing === bayItem.bayAmount
                          ? editableValue
                          : bayItem.bayAmount
                      }
                      readOnly={isEditing !== bayItem.bayAmount} // Chỉ mở khóa khi là bay đang chỉnh sửa
                      ref={
                        isEditing === bayItem.bayAmount ? editInputRef : null
                      } // Ref dùng cho input đang chỉnh sửa
                      onChange={(e) => handleBayChange(e, bayItem)} // Gọi hàm có truyền cả `bayItem`
                      onBlur={handleEditBlur} // Gọi hàm khi mất focus
                      onClick={() => handleBayClick(bayItem)}
                      onKeyDown={handleKeyDown} // Kiểm tra phím Enter
                    />
                    {selectedBay === bayItem.bayAmount && (
                      <>
                        <FaPencilAlt
                          className="edit-icon"
                          onClick={() =>
                            handleEditClick(
                              bayItem.bayAmount,
                              bayItem.bayAmount
                            )
                          }
                        />
                        <Popconfirm
                          title="Bạn có chắc chắn muốn xóa không?"
                          onConfirm={() => handleDeleteBay(bayItem.bayAmount)}
                          okText="Có"
                          cancelText="Không"
                        >
                          <TiDelete className="delete-icon" />
                        </Popconfirm>
                      </>
                    )}
                  </Col>
                ))}
                {/* {tempBays.map((bayItem, index) => (
                    <Col key={`temp-${index}`} span={8}>
                      <input
                        type="text"
                        placeholder={`Bay ${bayItem.bay}`}
                        className="row-bay temporary"
                        value={bayItem.bay}
                        readOnly
                      />
                    </Col>
                  ))} */}
                <Col span={8}>
                  <Cbutton
                    className="add-bay"
                    origin={{
                      bgcolor: "transparent",
                      border: "1px solid black",
                      color: "gray",
                      hoverBgColor: "#add8e6",
                    }}
                    style={{
                      width: "90px",
                      textAlign: "center",
                      height: "48px",
                      borderRadius: "4px",
                      margin: "5px",
                      fontSize: "30px",
                    }}
                    onClick={handleAddBay}
                  >
                    +
                  </Cbutton>
                </Col>
              </Row>
            </div>
            <div className="info-bay">
              <CInputLabel
                label="Số hầm tier"
                key={`hamTier-${hamTier}`}
                value={hamTier !== null ? hamTier.toString() : ""}
                style={{ width: "105px" }}
                onChange={(e) => handleInputChange(e, "maxHoldTier")}
                onKeyDown={(e) => handleInputKeyDown(e, "maxHoldTier")}
              />
              <CInputLabel
                label="Số khoang"
                key={`soKhoang-${soKhoang}`}
                value={soKhoang !== null ? soKhoang.toString() : ""}
                style={{ width: "105px" }}
                onChange={(e) => handleInputChange(e, "hatchAmount")}
                onKeyDown={(e) => handleInputKeyDown(e, "hatchAmount")}
              />
            </div>

            <hr />
            <div className="#2" style={{ marginBottom: "12px" }}>
              <h4 style={{ marginTop: "10px", color: "#5DC9EF" }}>
                Tùy chọn copy
              </h4>
              <div className="option-coppy">
                <CcheckBoxGroup
                  options={options}
                  value={selectedValues} // Chấp nhận nhiều lựa chọn
                  onChange={handleChange}
                  disabled={false}
                  className="custom-checkbox-group"
                />
                <div className="option-coppy-right">
                  <div
                    onClick={handleCopyClick}
                    className={isCopyActive ? "active" : ""}
                  >
                    <Image
                      alt="copy"
                      src="/assets/image/tsCopy.png"
                      width={15}
                      height={15}
                      style={{ marginTop: "6px" }}
                    />
                  </div>
                  <div
                    onClick={handlePasteClick}
                    className={isPasteActive ? "active" : ""}
                  >
                    <Image
                      alt="paste"
                      src="/assets/image/paste32.png"
                      width={15}
                      height={15}
                      style={{ marginTop: "6px" }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <hr />
            <div className="#3">
              <h4
                style={{
                  marginTop: "10px",
                  color: "#5DC9EF",
                  marginBottom: "10px",
                }}
              >
                Xem lại
              </h4>
              <Row>
                <Col span={24} style={{ marginLeft: "30px" }}>
                  <Radio.Group onChange={onChangeRadio} value={value}>
                    <CRadio value={1}>Sơ đồ bay</CRadio>
                    <CRadio value={2}>Sơ đồ Tổng thể</CRadio>
                  </Radio.Group>
                </Col>
              </Row>
            </div>

            <div
              style={{
                textAlign: "right",
                marginTop: "20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Cbutton
                origin={{
                  bgcolor: "white",
                  border: "1px solid green",
                  color: "green",
                  hoverBgColor: "green",
                  hoverColor: "#fff",
                }}
              >
                Import
                {/* <LuImport color="green" size={20} /> Import */}
              </Cbutton>
              <Cbutton
                origin={{
                  bgcolor: "white",
                  border: "1px solid red",
                  color: "red",
                  hoverBgColor: "red",
                  hoverColor: "#fff",
                }}
                onClick={handleClear}
              >
                CLEAR
              </Cbutton>
              <Cbutton
                origin={{
                  bgcolor: "white",
                  border: "1px solid orange",
                  color: "orange",
                  hoverBgColor: "orange",
                  hoverColor: "#fff",
                }}
                onClick={handleSave}
              >
                SAVE
              </Cbutton>
            </div>
          </>
        }
        content2={
          <div className="scroll-container">
            {loading && (
              <Loading fullscreen={true} message="Saving ship design..." />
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
                <div className="boong" onMouseDown={(e) => e.preventDefault()}>
                  {Array.from({ length: data.tier }).map((_, tierIndex) => (
                    <div key={tierIndex} className="tier">
                      {Array.from({ length: data.row }).map((_, rowIndex) => {
                        const key = `${DECK}-${tierIndex}-${rowIndex}`;
                        return (
                          <div
                            key={rowIndex}
                            onMouseDown={() => handleMouseDown(key)}
                            onMouseMove={() => handleMouseMove(key)}
                            onMouseUp={handleMouseUp}
                            className={`item1 ${
                              tempSelectedDivs.has(key)
                                ? `temp-selected ${
                                    isDelete ? "delete-active" : ""
                                  }` // Vùng tạm thời
                                : blockedDivs.has(key)
                                ? "blocked"
                                : selectedDivs.has(key)
                                ? "selected"
                                : dangeredDivs.has(key)
                                ? "danger"
                                : highedDivs.has(key)
                                ? "high"
                                : snowedDivs.has(key)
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
                                style={{ color: "#FF5F09", fontWeight: "bold" }}
                              >
                                HI
                              </span> // Display "HI" for high priority cells
                            ) : snowedDivs.has(key) ? (
                              <span
                                style={{ color: "#0000FF", fontWeight: "bold" }}
                              >
                                RF
                              </span> // Display "RF" for snowed cells
                            ) : (
                              ""
                            )}
                          </div>
                        );
                      })}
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
                      onChange={(e) => handleInputChangeT(e, tierIndex, "tier")}
                      disabled={!isTierSelected(tierIndex)} // Disable if no cells in this tier are selected
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="nap" onMouseDown={(e) => e.preventDefault()}>
              {Array.from({ length: dataNap.tierNap }).map((_, tierIndex) => (
                <div key={tierIndex} className="tier">
                  {Array.from({ length: dataNap.rowNap }).map((_, rowIndex) => {
                    const key = `${COVER}-${tierIndex}-${rowIndex}`;
                    return (
                      <div
                        key={rowIndex}
                        // onClick={() =>
                        //   handleDivClick(tierIndex, rowIndex, "nap_ham")
                        // }
                        onMouseDown={() => handleMouseDown(key)}
                        onMouseMove={() => handleMouseMove(key)}
                        onMouseUp={handleMouseUp}
                        className={`nap_ham ${
                          tempSelectedDivs.has(key)
                            ? "temp-selected"
                            : blockedDivs.has(key)
                            ? "blocked"
                            : selectedDivs.has(key)
                            ? "selected"
                            : ""
                        }`}
                      ></div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="position_top_or_bottom">
              <div className="position_right_ham">
                <div className="ham" onMouseDown={(e) => e.preventDefault()}>
                  {Array.from({ length: dataHam.tierHam }).map(
                    (_, tierIndex) => (
                      <div key={tierIndex} className="tier">
                        {Array.from({ length: dataHam.rowHam }).map(
                          (_, rowIndex) => {
                            const key = `${HOLD}-${tierIndex}-${rowIndex}`;
                            return (
                              <div
                                key={rowIndex}
                                // onClick={() =>
                                //   handleDivClick(tierIndex, rowIndex, "ham")
                                // }
                                onMouseDown={() => handleMouseDown(key)}
                                onMouseMove={() => handleMouseMove(key)}
                                onMouseUp={handleMouseUp}
                                className={`item1 ${
                                  tempSelectedDivs.has(key)
                                    ? `temp-selected ${
                                        isDelete ? "delete-active" : ""
                                      }` // Vùng tạm thời
                                    : blockedDivs.has(key)
                                    ? "blocked"
                                    : selectedDivs.has(key)
                                    ? "selected"
                                    : dangeredDivs.has(key)
                                    ? "danger"
                                    : highedDivs.has(key)
                                    ? "high"
                                    : snowedDivs.has(key)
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
                {Array.from({ length: dataHam.rowHam }).map((_, rowIndex) => (
                  <input
                    key={rowIndex}
                    type="text"
                    placeholder=""
                    className="row-input-ham"
                    value={cBayHamRow[selectedBay]?.[rowIndex] || ""}
                    onChange={(e) => handleInputChangeT(e, rowIndex, "row-ham")}
                    disabled={!isHamRowSelected(rowIndex)} // Disable if no cells in this "ham" row are selected
                  />
                ))}
              </div>
            </div>
          </div>
        }
      />
    </>
  );
}

export default ShipDesign;
