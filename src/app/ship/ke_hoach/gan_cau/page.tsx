"use client";
import LayoutContent from "@/components/layoutContent";
import { Card, Col, Image, Row, Tabs, TabsProps, Typography } from "antd";
import Allocation2 from "./Allocation";
import Unallocation from "./Unallocation";
import Cbutton from "@/components/basicUI/Cbutton";

interface NumberBoxProps {
  number1: string;
  number2: string;
  number3: string;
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

const { Text } = Typography;

const scheduleData = [
  {
    time: "01:00",
    events: [{ type: "IM(H)", crane: "QC1", teus: 40, color: "#D83232" }],
  },
  { time: "02:00", events: [] },
  {
    time: "03:00",
    events: [{ type: "IM(D)", crane: "QC1", teus: 36, color: "#D83232" }],
  },
  { time: "04:00", events: [{ type: "Nắp hầm", color: "#12825F" }] },
  {
    time: "05:00",
    events: [{ type: "IM(H)", crane: "QC2", teus: 58, color: "#128DBA" }],
  },
  // Add more time slots and events as needed
];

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

  return (
    <LayoutContent
      layoutType={6}
      content1={
        <>
          <Image
            style={{ position: "absolute", top: "263px", left: "80px" }}
            width={900}
            src="/assets/image/ship-frame.png"
            alt="Ship Frame"
          />
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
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
                  marginTop: "22px",
                  marginBottom: "22px",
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
                          width: "97px",
                          height: "30px",
                          border: "1px solid black",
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
                          width: "97px",
                          height: "30px",
                          border: "1px solid black",
                        }}
                        key={`div-${rowIndex}-${colIndex}`}
                      >
                        {/* {`div-${5 + rowIndex}-${colIndex}`} */}
                      </div>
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
                        width: "97px",
                        height: "30px",
                        border: "1px solid black",
                      }}
                    >
                      {/* {`div-6-${index + 2}`} */}
                    </div>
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
        <div style={{ padding: "20px", background: "#f0f2f5" }}>
          <Row gutter={[16, 16]}>
            <Col span={4}>
              <Text strong>Time</Text>
            </Col>
            <Col span={20}>
              <Text strong>Events</Text>
            </Col>
          </Row>
          {scheduleData.map((slot, index) => (
            <Row key={index} gutter={[16, 16]} align="middle">
              <Col span={4}>
                <Text>{slot.time}</Text>
              </Col>
              <Col span={20}>
                <Row gutter={[8, 8]}>
                  {slot.events.map((event, eventIndex) => (
                    <Col key={eventIndex} span={6}>
                      <Card
                        style={{
                          backgroundColor: event.color,
                          color: "white",
                          textAlign: "center",
                        }}
                        size="small"
                      >
                        <Text>{event.type}: TEUs</Text>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Col>
            </Row>
          ))}
        </div>
      }
      content4={
        <div style={{ display: "flex" }}>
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
          <div style={{ display: "flex", marginTop: "10px", fontSize: "14px" }}>
            <p style={{ marginRight: "10px", color: "#1CCA93" }}>QC6</p>
            <p style={{ marginRight: "10px", color: "#5DC9EF" }}>QC5</p>
            <p style={{ marginRight: "10px", color: "#128DBA" }}>QC4</p>
            <p style={{ marginRight: "10px", color: "#D83232" }}>QC3</p>
          </div>
        </div>
      }
    />
  );
}

export default CraneAllocation;
