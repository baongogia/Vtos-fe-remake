/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LockConfirmModal from "@/components/LockViewAskModal";
import LockViewWrapper from "@/components/LockViewComponent/components/LockViewWrapper";
import Cbutton from "@/components/basicUI/Cbutton";
import LayoutContent from "@/components/layoutContent";
import { useLockView } from "@/hooks/useLockView";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import useSocket from "@/hooks/useSocket";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { dtoImExQty } from "@/model/ship/ke-hoach/ListQty";
import {
  getBayHatch,
  getEquipment,
  getListOrder,
  getListQty,
  getSchedule,
  getUserUsingGCWork,
  lockGanCau,
  unlockGanCau,
  updateListOrder,
} from "@/services/ship-planning/api";
import { Col, Modal, Row, Tabs, TabsProps, Tooltip } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Allocation2 from "./Allocation";
import Unallocation from "./Unallocation";
import { CrossLines } from "./components/CrossLine";
import "./gancau.scss";

interface NumberBoxProps {
  number1: string;
  number2: string;
  number3: string;
}
interface ContainerBlock {
  text: string;
  color: string;
  column: number;
  rowSpan?: number;
  colSpan?: number;
  isNamHam?: boolean;
}

interface TimeSlot {
  time: string;
  containers: ContainerBlock[];
}

interface DeletingCellType {
  hatchIndex: number;
  section: string;
  classType: string;
  lock: boolean;
}

const NumberBox: React.FC<NumberBoxProps> = ({ number1, number2, number3 }) => (
  <div
    style={{
      width: "100px",
      height: "67px",
      display: "flex",
      justifyContent: "space-between",
    }}
  >
    <div>{number1}</div>
    <div style={{ display: "flex", alignItems: "flex-end", color: "red" }}>
      {number2}
    </div>
    <div>{number3}</div>
  </div>
);

