/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { getOutBound } from "@/services/ship-planning/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { FaMousePointer, FaQuestionCircle } from "react-icons/fa";
import { useSelector } from "react-redux";
import BayContainer from "./Bay";
import "./block.scss";
interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}

export default function ContainerDischargePlan() {
  // const mes = useTranslations("HandleNotion");
  const t = useTranslations("ContainerDischargePlan");
  const gridRef = useRef<AgGridReact>(null);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [blockData, setBlockData] = useState<BlockData[]>([]);
  const [onSaveProfile, setOnSaveProfile] = useState(false);

  const select_block = "select_block";
  const [selectedBlock, setSelectedBlock] = useState<BlockData | null>(null);
  // Hàm tạo CSS cho block
  const getBlockStyle = (portCD: string, backColor: string) => ({
    "--backColor": backColor,
    boxShadow:
      selectedBlock?.portCD === portCD
        ? `0 0 5px ${backColor}, 0 0 15px var(--backColor), 0 0 15px var(--backColor), 0 0 15px var(--backColor)`
        : "",
    border: selectedBlock?.portCD === portCD ? "none" : "",
    // "-webkit-box-reflect":
    //   selectedBlock?.id === id && selectedAction === "Profile"
    //     ? "below 1px linear-gradient(transparent, #0005)"
    //     : "",
  });
  const [pod, setPod] = useState<string>("POL");

  const { shipData } = useSelector(selectShipData);
  const fetchDataFilter = async () => {
    try {
      if (!shipData?.shipKey || !shipData?.laneCD) return;
      const responseBlock = await getOutBound(shipData.laneCD);
      setBlockData(responseBlock.data.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  };
  useEffect(() => {
    fetchDataFilter();
  }, [shipData?.shipKey]);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Function to handle block click
  const handleBlockClick = (block: BlockData) => {
    // if (selectedAction === "Profile") {
    setSelectedBlock(block);
    // }
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api?.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  // Block
  const block = (title: string, bgcolor: string, color?: string) => {
    const isSelected = selectedBlock?.portCD === title;
    return (
      <div
        style={{
          width: 90,
          height: 36,
          backgroundColor: bgcolor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "bold",
          color: color || "black",
          border: "1.4px solid black",
        }}
        className={`${select_block}`}
      >
        {title}
        {selectedAction === "Sequence" && isSelected && (
          <>
            <span className="top"></span>
            <span className="left"></span>
            <span className="bottom"></span>
            <span className="right"></span>
          </>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Menu */}
      <Row
        className="menu_feature"
        style={{
          display: "flex",
          backgroundColor: "white",
          padding: "12px",
          borderRadius: "8px",
          margin: 0,
          border: "1px solid #BBBBBB",
          alignItems: "center",
          justifyContent: "space-between",
        }}
        gutter={12}
      >
        <Col className="gutter-row" span={3}>
          <div
            style={{ width: "100%", display: "flex", alignItems: "center" }}
            className=""
          >
            <div
              style={{
                border: `${
                  selectedAction === "Sequence" ? "1px solid #5dc9ef" : ""
                }`,
                borderRadius: 4,
                padding: 3,
              }}
              className="hover-col"
              onClick={() => {
                setSelectedAction("Sequence");
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <svg
                  width="31"
                  height="31"
                  viewBox="0 0 31 31"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  xmlnsXlink="http://www.w3.org/1999/xlink"
                >
                  <rect
                    width="31"
                    height="31"
                    fill="url(#pattern0_3927_8987)"
                  />
                  <defs>
                    <pattern
                      id="pattern0_3927_8987"
                      patternContentUnits="objectBoundingBox"
                      width="1"
                      height="1"
                    >
                      <use
                        xlinkHref="#image0_3927_8987"
                        transform="translate(-0.108696) scale(0.0434783)"
                      />
                    </pattern>
                    <image
                      id="image0_3927_8987"
                      width="28"
                      height="23"
                      xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAXCAYAAAAYyi9XAAAAAXNSR0IArs4c6QAAAIpJREFUSEtj/Pzp438GMoCdPR9Y16GDn0jSzUiqhTCLSLIFSfHgtxDmWLoFKXJQ8nR3wrlfSsuJCmWSgxRkKswikCXIbGJsJMlCXIaDxKnqQ0K+oImF+HxAEwuJiR9i1BAVh4R8QEge2SGjFoJDAzmD44onqmcLuqfSUQtH4xCWukczPjzjUytbAACuRsZxk+G6BQAAAABJRU5ErkJggg=="
                    />
                  </defs>
                </svg>
              </div>
            </div>
            <div
              style={{
                marginLeft: "10px",
                border: `${
                  selectedAction === "Detail" ? "1px solid #5dc9ef" : ""
                }`,
                borderRadius: 4,
                padding: 3,
              }}
              className="hover-col"
              onClick={() => {
                setSelectedAction("Detail");
              }}
            >
              <div style={{ position: "relative" }} className="">
                <div className="">
                  <FaMousePointer size={30} />
                </div>
                <div
                  style={{ position: "absolute", top: -10, right: -5 }}
                  className=""
                >
                  <FaQuestionCircle size={20} color="#5DC9EF" />
                </div>
              </div>
            </div>

            <Cselect
              style={{ width: "20vw", paddingLeft: "10px" }}
              value={pod}
              onChange={(value) => setPod(value)}
              options={[
                {
                  value: "POL",
                  label: "Cảng Xếp",
                },
                {
                  value: "POD",
                  label: "Cảng Dỡ",
                },
                {
                  value: "FPOD",
                  label: "Cảng Đích",
                },
              ]}
              // label={t("Pod")}
            />
          </div>
        </Col>
        <Col className="gutter-row" span={1}>
          <ActionButtons
            style={{ marginBottom: "0px" }}
            hideAdd
            hideDelete
            hideDivider
            onSave={() => {
              setOnSaveProfile(true);
            }}
          />
        </Col>
      </Row>
      {/* Information */}
      <Row className="information" style={{ marginTop: 12 }}>
        <Col style={{ fontSize: "10px " }}>
          {block("Outbound:", "#808080", "white")}
        </Col>
        {blockData.map(({ portCD, backColor }) => (
          <Col
            key={portCD}
            onClick={() => handleBlockClick({ portCD, backColor })}
            className={`hover-effect-col ${
              selectedBlock?.portCD === portCD ? "selected" : ""
            }`}
            style={getBlockStyle(portCD, backColor)}
          >
            {block(portCD, backColor)}
          </Col>
        ))}
      </Row>
      {/* Bay */}
      <div
        style={{
          backgroundColor: "white",
          overflow: "auto",
          borderRadius: 8,
          marginTop: 12,
        }}
        className=""
      >
        <BayContainer
          pod={pod}
          selectedAction={selectedAction}
          blockData={blockData}
          selectedBlock={selectedBlock}
          handeSaveProfile={onSaveProfile} // Truyền xuống component con
          setOnSaveProfile={setOnSaveProfile} // Truyền cả hàm set state xuống
        />
      </div>
    </>
  );
}
