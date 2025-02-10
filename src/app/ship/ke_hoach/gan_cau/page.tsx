"use client";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, Tabs, TabsProps } from "antd";
import Allocation2 from "./Allocation";
import Unallocation from "./Unallocation";
import "./gancau.scss";
import Cbutton from "@/components/basicUI/Cbutton";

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

interface BayHatch {
  hatchIndex: number;
  deckRow: string;
  holdRow: string;
}

interface BayDesign {
  maxBay: string;
  count: number;
  bayHatch: BayHatch[];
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

  const bayHatch: BayHatch[] = [
    { hatchIndex: 1, deckRow: "3", holdRow: "5" },
    { hatchIndex: 2, deckRow: "5", holdRow: "5" },
    { hatchIndex: 3, deckRow: "5", holdRow: "5" },
    { hatchIndex: 4, deckRow: "5", holdRow: "5" },
    { hatchIndex: 5, deckRow: "5", holdRow: "5" },
    { hatchIndex: 6, deckRow: "6", holdRow: "5" },
    { hatchIndex: 7, deckRow: "6", holdRow: "5" },
    { hatchIndex: 8, deckRow: "6", holdRow: "5" },
    { hatchIndex: 9, deckRow: "6", holdRow: "5" },
    { hatchIndex: 10, deckRow: "6", holdRow: "5" },
    { hatchIndex: 11, deckRow: "4", holdRow: "0" },
  ];

  const bayDesign: BayDesign = {
    maxBay: "43",
    count: 11,
    bayHatch: bayHatch
  }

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

  // Tìm số hàng DeckRow lớn nhất
  const maxDeckRows = Math.max(...bayHatch.map(item => parseInt(item.deckRow, 10)));

