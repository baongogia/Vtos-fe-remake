/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, Tabs, TabsProps } from "antd";
import Allocation2 from "./Allocation";
import Unallocation from "./Unallocation";
import "./gancau.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { getBayHatch, getEquipment, getListOrder, getListQty } from "@/services/ship-planning/api";
import { dtoImExQty } from "@/model/ship/ke-hoach/ListQty";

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
      width: "97px",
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
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const { shipData } = useSelector(selectShipData);
  // const [equNo, setEquNo] = useState("");
  const [count, setCount] = useState("");
  // const [hatchArrange, setHatchArrange] = useState<dtoHatchArrange | undefined>();
  const [bayHatchArrange, setBayHatchArrange] = useState<any[]>([]);
  const [ImSeq, setImSeq] = useState<any[]>([]);
  const [ExSeq, setExSeq] = useState<any[]>([]);
  const [ImExQty, setImExQty] = useState<dtoImExQty | undefined>();
  const [ImQty, setImQty] = useState<any[]>([]);
  const [ExQty, setExQty] = useState<any[]>([]);

  const fetchEquipment = async () => {
    try {
      if (!shipData?.shipKey) return;
      const response = await getEquipment(shipData.shipKey);
      setEquipmentList(response.data);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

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
      const response = await getListOrder(shipData.shipKey || "", shipData.shipCD || "");
      // setImExSeq(response.data);
      setImSeq(response.data.IM);
      setExSeq(response.data.EX);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  const fetchImExQty = async () => {
    try {
      if (!shipData?.shipKey && !shipData?.shipCD) return;
      const response = await getListQty(shipData.shipKey || "", shipData.shipCD || "");
      setImExQty(response.data);
      setImQty(response.data.IM);
      setExQty(response.data.EX);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  useEffect(() => {
    fetchEquipment();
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
      time: "19/11/2023 03:00",
      containers: [
        { text: "IM(H): QC2 58 TEUs", color: "#128DBA", column: 2, rowSpan: 2 },
      ],
    },
    {
      time: "19/11/2023 03:00",
      containers: [
        {
          text: "IM(H): QC2 58 TEUs",
          color: "green",
          column: 5,
          rowSpan: 2,
          isNamHam: true,
        },
      ],
    },
    {
      time: "19/11/2023 03:00",
      containers: [
        {
          text: "IM(H): QC2 58 TEUs",
          color: "#128DBA",
          column: 4,
          rowSpan: 2,
          isNamHam: true,
        },
      ],
    },
    {
      time: "19/11/2023 05:00",
      containers: [
        { text: "IM(D): QC1 36 TEUs", color: "#D83232", column: 1, rowSpan: 2 },
      ],
    },
    {
      time: "19/11/2023 06:00",
      containers: [
        {
          text: "IM(D): QC2 78 TEUs",
          color: "#5DC9EF",
          column: 6,
          rowSpan: 2,
          isNamHam: true,
        },
      ],
    },
    {
      time: "19/11/2023 06:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "#5DC9EF", column: 5, rowSpan: 2 },
      ],
    },
    {
      time: "19/11/2023 06:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "blue", column: 0, rowSpan: 1 },
      ],
    },
    {
      time: "19/11/2023 06:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "blue", column: 0, rowSpan: 1 },
      ],
    },
  ];

  // Tìm số hàng DeckTier lớn nhất
  const maxDeckTiers = Math.max(...bayHatchArrange.map(item => parseInt(item.deckTier, 10)));

  // Tìm số hàng HoldTier lớn nhất
  const maxHoldTiers = Math.max(...bayHatchArrange.map(item => parseInt(item.holdTier, 10)));

  // Set color cho SQE
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [colorSequence, setColorSequence] = useState<Record<string, Record<number, number>>>({});


  // State riêng để lưu màu sắc (không ảnh hưởng dữ liệu API)
  const [bayHatchColors, setBayHatchColors] = useState(
    ImSeq.map((item) => ({
      hatchIndex: item.hatchIndex,
      deck: item.deck
        ? { ...item.deck, color: !item.deck.seq ? "transparent" : "white" } // Thêm color mặc định
        : { color: "transparent", lock: true }, // Nếu không có deck, tạo object mặc định
      hold: item.hold
        ? { ...item.hold, color: !item.hold.seq ? "transparent" : "white" } // Thêm color mặc định
        : { color: "transparent", lock: true }, // Nếu không có hold, tạo object mặc định
    })) &&
    ExSeq.map((item) => ({
      hatchIndex: item.hatchIndex,
      deck: item.deck
        ? { ...item.deck, color: !item.deck.seq ? "transparent" : "white" } // Thêm color mặc định
        : { color: "transparent", lock: true }, // Nếu không có deck, tạo object mặc định
      hold: item.hold
        ? { ...item.hold, color: !item.hold.seq ? "transparent" : "white" } // Thêm color mặc định
        : { color: "transparent", lock: true }, // Nếu không có hold, tạo object mặc định
    }))
  );

  // Khi click vào equNo -> Lưu màu vào state
  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
  };

  // Khi click vào deck hoặc hold -> Cập nhật màu trong bayHatchColors
  const handlePasteColor = (hatchIndex: number, type: "deck" | "hold") => {
    if (!selectedColor || selectedColor === "white") return; // Bỏ qua nếu chưa chọn màu hoặc chọn màu trắng

    setBayHatchColors((prevColors) =>
      prevColors.map((item) =>
        item.hatchIndex === hatchIndex
          ? { ...item, [type]: { color: selectedColor } } // Cập nhật màu
          : item
      )
    );

    // Cập nhật số thứ tự của màu
    setColorSequence((prev) => {
      const currentNumbers = prev[selectedColor] || {}; // Lấy danh sách số của màu đó
      const existingNumbers = Object.values(currentNumbers); // Lấy danh sách số thứ tự

      // Tìm số tiếp theo (nếu đã có số, chọn số lớn nhất +1)
      const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;

      return {
        ...prev,
        [selectedColor]: { ...currentNumbers, [hatchIndex]: nextNumber },
      };
    });
  };