function CraneAllocation() {
  const t = useTranslations("CraneAssignment");
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const { shipData } = useSelector(selectShipData);
  const [count, setCount] = useState("");
  const [bayHatchArrange, setBayHatchArrange] = useState<any[]>([]);
  const [firstImSeq, setFirstImSeq] = useState<any[]>([]);
  const [ImSeq, setImSeq] = useState<any[]>([]);
  const [firstExSeq, setFirstExSeq] = useState<any[]>([]);
  const [ExSeq, setExSeq] = useState<any[]>([]);
  const [ImExQty, setImExQty] = useState<dtoImExQty | undefined>();
  const [ImQty, setImQty] = useState<any[]>([]);
  const [ExQty, setExQty] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedEquNo, setSelectedEquNo] = useState<string | null>(null);
  const [isSettingSeq, setIsSettingSeq] = useState(false);
  const [missingSeqList, setMissingSeqList] = useState<number[]>([]);
  const [deletingCell, setDeletingCell] = useState<DeletingCellType | null>(
    null
  );
  const [isAllocation, setIsAllocation] = useState(false);
  const [isUnallocation, setIsUnallocation] = useState(false);
  const socket = useSocket();

  const fetchEquipment = useCallback(async () => {
    try {
      if (!shipData?.shipKey) return;
      const response = await getEquipment(shipData.shipKey);
      setEquipmentList(response.data);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  }, [shipData?.shipKey]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const fetchBayHatch = useCallback(async () => {
    try {
      if (!shipData?.shipCD) return;
      const response = await getBayHatch(shipData.shipCD);
      setCount(response.data.count);
      setBayHatchArrange(response.data.bayHatch);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  }, [shipData?.shipCD]);

  const fetchCurrentAction = useCallback(async () => {
    try {
      if (!shipData?.shipKey) return;
      const res = await getUserUsingGCWork(shipData.shipKey);
      if (res.data?.statusCode === 409) {
        updateViewState("VIEW", true, false); // Hiện Modal nếu chưa ai khóa
        setLockBy(null);
      } else {
        setLockBy(res.data);
        updateViewState("LOCK", false, true);
      }
    } catch (error) {
      console.error("Error fetching equipment data:", error);
      updateViewState("VIEW", true, false);
      setLockBy(null);
    }
  }, [shipData?.shipKey]);

  const fetchCurrentActionSilent = async () => {
    try {
      if (!shipData?.shipKey) return;
      const res = await getUserUsingGCWork(shipData.shipKey);
      if (res.data?.statusCode === 409) {
        updateViewState("VIEW", false, true);
      } else {
        updateViewState("LOCK", false, true);
      }
    } catch (e) {
      console.log(e);
      updateViewState("VIEW", false, true);
    }
  };

  const {
    showModal,
    currentAction,
    showLockView,
    setLockBy,
    lockBy,
    currentUserName,
    updateViewState,
    setCurrentAction,
  } = useLockView(socket, shipData?.shipKey ?? "", {
    lockEvent: "LOCK_ASSIGN_CRANE",
    unlockEvent: "UNLOCK_ASSIGN_CRANE",
    fetchCurrentActionSilent: fetchCurrentActionSilent,
    getLockMessage: (lockBy) => `Tàu này đã bị khóa bởi ${lockBy}`,
  });

  const handleLockGanCau = async () => {
    try {
      const shipKey = shipData?.shipKey;
      if (!shipKey) return;
      await lockGanCau(shipKey);
    } catch (error) {
      console.log(error);
    }
  };

  const handleUnLockGanCau = async () => {
    try {
      const shipKey = shipData?.shipKey;
      if (!shipKey) return;
      await unlockGanCau(shipKey);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchImExSeq = useCallback(async () => {
    try {
      if (!shipData?.shipKey && !shipData?.shipCD) return;
      const response = await getListOrder(
        shipData.shipKey || "",
        shipData.shipCD || ""
      );
      setImSeq(JSON.parse(JSON.stringify(response.data.IM))); // Deep copy
      setFirstImSeq(JSON.parse(JSON.stringify(response.data.IM))); // Deep copy
      setExSeq(JSON.parse(JSON.stringify(response.data.EX))); // Deep copy
      setFirstExSeq(JSON.parse(JSON.stringify(response.data.EX))); // Deep copy
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  }, [shipData?.shipKey, shipData?.shipCD]);

  const fetchImExQty = useCallback(async () => {
    try {
      if (!shipData?.shipKey && !shipData?.shipCD) return;
      const response = await getListQty(
        shipData.shipKey || "",
        shipData.shipCD || ""
      );
      setImExQty(response.data);
      setImQty(response.data.IM);
      setExQty(response.data.EX);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  }, [shipData?.shipKey, shipData?.shipCD]);

  const fetchSchedule = useCallback(async () => {
    try {
      if (!shipData?.shipKey) return;
      const response = await getSchedule(shipData.shipKey);
      setSchedule(response.data);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  }, [shipData?.shipKey]);

  useEffect(() => {
    fetchCurrentAction();
    fetchEquipment();
    fetchSchedule();
    fetchBayHatch();
    fetchImExSeq();
    fetchImExQty();
  }, [
    fetchCurrentAction,
    fetchEquipment,
    fetchSchedule,
    fetchBayHatch,
    fetchImExSeq,
    fetchImExQty,
  ]);

  useEffect(() => {
    if (isAllocation || isUnallocation) {
      fetchCurrentAction();
      fetchEquipment();
      fetchSchedule();
      fetchBayHatch();
      fetchImExSeq();
      fetchImExQty();
    }
  }, [
    isAllocation,
    isUnallocation,
    fetchCurrentAction,
    fetchEquipment,
    fetchSchedule,
    fetchBayHatch,
    fetchImExSeq,
    fetchImExQty,
  ]);

  const onChange = (key: string) => {
    console.log(key);
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Phân bổ",
      children: <Allocation2 setIsAllocation={setIsAllocation} />,
    },
    {
      key: "2",
      label: "Hủy phân bổ",
      children: <Unallocation setIsUnallocation={setIsUnallocation} />,
    },
  ];

  const data: TimeSlot[] = [
    {
      time: "01:00",
      containers: [
        {
          text: "IM(H): QC1 40 TEUs",
          color: "red",
          column: 2,
          rowSpan: 3,
          isNamHam: true,
        },
      ],
    },
    {
      time: "02:00",
      containers: [
        {
          text: "IM(H): QC2 40 TEUs",
          color: "red",
          column: 0,
          rowSpan: 0,
          isNamHam: true,
        },
      ],
    },
    {
      time: "03:00",
      containers: [
        {
          text: "IM(H): QC2 58 TEUs",
          color: "blue",
          column: 5,
          rowSpan: 3,
          isNamHam: true,
        },
      ],
    },
    {
      time: "04:00",
      containers: [
        { text: "IM(D): QC1 36 TEUs", color: "#D83232", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "05:00",
      containers: [
        {
          text: "IM(D): QC2 78 TEUs",
          color: "#5DC9EF",
          column: 0,
          rowSpan: 0,
        },
      ],
    },
    {
      time: "06:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "#5DC9EF", column: 5, rowSpan: 3 },
      ],
    },
    {
      time: "07:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "blue", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "08:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "blue", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "09:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "blue", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "10:00",
      containers: [
        { text: "IM(D): QC4 60 TEUs", color: "#33FF57", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "11:00",
      containers: [
        { text: "IM(H): QC5 30 TEUs", color: "#5733FF", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "12:00",
      containers: [
        { text: "IM(D): QC6 50 TEUs", color: "#F1C40F", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "13:00",
      containers: [
        { text: "IM(H): QC7 65 TEUs", color: "#E74C3C", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "14:00",
      containers: [
        { text: "IM(D): QC8 55 TEUs", color: "#2ECC71", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "15:00",
      containers: [
        { text: "IM(H): QC9 40 TEUs", color: "#3498DB", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "16:00",
      containers: [
        {
          text: "IM(D): QC10 70 TEUs",
          color: "#9B59B6",
          column: 0,
          rowSpan: 0,
        },
      ],
    },
    {
      time: "17:00",
      containers: [
        {
          text: "IM(H): QC11 85 TEUs",
          color: "#34495E",
          column: 0,
          rowSpan: 0,
        },
      ],
    },
    {
      time: "18:00",
      containers: [
        {
          text: "IM(D): QC12 90 TEUs",
          color: "#E67E22",
          column: 0,
          rowSpan: 0,
        },
      ],
    },
    {
      time: "19:00",
      containers: [
        {
          text: "IM(H): QC13 95 TEUs",
          color: "#1ABC9C",
          column: 0,
          rowSpan: 0,
        },
      ],
    },
    {
      time: "20:00",
      containers: [
        {
          text: "IM(D): QC14 100 TEUs",
          color: "#D35400",
          column: 0,
          rowSpan: 0,
        },
      ],
    },
    {
      time: "21:00",
      containers: [
        { text: "IM(H): QC2 58 TEUs", color: "#128DBA", column: 0, rowSpan: 2 },
      ],
    },
    {
      time: "22:00",
      containers: [
        { text: "IM(D): QC4 60 TEUs", color: "#33FF57", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "23:00",
      containers: [
        { text: "IM(H): QC5 30 TEUs", color: "#5733FF", column: 0, rowSpan: 0 },
      ],
    },
    {
      time: "24:00",
      containers: [
        { text: "IM(D): QC6 50 TEUs", color: "black", column: 0, rowSpan: 0 },
      ],
    },
  ];

  const handleSetSequence = () => {
    setDeletingCell(null);

    const seqArr = [...ImSeq, ...ExSeq].flatMap((item) =>
      (["deck", "hold"] as const)
        .map((sec) => item[sec]?.hatchSeq)
        .filter((n): n is number => n != null)
    );

    const maxSeq = seqArr.length > 0 ? Math.max(...seqArr) : 0;
    const missing: number[] = [];
    for (let i = maxSeq; i >= 1; i--) {
      if (!seqArr.includes(i)) missing.push(i);
    }

    const queue = missing.length > 0 ? missing : [maxSeq + 1];
    setMissingSeqList(queue);
    setIsSettingSeq(true);
  };

  const maxDeckTiers = Math.max(
    ...bayHatchArrange.map((item) => parseInt(item.deckTier, 10))
  );

  const maxHoldTiers = Math.max(
    ...bayHatchArrange.map((item) => parseInt(item.holdTier, 10))
  );

  const handleSelectColor = (color: string, equNo: string) => {
    setSelectedColor(color);
    setSelectedEquNo(equNo);
  };

  const handleCellColorClick = (
    hatchIndex: number,
    section: "deck" | "hold",
    classType: "IM" | "EX"
  ) => {
    if (!selectedColor || !selectedEquNo || isSettingSeq) return;
    const seq = classType === "IM" ? ImSeq : ExSeq;
    const item = seq.find((item) => item.hatchIndex === hatchIndex);
    if (!item || !item[section] || item[section].lock === true) return;

    if (classType === "IM") {
      setImSeq((prev) =>
        prev.map((item) =>
          item.hatchIndex === hatchIndex
            ? {
                ...item,
                [section]: {
                  ...item[section],
                  equColor: selectedColor,
                  equNo: selectedEquNo,
                },
              }
            : item
        )
      );
    } else {
      setExSeq((prev) =>
        prev.map((item) =>
          item.hatchIndex === hatchIndex
            ? {
                ...item,
                [section]: {
                  ...item[section],
                  equColor: selectedColor,
                  equNo: selectedEquNo,
                },
              }
            : item
        )
      );
    }
  };

  const handleCellSeqClick = (
    hatchIndex: number,
    section: "deck" | "hold",
    classType: "IM" | "EX"
  ) => {
    if (!isSettingSeq || missingSeqList.length === 0) return;
    const seq = classType === "IM" ? ImSeq : ExSeq;
    const item = seq.find((item) => item.hatchIndex === hatchIndex);
    if (!item || !item[section] || item[section].lock === true) return;

    const seqToAssign = missingSeqList[0];

    const assignFn = (prev: any[]) =>
      prev.map((item) =>
        item.hatchIndex === hatchIndex &&
        item[section]?.equColor &&
        !item[section]?.hatchSeq
          ? {
              ...item,
              [section]: {
                ...item[section],
                hatchSeq: seqToAssign,
              },
            }
          : item
      );

    if (classType === "IM") {
      setImSeq(assignFn);
    } else {
      setExSeq(assignFn);
    }

    setMissingSeqList((prev) => prev.slice(1));

    if (missingSeqList.length <= 1) {
      setIsSettingSeq(false);
    }
  };

  const handleDeleteCell = (
    hatchIndex: any,
    section: any,
    classType: "IM" | "EX"
  ) => {
    if (classType === "IM") {
      setImSeq((prev) => {
        const newImSeq = prev.map((item) =>
          item.hatchIndex === hatchIndex
            ? {
                ...item,
                [section]: {
                  ...item[section],
                  equColor: null,
                  hatchSeq: null,
                  equNo: null,
                },
              }
            : item
        );
        return newImSeq;
      });
    } else if (classType === "EX") {
      setExSeq((prev) => {
        const newExSeq = prev.map((item) =>
          item.hatchIndex === hatchIndex
            ? {
                ...item,
                [section]: {
                  ...item[section],
                  equColor: null,
                  hatchSeq: null,
                  equNo: null,
                },
              }
            : item
        );
        return newExSeq;
      });
    }
    setDeletingCell(null);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest(".ant-tooltip") || target.closest("button")) {
        return;
      }
      setDeletingCell(null);
    };
    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function compareArrays(array1: any[], array2: any[]): Partial<any>[] {
    const differences: Partial<any>[] = [];

    array1.forEach((item1, index) => {
      const item2 = array2[index];
      if (!item2) return;

      const diff: Partial<any> = { hatchIndex: item1.hatchIndex };

      if (JSON.stringify(item1.deck) !== JSON.stringify(item2.deck)) {
        diff.deck = item2.deck;
      }

      if (JSON.stringify(item1.hold) !== JSON.stringify(item2.hold)) {
        diff.hold = item2.hold;
      }

      if (diff.deck || diff.hold) {
        differences.push(diff);
      }
    });

    return differences;
  }

  function transformArray(inputArray: any[], cntrClass: string): any[] {
    const result: any[] = [];
    inputArray.forEach((item) => {
      if (item.deck) {
        result.push({
          hatchIndex: item.hatchIndex,
          section: "deck",
          equNo: item.deck.equNo || null,
          seq: item.deck.hatchSeq || null,
          cntrClass: cntrClass,
        });
      }

      if (item.hold) {
        result.push({
          hatchIndex: item.hatchIndex,
          section: "hold",
          equNo: item.hold.equNo || null,
          seq: item.hold.hatchSeq || null,
          cntrClass: cntrClass,
        });
      }
    });
    return result;
  }

  // const [dataChange, setDataChange] = useState<any[]>([]);

  // useEffect(() => {
  //   const handleDataChange = (): void => {
  //     const dataHehe = compareArrays(firstImSeq, ImSeq);
  //     const changeDataIm = transformArray(dataHehe, "IM");
  //     const dataHeheEx = compareArrays(firstExSeq, ExSeq);
  //     const changeDataEx = transformArray(dataHeheEx, "EX");

  //     const newDataChange = [...changeDataIm, ...changeDataEx];
  //     setDataChange(newDataChange);
  //   };

  //   handleDataChange();
  // }, [ImSeq, ExSeq, firstImSeq, firstExSeq]);

  const [isSaving, setIsSaving] = useState(false);

  const handleSaveChanges = async () => {
    try {
      if (!shipData?.shipCD) return;

      setIsSaving(true);

      const dataHehe = compareArrays(firstImSeq, ImSeq);
      const changeDataIm = transformArray(dataHehe, "IM");
      const dataHeheEx = compareArrays(firstExSeq, ExSeq);
      const changeDataEx = transformArray(dataHeheEx, "EX");

      const finalDataChange = [...changeDataIm, ...changeDataEx];

      if (finalDataChange.length === 0) {
        showInfo("Không có thay đổi nào cần lưu!");
        setIsSaving(false);
        return;
      }

      for (const update of finalDataChange) {
        const updateWithShipData = {
          ...update,
          shipKey: shipData?.shipKey || "",
          shipCD: shipData?.shipCD || "",
        };

        await updateListOrder(updateWithShipData);
      }

      fetchImExSeq();
      showSuccess("Lưu thay đổi thành công!");
    } catch (error) {
      console.error("Error saving changes:", error);
      showError("Lưu thất bại, vui lòng thử lại!");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddClick = () => {
    setIsModalVisible(true);
  };

  const handleModalOk = () => {
    setIsModalVisible(false);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
  };

  return (
    <>
      {showModal && (
        <LockConfirmModal
          visible={showModal}
          onConfirm={async () => {
            await handleLockGanCau();
            updateViewState("LOCK", false, true);
          }}
          onCancel={() => {
            updateViewState("VIEW", false, true);
          }}
        />
      )}
      <Modal
        title={t("vesselSchedule")}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText={t("ok")}
        cancelText={t("cancel")}
      >
        <Row className="schedule-row">
          {schedule.map((date) => (
            <>
              <Col span={3} className="datetime-column">
                <span className="datetime-column-date">
                  <div style={{ color: date.colorDayInWeek }}>
                    {date.dayInWeek}
                  </div>
                  <div>{dayjs(date.dayInMonth).format("DD/MM/YYYY")}</div>
                </span>
              </Col>

              <Col span={2} className="time-column">
                {data.map((item, index) => (
                  <div key={index} className="time-slot">
                    {dayjs(date.dayInMonth).format("DD/MM/YYYY")} {item.time}
                  </div>
                ))}
              </Col>

              <Col
                span={19}
                style={{ position: "relative" }}
                className="container-column"
              >
                {Array.from({ length: 144 }).map((_, rowIndex) => (
                  <div key={rowIndex} className="container-row">
                    {Array.from({ length: 5 }).map((_, colIndex) => {
                      const container =
                        data[rowIndex]?.containers.find(
                          (c) => c.column === colIndex + 1
                        ) || null;
                      const baseRowHeight = 50;
                      return (
                        <div
                          key={colIndex}
                          className="container-cell"
                          style={{
                            backgroundColor: container?.color || "transparent",
                            gridColumn: container
                              ? `span ${container.colSpan || 4}`
                              : undefined,
                            gridRow: container
                              ? `span ${container.rowSpan || 1}`
                              : undefined,
                          }}
                        >
                          <div
                            style={{
                              backgroundColor: container?.color,
                              height: `${
                                baseRowHeight * (container?.rowSpan || 1)
                              }px`,
                              display: "flex",
                              alignItems: "center",
                              position: "relative",
                              padding: "8px",
                              justifyContent: "center",
                              color: "white",
                              fontWeight: "bold",
                              borderRadius: "4px",
                              textAlign: "center",
                              width: "140%",
                              zIndex: 1,
                            }}
                          >
                            {container?.text}
                            {container?.isNamHam && (
                              <div
                                style={{
                                  position: "absolute",
                                  bottom: -30,
                                  backgroundColor: "#12825F",
                                  height: "33px",
                                  width: "100%",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "white",
                                  fontWeight: "bold",
                                  borderRadius: "4px",
                                  textAlign: "center",
                                }}
                              >
                                Nắp hầm
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </Col>
            </>
          ))}
        </Row>
      </Modal>

      <div style={{ height: "calc(100vh - 130px)" }}>
        <LayoutContent
          layoutType={6}
          content1={
            <>
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "31.5px",
                  }}
                >
                  <h3>BOW</h3>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "3px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontWeight: "700",
                        marginBottom: "12px",
                      }}
                    >
                      {Array.from({ length: parseInt(count) }).map(
                        (_, index) => {
                          const baseNumber = index * 4 + 1;
                          const number1 = baseNumber;
                          const number2 = baseNumber + 1;
                          const number3 = baseNumber + 2;

                          return (
                            <NumberBox
                              key={number1}
                              number1={String(number1).padStart(2, "0")}
                              number2={String(number2).padStart(2, "0")}
                              number3={String(number3).padStart(2, "0")}
                            />
                          );
                        }
                      )}
                    </div>

                    <div>
                      <Row gutter={[3, 3]} style={{ width: "max-content" }}>
                        {bayHatchArrange.map((item) => {
                          const deckTierCount = parseInt(item.deckTier, 10);
                          const holdTierCount = parseInt(item.holdTier, 10);

                          const emptyDeckTiers = maxDeckTiers - deckTierCount;
                          const emptyHoldTiers = maxHoldTiers - holdTierCount;

                          return (
                            <Col key={`col-${item.hatchIndex}`}>
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                }}
                              >
                                {Array.from({ length: emptyDeckTiers }).map(
                                  (_, index) => (
                                    <div
                                      key={`empty-deck-${index}`}
                                      style={{
                                        width: "100px",
                                        height: "30px",
                                        border: "1.4px solid transparent",
                                      }}
                                    />
                                  )
                                )}

                                {Array.from({ length: deckTierCount }).map(
                                  (_, index) => (
                                    <div
                                      key={`deck-${index}`}
                                      style={{
                                        width: "100px",
                                        height: "30px",
                                        border: "1.4px solid black",
                                        backgroundColor: "#ADD8E6",
                                      }}
                                    />
                                  )
                                )}

                                <div
                                  style={{
                                    width: "100px",
                                    height: "5px",
                                    backgroundColor: "black",
                                  }}
                                />

                                {Array.from({ length: holdTierCount }).map(
                                  (_, index) => (
                                    <div
                                      key={`hold-${index}`}
                                      style={{
                                        width: "100px",
                                        height: "30px",
                                        border: "1.4px solid black",
                                        backgroundColor: "red",
                                      }}
                                    />
                                  )
                                )}

                                {Array.from({ length: emptyHoldTiers }).map(
                                  (_, index) => (
                                    <div
                                      key={`empty-hold-${index}`}
                                      style={{
                                        width: "100px",
                                        height: "30px",
                                        border: "1.4px solid transparent",
                                      }}
                                    />
                                  )
                                )}
                              </div>
                            </Col>
                          );
                        })}
                      </Row>
                    </div>
                  </div>
                  <h3>STERN</h3>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: "24px",
                    width: "max-content",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        backgroundColor: "#DDDDDD",
                        padding: "12px 24px",
                        gap: "24px",
                        width: "max-content",
                      }}
                    >
                      <h3 style={{ color: "blue" }}>IM</h3>
                      <div style={{ display: "flex", gap: "3px" }}>
                        {ImSeq.map((imSeq) => (
                          <div
                            key={imSeq.hatchIndex}
                            style={{ display: "flex", flexDirection: "column" }}
                          >
                            {["deck", "hold"].map(
                              (section) =>
                                imSeq[section] !== null && (
                                  <div
                                    key={section}
                                    onContextMenu={(e) => {
                                      e.preventDefault();
                                      if (currentAction === "VIEW") {
                                        showWarning(
                                          "Vui lòng khóa lại trước khi thao tác"
                                        );
                                        return;
                                      }
                                      if (currentUserName === lockBy) {
                                        setDeletingCell({
                                          hatchIndex: imSeq.hatchIndex,
                                          section: section as "deck" | "hold",
                                          classType: "IM",
                                          lock: imSeq[section].lock, // thêm trường lock vào deletingCell
                                        });
                                      }
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (currentAction === "VIEW") {
                                        showWarning(
                                          "Vui lòng khóa lại trước khi thao tác"
                                        );
                                        return;
                                      }
                                      if (imSeq[section].lock === true) return;
                                      if (currentUserName === lockBy) {
                                        if (isSettingSeq) {
                                          if (
                                            imSeq[section].equColor &&
                                            !imSeq[section].hatchSeq
                                          ) {
                                            handleCellSeqClick(
                                              imSeq.hatchIndex,
                                              section as "deck" | "hold",
                                              "IM"
                                            );
                                          }
                                        } else {
                                          handleCellColorClick(
                                            imSeq.hatchIndex,
                                            section as "deck" | "hold",
                                            "IM"
                                          );
                                        }
                                      } else {
                                        showWarning(
                                          `Bạn không thể thao tác vì tàu này đã bị khóa bởi ${lockBy}`
                                        );
                                      }
                                    }}
                                  >
                                    <Tooltip
                                      open={
                                        deletingCell?.hatchIndex ===
                                          imSeq.hatchIndex &&
                                        deletingCell?.section === section &&
                                        deletingCell?.classType === "IM"
                                      }
                                      title={
                                        imSeq[section].lock === true ? (
                                          <span style={{ color: "red" }}>
                                            không được xóa
                                          </span>
                                        ) : (
                                          <button
                                            style={{ pointerEvents: "auto" }}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              if (currentAction === "VIEW") {
                                                showWarning(
                                                  "Vui lòng khóa lại trước khi thao tác"
                                                );
                                                return;
                                              }
                                              if (currentUserName === lockBy) {
                                                handleDeleteCell(
                                                  imSeq.hatchIndex,
                                                  section as "deck" | "hold",
                                                  "IM"
                                                );
                                              }
                                            }}
                                          >
                                            Xóa
                                          </button>
                                        )
                                      }
                                      placement="top"
                                      arrow
                                    >
                                      <div
                                        style={{
                                          width: "100px",
                                          height: "30px",
                                          border: "1.4px solid black",
                                          backgroundColor:
                                            imSeq[section].seq !== null
                                              ? imSeq[section].equColor ||
                                                "white"
                                              : "transparent",
                                          cursor:
                                            imSeq[section].lock === true
                                              ? "not-allowed"
                                              : isSettingSeq
                                              ? imSeq[section].equColor &&
                                                !imSeq[section].hatchSeq
                                                ? "pointer"
                                                : "not-allowed"
                                              : selectedColor
                                              ? "pointer"
                                              : "not-allowed",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          fontSize: "16px",
                                          fontWeight: "bold",
                                        }}
                                      >
                                        {imSeq[section].seq === null ? (
                                          <CrossLines />
                                        ) : (
                                          <div>{imSeq[section].hatchSeq}</div>
                                        )}
                                      </div>
                                    </Tooltip>
                                  </div>
                                )
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        backgroundColor: "#DDDDDD",
                        padding: "12px 24px",
                        gap: "24px",
                        width: "max-content",
                      }}
                    >
                      <h3 style={{ color: "red" }}>EX</h3>
                      <div style={{ display: "flex", gap: "3px" }}>
                        {ExSeq.map((exSeq) => (
                          <div
                            key={exSeq.hatchIndex}
                            style={{ display: "flex", flexDirection: "column" }}
                          >
                            {["deck", "hold"].map(
                              (section) =>
                                exSeq[section] !== null && (
                                  <div
                                    key={section}
                                    onContextMenu={(e) => {
                                      e.preventDefault();
                                      if (currentAction === "VIEW") {
                                        showWarning(
                                          "Vui lòng khóa lại trước khi thao tác"
                                        );
                                        return;
                                      }
                                      if (currentUserName === lockBy) {
                                        setDeletingCell({
                                          hatchIndex: exSeq.hatchIndex,
                                          section: section as "deck" | "hold",
                                          classType: "EX",
                                          lock: exSeq[section].lock,
                                        });
                                      }
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (currentAction === "VIEW") {
                                        showWarning(
                                          "Vui lòng khóa lại trước khi thao tác"
                                        );
                                        return;
                                      }
                                      if (exSeq[section].lock === true) return;
                                      if (currentUserName === lockBy) {
                                        if (isSettingSeq) {
                                          if (
                                            exSeq[section].equColor &&
                                            !exSeq[section].hatchSeq
                                          ) {
                                            handleCellSeqClick(
                                              exSeq.hatchIndex,
                                              section as "deck" | "hold",
                                              "EX"
                                            );
                                          }
                                        } else {
                                          handleCellColorClick(
                                            exSeq.hatchIndex,
                                            section as "deck" | "hold",
                                            "EX"
                                          );
                                        }
                                      } else {
                                        showWarning(
                                          `Bạn không thể thao tác vì tàu này đã bị khóa bởi ${lockBy}`
                                        );
                                      }
                                    }}
                                  >
                                    <Tooltip
                                      open={
                                        deletingCell?.hatchIndex ===
                                          exSeq.hatchIndex &&
                                        deletingCell?.section === section &&
                                        deletingCell?.classType === "EX"
                                      }
                                      title={
                                        exSeq[section].lock === true ? (
                                          <span style={{ color: "red" }}>
                                            Không được xóa
                                          </span>
                                        ) : (
                                          <button
                                            style={{ pointerEvents: "auto" }}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              if (currentAction === "VIEW") {
                                                showWarning(
                                                  "Vui lòng khóa lại trước khi thao tác"
                                                );
                                                return;
                                              }
                                              if (currentUserName === lockBy) {
                                                handleDeleteCell(
                                                  exSeq.hatchIndex,
                                                  section as "deck" | "hold",
                                                  "EX"
                                                );
                                              }
                                            }}
                                          >
                                            Xóa
                                          </button>
                                        )
                                      }
                                      placement="top"
                                      arrow
                                    >
                                      <div
                                        style={{
                                          width: "100px",
                                          height: "30px",
                                          border: "1.4px solid black",
                                          backgroundColor:
                                            exSeq[section].equColor ||
                                            "transparent",
                                          cursor:
                                            exSeq[section].lock === true
                                              ? "not-allowed"
                                              : isSettingSeq
                                              ? exSeq[section].equColor &&
                                                !exSeq[section].hatchSeq
                                                ? "pointer"
                                                : "not-allowed"
                                              : selectedColor
                                              ? "pointer"
                                              : "not-allowed",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          fontSize: "16px",
                                          fontWeight: "bold",
                                        }}
                                      >
                                        {exSeq[section].seq === null ? (
                                          <CrossLines />
                                        ) : (
                                          <div>{exSeq[section].hatchSeq}</div>
                                        )}
                                      </div>
                                    </Tooltip>
                                  </div>
                                )
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: "24px",
                    width: "max-content",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        backgroundColor: "#DDDDDD",
                        padding: "12px 23px",
                        gap: "24px",
                        width: "max-content",
                      }}
                    >
                      <p style={{ color: "blue" }}>
                        IM <br /> Qty <br /> {ImExQty?.totalImQty || 0}
                      </p>
                      <div style={{ display: "flex", gap: "3px" }}>
                        {ImQty.map((hatch) => (
                          <Row
                            gutter={[3, 3]}
                            key={`hatch-${hatch.hatchIndex}`}
                          >
                            <Col>
                              {hatch.deck && (
                                <div
                                  style={{
                                    width: "100px",
                                    border: "1.4px solid black",
                                    backgroundColor: "white",
                                  }}
                                >
                                  <div style={{ display: "flex" }}>
                                    {hatch.deck.map((slot: any) => (
                                      <div
                                        style={{
                                          width: "33px",
                                          height: "30px",
                                          border: "1.4px solid black",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                        }}
                                        key={`deck-slot-${slot.slot}`}
                                      >
                                        {slot.qty > 0 ? slot.qty : ""}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {hatch.hold && (
                                <div
                                  style={{
                                    width: "100px",
                                    border: "1.4px solid black",
                                    backgroundColor: "white",
                                  }}
                                >
                                  <div style={{ display: "flex" }}>
                                    {hatch.hold.map((slot: any) => (
                                      <div
                                        style={{
                                          width: "33px",
                                          height: "30px",
                                          border: "1.4px solid black",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                        }}
                                        key={`hold-slot-${slot.slot}`}
                                      >
                                        {slot.qty > 0 ? slot.qty : ""}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </Col>
                          </Row>
                        ))}
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        backgroundColor: "#DDDDDD",
                        padding: "12px 24px",
                        gap: "24px",
                      }}
                    >
                      <p style={{ color: "red" }}>
                        EX <br /> Qty <br /> {ImExQty?.totalExQty || 0}
                      </p>
                      <div style={{ display: "flex", gap: "3px" }}>
                        {ExQty.map((hatch) => (
                          <Row
                            gutter={[3, 3]}
                            key={`hatch-${hatch.hatchIndex}`}
                          >
                            <Col>
                              {hatch.deck && (
                                <div
                                  style={{
                                    width: "100px",
                                    border: "1.4px solid black",
                                    backgroundColor: "white",
                                  }}
                                >
                                  <div style={{ display: "flex" }}>
                                    {hatch.deck.map((slot: any) => (
                                      <div
                                        style={{
                                          width: "33px",
                                          height: "30px",
                                          border: "1.4px solid black",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                        }}
                                        key={`deck-slot-${slot.slot}`}
                                      >
                                        {slot.qty > 0 ? slot.qty : ""}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {hatch.hold && (
                                <div
                                  style={{
                                    width: "100px",
                                    border: "1.4px solid black",
                                    backgroundColor: "white",
                                  }}
                                >
                                  <div style={{ display: "flex" }}>
                                    {hatch.hold.map((slot: any) => (
                                      <div
                                        style={{
                                          width: "33px",
                                          height: "30px",
                                          border: "1.4px solid black",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                        }}
                                        key={`hold-slot-${slot.slot}`}
                                      >
                                        {slot.qty > 0 ? slot.qty : ""}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </Col>
                          </Row>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          }
          content2={
            <div>
              <Tabs defaultActiveKey="1" items={items} onChange={onChange} />
            </div>
          }
          content3={
            <div className="">
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                }}
              >
                <div className="vesselSche-button">
                  <Cbutton onClick={handleAddClick}>Lịch trình cẩu tàu</Cbutton>
                </div>
                <div>
                  <Cbutton
                    onClick={
                      currentUserName === lockBy ? handleSetSequence : undefined
                    }
                    disabled={isSettingSeq}
                  >
                    THIẾT LẬP TRÌNH TỰ
                  </Cbutton>
                </div>
                <div className="save-button">
                  <Cbutton
                    onClick={
                      currentUserName === lockBy ? handleSaveChanges : undefined
                    }
                    disabled={isSaving}
                    style={{
                      border: "1px solid #106754",
                      backgroundColor: "#ffffff",
                      color: " #106754",
                    }}
                  >
                    {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
                  </Cbutton>
                </div>

                <div
                  style={{
                    border: "1px solid #CBD4E1",
                  }}
                ></div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "14px",
                    fontWeight: "700",
                  }}
                >
                  {equipmentList.map((item) => (
                    <div
                      key={item.equNo}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: item.color,
                        color: "white",
                        cursor: "pointer",
                        border:
                          selectedColor === item.color
                            ? "2px solid black"
                            : "none",
                      }}
                      onClick={() => handleSelectColor(item.color, item.equNo)}
                    >
                      {item.equNo}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          }
        />
      </div>
      {showLockView && (
        <LockViewWrapper
          lockBy={lockBy ?? ""}
          mode={currentAction}
          onChangeMode={async (mode) => {
            if (mode === currentAction) return;
            if (mode === "LOCK") await handleLockGanCau();
            else await handleUnLockGanCau();
            setCurrentAction(mode);
          }}
          targetName="Tàu"
        />
      )}
    </>
  );
}

export default CraneAllocation;
