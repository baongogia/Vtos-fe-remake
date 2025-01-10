/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import LayoutContent from "@/components/layoutContent";
import DefinitionChooseShip from "@/components/modalDefinitionShip";
import {
  selectShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import { Col, message, Popconfirm, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FaPencilAlt } from "react-icons/fa";
import { FcUnlock } from "react-icons/fc";
import { PiRectangleDashedDuotone } from "react-icons/pi";
import { TbLockFilled } from "react-icons/tb";
import { TiDelete } from "react-icons/ti";
import { useDispatch, useSelector } from "react-redux";
import "./index.scss";
import { ShipDefinition } from "@/model/ship/ship-definition/ship";
import { getShipDesign } from "@/services/ship-planning/api";
interface BayData {
  bay: string;
  hamTier: number;
  soKhoang: number;
}

interface SavedData {
  cBay: string;
  cloai: string;
  cRow: string;
  cTier: string;
  posxios: string;
  DG?: boolean; // Optional property for danger
  HI?: boolean; // Optional property for high
  RF?: boolean; // Optional property for snow
}
interface Option {
  label: string;
  value: string;
}

function ShipDesign() {
  const [selectedValues, setSelectedValues] = useState<any>([]);
  const data = { row: 24, tier: 17 };
  const dataNap = { rowNap: 118, tierNap: 2 };
  const [dataBay, setDataBay] = useState([
    { bay: "01", hamTier: 5, soKhoang: 1 },
    { bay: "02", hamTier: 5, soKhoang: 1 },
    { bay: "03", hamTier: 5, soKhoang: 1 },
    { bay: "05", hamTier: 5, soKhoang: 2 },
    { bay: "06", hamTier: 5, soKhoang: 2 },
    { bay: "07", hamTier: 5, soKhoang: 2 },
    { bay: "09", hamTier: 5, soKhoang: 3 },
    { bay: "10", hamTier: 5, soKhoang: 3 },
    { bay: "11", hamTier: 5, soKhoang: 3 },
    { bay: "13", hamTier: 5, soKhoang: 4 },
    { bay: "14", hamTier: 5, soKhoang: 4 },
    { bay: "15", hamTier: 5, soKhoang: 4 },
    { bay: "17", hamTier: 5, soKhoang: 5 },
    { bay: "18", hamTier: 5, soKhoang: 5 },
    { bay: "19", hamTier: 5, soKhoang: 5 },
    { bay: "21", hamTier: 5, soKhoang: 6 },
    { bay: "22", hamTier: 5, soKhoang: 6 },
    { bay: "23", hamTier: 5, soKhoang: 6 },
    { bay: "25", hamTier: 5, soKhoang: 7 },
    { bay: "26", hamTier: 5, soKhoang: 7 },
    { bay: "27", hamTier: 5, soKhoang: 7 },
    { bay: "29", hamTier: 5, soKhoang: 8 },
    { bay: "30", hamTier: 5, soKhoang: 8 },
    { bay: "31", hamTier: 5, soKhoang: 8 },
  ]);
  // const [tempBays, setTempBays] = useState<{ bay: string }[]>([]);
  const options: Option[] = [
    { label: "Boong", value: "boong" },
    { label: "Hầm", value: "ham" },
    { label: "Nắp Hầm", value: "nap_ham" },
  ];
  const [blockedDivs, setBlockedDivs] = useState<Set<string>>(new Set());
  const [selectedBay, setSelectedBay] = useState<string>(dataBay[0].bay || "");
  const [hamTier, setHamTier] = useState<number | null>(dataBay[0].hamTier);
  const [soKhoang, setSoKhoang] = useState<number | null>(dataBay[0].soKhoang);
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

  useEffect(() => {
    if (shipData.shipData?.shipCD) {
      setShipCD(shipData.shipData.shipCD);
    }
  }, [shipData.shipData?.shipCD]);

  const fetchShipDesign = async () => {
    try {
      const response = await getShipDesign(shipCD);
      console.log(response.data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchShipDesign();
  }, [shipCD]);
  //hàm sử dụng cho checkbox tùy Chỉnh Copy
  const handleChange = (checkedValues: Option[]) => {
    setSelectedValues(checkedValues); // Update selected values based on options
  };

  const [value, setValue] = useState();
  //hàm sử dụng cho radio Xem lại
  const onChangeRadio = (e: RadioChangeEvent) => {
    console.log("radio checked", e.target.value);
    setValue(e.target.value);
  };
  // Function to handle the addition of new bay inputs
  const handleAddBay = () => {
    // Tạo số bay mới dựa trên bay cuối cùng trong danh sách
    const lastBay = dataBay[dataBay.length - 1]?.bay || "00";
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
      bay: newBayNumber,
      hamTier: 0,
      soKhoang: 0,
    };
    setDataBay((prevDataBay) => [...prevDataBay, newBay]);
    setAddedBays((prev) => [...prev, newBay]); // Lưu vào danh sách các mục đã thêm
    setIsEditing(newBay.bay);
    setEditableValue(newBay.bay);
    setSelectedBay(newBay.bay);
    // Add setTimeout to ensure DOM has updated before focusing
    setTimeout(() => {
      if (editInputRef.current) {
        editInputRef.current.focus();
        editInputRef.current.select(); // Optional: selects all text in the input
      }
    }, 0);
  };
  // Helper function to load data from localStorage and update states
  const loadBayData = () => {
    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );

    const selectedBayData = allBayData.filter(
      (data) => data.cBay === selectedBay
    );

    setSelectedDivs(
      new Set(
        selectedBayData
          .filter(
            (data) =>
              data.cloai === "boong" ||
              data.cloai === "ham" ||
              data.cloai === "nap_ham"
          )
          .map((data) => data.posxios)
      )
    );

    setBlockedDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cloai === "block")
          .map((data) => data.posxios)
      )
    );

    setDangeredDivs(
      new Set(
        selectedBayData.filter((data) => data.DG).map((data) => data.posxios)
      )
    );

    setHighedDivs(
      new Set(
        selectedBayData.filter((data) => data.HI).map((data) => data.posxios)
      )
    );

    setSnowedDivs(
      new Set(
        selectedBayData.filter((data) => data.RF).map((data) => data.posxios)
      )
    );
  };

  // Call loadBayData on component mount and whenever `selectedBay` changes
  useEffect(() => {
    loadBayData();
  }, [selectedBay]);

  const [copiedData, setCopiedData] = useState<SavedData[]>([]); // State to store copied data

  const handleCopyClick = () => {
    setIsCopyActive((prev) => !prev);
    setIsPasteActive(false);
    setCopiedData([]); // Clear previous copied data

    // Retrieve data from localStorage
    const localStorageData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );

    // Filter to include only data from the selected bay and matching posxios prefixes
    const dataToCopy: SavedData[] = localStorageData.filter(
      (data: SavedData) => {
        const posxiosPrefix = data.posxios.split("-")[0]; // Get prefix from posxios

        return (
          data.cBay === selectedBay && selectedValues.includes(posxiosPrefix)
        );
      }
    );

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

    const existingData = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );
    const updatedData = existingData.filter(
      (data: SavedData) => data.cBay !== selectedBay
    );

    updatedData.push(...newData);
    localStorage.setItem("ship-design", JSON.stringify(updatedData));

    console.log("Data pasted into bay:", selectedBay, newData);
    message.success("Data pasted successfully.");
    loadBayData();
    updateBayConfigurations();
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
  const updateBayConfigurations = () => {
    // Temporary storage for processing data before setting state
    const tempCBayRow: { [bay: string]: { [pos: number]: string } } = {};
    const tempCBayTier: { [bay: string]: { [pos: number]: string } } = {};
    const tempCBayHamRow: { [bay: string]: { [pos: number]: string } } = {};
    const tempCBayHamTier: { [bay: string]: { [pos: number]: string } } = {};

    // Load saved data from localStorage, assuming cBay is an array of SavedData objects
    const cBay: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );

    // Iterate through cBay to categorize data into respective bay configurations based on cloai
    cBay.forEach((data) => {
      const { cBay: bay, cRow, cTier, posxios } = data;

      if (!bay || !posxios) return; // Ensure bay and posxios exist
      const type = posxios.split("-")[0];
      const posValue = parseInt(posxios.split("-").pop() || "0", 10);
      const posKey = parseInt(posxios.split("-")[1], 10);

      if (type === "boong") {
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
      } else if (type === "ham") {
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

  // Call `updateBayConfigurations` in useEffect to load data on component mount
  useEffect(() => {
    updateBayConfigurations();
  }, []);

  const handleSave = () => {
    if (!validateInputs()) return; // Stop if validation fails
    saveBayData();
    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );
    localStorage.setItem("ship-design-main", JSON.stringify(allBayData));
    console.log("Added Bays:", addedBays);
    console.log("Edited Bays:", editedBays);
    console.log("Deleted Bays:", deletedBays);

    // Reset lists after saving
    setAddedBays([]);
    setEditedBays([]);
    setDeletedBays([]);
  };
  const handleClear = () => {
    if (!selectedBay) {
      message.warning("Không có bay nào được chọn để xóa.");
      return;
    }

    // Lấy dữ liệu hiện tại từ localStorage
    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );

    // Lọc ra các dữ liệu không thuộc bay đang chọn
    const updatedBayData = allBayData.filter(
      (data) => data.cBay !== selectedBay
    );

    // Lưu lại dữ liệu đã lọc
    localStorage.setItem("ship-design", JSON.stringify(updatedBayData));

    // Cập nhật giao diện bằng cách xóa các ô thuộc bay hiện tại
    setSelectedDivs(new Set());
    setBlockedDivs(new Set());
    setDangeredDivs(new Set());
    setHighedDivs(new Set());
    setSnowedDivs(new Set());

    message.success(`Đã xóa tất cả dữ liệu trong bay ${selectedBay}.`);

    console.log(`Bay ${selectedBay} đã được xóa hoàn toàn.`);
  };

  useEffect(() => {
    const allBayDataMain: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design-main") || "[]"
    );
    localStorage.setItem("ship-design", JSON.stringify(allBayDataMain));

    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );

    if (allBayData.length > 0) {
      const firstBay = allBayData[0].cBay;
      setSelectedBay(firstBay); // Set the first bay as the selected bay on load
      const selectedBayData = allBayData.filter(
        (data) => data.cBay === firstBay
      );

      setSelectedDivs(
        new Set(
          selectedBayData
            .filter(
              (data) =>
                data.cloai === "boong" ||
                data.cloai === "ham" ||
                data.cloai === "nap_ham"
            )
            .map((data) => data.posxios)
        )
      );
      setBlockedDivs(
        new Set(
          selectedBayData
            .filter((data) => data.cloai === "block")
            .map((data) => data.posxios)
        )
      );
      setDangeredDivs(
        new Set(
          selectedBayData.filter((data) => data.DG).map((data) => data.posxios)
        )
      );
      setHighedDivs(
        new Set(
          selectedBayData.filter((data) => data.HI).map((data) => data.posxios)
        )
      );
      setSnowedDivs(
        new Set(
          selectedBayData.filter((data) => data.RF).map((data) => data.posxios)
        )
      );
    }
  }, []);
  // Function to save data for the selected bay
  const saveBayData = () => {
    // Prepare new `savedData` for the current selected bay
    const savedData: SavedData[] = [];

    // Helper function to create a saved data entry
    const createSavedDataEntry = (
      key: string,
      cloai: string,
      DG: boolean,
      HI: boolean,
      RF: boolean
    ): SavedData => {
      const [section, tierIndex, rowIndex] = key.split("-");
      const cRow =
        section === "ham"
          ? cBayHamRow[selectedBay]?.[parseInt(rowIndex, 10)] || ""
          : cBayRow[selectedBay]?.[parseInt(rowIndex, 10)] || "";
      const cTier =
        section === "ham"
          ? cBayHamTier[selectedBay]?.[parseInt(tierIndex, 10)] || ""
          : cBayTier[selectedBay]?.[parseInt(tierIndex, 10)] || "";

      return {
        cBay: selectedBay,
        cloai: cloai, // Store section type or 'block'
        cRow: cRow,
        cTier: cTier,
        posxios: key,
        DG: DG,
        HI: HI,
        RF: RF,
      };
    };

    // Add entries for selected positions
    selectedDivs.forEach((key) => {
      const [section] = key.split("-");
      savedData.push(createSavedDataEntry(key, section, false, false, false));
    });

    // Add entries for dangered positions
    dangeredDivs.forEach((key) => {
      const [section] = key.split("-");
      savedData.push(createSavedDataEntry(key, section, true, false, false));
    });

    // Add entries for high priority positions
    highedDivs.forEach((key) => {
      const [section] = key.split("-");
      savedData.push(createSavedDataEntry(key, section, false, true, false));
    });

    // Add entries for snow positions
    snowedDivs.forEach((key) => {
      const [section] = key.split("-");
      savedData.push(createSavedDataEntry(key, section, false, false, true));
    });

    // Add entries for blocked positions with `cloai` set to 'block'
    blockedDivs.forEach((key) => {
      savedData.push(createSavedDataEntry(key, "block", false, false, false));
    });

    // Retrieve current data and update it
    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );

    // Filter out data that belongs to `selectedBay` in `allBayData`
    const updatedAllBayData = allBayData.filter(
      (data) => data.cBay !== selectedBay
    );

    // Add the updated `savedData` for `selectedBay` back to `allBayData`
    updatedAllBayData.push(...savedData);

    // Store all data under a single "ship-design" key
    localStorage.setItem("ship-design", JSON.stringify(updatedAllBayData));
  };

  // Call `saveBayData` whenever you need to save the data for the selected bay

  const handleBayClick = (bayItem: BayData) => {
    if (!validateInputs()) return; // Stop if validation fails
    setSelectedBay(bayItem.bay);
    setHamTier(bayItem.hamTier);
    setSoKhoang(bayItem.soKhoang);
    setDataHam((prevDataHam) => ({
      ...prevDataHam,
      tierHam: bayItem.hamTier,
    }));

    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );
    const selectedBayData = allBayData.filter(
      (data) => data.cBay === bayItem.bay
    );

    setSelectedDivs(
      new Set(
        selectedBayData
          .filter(
            (data) =>
              data.cloai === "boong" ||
              data.cloai === "ham" ||
              data.cloai === "nap_ham"
          )
          .map((data) => data.posxios)
      )
    );
    setBlockedDivs(
      new Set(
        selectedBayData
          .filter((data) => data.cloai === "block")
          .map((data) => data.posxios)
      )
    );
    setDangeredDivs(
      new Set(
        selectedBayData.filter((data) => data.DG).map((data) => data.posxios)
      )
    );
    setHighedDivs(
      new Set(
        selectedBayData.filter((data) => data.HI).map((data) => data.posxios)
      )
    );
    setSnowedDivs(
      new Set(
        selectedBayData.filter((data) => data.RF).map((data) => data.posxios)
      )
    );

    saveBayData();
  };

  // const handleDivToggle = (key: string) => {
  //   // Toggle only the active state based on the mode
  //   if (isChoose) {
  //     toggleDivState(key, selectedDivs, setSelectedDivs);
  //   } else if (isBlock) {
  //     toggleDivState(key, blockedDivs, setBlockedDivs);
  //   } else if (isDanger) {
  //     toggleDivState(key, dangeredDivs, setDangeredDivs);
  //   } else if (isHigh) {
  //     toggleDivState(key, highedDivs, setHighedDivs);
  //   } else if (isSnow) {
  //     toggleDivState(key, snowedDivs, setSnowedDivs);
  //   }
  // };

  // const toggleDivState = (
  //   key: string,
  //   divSet: Set<string>,
  //   setDivSet: React.Dispatch<React.SetStateAction<Set<string>>>
  // ) => {
  //   setDivSet((prevDivSet) => {
  //     const newDivSet = new Set(prevDivSet);
  //     if (newDivSet.has(key)) {
  //       newDivSet.delete(key); // Remove if it already exists
  //     } else {
  //       newDivSet.add(key); // Add if it doesn’t exist
  //     }
  //     return newDivSet;
  //   });
  // };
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
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "hamTier" | "soKhoang"
  ) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value)) {
      field === "hamTier" ? setHamTier(value) : setSoKhoang(value);
    }
  };

  const handleInputKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: "hamTier" | "soKhoang"
  ) => {
    if (e.key === "Enter" && selectedBay) {
      setDataBay((prevDataBay) =>
        prevDataBay.map((bayItem) =>
          bayItem.bay === selectedBay
            ? { ...bayItem, [field]: field === "hamTier" ? hamTier : soKhoang }
            : bayItem
        )
      );
    }
  };
  useEffect(() => {
    if (selectedBay) {
      const bayData = dataBay.find((bay) => bay.bay === selectedBay);
      if (bayData) {
        setHamTier(bayData.hamTier);
        setSoKhoang(bayData.soKhoang);
      }
    }
  }, [selectedBay, dataBay]);
  const [isEditing, setIsEditing] = useState<string | null>(null); // Bay đang chỉnh sửa
  const [editableValue, setEditableValue] = useState<string>(""); // Giá trị đang chỉnh sửa
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleEditClick = (bay: string, value: string) => {
    setIsEditing(bay); // Đặt bay đang chỉnh sửa
    setEditableValue(value); // Lưu giá trị hiện tại để chỉnh sửa
    setTimeout(() => {
      editInputRef.current?.focus(); // Focus vào input khi chỉnh sửa
    }, 0);
  };

  const handleSaveEdit = () => {
    if (isEditing) {
      // Kiểm tra nếu giá trị mới không trùng với các giá trị bay khác
      const isDuplicate = dataBay.some(
        (bayItem) => bayItem.bay === editableValue && bayItem.bay !== isEditing
      );
      if (isDuplicate) {
        message.warning("Bay đã tồn tại. Vui lòng nhập bay khác.");
        return;
      }

      // Cập nhật bay nếu không trùng
      setDataBay((prevDataBay) =>
        prevDataBay.map((bayItem) =>
          bayItem.bay === isEditing
            ? { ...bayItem, bay: editableValue }
            : bayItem
        )
      );
      // Lưu phiên bản chỉnh sửa vào danh sách editedBays
      const editedBay = dataBay.find((bayItem) => bayItem.bay === isEditing);
      if (editedBay) {
        setEditedBays((prev) => [
          ...prev,
          { ...editedBay, bay: editableValue },
        ]);
      }
      setSelectedBay(editableValue); // Duy trì bay đã chọn sau khi lưu
    }
    setIsEditing(null); // Tắt chế độ chỉnh sửa sau khi lưu
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSaveEdit(); // Gọi hàm tắt chế độ chỉnh sửa khi nhấn Enter
    }
  };
  const handleDeleteBay = (bayToDelete: string) => {
    const deletedBay = dataBay.find((bayItem) => bayItem.bay === bayToDelete);
    setDataBay((prevDataBay) =>
      prevDataBay.filter((bayItem) => bayItem.bay !== bayToDelete)
    );

    if (deletedBay) {
      setDeletedBays((prev) => [...prev, deletedBay]); // Lưu vào danh sách các mục đã xóa
    }

    if (selectedBay === bayToDelete) {
      setSelectedBay(dataBay.length > 1 ? dataBay[0].bay : "");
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
      const key = `boong-${tierIndex}-${rowIndex}`;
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
      const key = `boong-${tierIndex}-${rowIndex}`;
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
      const key = `ham-${tierIndex}-${rowIndex}`;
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
      const key = `ham-${tierIndex}-${rowIndex}`;
      return (
        selectedDivs.has(key) ||
        dangeredDivs.has(key) ||
        highedDivs.has(key) ||
        snowedDivs.has(key) ||
        blockedDivs.has(key)
      );
    });
  const storedShipData = useSelector(selectShipData);
  const dispatch = useDispatch();
  const handleSelectShip = (selectedShip: ShipDefinition) => {
    dispatch(updateShipData(selectedShip));
  };
  if (storedShipData.shipData === null) {
    return <DefinitionChooseShip onSelectShip={handleSelectShip} />;
  }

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
                      placeholder={`Bay ${bayItem.bay}`}
                      className={`row-bay ${
                        selectedBay === bayItem.bay ? "selected" : ""
                      }`}
                      value={
                        isEditing === bayItem.bay ? editableValue : bayItem.bay
                      }
                      readOnly={isEditing !== bayItem.bay} // Chỉ mở khóa khi là bay đang chỉnh sửa
                      ref={isEditing === bayItem.bay ? editInputRef : null} // Ref dùng cho input đang chỉnh sửa
                      onChange={(e) => setEditableValue(e.target.value)}
                      onClick={() => handleBayClick(bayItem)}
                      onKeyDown={handleKeyDown} // Kiểm tra phím Enter
                    />
                    {selectedBay === bayItem.bay && (
                      <>
                        <FaPencilAlt
                          className="edit-icon"
                          onClick={() =>
                            handleEditClick(bayItem.bay, bayItem.bay)
                          }
                        />
                        <Popconfirm
                          title="Bạn có chắc chắn muốn xóa không?"
                          onConfirm={() => handleDeleteBay(bayItem.bay)}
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
                onChange={(e) => handleInputChange(e, "hamTier")}
                onKeyDown={(e) => handleInputKeyDown(e, "hamTier")}
              />
              <CInputLabel
                label="Số khoang"
                key={`soKhoang-${soKhoang}`}
                value={soKhoang !== null ? soKhoang.toString() : ""}
                style={{ width: "105px" }}
                onChange={(e) => handleInputChange(e, "soKhoang")}
                onKeyDown={(e) => handleInputKeyDown(e, "soKhoang")}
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
                        const key = `boong-${tierIndex}-${rowIndex}`;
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
                    const key = `nap_ham-${tierIndex}-${rowIndex}`;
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
                            const key = `ham-${tierIndex}-${rowIndex}`;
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
                                    ? "temp-selected"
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
