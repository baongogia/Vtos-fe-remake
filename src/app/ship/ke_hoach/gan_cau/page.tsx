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
  // const [ImExSeq, setImExSeq] = useState<dtoImExSeq | undefined>();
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
  const Data = {
    IM: [
      {
        hatchIndex: 1,
        deck: {
          seq: 1,
          equNo: "QC5",
          lock: true,
          color:"#773cce",
          hSeq: 1
        },
        hold: {
          seq: null,
          equNo: null,
          lock: false
        }
      },
      {
        hatchIndex: 2,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 3,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 4,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 5,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 6,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 7,
        deck: null,
        hold: null
      }
    ],
    EX: [
      {
        hatchIndex: 1,
        deck: {
          seq: null,
          equNo: null,
          lock: false
        },
        hold: {
          seq: null,
          equNo: null,
          lock: false
        }
      },
      {
        hatchIndex: 2,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 3,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 4,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 5,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 6,
        deck: null,
        hold: null
      },
      {
        hatchIndex: 7,
        deck: null,
        hold: null
      }
    ]
  }
  const fetchImExSeq = async () => {
    try {
      if (!shipData?.shipKey && !shipData?.shipCD) return;
      const response = await getListOrder(shipData.shipKey || "", shipData.shipCD || "");
console.log(response.data);

      // setImExSeq(Data);
      setImSeq(Data.IM);
      setExSeq(Data.EX);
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
        { text: "IM(H): QC2 58 TEUs", color: "green", column: 5, rowSpan: 2, isNamHam: true, },
      ],
    },
    {
      time: "19/11/2023 03:00",
      containers: [
        { text: "IM(H): QC2 58 TEUs", color: "#128DBA", column: 4, rowSpan: 2, isNamHam: true, },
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
        { text: "IM(D): QC2 78 TEUs", color: "#5DC9EF", column: 6, rowSpan: 2, isNamHam: true, },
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
  const [selectedEquNo, setSelectedEquNo] = useState<string | null>(null);
  // const [colorSequence, setColorSequence] = useState<Record<string, Record<number, number>>>({});
  
  // const [bayHatchColors, setBayHatchColors] = useState(
  //   [...ImSeq, ...ExSeq].map((item) => ({
  //     hatchIndex: item.hatchIndex,
  //     deck: item.deck ? { ...item.deck, color: item.deck.seq !== null ? "white" : "transparent" } : { color: "transparent", lock: true },
  //     hold: item.hold ? { ...item.hold, color: item.hold.seq !== null ? "white" : "transparent" } : { color: "transparent", lock: true },
  //   }))
  // );
  
  const handleSelectColor = (color: string, equNo: string) => {
    console.log(color);
    
    setSelectedColor(color);
    setSelectedEquNo(equNo);
  };
  
  const handlePasteColor = (hatchIndex: number, type: "deck" | "hold", classType: "IM" | "EX") => {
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
                // [type]: { ...item[type], color: selectedColor, equNo: selectedEquNo, seq: item[type].seq ?? Object.keys(colorSequence).length + 1 },
                [type]: { ...item[type], color: selectedColor, equNo: selectedEquNo, seq: item[type].seq ?? 1 + 1 },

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
                [type]: { ...item[type], color: selectedColor, equNo: selectedEquNo, seq: item[type].seq ?? 1 + 1 },
              }
            : item
        )
      );
    }
  
    // setBayHatchColors((prevColors) =>
    //   prevColors.map((item) =>
    //     item.hatchIndex === hatchIndex
    //       ? {
    //           ...item,
    //           [type]: { ...item[type], color: selectedColor, equNo: selectedEquNo, seq: item[type].seq ?? Object.keys(colorSequence).length + 1 },
    //         }
    //       : item
    //   )
    // );
  };
  
  
  // const handleSetSequence = () => {
  //   setColorSequence((prev) => {
  //     const newSequence = { ...prev };
  
  //     bayHatchColors.forEach((item) => {
  //       ["deck", "hold"].forEach((type) => {
  //         const color = item[type].color;
  //         if (color && color !== "transparent") {
  //           const currentNumbers = newSequence[color] || {};
  //           const existingNumbers = Object.values(currentNumbers);
  //           const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
  
  //           if (!currentNumbers[item.hatchIndex]) {
  //             newSequence[color] = { ...currentNumbers, [item.hatchIndex]: nextNumber };
  //           }
  //         }
  //       });
  //     });
  
  //     return newSequence;
  //   });
  // };
  
  // const handleClickCell = (hatchIndex: number, type: "deck" | "hold") => {
  //   setBayHatchColors((prevColors) =>
  //     prevColors.map((item) => {
  //       if (item.hatchIndex === hatchIndex) {
  //         const color = item[type].color;
  //         if (color && color !== "transparent") {
  //           const currentSeq = item[type].seq ?? null;
  //           const colorSeq = colorSequence[color] || {};
  //           const maxSeq = Math.max(0, ...Object.values(colorSeq));
  //           const nextSeq = currentSeq === null ? maxSeq + 1 : currentSeq;
  
  //           return { ...item, [type]: { ...item[type], seq: nextSeq } };
  //         }
  //       }
  //       return item;
  //     })
  //   );
  // };
  
  // const getChanges = () => {
  //   const changes = [];
  //   bayHatchColors.forEach((item) => {
  //     const initialDeckColor = initialColors[item.hatchIndex]?.deck || "transparent";
  //     const initialHoldColor = initialColors[item.hatchIndex]?.hold || "transparent";
  
  //     if (item.deck.color !== initialDeckColor) {
  //       changes.push({ action: item.deck.color === "transparent" ? "DELETE" : "UPDATE", hatchIndex: item.hatchIndex, type: "deck", color: item.deck.color, equNo: item.deck.equNo, seq: item.deck.seq });
  //     }
  
  //     if (item.hold.color !== initialHoldColor) {
  //       changes.push({ action: item.hold.color === "transparent" ? "DELETE" : "UPDATE", hatchIndex: item.hatchIndex, type: "hold", color: item.hold.color, equNo: item.hold.equNo, seq: item.hold.seq });
  //     }
  //   });
  //   return changes;
  // };
  
  // const handleSaveChanges = async () => {
  //   const changes = getChanges();
  //   for (const change of changes) {
  //     if (change.action === "ADD") {
  //       await createListOrder(change);
  //     } else if (change.action === "UPDATE") {
  //       await updateListOrder(change);
  //     } else if (change.action === "DELETE") {
  //       await deleteListOrder(change);
  //     }
  //   }
  //   alert("Cập nhật thành công!");
  // };
  
  // useEffect(() => {
  //   console.log("Updated bayHatchColors:", bayHatchColors);
  // }, [bayHatchColors]);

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
  return (
    <div key={imSeq.hatchIndex} style={{ display: "flex", flexDirection: "column" }}>
      {/* Deck */}
      {imSeq.deck !== null && (
        <div
          style={{
            width: "100px",
            height: "30px",
            border: "1.4px solid black",
            backgroundColor: imSeq.deck.seq !== null ? imSeq.deck.color || "white" : "transparent",
            // backgroundColor: imSeq.deck.seq === null ? "transparent" : imSeq?.deck?.color || "white",
            cursor: "pointer",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: "16px",
            fontWeight: "bold",
          }}
          onClick={() => {
            if (imSeq.deck && imSeq.deck.seq !== null) {
              handlePasteColor(imSeq.hatchIndex, "deck", "IM");
            }
          }}
          >
            
          {imSeq.deck.seq === null ? (
            <div style={{ top: "0", left: "0", width: "100px", height: "30px" }}>
              <div
                style={{
                  width: "100px",
                  height: "1px",
                  backgroundColor: "black",
                  transform: "rotate(16deg)",
                  transformOrigin: "2px -1px",
                }}
              ></div>
              <div
                style={{
                  width: "100px",
                  height: "1px",
                  backgroundColor: "black",
                  transform: "rotate(-16deg)",
                  transformOrigin: "95% 16px",
                }}
              ></div>
            </div>
          ) : (
            <div>{imSeq.deck.hSeq}</div>
          )}
        </div>
      )} 

      {/* Hold */}
      {imSeq.hold !== null && (
        <div
          style={{
            width: "100px",
            height: "30px",
            border: "1.4px solid black",
            backgroundColor: imSeq.hold.seq !== null ? imSeq.hold.color || "white" : "transparent",
            cursor: imSeq.hold.lock ? "not-allowed" : "pointer",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: "16px",
            fontWeight: "bold",
          }}
          onClick={() => {
            if (imSeq.hold && imSeq.hold.seq !== null) {
              handlePasteColor(imSeq.hatchIndex, "hold", "IM");
            }
          }}        >
          {imSeq.hold.seq === null ? (
            <div style={{ top: "0", left: "0", width: "100px", height: "30px" }}>
              <div
                style={{
                  width: "100px",
                  height: "1px",
                  backgroundColor: "black",
                  transform: "rotate(16deg)",
                  transformOrigin: "2px -1px",
                }}
              ></div>
              <div
                style={{
                  width: "100px",
                  height: "1px",
                  backgroundColor: "black",
                  transform: "rotate(-16deg)",
                  transformOrigin: "95% 16px",
                }}
              ></div>
            </div>
          ) : (
            <div>{imSeq.hold.hSeq}</div>
          )}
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
    return (
      <div key={exSeq.hatchIndex} style={{ display: "flex", flexDirection: "column" }}>
        {/* Deck */}
        {exSeq.deck !== null && (
          <div
            style={{
              width: "100px",
              height: "30px",
              border: "1.4px solid black",
              backgroundColor: exSeq.deck.seq !== null ? exSeq.deck.color || "white" : "transparent",
              cursor: exSeq.deck?.lock ? "pointer" : "not-allowed",
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: "16px",
              fontWeight: "bold",
            }}
            onClick={() => {
              if (exSeq.deck && exSeq.deck.seq !== null) {
                handlePasteColor(exSeq.hatchIndex, "deck", "EX");
              }
            }}
          >
            {exSeq.deck.seq === null ? (
              <div style={{ top: "0", left: "0", width: "100px", height: "30px" }}>
                <div
                  style={{
                    width: "100px",
                    height: "1px",
                    backgroundColor: "black",
                    transform: "rotate(16deg)",
                    transformOrigin: "2px -1px",
                  }}
                ></div>
                <div
                  style={{
                    width: "100px",
                    height: "1px",
                    backgroundColor: "black",
                    transform: "rotate(-16deg)",
                    transformOrigin: "95% 16px",
                  }}
                ></div>
              </div>
            ) : (
              <div>{exSeq.deck.hSeq}</div>
            )}
          </div>
        )}

        {/* Hold */}
        {exSeq.hold !== null && (
          <div
            style={{
              width: "100px",
              height: "30px",
              border: "1.4px solid black",
              backgroundColor: exSeq.hold.seq !== null ? exSeq.hold.color || "white" : "transparent",
              cursor: exSeq.hold.lock ? "not-allowed" : "pointer",
            }}
            onClick={() => !exSeq.hold.lock && handlePasteColor(exSeq.hatchIndex, "hold", "EX")}
          >
            {exSeq.hold.seq === null ? (
              <div style={{ top: "0", left: "0", width: "100px", height: "30px" }}>
                <div
                  style={{
                    width: "100px",
                    height: "1px",
                    backgroundColor: "black",
                    transform: "rotate(16deg)",
                    transformOrigin: "2px -1px",
                  }}
                ></div>
                <div
                  style={{
                    width: "100px",
                    height: "1px",
                    backgroundColor: "black",
                    transform: "rotate(-16deg)",
                    transformOrigin: "95% 16px",
                  }}
                ></div>
              </div>
            ) : (
              <div>{exSeq.hold.hSeq}</div>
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
                          {hatch.deck && (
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
                          )}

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
                          {hatch.deck && (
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
                          )}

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
              gap: "12px",
            }}
          >
            <div>
            <Cbutton 
            // onClick={handleSetSequence}
            >THIẾT LẬP TRÌNH TỰ</Cbutton>
            </div>
            <div>
              <Cbutton 
              // onClick={handleSaveChanges}
              >Lưu thay đổi</Cbutton>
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
                    border: selectedColor === item.color ? "2px solid black" : "none",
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
  );
}

export default CraneAllocation;