//   // CRUD
//   const [initialBayHatchColors, setInitialBayHatchColors] = useState<
//   { hatchIndex: number; deck: { seq: number; equNo: string }; hold: { seq: number; equNo: string } }[]
// >([]);
// const [initialColors, setInitialColors] = useState<{ [key: number]: { deck: string; hold: string } }>({});


// useEffect(() => {
//   setInitialBayHatchColors(ImSeq.map((item: any) => ({
//     hatchIndex: item.hatchIndex,
//     deck: { seq: item.deck.seq, equNo: item.deck.equNo, ...item.deck },
//     hold: { seq: item.hold.seq, equNo: item.hold.equNo, ...item.hold },
//   })));

//   // Lưu màu sắc ban đầu vào initialColors
//   const initialColorMap: { [key: number]: { deck: string; hold: string } } = {};
//   ImSeq.forEach((item: any) => {
//     initialColorMap[item.hatchIndex] = {
//       deck: item.deck?.color || "transparent",
//       hold: item.hold?.color || "transparent",
//     };
//   });
//   setInitialColors(initialColorMap);
// }, [ImExSeqData]);




// const getChanges = () => {
//   const changes = [];

//   bayHatchColors.forEach((item, index) => {
//     const initialItem = initialBayHatchColors[index];
//     const initialDeckColor = initialColors[item.hatchIndex]?.deck || "transparent";
//     const initialHoldColor = initialColors[item.hatchIndex]?.hold || "transparent";

//     // Kiểm tra Deck
//     if (item.deck.color !== initialDeckColor) {
//       if (initialDeckColor === "transparent" && item.deck.color !== "transparent") {
//         changes.push({ action: "ADD", hatchIndex: item.hatchIndex, type: "deck", color: item.deck.color });
//       } else if (item.deck.color !== "transparent") {
//         changes.push({ action: "UPDATE", hatchIndex: item.hatchIndex, type: "deck", color: item.deck.color });
//       } else {
//         changes.push({ action: "DELETE", hatchIndex: item.hatchIndex, type: "deck" });
//       }
//     }

