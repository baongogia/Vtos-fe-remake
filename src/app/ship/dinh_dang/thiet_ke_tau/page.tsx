/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, message, Modal, Popconfirm, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FaPencilAlt } from "react-icons/fa";
import { FcUnlock } from "react-icons/fc";
import { TbLockFilled } from "react-icons/tb";
import { PiRectangleDashedDuotone } from "react-icons/pi";
import { TiDelete } from "react-icons/ti";
import "./index.scss";
import { AiOutlineExport } from "react-icons/ai";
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
function ShipDesign() {
  const [isModalVisible, setIsModalVisible] = useState(false);

  // Hàm để mở Modal
  const showModal = () => {
    setIsModalVisible(true);
  };

  // Hàm để đóng Modal
  const handleOk = () => {
    setIsModalVisible(false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const [selectedValues, setSelectedValues] = useState<BayData[]>([]);
  const data = { row: 24, tier: 17 };
  const dataNap = { rowNap: 118, tierNap: 2 };
  const [dataBay, setDataBay] = useState([
    { bay: "01", hamTier: 2, soKhoang: 2 },
    { bay: "02", hamTier: 3, soKhoang: 3 },
    { bay: "03", hamTier: 4, soKhoang: 4 },
    { bay: "04", hamTier: 5, soKhoang: 4 },
    { bay: "05", hamTier: 4, soKhoang: 4 },
    { bay: "06", hamTier: 4, soKhoang: 4 },
    { bay: "07", hamTier: 2, soKhoang: 4 },
    { bay: "08", hamTier: 3, soKhoang: 3 },
    // { bay: "09", hamTier: 4, soKhoang: 4 },
    // { bay: "10", hamTier: 5, soKhoang: 4 },
    // { bay: "11", hamTier: 4, soKhoang: 4 },
    // { bay: "12", hamTier: 4, soKhoang: 4 },
    // { bay: "13", hamTier: 2, soKhoang: 4 },
    // { bay: "14", hamTier: 3, soKhoang: 3 },
    // { bay: "15", hamTier: 4, soKhoang: 4 },
    // { bay: "16", hamTier: 5, soKhoang: 4 },
    // { bay: "17", hamTier: 4, soKhoang: 4 },
    // { bay: "18", hamTier: 4, soKhoang: 4 },
    // { bay: "19", hamTier: 2, soKhoang: 4 },
    // { bay: "20", hamTier: 3, soKhoang: 3 },
    // { bay: "21", hamTier: 4, soKhoang: 4 },
    // { bay: "22", hamTier: 5, soKhoang: 4 },
    // { bay: "23", hamTier: 4, soKhoang: 4 },
    // { bay: "24", hamTier: 4, soKhoang: 4 },
    // { bay: "25", hamTier: 2, soKhoang: 4 },
    // { bay: "26", hamTier: 3, soKhoang: 3 },
    // { bay: "27", hamTier: 4, soKhoang: 4 },
    // { bay: "28", hamTier: 5, soKhoang: 4 },
    // { bay: "29", hamTier: 4, soKhoang: 4 },
    // { bay: "30", hamTier: 4, soKhoang: 4 },
  ]);
  // const [tempBays, setTempBays] = useState<{ bay: string }[]>([]);
  const options = [
    { label: "Boong", value: "1" },
    { label: "Hầm", value: "2" },
    { label: "Nắp Hầm", value: "3" },
  ];
  const [blockedDivs, setBlockedDivs] = useState<Set<string>>(new Set());
  const [selectedBay, setSelectedBay] = useState<string>(dataBay[0].bay || "");
  const [hamTier, setHamTier] = useState<number | null>(dataBay[0].hamTier);
  const [soKhoang, setSoKhoang] = useState<number | null>(dataBay[0].soKhoang);
  const [isDragging, setIsDragging] = useState(false); // Trạng thái kéo chuột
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

  const [dataHam, setDataHam] = useState({ rowHam: 24, tierHam: 2 });
  useEffect(() => {
    if (hamTier !== null) {
      setDataHam((prevDataHam) => ({ ...prevDataHam, tierHam: hamTier }));
    }
  }, [hamTier]);

  //hàm sử dụng cho checkbox tùy Chỉnh Copy
  const handleChange = (checkedValues: BayData[]) => {
    setSelectedValues(checkedValues); // Cập nhật giá trị đã chọn
  };
  const [value, setValue] = useState();
  //hàm sử dụng cho radio Xem lại
  const onChangeRadio = (e: RadioChangeEvent) => {
    console.log("radio checked", e.target.value);
    setValue(e.target.value);
  };
  // Function to handle the addition of new bay inputs
  const handleAddBay = () => {
    const newBay = {
      bay: `${(dataBay.length + 1).toString().padStart(2, "0")}`,
      hamTier: 0,
      soKhoang: 0,
    };
    setDataBay((prevDataBay) => [...prevDataBay, newBay]);
    setAddedBays((prev) => [...prev, newBay]); // Lưu vào danh sách các mục đã thêm
  };

  const handleCopyClick = () => {
    setIsCopyActive((prev) => !prev); // Toggle trạng thái copy
  };

  const handlePasteClick = () => {
    setIsPasteActive((prev) => !prev); // Toggle trạng thái paste
  };

  const handleChoose = () => {
    setIsChoose((prev) => {
      const newState = !prev;
      if (newState) {
        setIsBlock(false);
        setIsHigh(false);
        setIsSnow(false);
        setIsDanger(false);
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
      }
      return newState;
    });
  };
  // const handleDivClick = (
  //   tierIndex: number,
  //   rowIndex: number,
  //   section: string
  // ) => {
  //   if (!isChoose || !selectedBay) return;

  //   const key = `${section}-${tierIndex}-${rowIndex}`;
  //   setSelectedDivs((prevSelectedDivs) => {
  //     const newSelectedDivs = new Set(prevSelectedDivs);
  //     if (newSelectedDivs.has(key)) {
  //       newSelectedDivs.delete(key);
  //     } else {
  //       newSelectedDivs.add(key);
  //     }
  //     return newSelectedDivs;
  //   });
  // };

  const handleSave = () => {
    const allBayData: SavedData[] = JSON.parse(
      localStorage.getItem("ship-design") || "[]"
    );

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
          ? bayHamRowInputs[selectedBay]?.[parseInt(rowIndex, 10)] || ""
          : bayRowInputs[selectedBay]?.[parseInt(rowIndex, 10)] || "";
      const cTier =
        section === "ham"
          ? bayHamTierInputs[selectedBay]?.[parseInt(tierIndex, 10)] || ""
          : bayTierInputs[selectedBay]?.[parseInt(tierIndex, 10)] || "";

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
      savedData.push(createSavedDataEntry(key, "boong", false, false, false));
    });

    // Add entries for dangered positions
    dangeredDivs.forEach((key) => {
      savedData.push(createSavedDataEntry(key, "boong", true, false, false));
    });

    // Add entries for high priority positions
    highedDivs.forEach((key) => {
      savedData.push(createSavedDataEntry(key, "boong", false, true, false));
    });

    // Add entries for snow positions
    snowedDivs.forEach((key) => {
      savedData.push(createSavedDataEntry(key, "boong", false, false, true));
    });

    // Add entries for blocked positions
    blockedDivs.forEach((key) => {
      savedData.push(createSavedDataEntry(key, "block", false, false, false));
    });

    // Filter out data that belongs to `selectedBay` in `allBayData`
    const updatedAllBayData = allBayData.filter(
      (data) => data.cBay !== selectedBay
    );

    // Add the updated `savedData` for `selectedBay` back to `allBayData`
    updatedAllBayData.push(...savedData);

    // Store all data under a single "ship-design" key
    localStorage.setItem("ship-design", JSON.stringify(updatedAllBayData));
    console.log("Saved all bay data:", updatedAllBayData);
    console.log("Added Bays:", addedBays);
    console.log("Edited Bays:", editedBays);
    console.log("Deleted Bays:", deletedBays);

    // Reset lists after saving
    setAddedBays([]);
    setEditedBays([]);
    setDeletedBays([]);
  };

  const handleBayClick = (bayItem: BayData) => {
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
  };

  const handleDivToggle = (key: string) => {
    // Toggle only the active state based on the mode
    if (isChoose) {
      toggleDivState(key, selectedDivs, setSelectedDivs);
    } else if (isBlock) {
      toggleDivState(key, blockedDivs, setBlockedDivs);
    } else if (isDanger) {
      toggleDivState(key, dangeredDivs, setDangeredDivs);
    } else if (isHigh) {
      toggleDivState(key, highedDivs, setHighedDivs);
    } else if (isSnow) {
      toggleDivState(key, snowedDivs, setSnowedDivs);
    }
  };

  const toggleDivState = (
    key: string,
    divSet: Set<string>,
    setDivSet: React.Dispatch<React.SetStateAction<Set<string>>>
  ) => {
    setDivSet((prevDivSet) => {
      const newDivSet = new Set(prevDivSet);
      if (newDivSet.has(key)) {
        newDivSet.delete(key); // Remove if it already exists
      } else {
        newDivSet.add(key); // Add if it doesn’t exist
      }
      return newDivSet;
    });
  };

  const handleMouseDown = (key: string) => {
    setIsDragging(true);

    if (isBlock) {
      // If in blocking mode, toggle block status and clear other states
      setBlockedDivs((prevBlockedDivs) => {
        const newBlockedDivs = new Set(prevBlockedDivs);

        if (newBlockedDivs.has(key)) {
          newBlockedDivs.delete(key); // Remove block if already blocked
        } else {
          newBlockedDivs.add(key); // Block if not already blocked

          // Remove key from other states if it becomes blocked
          setSelectedDivs((prevSelectedDivs) => {
            const newSelectedDivs = new Set(prevSelectedDivs);
            newSelectedDivs.delete(key);
            return newSelectedDivs;
          });
          setDangeredDivs((prevDangeredDivs) => {
            const newDangeredDivs = new Set(prevDangeredDivs);
            newDangeredDivs.delete(key);
            return newDangeredDivs;
          });
          setHighedDivs((prevHighedDivs) => {
            const newHighedDivs = new Set(prevHighedDivs);
            newHighedDivs.delete(key);
            return newHighedDivs;
          });
          setSnowedDivs((prevSnowedDivs) => {
            const newSnowedDivs = new Set(prevSnowedDivs);
            newSnowedDivs.delete(key);
            return newSnowedDivs;
          });
        }
        return newBlockedDivs;
      });
    } else if (isChoose && !blockedDivs.has(key)) {
      // Toggle selection if not blocked and clear other states
      handleDivToggle(key);
      setDangeredDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      setHighedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      setSnowedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    } else if (isDanger && !blockedDivs.has(key)) {
      // Toggle danger if not blocked and clear other states
      setDangeredDivs((prevDangeredDivs) => {
        const newDangeredDivs = new Set(prevDangeredDivs);
        newDangeredDivs.has(key)
          ? newDangeredDivs.delete(key)
          : newDangeredDivs.add(key);
        return newDangeredDivs;
      });
      setSelectedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      setHighedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      setSnowedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    } else if (isHigh && !blockedDivs.has(key)) {
      // Toggle high if not blocked and clear other states
      setHighedDivs((prevHighedDivs) => {
        const newHighedDivs = new Set(prevHighedDivs);
        newHighedDivs.has(key)
          ? newHighedDivs.delete(key)
          : newHighedDivs.add(key);
        return newHighedDivs;
      });
      setSelectedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      setDangeredDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      setSnowedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    } else if (isSnow && !blockedDivs.has(key)) {
      // Toggle snow if not blocked and clear other states
      setSnowedDivs((prevSnowedDivs) => {
        const newSnowedDivs = new Set(prevSnowedDivs);
        newSnowedDivs.has(key)
          ? newSnowedDivs.delete(key)
          : newSnowedDivs.add(key);
        return newSnowedDivs;
      });
      setSelectedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      setDangeredDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
      setHighedDivs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false); // Ngừng tô màu khi thả chuột
  };

  // Khi quét qua các ô bằng cách kéo chuột
  const handleMouseEnter = (key: string) => {
    if (isDragging) {
      handleMouseDown(key); // Call handleMouseDown logic when dragging
    }
  };
  useEffect(() => {
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mouseup", handleMouseUp);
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

  //// Xử lí danh sách lưu định nghĩa lưu theo Bay
  const [bayRowInputs, setBayRowInputs] = useState<{
    [key: string]: { [key: number]: string };
  }>({});
  const [bayTierInputs, setBayTierInputs] = useState<{
    [key: string]: { [key: number]: string };
  }>({});
  const [bayHamRowInputs, setBayHamRowInputs] = useState<{
    [key: string]: { [key: number]: string };
  }>({});
  const [bayHamTierInputs, setBayHamTierInputs] = useState<{
    [key: string]: { [key: number]: string };
  }>({});

  // const [rowInputValues, setRowInputValues] = useState<{
  //   [key: number]: string;
  // }>({});
  // const [tierInputValues, setTierInputValues] = useState<{
  //   [key: number]: string;
  // }>({});

  const handleInputChangeT = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
    type: "row" | "tier" | "row-ham" | "tier-ham"
  ) => {
    const value = e.target.value;

    if (selectedBay) {
      switch (type) {
        case "row":
          setBayRowInputs((prev) => ({
            ...prev,
            [selectedBay]: { ...prev[selectedBay], [index]: value },
          }));
          break;
        case "tier":
          setBayTierInputs((prev) => ({
            ...prev,
            [selectedBay]: { ...prev[selectedBay], [index]: value },
          }));
          break;
        case "row-ham":
          setBayHamRowInputs((prev) => ({
            ...prev,
            [selectedBay]: { ...prev[selectedBay], [index]: value },
          }));
          break;
        case "tier-ham":
          setBayHamTierInputs((prev) => ({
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
        snowedDivs.has(key)
      );
    });

  const isTierSelected = (tierIndex: number) =>
    Array.from({ length: data.row }).some((_, rowIndex) => {
      const key = `boong-${tierIndex}-${rowIndex}`;
      return (
        selectedDivs.has(key) ||
        dangeredDivs.has(key) ||
        highedDivs.has(key) ||
        snowedDivs.has(key)
      );
    });

  const isHamRowSelected = (rowIndex: number) =>
    Array.from({ length: dataHam.tierHam }).some((_, tierIndex) => {
      const key = `ham-${tierIndex}-${rowIndex}`;
      return (
        selectedDivs.has(key) ||
        dangeredDivs.has(key) ||
        highedDivs.has(key) ||
        snowedDivs.has(key)
      );
    });

  const isHamTierSelected = (tierIndex: number) =>
    Array.from({ length: dataHam.rowHam }).some((_, rowIndex) => {
      const key = `ham-${tierIndex}-${rowIndex}`;
      return (
        selectedDivs.has(key) ||
        dangeredDivs.has(key) ||
        highedDivs.has(key) ||
        snowedDivs.has(key)
      );
    });

  return (
    <>
      <LayoutContent
        layoutType={5}
        content1={
          <>
            <div className="option-coppy-feature">
              <div onClick={handleChoose} className={isChoose ? "active" : ""}>
                <PiRectangleDashedDuotone size={40} />
              </div>
              <div onClick={handleBlock} className={isBlock ? "active" : ""}>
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
            <div>
              <h4 style={{ marginTop: "10px", color: "#5DC9EF" }}>Số bay</h4>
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
              <Button
                className="btn-add"
                type="primary"
                style={{
                  padding: "18px",
                  border: "1px solid #5DC9EF",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  backgroundColor: "white",
                  color: "#5DC9EF",
                }}
              >
                <AiOutlineExport color="#EFB008" size={20} /> Nhập từ Excel
              </Button>
              <Cbutton origin={{ bgcolor: "green" }} onClick={handleSave}>
                Lưu
              </Cbutton>
            </div>
            <Button
              style={{ marginTop: "20px" }}
              type="primary"
              onClick={showModal}
            >
              Hiển thị các ô đã chọn
            </Button>
            <Modal
              title={`Các ô đã chọn của Bay ${selectedBay}`}
              visible={isModalVisible}
              onOk={handleOk}
              onCancel={handleCancel}
              centered
            >
              <div className="modal-content-container">
                {/* Filtered Rows in Grid Boong */}
                <div className="horizontal-row">
                  {bayRowInputs[selectedBay] &&
                    Object.entries(bayRowInputs[selectedBay]).map(
                      ([rowIndex, value]) => (
                        <div key={rowIndex} className="row-item">
                          {value}
                        </div>
                      )
                    )}
                </div>
                <div className="modal-grid-horizontal">
                  {Array.from({ length: data.row }).map((_, rowIndex) => {
                    // Kiểm tra nếu hàng (`tier`) hiện tại có ô nào được chọn hoặc bị khóa
                    const tierHasSelectedOrBlockedCells = Array.from({
                      length: data.tier,
                    }).some((_, tierIndex) => {
                      const key = `boong-${tierIndex}-${rowIndex}`;
                      return (
                        selectedDivs.has(key) ||
                        blockedDivs.has(key) ||
                        dangeredDivs.has(key) ||
                        highedDivs.has(key) ||
                        snowedDivs.has(key)
                      );
                    });

                    if (!tierHasSelectedOrBlockedCells) return null;

                    return (
                      <div className="modal-row" key={`boong-tier-${rowIndex}`}>
                        {Array.from({ length: data.tier }).map(
                          (_, tierIndex) => {
                            const key = `boong-${tierIndex}-${rowIndex}`;
                            const isSelected = selectedDivs.has(key);
                            const isBlocked = blockedDivs.has(key);
                            const isDanger = dangeredDivs.has(key);
                            const isHigh = highedDivs.has(key);
                            const isSnow = snowedDivs.has(key);

                            // Determine the display text based on the state
                            let displayText = "";
                            if (isBlocked) displayText = "";
                            else if (isDanger) displayText = "";
                            else if (isHigh) displayText = "";
                            else if (isSnow) displayText = "";
                            else if (isSelected) displayText = "";

                            // Kiểm tra nếu cột (`row`) hiện tại có ô nào được chọn, bị khóa, hoặc ở trạng thái khác
                            const rowHasSelectedOrBlockedOrOtherCells =
                              Array.from({
                                length: data.row,
                              }).some((_, rowIndex) => {
                                const key = `boong-${tierIndex}-${rowIndex}`;
                                return (
                                  selectedDivs.has(key) ||
                                  blockedDivs.has(key) ||
                                  dangeredDivs.has(key) ||
                                  highedDivs.has(key) ||
                                  snowedDivs.has(key)
                                );
                              });

                            if (!rowHasSelectedOrBlockedOrOtherCells)
                              return null; // Bỏ qua cột nếu không có ô nào ở trạng thái cần thiết

                            return (
                              <div
                                key={key}
                                className={`modal-cell ${
                                  isBlocked
                                    ? "blocked"
                                    : isDanger
                                    ? "danger"
                                    : isHigh
                                    ? "high"
                                    : isSnow
                                    ? "snow"
                                    : isSelected
                                    ? "selected"
                                    : "unselected"
                                }`}
                              >
                                {displayText}
                              </div>
                            );
                          }
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Filtered Rows in Grid Nắp Hầm, matching Boong */}
                <div className="modal-grid-horizontal">
                  {Array.from({ length: dataNap.rowNap }).map((_, rowIndex) => {
                    const rowHasSelectedOrBlockedCells = Array.from({
                      length: dataNap.tierNap,
                    }).some((_, tierIndex) => {
                      const key = `nap_ham-${tierIndex}-${rowIndex}`;
                      return selectedDivs.has(key) || blockedDivs.has(key);
                    });

                    return rowHasSelectedOrBlockedCells ? (
                      <div
                        className="modal-column"
                        key={`nap_ham-row-${rowIndex}`}
                      >
                        {Array.from({ length: dataNap.tierNap }).map(
                          (_, tierIndex) => {
                            const key = `nap_ham-${tierIndex}-${rowIndex}`;
                            return (
                              <div
                                key={key}
                                className={`modal-cell_nap ${
                                  selectedDivs.has(key)
                                    ? "selected"
                                    : "unselected"
                                }`}
                              ></div>
                            );
                          }
                        )}
                      </div>
                    ) : null;
                  })}
                </div>

                {/* Filtered Rows in Grid Hầm, matching Boong */}
                <div className="modal-grid-horizontal">
                  {Array.from({ length: data.row }).map((_, rowIndex) => {
                    const rowHasSelectedOrBlockedCells = Array.from({
                      length: data.tier,
                    }).some((_, tierIndex) => {
                      const key = `boong-${tierIndex}-${rowIndex}`;
                      return (
                        selectedDivs.has(key) ||
                        blockedDivs.has(key) ||
                        dangeredDivs.has(key) ||
                        highedDivs.has(key) ||
                        snowedDivs.has(key)
                      );
                    });

                    return rowHasSelectedOrBlockedCells ? (
                      <div className="modal-column" key={`ham-row-${rowIndex}`}>
                        {Array.from({ length: dataHam.tierHam }).map(
                          (_, tierIndex) => {
                            const key = `ham-${tierIndex}-${rowIndex}`;
                            const isSelected = selectedDivs.has(key);
                            const isBlocked = blockedDivs.has(key);
                            const isDanger = dangeredDivs.has(key);
                            const isHigh = highedDivs.has(key);
                            const isSnow = snowedDivs.has(key);

                            // Determine the display text based on the state
                            let displayText = "";
                            if (isBlocked) displayText = "";
                            else if (isDanger) displayText = "";
                            else if (isHigh) displayText = "";
                            else if (isSnow) displayText = "";
                            else if (isSelected) displayText = "";

                            return (
                              <div
                                key={key}
                                className={`modal-cell ${
                                  isBlocked
                                    ? "blocked"
                                    : isDanger
                                    ? "danger"
                                    : isHigh
                                    ? "high"
                                    : isSnow
                                    ? "snow"
                                    : isSelected
                                    ? "selected"
                                    : "unselected"
                                }`}
                              >
                                {displayText}
                              </div>
                            );
                          }
                        )}
                      </div>
                    ) : null;
                  })}
                </div>
              </div>

              <style jsx>{`
                .modal-content-container {
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  gap: 2px;
                }
                .horizontal-row {
                  display: flex;
                  gap: 10px; /* Adjust the gap between items if needed */
                  flex-wrap: wrap; /* Allows wrapping if there are too many items */
                }
                .row-item {
                  padding: 8px;
                  width: 40px;
                }
                .modal-grid-horizontal {
                  display: flex;

                  gap: 2px;
                }

                .modal-column {
                  display: flex;
                  flex-direction: column;
                  gap: 2px;
                }

                .modal-cell {
                  width: 48px; /* Adjust size as needed */
                  height: 28px;
                  border: 1px solid black;
                }

                .modal-cell_nap {
                  width: 8px; /* Adjust size as needed */
                  height: 6px;
                  border: 1px solid #d9d9d9;
                }
                .modal-cell.danger,
                .modal-cell_nap.danger {
                  border: 2px solid #c00202;
                  color: #c00202;
                  margin-top: 2px;
                }

                .modal-cell.high,
                .modal-cell_nap.high {
                  background-color: #fff;
                  border: 2px solid #ff5f09;
                  color: #ff5f09;
                  margin-top: 2px;
                }

                .modal-cell.snow,
                .modal-cell_nap.snow {
                  background-color: #fff;
                  border: 2px solid #0000ff;
                  color: #0000ff;
                  margin-top: 2px;
                }

                .modal-cell.selected,
                .modal-cell_nap.selected {
                  background-color: #fff; /* Color for selected cells */
                  margin-top: 2px;
                }
                /* Blocked cell style */
                .modal-cell.blocked,
                .modal-cell_nap.blocked {
                  background-color: #fff; /* Distinct color (e.g., tomato red) for blocked cells */
                  border: none;
                  margin-top: 2px;
                }
                .modal-cell.unselected,
                .modal-cell_nap.unselected {
                  background-color: #fff; /* Light color for unselected cells */
                  border: none;
                }
              `}</style>
            </Modal>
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
                    value={bayRowInputs[selectedBay]?.[rowIndex] || ""}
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
                            onMouseEnter={() => handleMouseEnter(key)}
                            className={`item1 ${
                              blockedDivs.has(key)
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
                      value={bayTierInputs[selectedBay]?.[tierIndex] || ""}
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
                        onMouseEnter={() => handleMouseEnter(key)}
                        className={`nap_ham ${
                          blockedDivs.has(key)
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
                                onMouseEnter={() => handleMouseEnter(key)}
                                className={`item1 ${
                                  blockedDivs.has(key)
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
                        value={bayHamTierInputs[selectedBay]?.[tierIndex] || ""}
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
                    value={bayHamRowInputs[selectedBay]?.[rowIndex] || ""}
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
