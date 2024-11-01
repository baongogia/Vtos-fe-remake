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

  const data: TimeSlot[] = [
    {
      time: "19/11/2023 03:00",
      containers: [
        { text: "IM(H): QC2 58 TEUs", color: "#128DBA", column: 3, rowSpan: 2 },
      ],
    },
    {
      time: "19/11/2023 03:00",
      containers: [
        {
          text: "IM(H): QC2 58 TEUs",
          color: "green",
          column: 2,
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
          column: 3,
          rowSpan: 2,
          isNamHam: true,
        },
      ],
    },
    {
      time: "19/11/2023 06:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "#5DC9EF", column: 2, rowSpan: 3 },
      ],
    },
    {
      time: "19/11/2023 06:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "blue", column: 4, rowSpan: 1 },
      ],
    },
    {
      time: "19/11/2023 06:00",
      containers: [
        { text: "IM(D): QC2 78 TEUs", color: "blue", column: 1, rowSpan: 1 },
      ],
    },
  ];

  return (
    <LayoutContent
      layoutType={6}
      content1={
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              width: "102.2%",
              marginLeft: "-12px",
              marginTop: "-12px",
              height: "105%",
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: 0,
            }}
          >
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
                <NumberBox number1="01" number2="02" number3="03" />
                <NumberBox number1="05" number2="06" number3="07" />
                <NumberBox number1="09" number2="10" number3="11" />
                <NumberBox number1="13" number2="14" number3="15" />
                <NumberBox number1="17" number2="18" number3="19" />
                <NumberBox number1="21" number2="22" number3="23" />
                <NumberBox number1="25" number2="26" number3="27" />
              </div>
              {Array.from({ length: 5 }).map((_, rowIndex) => (
                <Row gutter={[3, 3]} key={`row-${rowIndex}`}>
                  {Array.from({ length: 7 }).map((_, colIndex) => (
                    <Col key={`col-${rowIndex}-${colIndex}`}>
                      <div
                        style={{
                          width: "100px",
                          height: "30px",
                          border: "1.4px solid black",
                        }}
                        key={`div-${rowIndex}-${colIndex}`}
                      >
                        {/* {`div-${rowIndex}-${colIndex}`} */}
                      </div>
                    </Col>
                  ))}
                </Row>
              ))}

              {/* Additional 2 ham */}
              {Array.from({ length: 2 }).map((_, rowIndex) => (
                <Row gutter={[3, 3]} key={`row-${rowIndex}`}>
                  {Array.from({ length: 6 }).map((_, colIndex) => (
                    <Col key={`col-5-${rowIndex}-${colIndex}`}>
                      <div
                        style={{
                          width: "100px",
                          height: "30px",
                          border: "1.4px solid black",
                        }}
                        key={`div-${rowIndex}-${colIndex}`}
                      ></div>
                    </Col>
                  ))}
                </Row>
              ))}

              {/* Additional last row */}
              <Row gutter={[3, 3]}>
                <Col span={4} style={{ marginRight: "84px" }} />
                {Array.from({ length: 4 }).map((_, index) => (
                  <Col key={`col-7-${index + 2}`}>
                    <div
                      style={{
                        width: "100px",
                        height: "30px",
                        border: "1.4px solid black",
                      }}
                    ></div>
                  </Col>
                ))}
              </Row>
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
            <Col span={19} className="container-column">
              {data.map((item, index) => (
                <div key={index} className="container-row">
                  {/* Render a 6-column grid for each time slot */}
                  {Array.from({ length: 6 }, (_, colIndex) => {
                    const container = item.containers.find(
                      (c) => c.column === colIndex + 1
                    );
                    const baseRowHeight = 55; // Base height for a single row

                    return (
                      <div
                        key={colIndex}
                        className="container-cell"
                        style={{
                          gridColumn: container
                            ? `span ${container.colSpan || 1}`
                            : undefined,
                          gridRow: container
                            ? `span ${container.rowSpan || 1}`
                            : undefined,
                        }}
                      >
                        {container && (
                          <div
                            style={{
                              position: "relative", // Make the container relative
                              height: container.isNamHam
                                ? `${
                                    baseRowHeight * (container.rowSpan || 1) +
                                    20
                                  }px` // Adjust height if "Nằm hầm" exists
                                : `${
                                    baseRowHeight * (container.rowSpan || 1)
                                  }px`,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {/* Main Container Block */}
                            <div
                              style={{
                                backgroundColor: container.color,
                                height: `${
                                  baseRowHeight * (container.rowSpan || 1)
                                }px`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "white",
                                fontWeight: "bold",
                                borderRadius: "4px",
                                textAlign: "center",
                                width: "140%",
                                zIndex: 1, // Ensure it stays on top of "Nằm hầm"
                              }}
                            >
                              {container.text}
                            </div>

                            {/* Nằm hầm Block */}
                            {container.isNamHam && (
                              <div
                                style={{
                                  position: "absolute",
                                  bottom: -15,
                                  backgroundColor: "#12825F",
                                  height: "22px",
                                  width: "140%",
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
                        )}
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