//     // Kiểm tra Hold
//     if (item.hold.color !== initialHoldColor) {
//       if (initialHoldColor === "transparent" && item.hold.color !== "transparent") {
//         changes.push({ action: "ADD", hatchIndex: item.hatchIndex, type: "hold", color: item.hold.color });
//       } else if (item.hold.color !== "transparent") {
//         changes.push({ action: "UPDATE", hatchIndex: item.hatchIndex, type: "hold", color: item.hold.color });
//       } else {
//         changes.push({ action: "DELETE", hatchIndex: item.hatchIndex, type: "hold" });
//       }
//     }
//   });

//   return changes;
// };



// const handleSaveChanges = async () => {
//   const changes = getChanges();

//   for (const change of changes) {
//     if (change.action === "ADD") {
//       await createColor({ hatchIndex: change.hatchIndex, type: change.type });
//     } else if (change.action === "UPDATE") {
//       await updateColor({ hatchIndex: change.hatchIndex, type: change.type });
//     } else if (change.action === "DELETE") {
//       await deleteColor({ hatchIndex: change.hatchIndex, type: change.type });
//     }
//   }

//   alert("Cập nhật thành công!");
// };




  return (
    <LayoutContent
      layoutType={6}
      content1={
        <>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              height: "561px",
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
                gap: "31.5px"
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
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>

                            {/* Ô trống để căn chỉnh DeckTier */}
                            {Array.from({ length: emptyDeckTiers }).map((_, index) => (
                              <div
                                key={`empty-deck-${index}`}
                                style={{
                                  width: "100px",
                                  height: "30px",
                                  border: "1.4px solid transparent",
                                }}
                              />
                            ))}

                            {/* DeckTier (Hàng xanh) */}
                            {Array.from({ length: deckTierCount }).map((_, index) => (
                              <div
                                key={`deck-${index}`}
                                style={{
                                  width: "100px",
                                  height: "30px",
                                  border: "1.4px solid black",
                                  backgroundColor: "#ADD8E6",
                                }}
                              />
                            ))}

                            {/* Đường màu đen chia DeckTier và HoldTier (luôn thẳng hàng) */}
                            <div
                              style={{
                                width: "100px",
                                height: "5px",
                                backgroundColor: "black",
                              }}
                            />

                            {/* HoldTier (Hàng đỏ) */}
                            {Array.from({ length: holdTierCount }).map((_, index) => (
                              <div
                                key={`hold-${index}`}
                                style={{
                                  width: "100px",
                                  height: "30px",
                                  border: "1.4px solid black",
                                  backgroundColor: "red",
                                }}
                              />
                            ))}

                            {/* Ô trống để căn chỉnh HoldTier */}
                            {Array.from({ length: emptyHoldTiers }).map((_, index) => (
                              <div
                                key={`empty-hold-${index}`}
                                style={{
                                  width: "100px",
                                  height: "30px",
                                  border: "1.4px solid transparent",
                                }}
                              />
                            ))}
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
                  gap: "12px"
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
                    {ImSeq.map((imSeq: any) => {
                      // Lấy màu từ state bayHatchColors
                      const colorData = bayHatchColors.find((item) => item.hatchIndex === imSeq.hatchIndex);
                      const deckNumber = colorSequence[colorData?.deck?.color || ""]?.[imSeq.hatchIndex] || "";
                      const holdNumber = colorSequence[colorData?.hold?.color || ""]?.[imSeq.hatchIndex] || "";

                      return (
                        <div key={imSeq.hatchIndex} style={{ display: "flex", flexDirection: "column" }}>
                          {/* Deck */}
                          {imSeq.deck && (
                            <div
                              style={{
                                width: "100px",
                                height: "30px",
                                border: "1.4px solid black",
                                backgroundColor: colorData?.deck?.color || "transparent", // Lấy màu từ state mới
                                cursor: imSeq.deck.lock ? "not-allowed" : "pointer",

                                position: "relative",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "white", // Số sẽ có màu trắng
                                fontSize: "16px",
                                fontWeight: "bold",
                              }}
                              onClick={() => !imSeq.deck.lock && handlePasteColor(imSeq.hatchIndex, "deck")}
                            >
                              {!imSeq.deck.seq && (
                                <div style={{ top: "0", left: "0", width: "100px", height: "30px" }}>
                                  <div
                                    style={{
                                      // position: "absolute",
                                      width: "100px",
                                      height: "1px",
                                      backgroundColor: "black",
                                      transform: "rotate(16deg)",
                                      transformOrigin: "2px -1px",
                                    }}
                                  ></div>
                                  <div
                                    style={{
                                      // position: "absolute",
                                      width: "100px",
                                      height: "1px",
                                      backgroundColor: "black",
                                      transform: "rotate(-16deg)",
                                      transformOrigin: "95% 16px",
                                    }}
                                  ></div>
                                </div>
                              )}
                              {deckNumber} {/* Hiển thị số thứ tự */}

                            </div>
                          )}

                          {/* Hold */}
                          {imSeq.hold && (
                            <div
                              style={{
                                width: "100px",
                                height: "30px",
                                border: "1.4px solid black",
                                backgroundColor: colorData?.hold?.color || "transparent", // Lấy màu từ state mới
                                cursor: imSeq.hold.lock ? "not-allowed" : "pointer",

                                position: "relative",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "white",
                                fontSize: "16px",
                                fontWeight: "bold",
                              }}
                              onClick={() => !imSeq.hold.lock && handlePasteColor(imSeq.hatchIndex, "hold")}
                            >
                              {!imSeq.hold.seq && (
                                <div style={{ top: "0", left: "0", width: "100px", height: "30px" }}>
                                  <div
                                    style={{
                                      // position: "absolute",
                                      width: "100px",
                                      height: "1px",
                                      backgroundColor: "black",
                                      transform: "rotate(16deg)",
                                      transformOrigin: "2px -1px",
                                    }}
                                  ></div>
                                  <div
                                    style={{
                                      // position: "absolute",
                                      width: "100px",
                                      height: "1px",
                                      backgroundColor: "black",
                                      transform: "rotate(-16deg)",
                                      transformOrigin: "95% 16px",
                                    }}
                                  ></div>
                                </div>
                              )}
                              {holdNumber}
                            </div>
                          )}
                        </div>
                      );
                    })}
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
                    {ExSeq.map((exSeq: any) => {
                      // Lấy màu từ state bayHatchColors
                      const colorData = bayHatchColors.find((item) => item.hatchIndex === exSeq.hatchIndex);

                      return (
                        <div key={exSeq.hatchIndex} style={{ display: "flex", flexDirection: "column" }}>
                          {/* Deck */}
                          {exSeq.deck && (
                            <div
                              style={{
                                width: "100px",
                                height: "30px",
                                border: "1.4px solid black",
                                backgroundColor: colorData?.deck.color || "transparent", // Lấy màu từ state mới
                                cursor: exSeq.deck?.lock ? "not-allowed" : "pointer",
                              }}
                              onClick={() => !exSeq.deck?.lock && handlePasteColor(exSeq.hatchIndex, "deck")}
                            >
                              {!exSeq.deck.seq && (
                                <div style={{ top: "0", left: "0", width: "100px", height: "30px" }}>
                                  <div
                                    style={{
                                      // position: "absolute",
                                      width: "100px",
                                      height: "1px",
                                      backgroundColor: "black",
                                      transform: "rotate(16deg)",
                                      transformOrigin: "2px -1px",
                                    }}
                                  ></div>
                                  <div
                                    style={{
                                      // position: "absolute",
                                      width: "100px",
                                      height: "1px",
                                      backgroundColor: "black",
                                      transform: "rotate(-16deg)",
                                      transformOrigin: "95% 16px",
                                    }}
                                  ></div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Hold */}
                          {exSeq.hold && (
                            <div
                              style={{
                                width: "100px",
                                height: "30px",
                                border: "1.4px solid black",
                                backgroundColor: colorData?.hold.color || "transparent", // Lấy màu từ state mới
                                cursor: exSeq.hold.lock ? "not-allowed" : "pointer",
                              }}
                              onClick={() => !exSeq.hold.lock && handlePasteColor(exSeq.hatchIndex, "hold")}
                            >
                              {!exSeq.hold.seq && (
                                <div style={{ top: "0", left: "0", width: "100px", height: "30px" }}>
                                  <div
                                    style={{
                                      // position: "absolute",
                                      width: "100px",
                                      height: "1px",
                                      backgroundColor: "black",
                                      transform: "rotate(16deg)",
                                      transformOrigin: "2px -1px",
                                    }}
                                  ></div>
                                  <div
                                    style={{
                                      // position: "absolute",
                                      width: "100px",
                                      height: "1px",
                                      backgroundColor: "black",
                                      transform: "rotate(-16deg)",
                                      transformOrigin: "95% 16px",
                                    }}
                                  ></div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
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
                  gap: "12px"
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
                  <p style={{ color: "blue" }}>IM <br /> Qty <br /> {ImExQty?.totalImQty || 0}</p>
                  <div style={{ display: "flex", gap: "3px" }}>
                    {ImQty.map((hatch) => (
                      <Row gutter={[3, 3]} key={`hatch-${hatch.hatchIndex}`}>
                        <Col>
                          {/* Deck (Trên) */}
                          <div style={{ width: "100px", border: "1.4px solid black", backgroundColor: "white" }}>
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

                          {/* Hold (Dưới) */}
                          {hatch.hold && (
                            <div style={{ width: "100px", border: "1.4px solid black", backgroundColor: "white" }}>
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
                    gap: "24px"
                  }}
                >
                  <p style={{ color: "red" }}>EX <br /> Qty <br /> {ImExQty?.totalExQty || 0}</p>
                  <div style={{ display: "flex", gap: "3px" }}>
                    {ExQty.map((hatch) => (
                      <Row gutter={[3, 3]} key={`hatch-${hatch.hatchIndex}`}>
                        <Col>
                          {/* Deck (Trên) */}
                          <div style={{ width: "100px", border: "1.4px solid black", backgroundColor: "white" }}>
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

                          {/* Hold (Dưới) */}
                          {hatch.hold && (
                            <div style={{ width: "100px", border: "1.4px solid black", backgroundColor: "white" }}>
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
        <div className="schedule-container">
          <Row className="schedule-row">
            <Col span={3} className="datetime-column">
              <span className="datetime-column-date">
                <div style={{ color: "#D83232" }} className="">
                  Sunday
                </div>
                <div className="">1/11/2024</div>
              </span>
            </Col>

            {/* Time Column */}
            <Col span={2} className="time-column">
              {data.map((item, index) => (
                <div key={index} className="time-slot">
                  {item.time}
                </div>
              ))}
            </Col>

            {/* Containers Grid */}
            <Col
              span={19}
              style={{ position: "relative" }}
              className="container-column"
            >
              {Array.from({ length: 48 }).map((_, rowIndex) => (
                <div key={rowIndex} className="container-row">
                  {Array.from({ length: 6 }).map((_, colIndex) => {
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
          </Row>
        </div>
      }
      content4={
        <div
          style={{
            width: "101.3%",
            height: "104%",
            padding: "12px",
            marginLeft: "-12px",
            marginTop: "-12px",
            marginBottom: "-12px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
          className=""
        >
          <div
            style={{
              display: "flex",
            }}
          >
            <div>
              <Cbutton>THIẾT LẬP TRÌNH TỰ</Cbutton>
            </div>
            {/* <div>
              <Cbutton onClick={handleSaveChanges}>Lưu thay đổi</Cbutton>
            </div> */}

            <div
              style={{
                border: "1px solid #CBD4E1",
                marginRight: "12px",
                marginLeft: "12px",
              }}
            ></div>
            <div
              style={{
                display: "flex",
                marginTop: "10px",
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
                    border: selectedColor === item.color ? "2px solid black" : "none",
                  }}
                  onClick={() => handleSelectColor(item.color)}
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
  );
}

export default CraneAllocation;