  // Tìm số hàng HoldRow lớn nhất
  const maxHoldRows = Math.max(...bayHatch.map(item => parseInt(item.holdRow, 10)));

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
                  {Array.from({ length: bayDesign.count }).map((_, index) => {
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
                    {bayHatch.map((item) => {
                      const deckRowCount = parseInt(item.deckRow, 10);
                      const holdRowCount = parseInt(item.holdRow, 10);

                      const emptyDeckRows = maxDeckRows - deckRowCount; // Thêm ô trống cho DeckRow
                      const emptyHoldRows = maxHoldRows - holdRowCount; // Thêm ô trống cho HoldRow

                      return (
                        <Col key={`col-${item.hatchIndex}`}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>

                            {/* Ô trống để căn chỉnh DeckRow */}
                            {Array.from({ length: emptyDeckRows }).map((_, index) => (
                              <div
                                key={`empty-deck-${index}`}
                                style={{
                                  width: "100px",
                                  height: "30px",
                                  border: "1.4px solid transparent",
                                }}
                              />
                            ))}

                            {/* DeckRow (Hàng xanh) */}
                            {Array.from({ length: deckRowCount }).map((_, index) => (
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

                            {/* Đường màu đen chia DeckRow và HoldRow (luôn thẳng hàng) */}
                            <div
                              style={{
                                width: "100px",
                                height: "5px",
                                backgroundColor: "black",
                              }}
                            />

                            {/* HoldRow (Hàng đỏ) */}
                            {Array.from({ length: holdRowCount }).map((_, index) => (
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

                            {/* Ô trống để căn chỉnh HoldRow */}
                            {Array.from({ length: emptyHoldRows }).map((_, index) => (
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
                  <div>
                    {Array.from({ length: 2 }).map((_, rowIndex) => (
                      <Row gutter={[3, 3]} key={`row-${rowIndex}`}>
                        {Array.from({ length: bayDesign.count }).map((_, colIndex) => (
                          <Col key={`col-${rowIndex}-${colIndex}`}>
                            <div
                              style={{
                                width: "100px",
                                height: "30px",
                                border: "1.4px solid black",
                              }}
                              key={`div-${rowIndex}-${colIndex}`}
                            >
                              <div style={{
                                top: "0",
                                left: "0",
                                width: "100%",
                                height: "100%"
                              }}>
                                <div style={{
                                  position: "absolute",
                                  width: "100%", // Using pythagoras to ensure line reaches corners
                                  height: "1px",
                                  backgroundColor: "black",
                                  transform: "rotate(16deg)",
                                  transformOrigin: "2px -1px"
                                }}></div>
                                <div style={{
                                  position: "absolute",
                                  width: "100%",
                                  height: "1px",
                                  backgroundColor: "black",
                                  transform: "rotate(-16deg)",
                                  transformOrigin: "95% 16px"
                                }}></div>
                              </div>
                              {/* {`div-${rowIndex}-${colIndex}`} */}
                            </div>
                          </Col>
                        ))}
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
                    width: "max-content",
                  }}
                >
                  <h3 style={{ color: "red" }}>EX</h3>
                  <div>
                    {Array.from({ length: 2 }).map((_, rowIndex) => (
                      <Row gutter={[3, 3]} key={`row-${rowIndex}`}>
                        {Array.from({ length: bayDesign.count }).map((_, colIndex) => (
                          <Col key={`col-${rowIndex}-${colIndex}`}>
                            <div
                              style={{
                                width: "100px",
                                height: "30px",
                                border: "1.4px solid black",
                              }}
                              key={`div-${rowIndex}-${colIndex}`}
                            >
                              <div style={{
                                top: "0",
                                left: "0",
                                width: "100%",
                                height: "100%"
                              }}>
                                <div style={{
                                  position: "absolute",
                                  width: "100%", // Using pythagoras to ensure line reaches corners
                                  height: "1px",
                                  backgroundColor: "black",
                                  transform: "rotate(16deg)",
                                  transformOrigin: "2px -1px"
                                }}></div>
                                <div style={{
                                  position: "absolute",
                                  width: "100%",
                                  height: "1px",
                                  backgroundColor: "black",
                                  transform: "rotate(-16deg)",
                                  transformOrigin: "95% 16px"
                                }}></div>
                              </div>
                              {/* {`div-${rowIndex}-${colIndex}`} */}
                            </div>
                          </Col>
                        ))}
                      </Row>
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
                  <p style={{ color: "blue" }}>IM <br /> Qty</p>
                  <div>
                    {Array.from({ length: 2 }).map((_, rowIndex) => (
                      <Row gutter={[3, 3]} key={`row-${rowIndex}`}>
                        {Array.from({ length: bayDesign.count }).map((_, colIndex) => (
                          <Col key={`col-${rowIndex}-${colIndex}`}>
                            <div
                              style={{
                                width: "100px",
                                height: "30px",
                                border: "1.4px solid black",
                                backgroundColor: "white"
                              }}
                              key={`div-${rowIndex}-${colIndex}`}
                            >
                              <div style={{ display: "flex" }}>
                                {Array.from({ length: 3 }).map((_, item) => (
                                  <div
                                    style={{
                                      width: "33px",
                                      height: "30px",
                                      border: "1.4px solid black",
                                    }}
                                    key={`div-${item}`}
                                  >
                                  </div>
                                ))}
                              </div>
                              {/* {`div-${rowIndex}-${colIndex}`} */}
                            </div>
                          </Col>
                        ))}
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
                  <p style={{ color: "red" }}>EX <br /> Qty</p>
                  <div>
                    {Array.from({ length: 2 }).map((_, rowIndex) => (
                      <Row gutter={[3, 3]} key={`row-${rowIndex}`}>
                        {Array.from({ length: bayDesign.count }).map((_, colIndex) => (
                          <Col key={`col-${rowIndex}-${colIndex}`}>
                            <div
                              style={{
                                width: "100px",
                                height: "30px",
                                border: "1.4px solid black",
                                backgroundColor: "white"
                              }}
                              key={`div-${rowIndex}-${colIndex}`}
                            >
                              <div style={{ display: "flex" }}>
                                {Array.from({ length: 3 }).map((_, item) => (
                                  <div
                                    style={{
                                      width: "33px",
                                      height: "30px",
                                      border: "1.4px solid black",
                                    }}
                                    key={`div-${item}`}
                                  >
                                  </div>
                                ))}
                              </div>
                              {/* {`div-${rowIndex}-${colIndex}`} */}
                            </div>
                          </Col>
                        ))}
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
              <p style={{ marginRight: "10px", color: "#1CCA93" }}>QC6</p>
              <p style={{ marginRight: "10px", color: "#5DC9EF" }}>QC5</p>
              <p style={{ marginRight: "10px", color: "#128DBA" }}>QC4</p>
              <p style={{ marginRight: "10px", color: "#D83232" }}>QC3</p>
            </div>
          </div>
        </div>
      }
    />
  );
}

export default CraneAllocation;
