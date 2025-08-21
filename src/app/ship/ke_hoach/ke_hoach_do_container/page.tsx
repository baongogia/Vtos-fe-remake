/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { getOutBound } from "@/services/ship-planning/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row, Button, Space, Input } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  FaMousePointer,
  FaQuestionCircle,
  FaSearchPlus,
  FaSearchMinus,
  FaExpandArrowsAlt,
} from "react-icons/fa";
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
  const contentRef = useRef<HTMLDivElement>(null);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [blockData, setBlockData] = useState<BlockData[]>([]);
  const [onSaveProfile, setOnSaveProfile] = useState(false);

  // Zoom functionality
  const [zoomLevel, setZoomLevel] = useState(1);
  const minZoomLevel = 0.3;
  const maxZoomLevel = 2;
  const [zoomInputValue, setZoomInputValue] = useState("100");
  const [isEditingZoom, setIsEditingZoom] = useState(false);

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

  // Update zoom input value when zoom level changes
  useEffect(() => {
    if (!isEditingZoom) {
      setZoomInputValue(Math.round(zoomLevel * 100).toString());
    }
  }, [zoomLevel, isEditingZoom]);

  // Zoom functions
  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(prev + 0.1, maxZoomLevel));
  }, [maxZoomLevel]);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => Math.max(prev - 0.1, minZoomLevel));
  }, [minZoomLevel]);

  const handleZoomReset = useCallback(() => {
    setZoomLevel(1);
    // Reset scroll position when zooming to 100%
    if (contentRef.current) {
      contentRef.current.scrollTo(0, 0);
    }
  }, []);

  // Handle direct zoom input
  const handleZoomInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setZoomInputValue(value);
    },
    []
  );

  const handleZoomInputBlur = useCallback(() => {
    setIsEditingZoom(false);
    const numericValue = parseFloat(zoomInputValue);
    if (
      !isNaN(numericValue) &&
      numericValue >= minZoomLevel * 100 &&
      numericValue <= maxZoomLevel * 100
    ) {
      setZoomLevel(numericValue / 100);
    } else {
      // Reset to current zoom level if invalid
      setZoomInputValue(Math.round(zoomLevel * 100).toString());
    }
  }, [zoomInputValue, zoomLevel, minZoomLevel, maxZoomLevel]);

  const handleZoomInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.currentTarget.blur();
      }
    },
    []
  );

  const handleZoomInputClick = useCallback(() => {
    setIsEditingZoom(true);
  }, []);

  // Handle wheel zoom on content
  const handleWheelZoom = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setZoomLevel((prev) =>
          Math.min(Math.max(prev + delta, minZoomLevel), maxZoomLevel)
        );
      }
    },
    [minZoomLevel, maxZoomLevel]
  );

  // Handle keyboard shortcuts for zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "=":
          case "+":
            e.preventDefault();
            handleZoomIn();
            break;
          case "-":
          case "_":
            e.preventDefault();
            handleZoomOut();
            break;
          case "0":
            e.preventDefault();
            handleZoomReset();
            break;
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleZoomIn, handleZoomOut, handleZoomReset]);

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
        }}
        gutter={12}
      >
        <Col className="gutter-row" span={2}>
          <div style={{ width: "100%", display: "flex", alignItems: "center" }}>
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
          </div>
        </Col>
        <Col span={5}>
          <Cselect
            style={{ width: "100%", height: 40 }}
            value={pod}
            onChange={(value) => setPod(value)}
            options={[
              {
                value: "POL",
                label: t("POL"),
              },
              {
                value: "POD",
                label: t("POD"),
              },
              {
                value: "FPOD",
                label: t("FPOD"),
              },
            ]}
          />
        </Col>
        {/* Zoom Controls */}
        <Col span={5}>
          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "center",
            }}
          >
            <Space>
              <Button
                size="large"
                icon={<FaSearchMinus />}
                onClick={handleZoomOut}
                disabled={zoomLevel <= minZoomLevel}
                title="Zoom Out (Ctrl + -)"
              />
              <Button
                size="large"
                icon={<FaExpandArrowsAlt />}
                onClick={handleZoomReset}
                title="Reset Zoom (Ctrl + 0)"
              />
              <Button
                size="large"
                icon={<FaSearchPlus />}
                onClick={handleZoomIn}
                disabled={zoomLevel >= maxZoomLevel}
                title="Zoom In (Ctrl + +)"
              />
            </Space>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #BBBBBB",
                height: 40,
                overflow: "hidden",
                padding: "0 12px",
                color: "#666",
                fontWeight: 600,
                fontSize: "12px",
                borderRadius: 8,
              }}
            >
              <span>Zoom: </span>
              <Input
                className="zoom-input"
                value={zoomInputValue}
                onChange={handleZoomInputChange}
                onBlur={handleZoomInputBlur}
                onKeyDown={handleZoomInputKeyDown}
                onClick={handleZoomInputClick}
                suffix="%"
                placeholder="100"
                onWheel={(e) => {
                  e.preventDefault();
                  const delta = e.deltaY > 0 ? -0.1 : 0.1;
                  setZoomLevel((prev) =>
                    Math.min(Math.max(prev + delta, minZoomLevel), maxZoomLevel)
                  );
                }}
              />
            </div>
          </div>
        </Col>
        <Col style={{ display: "flex", justifyContent: "flex-end" }} span={12}>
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
        ref={contentRef}
        style={{
          backgroundColor: "white",
          overflow: "auto",
          borderRadius: 8,
          marginTop: 12,
          height: "calc(100vh - 300px)", // Set a fixed height for proper scrolling
          position: "relative",
          border: "1px solid #e8e8e8",
        }}
        onWheel={handleWheelZoom}
      >
        <div
          style={{
            transform: `scale(${zoomLevel})`,
            transformOrigin: "top left",
            transition: "transform 0.1s ease-out",
            width: "fit-content",
            minWidth: "100%",
            padding: "20px",
          }}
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
      </div>
    </>
  );
}
