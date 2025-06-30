/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { Col, Modal, Row, Tabs, TabsProps, Tooltip } from "antd";
import Allocation2 from "./Allocation";
import Unallocation from "./Unallocation";
import "./gancau.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import {
  getBayHatch,
  getEquipment,
  getListOrder,
  getListQty,
  getSchedule,
  updateListOrder,
} from "@/services/ship-planning/api";
import { dtoImExQty } from "@/model/ship/ke-hoach/ListQty";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";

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

const NumberBox: React.FC<NumberBoxProps> = ({ number1, number2, number3 }) => (
  <div
    style={{
      width: "67px",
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
  // const [equNo, setEquNo] = useState("");
  const [count, setCount] = useState("");
  // const [hatchArrange, setHatchArrange] = useState<dtoHatchArrange | undefined>();
  const [bayHatchArrange, setBayHatchArrange] = useState<any[]>([]);
  // const [ImExSeq, setImExSeq] = useState<dtoImExSeq | undefined>();
  const [firstImSeq, setFirstImSeq] = useState<any[]>([]);
  const [ImSeq, setImSeq] = useState<any[]>([]);
  const [firstExSeq, setFirstExSeq] = useState<any[]>([]);
  const [ExSeq, setExSeq] = useState<any[]>([]);
  const [ImExQty, setImExQty] = useState<dtoImExQty | undefined>();
  const [ImQty, setImQty] = useState<any[]>([]);
  const [ExQty, setExQty] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);

  const fetchEquipment = async () => {
    try {
      if (!shipData?.shipKey) return;
      const response = await getEquipment(shipData.shipKey);
      setEquipmentList(response.data);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const fetchBayHatch = async () => {
    try {
      if (!shipData?.shipCD) return;
      const response = await getBayHatch(shipData.shipCD);
      // setHatchArrange(response.data);
      setCount(response.data.count);
      setBayHatchArrange(response.data.bayHatch);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  const fetchImExSeq = async () => {
    try {
      if (!shipData?.shipKey && !shipData?.shipCD) return;
      const response = await getListOrder(
        shipData.shipKey || "",
        shipData.shipCD || ""
      );
      // setImExSeq(Data);
      setImSeq(response.data.IM);
      setFirstImSeq(response.data.IM);
      setExSeq(response.data.EX);
      setFirstExSeq(response.data.EX);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  const fetchImExQty = async () => {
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
  };

  const fetchSchedule = async () => {
    try {
      if (!shipData?.shipKey) return;
      const response = await getSchedule(shipData.shipKey);
      setSchedule(response.data);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  useEffect(() => {
    fetchEquipment();
    fetchSchedule();
  }, [shipData?.shipKey]);

  useEffect(() => {
    fetchBayHatch();
  }, [shipData?.shipCD]);

  useEffect(() => {
    fetchImExSeq();
    fetchImExQty();
  }, [shipData?.shipKey, shipData?.shipCD]);

  const onChange = (key: string) => {
    console.log(key);
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Phân bổ",
      children: <Allocation2 />,
    },
    {
      key: "2",
      label: "Hủy phân bổ",
      children: <Unallocation />,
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

  // Tìm số hàng DeckTier lớn nhất
  const maxDeckTiers = Math.max(
    ...bayHatchArrange.map((item) => parseInt(item.deckTier, 10))
  );

  // Tìm số hàng HoldTier lớn nhất
  const maxHoldTiers = Math.max(
    ...bayHatchArrange.map((item) => parseInt(item.holdTier, 10))
  );

  // Set color cho SQE
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedEquNo, setSelectedEquNo] = useState<string | null>(null);
  const [colorSequence, setColorSequence] = useState<
    Record<string, Record<number, number>>
  >({});
  interface DeletingCellType {
    hatchIndex: number;
    section: string;
    classType: string;
  }

  const [deletingCell, setDeletingCell] = useState<DeletingCellType | null>(
    null
  ); // Lưu ô cần xóa

  const handleSelectColor = (color: string, equNo: string) => {
    console.log(color);

    setSelectedColor(color);
    setSelectedEquNo(equNo);
  };

  const handlePasteColor = (
    hatchIndex: number,
    type: "deck" | "hold",
    classType: "IM" | "EX"
  ) => {
    if (!selectedColor || !selectedEquNo) {
      console.log("Không có màu hoặc EquNo được chọn!");
      return;
    }

    console.log("Selected color:", selectedColor);

    if (classType === "IM") {
      setImSeq((prev) =>
        prev.map((item) =>
          item.hatchIndex === hatchIndex
            ? {
              ...item,
              [type]: {
                ...item[type],
                equColor: selectedColor,
                equNo: selectedEquNo,
                seq: item[type].seq ?? Object.keys(colorSequence).length + 1,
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
              [type]: {
                ...item[type],
                equColor: selectedColor,
                equNo: selectedEquNo,
                seq: item[type].seq ?? Object.keys(colorSequence).length + 1,
              },
            }
            : item
        )
      );
    }
  };

  const handleSetSequence = () => {
    setColorSequence((prev) => {
      const newSequence = { ...prev };

      // Tạo một đối tượng lưu giá trị hSeq cao nhất cho từng màu
      const maxColorSeq: Record<string, number> = {};

      ImSeq.forEach((item) => {
        ["deck", "hold"].forEach((type) => {
          if (
            item[type] &&
            item[type].equColor &&
            item[type].equColor !== "transparent"
          ) {
            const color = item[type].equColor;

            // Lấy số lớn nhất hiện có của màu này
            const currentMax = maxColorSeq[color] || 0;
            const nextNumber = currentMax + 1;

            // Lưu lại giá trị lớn nhất
            maxColorSeq[color] = nextNumber;

            // Gán giá trị mới vào `newSequence`
            newSequence[color] = {
              ...(newSequence[color] || {}),
              [item.hatchIndex]: nextNumber,
            };

            // Cập nhật giá trị `hSeq`
            item[type].hatchSeq = nextNumber;
          }
        });
      });
      ExSeq.forEach((item) => {
        ["deck", "hold"].forEach((type) => {
          if (
            item[type] &&
            item[type].equColor &&
            item[type].equColor !== "transparent"
          ) {
            const color = item[type].equColor;

            // Lấy số lớn nhất hiện có của màu này
            const currentMax = maxColorSeq[color] || 0;
            const nextNumber = currentMax + 1;

            // Lưu lại giá trị lớn nhất
            maxColorSeq[color] = nextNumber;

            // Gán giá trị mới vào `newSequence`
            newSequence[color] = {
              ...(newSequence[color] || {}),
              [item.hatchIndex]: nextNumber,
            };

            // Cập nhật giá trị `hSeq`
            item[type].hatchSeq = nextNumber;
          }
        });
      });

      return newSequence;
    });

    // Cập nhật state `ImSeq` để phản ánh thay đổi `hSeq`
    setImSeq((prev) =>
      prev.map((item) => ({
        ...item,
        deck: item.deck ? { ...item.deck, hatchSeq: item.deck.hatchSeq } : null,
        hold: item.hold ? { ...item.hold, hatchSeq: item.hold.hatchSeq } : null,
      }))
    );
  };

  const handleDeleteCell = (
    hatchIndex: any,
    section: any,
    classType: "IM" | "EX"
  ) => {
    if (classType === "IM") {
      setImSeq((prev) =>
        prev.map((item) =>
          item.hatchIndex === hatchIndex
            ? {
              ...item,
              [section]: {
                ...item[section],
                equColor: null,
                hatchSeq: null,
                equNo: null, // Đặt equNo thành null khi xóa
              },
            }
            : item
        )
      );
    } else if (classType === "EX") {
      setExSeq((prev) =>
        prev.map((item) =>
          item.hatchIndex === hatchIndex
            ? {
              ...item,
              [section]: {
                ...item[section],
                equColor: null,
                hatchSeq: null,
                equNo: null, // Đặt equNo thành null khi xóa
              },
            }
            : item
        )
      );
    }
    setDeletingCell(null); // Ẩn tooltip sau khi xóa
  };

  console.log("ImSeq", ImSeq);
  console.log("firstImSeq", firstImSeq);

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
  // const dataHehe = compareArrays(firstImSeq, ImSeq);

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

  const [dataChange, setDataChange] = useState<any[]>([]);

  useEffect(() => {
    const handleDataChange = (): void => {
      const dataHehe = compareArrays(firstImSeq, ImSeq);
      const changeDataIm = transformArray(dataHehe, "IM");
      const dataHeheEx = compareArrays(firstExSeq, ExSeq);
      const changeDataEx = transformArray(dataHeheEx, "EX");

      const newDataChange = [...changeDataIm, ...changeDataEx];

      // Chỉ cập nhật nếu dữ liệu thay đổi
      if (JSON.stringify(newDataChange) !== JSON.stringify(dataChange)) {
        setDataChange(newDataChange);
      }
    };

    handleDataChange();
  }, [ImSeq, ExSeq]);

  console.log({ dataChange });

  const [isSaving, setIsSaving] = useState(false); // Trạng thái để kiểm soát nút

  const handleSaveChanges = async () => {
    try {
      if (!shipData?.shipCD) return;

      setIsSaving(true); // Bắt đầu lưu

      // Lấy lại dataChange mới nhất trước khi lưu
      const dataHehe = compareArrays(firstImSeq, ImSeq);
      const changeDataIm = transformArray(dataHehe, "IM");
      const dataHeheEx = compareArrays(firstExSeq, ExSeq);
      const changeDataEx = transformArray(dataHeheEx, "EX");

      const finalDataChange = [...changeDataIm, ...changeDataEx];

      // Nếu không có dữ liệu thay đổi, không cần gọi API
      if (finalDataChange.length === 0) {
        toast.info("Không có thay đổi nào cần lưu!");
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
      toast.success("Lưu thay đổi thành công!");
    } catch (error) {
      console.error("Error saving changes:", error);
      toast.error("Lưu thất bại, vui lòng thử lại!");
    } finally {
      setIsSaving(false); // Hoàn tất quá trình lưu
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
      <Modal
        title={t("vesselSchedule")}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText={t("ok")}
        cancelText={t("cancel")}
      >
        {/* <div className="schedule-container"> */}
        <Row className="schedule-row">
          {schedule.map((date) => (
            <>
              {/* Datetime Column */}
              <Col span={3} className="datetime-column">
                <span className="datetime-column-date">
                  <div style={{ color: date.colorDayInWeek }}>
                    {date.dayInWeek}
                  </div>
                  <div>{dayjs(date.dayInMonth).format("DD/MM/YYYY")}</div>
                </span>
              </Col>

              {/* Time Column */}
              <Col span={2} className="time-column">
                {data.map((item, index) => (
                  <div key={index} className="time-slot">
                    {dayjs(date.dayInMonth).format("DD/MM/YYYY")} {item.time}
                  </div>
                ))}
              </Col>

              {/* Containers Grid */}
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
                            backgroundColor:
                              container?.color || "transparent",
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
                              height: `${baseRowHeight * (container?.rowSpan || 1)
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
                                  height: "22px",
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
        {/* </div> */}
      </Modal>

      <LayoutContent
        layoutType={6}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                height: "490px",
                borderRadius: "8px",
                padding: "24px 24px",
                gap: "24px",
                overflow: "auto",
              }}
            >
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
                    {Array.from({ length: parseInt(count) }).map((_, index) => {
                      const baseNumber = index * 4 + 1; // Tăng theo nhóm 4 để giữ đúng quy luật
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
                    })}
                  </div>

                  <div>
                    <Row gutter={[3, 3]} style={{ width: "max-content" }}>
                      {bayHatchArrange.map((item) => {
                        const deckTierCount = parseInt(item.deckTier, 10);
                        const holdTierCount = parseInt(item.holdTier, 10);

                        const emptyDeckTiers = maxDeckTiers - deckTierCount; // Thêm ô trống cho DeckTier
                        const emptyHoldTiers = maxHoldTiers - holdTierCount; // Thêm ô trống cho HoldTier

                        return (
                          <Col key={`col-${item.hatchIndex}`}>
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                              }}
                            >
                              {/* Ô trống để căn chỉnh DeckTier */}
                              {Array.from({ length: emptyDeckTiers }).map(
                                (_, index) => (
                                  <div
                                    key={`empty-deck-${index}`}
                                    style={{
                                      width: "66px",
                                      height: "25px",
                                      border: "1.4px solid transparent",
                                    }}
                                  />
                                )
                              )}

                              {/* DeckTier (Hàng xanh) */}
                              {Array.from({ length: deckTierCount }).map(
                                (_, index) => (
                                  <div
                                    key={`deck-${index}`}
                                    style={{
                                      width: "66px",
                                      height: "25px",
                                      border: "1.4px solid black",
                                      backgroundColor: "#ADD8E6",
                                    }}
                                  />
                                )
                              )}

                              {/* Đường màu đen chia DeckTier và HoldTier (luôn thẳng hàng) */}
                              <div
                                style={{
                                  width: "66px",
                                  height: "5px",
                                  backgroundColor: "black",
                                }}
                              />

                              {/* HoldTier (Hàng đỏ) */}
                              {Array.from({ length: holdTierCount }).map(
                                (_, index) => (
                                  <div
                                    key={`hold-${index}`}
                                    style={{
                                      width: "66px",
                                      height: "25px",
                                      border: "1.4px solid black",
                                      backgroundColor: "red",
                                    }}
                                  />
                                )
                              )}

                              {/* Ô trống để căn chỉnh HoldTier */}
                              {Array.from({ length: emptyHoldTiers }).map(
                                (_, index) => (
                                  <div
                                    key={`empty-hold-${index}`}
                                    style={{
                                      width: "66px",
                                      height: "25px",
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
                                    e.preventDefault(); // Ngừng menu ngữ cảnh mặc định của trình duyệt
                                    if (imSeq[section]) {
                                      setDeletingCell({
                                        hatchIndex: imSeq.hatchIndex,
                                        section: section as "deck" | "hold",
                                        classType: "IM",
                                      });
                                    }
                                  }}
                                  onClick={() => {
                                    if (imSeq[section]) {
                                      handlePasteColor(
                                        imSeq.hatchIndex,
                                        section as "deck" | "hold",
                                        "IM"
                                      );
                                    // } else if (imSeq.hold && imSeq.hold.seq !== null) {
                                    //   handlePasteColor(
                                    //     imSeq.hatchIndex,
                                    //     "hold",
                                    //     "IM"
                                    //   );
                                    }
                                  }}
                                >
                                  <Tooltip
                                    open={
                                      deletingCell?.hatchIndex === imSeq.hatchIndex &&
                                      deletingCell?.section === section &&
                                      deletingCell?.classType === "IM"
                                    }
                                    title={
                                      <button
                                        onClick={() =>
                                          handleDeleteCell(
                                            imSeq.hatchIndex,
                                            section as "deck" | "hold",
                                            "IM"
                                          )
                                        }
                                      >
                                        Xóa
                                      </button>
                                    }
                                    placement="top"
                                    arrow
                                  >
                                    <div
                                      style={{
                                        width: "66px",
                                        height: "25px",
                                        border: "1.4px solid black",
                                        backgroundColor:
                                          imSeq[section].seq !== null
                                            ? imSeq[section].equColor || "white"
                                            : "transparent",
                                        cursor: imSeq[section]?.seq
                                          ? "pointer"
                                          : "not-allowed",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "16px",
                                        fontWeight: "bold",
                                      }}
                                      onClick={() => {
                                        if (imSeq[section].seq !== null) {
                                          setDeletingCell({
                                            hatchIndex: imSeq.hatchIndex,
                                            section: section as "deck" | "hold",
                                            classType: "IM",
                                          });
                                        }
                                      }}
                                    >
                                      {imSeq[section].seq === null ? (
                                        <div
                                          style={{
                                            width: "66px",
                                            height: "25px",
                                          }}
                                        >
                                          <div
                                            style={{
                                              width: "68px",
                                              height: "1px",
                                              backgroundColor: "black",
                                              transform: "rotate(20deg)",
                                              transformOrigin: "-2px 3px",
                                            }}
                                          ></div>
                                          <div
                                            style={{
                                              width: "68px",
                                              height: "1px",
                                              backgroundColor: "black",
                                              transform: "rotate(-20deg)",
                                              transformOrigin: "97% 10px",
                                            }}
                                          ></div>
                                        </div>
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
                                    e.preventDefault(); // Ngừng menu ngữ cảnh mặc định của trình duyệt
                                    if (exSeq[section].seq !== null) {
                                      setDeletingCell({
                                        hatchIndex: exSeq.hatchIndex,
                                        section,
                                        classType: "EX",
                                      });
                                    }
                                  }}
                                  onClick={() => {
                                    if (exSeq.deck && exSeq.deck.seq !== null) {
                                      handlePasteColor(
                                        exSeq.hatchIndex,
                                        "deck",
                                        "EX"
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
                                      <button
                                        onClick={() =>
                                          handleDeleteCell(
                                            exSeq.hatchIndex,
                                            section,
                                            "EX"
                                          )
                                        }
                                      >
                                        Xóa
                                      </button>
                                    }
                                    placement="top"
                                    arrow
                                  >
                                    <div
                                      style={{
                                        width: "66px",
                                        height: "25px",
                                        border: "1.4px solid black",
                                        backgroundColor:
                                          exSeq[section].seq !== null
                                            ? exSeq[section].equColor || "white"
                                            : "transparent",
                                        cursor: exSeq[section]?.lock
                                          ? "pointer"
                                          : "not-allowed",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "16px",
                                        fontWeight: "bold",
                                      }}
                                      onClick={() => {
                                        if (exSeq[section].seq !== null) {
                                          setDeletingCell({
                                            hatchIndex: exSeq.hatchIndex,
                                            section,
                                            classType: "EX",
                                          });
                                        }
                                      }}
                                    >
                                      {exSeq[section].seq === null ? (
                                        <div
                                          style={{
                                            width: "66px",
                                            height: "25px",
                                          }}
                                        >
                                          <div
                                            style={{
                                              width: "68px",
                                              height: "1px",
                                              backgroundColor: "black",
                                              transform: "rotate(20deg)",
                                              transformOrigin: "-2px 3px",
                                            }}
                                          ></div>
                                          <div
                                            style={{
                                              width: "68px",
                                              height: "1px",
                                              backgroundColor: "black",
                                              transform: "rotate(-20deg)",
                                              transformOrigin: "97% 10px",
                                            }}
                                          ></div>
                                        </div>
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
                        <Row gutter={[3, 3]} key={`hatch-${hatch.hatchIndex}`}>
                          <Col>
                            {/* Deck (Trên) */}
                            {hatch.deck && (
                              <div
                                style={{
                                  width: "66px",
                                  border: "1.4px solid black",
                                  backgroundColor: "white",
                                }}
                              >
                                <div style={{ display: "flex" }}>
                                  {hatch.deck.map((slot: any) => (
                                    <div
                                      style={{
                                        width: "22px",
                                        height: "25px",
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

                            {/* Hold (Dưới) */}
                            {hatch.hold && (
                              <div
                                style={{
                                  width: "66px",
                                  border: "1.4px solid black",
                                  backgroundColor: "white",
                                }}
                              >
                                <div style={{ display: "flex" }}>
                                  {hatch.hold.map((slot: any) => (
                                    <div
                                      style={{
                                        width: "22px",
                                        height: "25px",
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
                        <Row gutter={[3, 3]} key={`hatch-${hatch.hatchIndex}`}>
                          <Col>
                            {/* Deck (Trên) */}
                            {hatch.deck && (
                              <div
                                style={{
                                  width: "66px",
                                  border: "1.4px solid black",
                                  backgroundColor: "white",
                                }}
                              >
                                <div style={{ display: "flex" }}>
                                  {hatch.deck.map((slot: any) => (
                                    <div
                                      style={{
                                        width: "22px",
                                        height: "25px",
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

                            {/* Hold (Dưới) */}
                            {hatch.hold && (
                              <div
                                style={{
                                  width: "66px",
                                  border: "1.4px solid black",
                                  backgroundColor: "white",
                                }}
                              >
                                <div style={{ display: "flex" }}>
                                  {hatch.hold.map((slot: any) => (
                                    <div
                                      style={{
                                        width: "22px",
                                        height: "25px",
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
        // content3={
        //   <div className="schedule-container">
        //     <Row className="schedule-row">
        //       {schedule.map((date) => (
        //         <>
        //           {/* Datetime Column */}
        //           <Col span={3} className="datetime-column">
        //             <span className="datetime-column-date">
        //               <div style={{ color: date.colorDayInWeek }}>
        //                 {date.dayInWeek}
        //               </div>
        //               <div>{dayjs(date.dayInMonth).format("DD/MM/YYYY")}</div>
        //             </span>
        //           </Col>

        //           {/* Time Column */}
        //           <Col span={2} className="time-column">
        //             {data.map((item, index) => (
        //               <div key={index} className="time-slot">
        //                 {dayjs(date.dayInMonth).format("DD/MM/YYYY")} {item.time}
        //               </div>
        //             ))}
        //           </Col>

        //           {/* Containers Grid */}
        //           <Col
        //             span={19}
        //             style={{ position: "relative" }}
        //             className="container-column"
        //           >
        //             {Array.from({ length: 144 }).map((_, rowIndex) => (
        //               <div key={rowIndex} className="container-row">
        //                 {Array.from({ length: 5 }).map((_, colIndex) => {
        //                   const container =
        //                     data[rowIndex]?.containers.find(
        //                       (c) => c.column === colIndex + 1
        //                     ) || null;
        //                   const baseRowHeight = 50;
        //                   return (
        //                     <div
        //                       key={colIndex}
        //                       className="container-cell"
        //                       style={{
        //                         backgroundColor:
        //                           container?.color || "transparent",
        //                         gridColumn: container
        //                           ? `span ${container.colSpan || 4}`
        //                           : undefined,
        //                         gridRow: container
        //                           ? `span ${container.rowSpan || 1}`
        //                           : undefined,
        //                       }}
        //                     >
        //                       <div
        //                         style={{
        //                           backgroundColor: container?.color,
        //                           height: `${
        //                             baseRowHeight * (container?.rowSpan || 1)
        //                           }px`,
        //                           display: "flex",
        //                           alignItems: "center",
        //                           position: "relative",
        //                           padding: "8px",
        //                           justifyContent: "center",
        //                           color: "white",
        //                           fontWeight: "bold",
        //                           borderRadius: "4px",
        //                           textAlign: "center",
        //                           width: "140%",
        //                           zIndex: 1,
        //                         }}
        //                       >
        //                         {container?.text}
        //                         {container?.isNamHam && (
        //                           <div
        //                             style={{
        //                               position: "absolute",
        //                               bottom: -30,
        //                               backgroundColor: "#12825F",
        //                               height: "22px",
        //                               width: "100%",
        //                               display: "flex",
        //                               alignItems: "center",
        //                               justifyContent: "center",
        //                               color: "white",
        //                               fontWeight: "bold",
        //                               borderRadius: "4px",
        //                               textAlign: "center",
        //                             }}
        //                           >
        //                             Nắp hầm
        //                           </div>
        //                         )}
        //                       </div>
        //                     </div>
        //                   );
        //                 })}
        //               </div>
        //             ))}
        //           </Col>
        //         </>
        //       ))}
        //     </Row>
        //   </div>
        // }
        content3={
          <div
            className=""
          >
            <div
              style={{
                display: "flex",
                gap: "12px",
              }}
            >
              <div>
                <Cbutton onClick={handleAddClick}>Lịch trình cẩu tàu</Cbutton>
              </div>
              <div>
                <Cbutton onClick={handleSetSequence}>THIẾT LẬP TRÌNH TỰ</Cbutton>
              </div>
              <div>
                <Cbutton onClick={handleSaveChanges} disabled={isSaving}>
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
                        selectedColor === item.color ? "2px solid black" : "none",
                    }}
                    onClick={() => handleSelectColor(item.color, item.equNo)}
                  // onChange={() => setEquNo(item.equNo)}
                  >
                    {item.equNo}
                  </div>
                ))}
              </div>
            </div>
          </div>
        }
      />
    </>
  );
}

export default CraneAllocation;
