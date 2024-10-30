/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import LayoutContent from "@/components/layoutContent";
import { Col, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import Image from "next/image";
import { useEffect, useState } from "react";
import { PiRectangleDashedDuotone } from "react-icons/pi";
import { TbLockOff } from "react-icons/tb";
import "./index.scss";
function ShipDesign() {
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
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

  const [selectedBay, setSelectedBay] = useState<string>(dataBay[0].bay);
  const [hamTier, setHamTier] = useState<number | null>(dataBay[0].hamTier);
  const [soKhoang, setSoKhoang] = useState<number | null>(dataBay[0].soKhoang);
  const [isDragging, setIsDragging] = useState(false); // Trạng thái kéo chuột
  const [selectedDivs, setSelectedDivs] = useState<Set<string>>(new Set()); // Để lưu các vị trí đã chọn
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
  const handleChange = (checkedValues: string[]) => {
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
    setDataBay((prevDataBay) => [
      ...prevDataBay,
      {
        bay: `${(prevDataBay.length + 1).toString().padStart(2, "0")}`,
        hamTier: 2,
        soKhoang: 2,
      },
    ]);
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
      if (newState) setIsBlock(false); // Tắt isBlock nếu isChoose bật
      return newState;
    });
  };

  const handleBlock = () => {
    setIsBlock((prev) => {
      const newState = !prev;
      if (newState) setIsChoose(false); // Tắt isChoose nếu isBlock bật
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
    if (selectedBay) {
      // Convert Set to array for JSON.stringify
      localStorage.setItem(
        `bay-${selectedBay}`,
        JSON.stringify(Array.from(selectedDivs))
      );
      console.log(`Saved data for bay ${selectedBay}`);
    }
  };

  const handleBayClick = (bayItem: any) => {
    setSelectedBay(bayItem.bay);
    setHamTier(bayItem.hamTier);
    setSoKhoang(bayItem.soKhoang);
    setDataHam((prevDataHam) => ({
      ...prevDataHam,
      tierHam: bayItem.hamTier,
    }));

    // Load selected divs from localStorage
    const savedPositions = localStorage.getItem(`bay-${bayItem.bay}`);
    if (savedPositions) {
      setSelectedDivs(new Set(JSON.parse(savedPositions)));
    } else {
      setSelectedDivs(new Set()); // Reset if no data saved
    }
  };

  useEffect(() => {
    if (selectedBay) {
      const savedPositions = localStorage.getItem(`bay-${selectedBay}`);
      if (savedPositions) {
        setSelectedDivs(new Set(JSON.parse(savedPositions)));
      }
    }
  }, [selectedBay]);
  const handleDivToggle = (key: string) => {
    setSelectedDivs((prevSelectedDivs) => {
      const newSelectedDivs = new Set(prevSelectedDivs);
      if (newSelectedDivs.has(key)) {
        newSelectedDivs.delete(key);
      } else {
        newSelectedDivs.add(key);
      }
      return newSelectedDivs;
    });
  };

  const handleMouseDown = (key: string) => {
    if (isChoose) {
      // Chỉ tô màu khi isChoose là true
      setIsDragging(true);
      handleDivToggle(key); // Bắt đầu tô màu từ ô đầu tiên
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false); // Ngừng tô màu khi thả chuột
  };

  const handleMouseEnter = (key: string) => {
    if (isDragging && isChoose) {
      // Chỉ tô màu khi đang kéo và isChoose là true
      handleDivToggle(key);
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

  return (
    <>
      <LayoutContent
        layoutType={5}
        content1={
          <>
            <h3>Thiết kế</h3>
            <hr />
            <div className="option-coppy-feature">
              <div onClick={handleChoose} className={isChoose ? "active" : ""}>
                <PiRectangleDashedDuotone size={40} />
              </div>
              <div onClick={handleBlock} className={isBlock ? "active" : ""}>
                <TbLockOff size={35} />
              </div>
            </div>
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
                      value={bayItem.bay}
                      readOnly
                      onClick={() => handleBayClick(bayItem)}
                    />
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
                  value={hamTier !== null ? hamTier.toString() : ""}
                  style={{ width: "105px" }}
                  onChange={(e) => handleInputChange(e, "hamTier")}
                  onKeyDown={(e) => handleInputKeyDown(e, "hamTier")}
                />
                <CInputLabel
                  label="Số khoang"
                  value={soKhoang !== null ? soKhoang.toString() : ""}
                  style={{ width: "105px" }}
                  onChange={(e) => handleInputChange(e, "soKhoang")}
                  onKeyDown={(e) => handleInputKeyDown(e, "soKhoang")}
                />
              </div>
            </div>

            <div className="#2">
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

            <div style={{ textAlign: "right", marginTop: "20px" }}>
              <Cbutton origin={{ bgcolor: "green" }} onClick={handleSave}>
                Lưu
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
                    placeholder={`${rowIndex + 1}`}
                    className="row-input"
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
                            // onClick={() =>
                            //   handleDivClick(tierIndex, rowIndex, "boong")
                            // }
                            onMouseDown={() => handleMouseDown(key)}
                            onMouseEnter={() => handleMouseEnter(key)}
                            className={`item1 ${
                              selectedDivs.has(key) ? "selected" : ""
                            }`}
                          ></div>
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
                      placeholder={`${tierIndex + 1}`}
                      className="tier-input"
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
                          selectedDivs.has(key) ? "selected" : ""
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
                                  selectedDivs.has(key) ? "selected" : ""
                                }`}
                              ></div>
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
                        placeholder={`${tierIndex + 1}`}
                        className="tier-input"
                      />
                    )
                  )}
                </div>
              </div>
              <div>
                {Array.from({ length: data.row }).map((_, rowIndex) => (
                  <input
                    key={rowIndex}
                    type="text"
                    placeholder={`${rowIndex + 1}`}
                    className="row-input-ham"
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
