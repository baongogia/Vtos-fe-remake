/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import {
  selectContainer20,
  selectContainer40,
} from "@/lib/store/slices/bayDataGCSlice";
import { setDetails } from "@/lib/store/slices/cntrDetailsSlice";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import {
  getAreaFilter,
  getBayByBlock,
  getBlockByPOD,
  getDestinationPod,
  getDestinationPodByShipCD,
  getOutBound,
} from "@/services/ship-planning/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Input, Popover, Row, Space, Tooltip } from "antd";
import { useForm } from "antd/lib/form/Form";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Draggable from "react-draggable";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import {
  FaExpandArrowsAlt,
  FaLock,
  FaMousePointer,
  FaQuestionCircle,
  FaRegSnowflake,
  FaSearchMinus,
  FaSearchPlus,
} from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import { PiBookOpenTextLight } from "react-icons/pi";
import { useDispatch, useSelector } from "react-redux";
import BayContainer, { SavedDataGC } from "./Bay";
import "./block.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}
interface FormValues {
  shipKey: string;
  pod: string;
  block: string;
  bay: string;
  area: string;
  cPosition: string;
  isoSztp: string;
}

export default function ContainerLoadingPlan() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ContainerLoadingPlan");
  const isActionRef = useRef("");
  const dispatch = useDispatch();
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const gridRef = useRef<AgGridReact>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [form] = useForm();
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
  const [weight, setWeight] = useState<number>();

  const { shipData } = useSelector(selectShipData);
  const [destinationPod, setDestinationPod] = useState<any[]>([]);
  const [blockDataFilter, setBlockDataFilter] = useState<any[]>([]);
  const [bayDataFilter, setBayDataFilter] = useState<any[]>([]);
  const [podValue, setPodValue] = useState<string | null>(null);
  const [blockalue, setBlockalue] = useState<string | null>(null);
  const [areaData, setAreaData] = useState<any[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  // Zoom functionality
  const [zoomLevel, setZoomLevel] = useState(1);
  const minZoomLevel = 0.3;
  const maxZoomLevel = 2;
  const [zoomInputValue, setZoomInputValue] = useState("100");
  const [isEditingZoom, setIsEditingZoom] = useState(false);
  const fetchDataFilter = async () => {
    try {
      if (!shipData?.shipKey || !shipData?.laneCD) return;
      const responseBlock = await getOutBound(shipData.laneCD);
      const response = await getDestinationPod(shipData.shipKey);
      const res = await getAreaFilter();
      setBlockData(responseBlock.data.data);
      setAreaData(res.data);
      setDestinationPod(response.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  };
  const fetchBlock = async () => {
    try {
      if (
        !shipData?.shipKey ||
        !shipData?.shipCD ||
        !shipData?.shipYear ||
        !shipData?.shipVoy ||
        !podValue
      )
        return;
      const response = await getBlockByPOD(
        shipData.shipKey,
        shipData.shipCD,
        shipData.shipYear,
        shipData.shipVoy,
        podValue || ""
      );
      setBlockDataFilter(response.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  };
  const fetchBay = async () => {
    try {
      if (
        !shipData?.shipKey ||
        !shipData?.shipCD ||
        !shipData?.shipYear ||
        !shipData?.shipVoy ||
        !blockalue ||
        !podValue
      )
        return;
      const response = await getBayByBlock(
        shipData.shipKey,
        shipData.shipCD,
        shipData.shipYear,
        shipData.shipVoy,
        blockalue || "",
        podValue || ""
      );
      setBayDataFilter(response.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  };
  useEffect(() => {
    fetchBay();
  }, [podValue, blockalue]);
  useEffect(() => {
    fetchBlock();
  }, [podValue]);
  useEffect(() => {
    fetchDataFilter();
  }, [shipData?.shipKey]);
  const fetchListDataCntr = useCallback(
    async (
      shipKey: string,
      pod: string,
      area: string,
      block: string,
      bay: string,
      cPosition: string,
      isoSztp: string
    ) => {
      if (!shipKey) return;
      if (!pod) {
        showWarning(t("pod")); // Vui lòng chọn POD
        return;
      }

      try {
        const searchFilter: any = [];
        if (shipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKey,
          });
        if (area)
          searchFilter.push({
            key: "cArea",
            type: FilterOperationType.IContains,
            value: area,
          });
        if (block)
          searchFilter.push({
            key: "cBlock",
            type: FilterOperationType.IContains,
            value: block,
          });
        if (bay)
          searchFilter.push({
            key: "cBay",
            type: FilterOperationType.IContains,
            value: bay,
          });
        const res = await getDestinationPodByShipCD(isoSztp, pod, searchFilter);
        const allData = res.data.data;
        setRowData(allData);
        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
      } catch (error: any) {
        showError(error.response?.data || "Failed to fetch dataaa");
      }
    },
    [mes]
  );

  const handleQuery = (value: FormValues) => {
    isActionRef.current = "";
    form.setFieldsValue({ shipKey: shipData?.shipKey });
    let isoSztp;
    if (activeButton === "All") {
      isoSztp = null;
    } else if (activeButton === "20'") {
      isoSztp = "20";
    } else if (activeButton === "20H") {
      isoSztp = "20HC";
    } else if (activeButton === "40'") {
      isoSztp = "40";
    } else if (activeButton === "40H") {
      isoSztp = "40HC";
    } else if (activeButton === "45'") {
      isoSztp = "45";
    }
    fetchListDataCntr(
      shipData?.shipKey || "",
      value.pod,
      value.area,
      value.block,
      value.bay,
      value.cPosition,
      isoSztp || ""
    );
  };
  // Function to handle block click
  const handleBlockClick = (block: BlockData) => {
    // if (selectedAction === "Profile") {
    setSelectedBlock(block);
    // }
  };
  // Book modal
  const bookModal = (
    <div style={{ width: 300, padding: "10px" }}>
      <Row gutter={[12, 12]}>
        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("Detail");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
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
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": V"}
            </span>
          </div>
        </Col>
        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("Assign");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <FaLock size={30} />
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": K"}
            </span>
          </div>
        </Col>
        <Col
          className="hover-col"
          span={12}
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
              <rect width="31" height="31" fill="url(#pattern0_3927_8987)" />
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

            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": S"}
            </span>
          </div>
        </Col>
        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("DG");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 30,
                height: 30,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "2.5px solid black",
                fontWeight: "bold",
              }}
              className=""
            >
              DG
            </div>
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": D"}
            </span>
          </div>
        </Col>

        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("45");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 30,
                height: 30,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "2.5px solid black",
                fontWeight: "bold",
              }}
              className=""
            >
              45
            </div>
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": F"}
            </span>
          </div>
        </Col>
        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("Profile");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <svg
              width="33"
              height="27"
              viewBox="0 0 33 27"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
            >
              <rect width="32.4" height="27" fill="url(#pattern0_2571_86087)" />
              <defs>
                <pattern
                  id="pattern0_2571_86087"
                  patternContentUnits="objectBoundingBox"
                  width="1"
                  height="1"
                >
                  <use
                    xlinkHref="#image0_2571_86087"
                    transform="scale(0.0416667 0.05)"
                  />
                </pattern>
                <image
                  id="image0_2571_86087"
                  width="24"
                  height="20"
                  xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAUCAYAAACXtf2DAAAAAXNSR0IArs4c6QAAAJpJREFUSEu9lVESgCAIROH+h6ahCQfJQETzO/fByhISEUHyIALM3sIMgIXlbAVo4WSzEHZQEediQoBUbEFbLdK2CGgZgEVP7FC+LDoKYPGFWHSDZTW6Do4CqtbYfIgTrYPjgDsUv7yB7nV22NWd+JEzgEG8XUDaJgPgZRsGLQVRgJH457KTiQpD9wDkNzH63t2ms6PrFVIGRF1ebzebyQfg8qsAAAAASUVORK5CYII="
                />
              </defs>
            </svg>

            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": A"}
            </span>
          </div>
        </Col>
        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("RF");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <FaRegSnowflake size={30} />
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": R"}
            </span>
          </div>
        </Col>
        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("RemoveS");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <svg
              width="25"
              height="25"
              viewBox="0 0 25 25"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
            >
              <rect width="25" height="25" fill="url(#pattern0_2571_86091)" />
              <defs>
                <pattern
                  id="pattern0_2571_86091"
                  patternContentUnits="objectBoundingBox"
                  width="1"
                  height="1"
                >
                  <use xlinkHref="#image0_2571_86091" transform="scale(0.05)" />
                </pattern>
                <image
                  id="image0_2571_86091"
                  width="20"
                  height="20"
                  xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAH+UExURfH3/+bx/93s/tXo/tDm/t/v/////+/2/93t/87l/rve/+Hx/+by/+nd8vWMvPaCtvaDt+TA4tXq/7bb/7nd/+jh9fKfyfOWw/OXxOLJ59Xp/7bc/7Ta/+Hw//7//+fo+e2/3u652u662+DZ8dLn/sHg/7/f/8Ph/+v1/+rX7vhzrfpnpfpopvpppuW12tTq/9Tn/ufy/ubu/ena8OrV7erX7d/l+dbp//lwqvpkovpko/tlo+az2bzV7aC6z9jf5efq+uzI5O3C4O3D4ODc9NXp/tjq/8Pb8kiAoDVniUJjhNvh6Onf8/SMvfWNvuPF5M/j+b/U7MHV7ZW10DFsjqG4zDpaepuquebo6uPm6fP09uPF5dfs/5GsyCxSeSVNdBlEbClIaBcwSSM5UC5CWC1BV4WQnezH4+3B3+Dc89jr/32auA85YhI7ZRM8ZRQ9ZhEyUw8nPw4mPgojO2Nygvlvqvtjovtko+az2JWvzCpSeBVCahVCaxM4WhErRhArRiU8U4yXo+bv/ujk9ujh9Oji9d7o+9Tm/ZG0zxtcgBhafhlbfhZMchQ7YhQ7YxI6YpKktfv7+52/2RxggxlcfxdPdRQ8ZBQ8ZRM8Zp+xwhdQdRZMcxIzVRIzU56wwRZNcxZIbxIxUBEwThEwT5y+2BI8ZaTE3SFjhRY/aKq5yHwxGegAAAABYktHRAZhZrh9AAAAB3RJTUUH6AUbAjQk/Zav6QAAARtJREFUGNNjYGAEAyZmFlY2GGBghwhyMHNycSMEeXj5+PkFBIU4hUW4EYKiYuLiEpJSnNIyIrJyMO3yCoqKSspSKqpqauoaMJWaWto6unr6zEBgYAhTaWRsYmJqBhJjNkeotLC0srYBqTS3tbOHqnRwdHJydnFlNndz9/D08oao9BH39fXzFwoIDAoOCQ0Lj4iMgglGx8TGxcUnJCYlp6SmgbSnZzg5ZWZl5+Tm5RcUFhYVl4AsKi2zLK+Iqayqrq6praurb2gEqmxqbmlpbWNu7+js6u7p7eufMBEUIDxAwMGcNWnylClTp02fMRMeSkzMbpMmz5o9dc7cvHmogvMXTF24CJvgYlTBJRDBpUBBeHS4LVsOFlyxkg0AUlVV2qS963gAAAAldEVYdGRhdGU6Y3JlYXRlADIwMjQtMDUtMjdUMDI6NTI6MjUrMDA6MDBCkfEUAAAAJXRFWHRkYXRlOm1vZGlmeQAyMDI0LTA1LTI3VDAyOjUyOjI1KzAwOjAwM8xJqAAAACh0RVh0ZGF0ZTp0aW1lc3RhbXAAMjAyNC0wNS0yN1QwMjo1MjozNiswMDowMJmbcnQAAAAASUVORK5CYII="
                />
              </defs>
            </svg>

            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": X"}
            </span>
          </div>
        </Col>
        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("HI");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 30,
                height: 30,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "2.5px solid black",
                fontWeight: "bold",
              }}
              className=""
            >
              HI
            </div>
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": H"}
            </span>
          </div>
        </Col>
        <Col
          className="hover-col"
          span={12}
          onClick={() => {
            setSelectedAction("HC");
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 30,
                height: 30,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "2.5px solid black",
                fontWeight: "bold",
              }}
              className=""
            >
              HC
            </div>
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": T"}
            </span>
          </div>
        </Col>
      </Row>
    </div>
  );
  // Popover
  const togglePopover = () => {
    setIsBookModalOpen(!isBookModalOpen);
  };

  //hiện thị các action
  const selectActionElement = (value: string | null) => {
    if (!value) return null;

    switch (value) {
      case "Profile":
        return (
          <Tooltip placement="bottomLeft" title="Profile">
            <svg
              width="33"
              height="27"
              viewBox="0 0 33 27"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
            >
              <rect width="32.4" height="27" fill="url(#pattern0_2571_86087)" />
              <defs>
                <pattern
                  id="pattern0_2571_86087"
                  patternContentUnits="objectBoundingBox"
                  width="1"
                  height="1"
                >
                  <use
                    xlinkHref="#image0_2571_86087"
                    transform="scale(0.0416667 0.05)"
                  />
                </pattern>
                <image
                  id="image0_2571_86087"
                  width="24"
                  height="20"
                  xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAUCAYAAACXtf2DAAAAAXNSR0IArs4c6QAAAJpJREFUSEu9lVESgCAIROH+h6ahCQfJQETzO/fByhISEUHyIALM3sIMgIXlbAVo4WSzEHZQEediQoBUbEFbLdK2CGgZgEVP7FC+LDoKYPGFWHSDZTW6Do4CqtbYfIgTrYPjgDsUv7yB7nV22NWd+JEzgEG8XUDaJgPgZRsGLQVRgJH457KTiQpD9wDkNzH63t2ms6PrFVIGRF1ebzebyQfg8qsAAAAASUVORK5CYII="
                />
              </defs>
            </svg>
          </Tooltip>
        );
      case "Sequence":
        return (
          <Tooltip placement="bottomLeft" title="Sequence">
            <svg
              width="31"
              height="31"
              viewBox="0 0 31 31"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
            >
              <rect width="31" height="31" fill="url(#pattern0_3927_8987)" />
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
          </Tooltip>
        );
      case "Detail":
        return (
          <Tooltip placement="bottomLeft" title="Detail">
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
          </Tooltip>
        );
      case "Weight":
        return (
          <Tooltip placement="bottomLeft" title="Weight">
            <Image
              src="/assets/image/weight.png"
              alt="En"
              width={25}
              height={25}
            />
          </Tooltip>
        );
      case "RemoveS":
        return (
          <Tooltip placement="bottomLeft" title="RemoveS">
            <svg
              width="25"
              height="25"
              viewBox="0 0 25 25"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
            >
              <rect width="25" height="25" fill="url(#pattern0_2571_86091)" />
              <defs>
                <pattern
                  id="pattern0_2571_86091"
                  patternContentUnits="objectBoundingBox"
                  width="1"
                  height="1"
                >
                  <use xlinkHref="#image0_2571_86091" transform="scale(0.05)" />
                </pattern>
                <image
                  id="image0_2571_86091"
                  width="20"
                  height="20"
                  xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAMAAAC6V+0/AAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAH+UExURfH3/+bx/93s/tXo/tDm/t/v/////+/2/93t/87l/rve/+Hx/+by/+nd8vWMvPaCtvaDt+TA4tXq/7bb/7nd/+jh9fKfyfOWw/OXxOLJ59Xp/7bc/7Ta/+Hw//7//+fo+e2/3u652u662+DZ8dLn/sHg/7/f/8Ph/+v1/+rX7vhzrfpnpfpopvpppuW12tTq/9Tn/ufy/ubu/ena8OrV7erX7d/l+dbp//lwqvpkovpko/tlo+az2bzV7aC6z9jf5efq+uzI5O3C4O3D4ODc9NXp/tjq/8Pb8kiAoDVniUJjhNvh6Onf8/SMvfWNvuPF5M/j+b/U7MHV7ZW10DFsjqG4zDpaepuquebo6uPm6fP09uPF5dfs/5GsyCxSeSVNdBlEbClIaBcwSSM5UC5CWC1BV4WQnezH4+3B3+Dc89jr/32auA85YhI7ZRM8ZRQ9ZhEyUw8nPw4mPgojO2Nygvlvqvtjovtko+az2JWvzCpSeBVCahVCaxM4WhErRhArRiU8U4yXo+bv/ujk9ujh9Oji9d7o+9Tm/ZG0zxtcgBhafhlbfhZMchQ7YhQ7YxI6YpKktfv7+52/2RxggxlcfxdPdRQ8ZBQ8ZRM8Zp+xwhdQdRZMcxIzVRIzU56wwRZNcxZIbxIxUBEwThEwT5y+2BI8ZaTE3SFjhRY/aKq5yHwxGegAAAABYktHRAZhZrh9AAAAB3RJTUUH6AUbAjQk/Zav6QAAARtJREFUGNNjYGAEAyZmFlY2GGBghwhyMHNycSMEeXj5+PkFBIU4hUW4EYKiYuLiEpJSnNIyIrJyMO3yCoqKSspSKqpqauoaMJWaWto6unr6zEBgYAhTaWRsYmJqBhJjNkeotLC0srYBqTS3tbOHqnRwdHJydnFlNndz9/D08oao9BH39fXzFwoIDAoOCQ0Lj4iMgglGx8TGxcUnJCYlp6SmgbSnZzg5ZWZl5+Tm5RcUFhYVl4AsKi2zLK+Iqayqrq6praurb2gEqmxqbmlpbWNu7+js6u7p7eufMBEUIDxAwMGcNWnylClTp02fMRMeSkzMbpMmz5o9dc7cvHmogvMXTF24CJvgYlTBJRDBpUBBeHS4LVsOFlyxkg0AUlVV2qS963gAAAAldEVYdGRhdGU6Y3JlYXRlADIwMjQtMDUtMjdUMDI6NTI6MjUrMDA6MDBCkfEUAAAAJXRFWHRkYXRlOm1vZGlmeQAyMDI0LTA1LTI3VDAyOjUyOjI1KzAwOjAwM8xJqAAAACh0RVh0ZGF0ZTp0aW1lc3RhbXAAMjAyNC0wNS0yN1QwMjo1MjozNiswMDowMJmbcnQAAAAASUVORK5CYII="
                />
              </defs>
            </svg>
          </Tooltip>
        );
      case "Assign":
        return (
          <Tooltip placement="bottomLeft" title="Assign">
            <FaLock size={30} />
          </Tooltip>
        );
      case "DG":
        return (
          <Tooltip placement="bottomLeft" title="Dangerous">
            <div
              style={{
                width: 30,
                height: 30,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "2.5px solid black",
                fontWeight: "bold",
              }}
              className=""
            >
              DG
            </div>
          </Tooltip>
        );
      case "HI":
        return (
          <Tooltip placement="bottomLeft" title="High">
            <div
              style={{
                width: 30,
                height: 30,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "2.5px solid black",
                fontWeight: "bold",
              }}
              className=""
            >
              HI
            </div>
          </Tooltip>
        );
      case "HC":
        return (
          <Tooltip placement="bottomLeft" title="High">
            <div
              style={{
                width: 30,
                height: 30,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "2.5px solid black",
                fontWeight: "bold",
              }}
              className=""
            >
              HC
            </div>
          </Tooltip>
        );
      case "45":
        return (
          <Tooltip placement="bottomLeft" title="Container 45">
            <div
              style={{
                width: 30,
                height: 30,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "2.5px solid black",
                fontWeight: "bold",
              }}
              className=""
            >
              45
            </div>
          </Tooltip>
        );
      case "RF":
        return (
          <Tooltip placement="bottomLeft" title="REEFER">
            <FaRegSnowflake size={30} />
          </Tooltip>
        );
      default:
        return <span>No matching action</span>;
    }
  };

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      switch (event.key.toUpperCase()) {
        case "A":
          setSelectedAction((prev) => (prev === "Profile" ? null : "Profile"));
          break;
        case "S":
          setSelectedAction((prev) =>
            prev === "Sequence" ? null : "Sequence"
          );
          break;
        case "V":
          setSelectedAction((prev) => (prev === "Detail" ? null : "Detail"));
          break;
        case "X":
          setSelectedAction((prev) => (prev === "RemoveS" ? null : "RemoveS"));
          break;
        case "K":
          setSelectedAction((prev) => (prev === "Assign" ? null : "Assign"));
          break;
        case "D":
          setSelectedAction((prev) => (prev === "DG" ? null : "DG"));
          break;
        case "H":
          setSelectedAction((prev) => (prev === "HI" ? null : "HI"));
          break;
        case "F":
          setSelectedAction((prev) => (prev === "45" ? null : "45"));
          break;
        case "R":
          setSelectedAction((prev) => (prev === "RF" ? null : "RF"));
          break;
        case "T":
          setSelectedAction((prev) => (prev === "HC" ? null : "HC"));
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  const toggleModal = () => {
    if (isModalOpen) {
      // Trigger slide-out animation
      setIsAnimating(true);
      // Wait for animation to complete before closing modal
      setTimeout(() => {
        setIsAnimating(false);
        setIsModalOpen(false);
      }, 500); // Match this duration with slideOut animation duration (0.5s)
    } else {
      // Open modal immediately
      setIsModalOpen(true);
    }
  };
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);

  dispatch(setDetails(rowData));
  const [rowSelected, setRowSelected] = useState();
  const onSelectionChanged = useCallback(() => {
    // Lấy các dòng đã được chọn
    const selectedNodes: any = gridRef.current?.api.getSelectedNodes();

    // Lọc ra các dòng hợp lệ, tức là không có giá trị trong cột 'position'
    const validSelectedNodes = selectedNodes.filter(
      (node: any) => !node.data.vPos
    );
    // Nếu có dòng bị bỏ chọn vì có giá trị trong 'position', hiển thị thông báo toast
    selectedNodes.forEach((node: any) => {
      if (node.data.vPos) {
        // Hiển thị thông báo toast nếu dòng có giá trị trong 'position'
        showWarning(t("containerAssigned"));

        // Bỏ chọn dòng này
        node.setSelected(false);
      }
    });
    // Cập nhật trạng thái với dữ liệu đã lọc (chỉ các dòng không có giá trị trong 'position')
    const selectedData = validSelectedNodes.map((node: any) => node.data);

    // Cập nhật số lượng dòng được chọn (sau khi bỏ chọn các dòng có giá trị 'position')
    setRowSelected(selectedData);
  }, []);

  // const gridOptions = {
  //   rowSelection: "multiple", // Cho phép chọn nhiều dòng
  //   isRowSelectable: (node: any) => {
  //     // Nếu có giá trị trong cột 'position', không cho phép chọn dòng
  //     return !node.data.position;
  //   },
  // };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
        key: "containerNumber",
      },
      {
        field: "vPos",
        headerName: t("position"),
        editable: false,
        key: "vPos",
      },
      {
        field: "oprCD",
        headerName: t("operator"),
        editable: false,
        key: "operator",
      },
      {
        field: "isoSztp",
        headerName: t("isoSize"),
        editable: false,
        key: "isoSize",
      },
      { field: "status", headerName: t("fe"), editable: false, key: "fe" },
      {
        field: "deliveryMode",
        headerName: t("handlingInstructions"),
        editable: false,
        key: "handlingInstructions",
      },
      {
        field: "cmdWeight",
        headerName: t("weight"),
        editable: false,
        key: "weightGroup",
      },
      {
        field: "cWeight",
        headerName: t("weightGroup"),
        editable: false,
        key: "weightGroup",
      },
      {
        field: "cargoType",
        headerName: t("cargoType"),
        editable: false,
        key: "cargoType",
      },
      {
        field: "temperature",
        headerName: t("temperature"),
        editable: false,
        key: "temperature",
      },
      {
        field: "class",
        headerName: t("classCode"),
        editable: false,
        key: "class",
      },
      { field: "unno", headerName: t("unno"), editable: false, key: "unno" },
      {
        field: "cPosition",
        headerName: t("yardPosition"),
        editable: false,
        key: "cPosition",
      },
      {
        field: "cBlock",
        headerName: t("block"),
        editable: false,
        key: "block",
      },
      { field: "cBay", headerName: t("bay"), editable: false, key: "bay" },
      { field: "cRow", headerName: t("row"), editable: false, key: "row" },
      { field: "cTier", headerName: t("tier"), editable: false, key: "tier" },
      { field: "cArea", headerName: t("area"), editable: false, key: "area" },
      { field: "note", headerName: t("notes"), editable: false, key: "notes" },
    ],
    [t]
  );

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
        {(selectedAction === "Profile" ||
          selectedAction === "RF" ||
          selectedAction === "DG" ||
          selectedAction === "45" ||
          selectedAction === "Weight" ||
          selectedAction === "HC") &&
          isSelected && (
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
  // Select
  const select = (title: string) => {
    const isActive = activeButton === title;
    const handleClick = () => {
      setActiveButton(isActive ? null : title);
    };

    return (
      <Col span={4}>
        <div
          style={{
            textAlign: "center",
            borderColor: isActive ? "#D83232" : "",
            color: isActive ? "#D83232" : "",
            backgroundColor: isActive ? "#F5F5F5" : "",
          }}
          className={`selectBlock ${isActive ? "active" : ""}`}
          onClick={handleClick}
        >
          {title}
        </div>
      </Col>
    );
  };
  // Sử dụng selector để truy cập dữ liệu từ Redux
  const getContainer20 = useSelector(selectContainer20) as SavedDataGC[];
  const getContainer40 = useSelector(selectContainer40) as SavedDataGC[];
  // Hàm đếm số lượng container theo PODischarge
  const countContainers = (data: SavedDataGC[]) => {
    return data.reduce((acc: Record<string, number>, curr) => {
      acc[curr.poDischarge] = (acc[curr.poDischarge] || 0) + 1;
      return acc;
    }, {});
  };
  // Đếm số lượng container trong container20 và container40
  const count20 = countContainers(getContainer20);
  const count40 = countContainers(getContainer40);
  // Tạo kết quả kết hợp
  const combinedPOD = Object.keys({ ...count20, ...count40 }).map((port) => {
    const count20Port = count20[port] || 0;
    const count40Port = count40[port] || 0;
    return `${port}: ${count20Port}/${count40Port}`;
  });
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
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
        <Col className="gutter-row" span={3}>
          <div style={{ width: "100%", display: "flex", alignItems: "center" }}>
            <div
              style={{
                border: `${
                  selectedAction === "Weight" ? "1px solid #5dc9ef" : ""
                }`,
                borderRadius: 4,
                padding: 3,
              }}
              className="hover-col"
              onClick={() => {
                setSelectedAction("Weight");
              }}
            >
              <Image
                src="/assets/image/weight.png"
                alt="En"
                width={25}
                height={25}
              />
            </div>

            <Cselect
              style={{ width: "155px", height: 40 }}
              value={weight}
              onChange={(value) => setWeight(value)}
              options={[
                {
                  value: 10,
                  label: "10",
                },
                {
                  value: 20,
                  label: "20",
                },
                {
                  value: 30,
                  label: "30",
                },
                {
                  value: 40,
                  label: "40",
                },
                {
                  value: 50,
                  label: "50",
                },
              ]}
              label={t("weight")}
            />
          </div>
        </Col>
        <Col span={4}>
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
        <Col
          span={13}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          <h3>Current Action: </h3>
          <div
            style={{
              marginLeft: 8,
              width: 60,
              textAlign: "center",
            }}
          >
            {selectActionElement(selectedAction)}
          </div>
          <Popover
            placement="bottomRight"
            content={bookModal}
            trigger="hover"
            visible={isBookModalOpen}
            onVisibleChange={togglePopover}
          >
            <PiBookOpenTextLight size={30} style={{ cursor: "pointer" }} />
          </Popover>
        </Col>
        <Col className="gutter-row" span={3}>
          <Cbutton onClick={toggleModal}>{t("openVesselList")}</Cbutton>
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
        <Col
          className="gutter-row"
          style={{
            fontSize: "19px",
            whiteSpace: "nowrap", // Ngăn xuống dòng
            overflowX: "auto", // Cho phép scroll ngang
            overflowY: "hidden", // Loại bỏ thanh cuộn dọc
            WebkitOverflowScrolling: "touch", // Cải thiện cuộn trên thiết bị cảm ứng
            scrollbarWidth: "none", // Ẩn thanh cuộn (Firefox)
            display: "flex", // Sử dụng flexbox để căn giữa
            justifyContent: "center", // Căn giữa nội dung ngang
            alignItems: "center", // Căn giữa nội dung dọc
          }}
          span={24}
        >
          <p style={{ margin: 0 }}>{combinedPOD.join(" | ")}</p>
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
          height: "calc(100vh - 300px)",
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
            weight={weight}
            selectedAction={selectedAction}
            blockData={blockData}
            selectedBlock={selectedBlock}
            rowSelected={rowSelected}
            setRowData={setRowData}
            handeSaveProfile={onSaveProfile} // Truyền xuống component con
            setOnSaveProfile={setOnSaveProfile} // Truyền cả hàm set state xuống
          />
        </div>
      </div>
      {/* Modal */}
      {isModalOpen && (
        <div className="shipModal">
          <Draggable
            handle={`.draggable-handle ${isAnimating ? "hidden" : ""}`}
            defaultPosition={{
              x: window.innerWidth / 2 - 800 / 2, // Giảm kích thước đối tượng theo chiều ngang
              y: window.innerHeight / 2 - 3700 / 2, // Giảm kích thước đối tượng theo chiều dọc
            }}
          >
            <div
              ref={modalRef}
              style={{ position: "relative" }}
              className={`draggable-modal draggable-handle`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onClick={toggleModal}
                style={{
                  position: "absolute",
                  cursor: "pointer",
                  top: "5px",
                  right: "5px",
                }}
                className=""
              >
                <IoMdClose size={20} />
              </div>
              <Form form={form} onFinish={handleQuery}>
                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item name="pod">
                      <Cselect
                        style={{ width: "100%", height: "36px" }}
                        label={t("destinationPort")}
                        onChange={(value) => {
                          setPodValue(value);
                        }}
                        options={destinationPod.map((item) => ({
                          label: item.pod,
                          value: item.pod,
                        }))}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item name="area">
                      <Cselect
                        style={{ width: "100%", height: "36px" }}
                        label="Area"
                        options={[
                          { label: "*", value: null },
                          ...areaData.map((item) => ({
                            label: item.area,
                            value: item.area,
                          })),
                        ]}
                      />
                    </Form.Item>
                  </Col>

                  <Col span={6}>
                    <Form.Item name="cPosition">
                      <CInputLabel
                        style={{ width: "100%", height: "36px" }}
                        label="Position"
                      />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={12}>
                  <Col span={12}>
                    <Row gutter={6}>
                      {select("All")}
                      {select("20'")}
                      {select("20H")}
                      {select("40'")}
                      {select("40H")}
                      {select("45'")}
                    </Row>
                  </Col>
                  <Col span={6}>
                    <Form.Item name="block">
                      <Cselect
                        style={{ width: "100%", height: "36px" }}
                        label="Block"
                        onChange={(value) => {
                          setBlockalue(value);
                        }}
                        options={blockDataFilter.map((item) => ({
                          label: item.cBlock,
                          value: item.cBlock,
                        }))}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item name="bay">
                      <Cselect
                        style={{ width: "100%", height: "36px" }}
                        label="Bay"
                        options={bayDataFilter.map((item) => ({
                          label: item.cBay,
                          value: item.cBay,
                        }))}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
              <Row style={{ marginTop: "12px" }}>
                <Col span={12}>
                  {" "}
                  <InputSearch
                    placeholder={t("search")}
                    id="filter-text-box"
                    onInput={onFilterTextBoxChanged}
                  />{" "}
                </Col>
                <Col span={12} style={{ textAlign: "right" }}>
                  {" "}
                  <Button
                    className="btn-query"
                    onClick={() => {
                      form.submit();
                    }}
                    type="default"
                    style={{
                      width: "30%",
                      padding: "17px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
              </Row>

              <div style={{ marginTop: "12px" }}>
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefs}
                  gridRef={gridRef}
                  onSelectionChanged={onSelectionChanged}
                  maxRowsVisible={5.4}
                  columnFlex={0}
                />
              </div>
            </div>
          </Draggable>
        </div>
      )}
    </>
  );
}
