"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { Col, Row, Popover } from "antd";
import { PiBookOpenTextLight } from "react-icons/pi";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Cbutton from "@/components/basicUI/Cbutton";
import { CiMenuKebab } from "react-icons/ci";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import Draggable from "react-draggable";
import { IoMdClose } from "react-icons/io";
import "./index.scss";
import {
  FaLock,
  FaMousePointer,
  FaQuestionCircle,
  FaRegSnowflake,
} from "react-icons/fa";

interface vesselList {
  Vesselid: number;
  containerNumber: string;
  position: string;
  operator: string;
  isoSize: string;
  fe: string;
  handlingInstructions: string;
  cargoType: string;
  weightGroup: string;
  cargoClass: string;
  temperature: number | null;
  classCode: string;
  unno: string;
  yardPosition: string;
  block: string;
  bay: number;
  row: number;
  tier: number;
  area: string;
  notes: string;
}

interface Inbound {
  name: string;
  color: string;
}

interface BaySlotProps {
  id: string | number;
  color?: string;
  content?: {
    top?: string;
    bottom?: string;
    number?: string;
  };
  isHidden?: boolean;
  inbound?: Inbound;
}

const BaySlot: React.FC<BaySlotProps> = ({ color = "#fff", content }) => (
  <div
    style={{
      width: "80px",
      height: "40px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: color,
      border: "1.4px solid #000",
      textAlign: "center",
      fontSize: "14px",
      fontWeight: content ? "bold" : "normal",
    }}
  >
    {content ? (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div>
          <div style={{ fontSize: "10px", textAlign: "left" }}>
            {content.top}
          </div>
          <div style={{ fontSize: "10px" }}>{content.bottom}</div>
        </div>
        <div style={{ fontSize: "16px", fontWeight: "bold" }}>
          {content.number}
        </div>
      </div>
    ) : null}
  </div>
);

export default function ContainerDischargePlan() {
  const bays = 7;
  const rows = 7;
  const columns = 7;
  const gridRef = useRef<AgGridReact>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("ContainerLoadingPlan");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [selectedInbound, setSelectedInbound] = useState<Inbound | null>(null);
  // Handle modal open/close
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
  // Row / Column
  const [rowData] = useState<vesselList[]>([
    {
      Vesselid: 101,
      containerNumber: "CNSH001",
      position: "A1",
      operator: "OP001",
      isoSize: "20GP",
      fe: "F",
      handlingInstructions: "Keep upright",
      cargoType: "Electronics",
      weightGroup: "Light",
      cargoClass: "General",
      temperature: null,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y01",
      block: "B1",
      bay: 1,
      row: 1,
      tier: 1,
      area: "North",
      notes: "Handle with care",
    },
    {
      Vesselid: 102,
      containerNumber: "CNSH002",
      position: "A2",
      operator: "OP002",
      isoSize: "40HC",
      fe: "E",
      handlingInstructions: "Stack carefully",
      cargoType: "Furniture",
      weightGroup: "Heavy",
      cargoClass: "General",
      temperature: null,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y02",
      block: "B2",
      bay: 2,
      row: 2,
      tier: 2,
      area: "South",
      notes: "No special instructions",
    },
    {
      Vesselid: 103,
      containerNumber: "CNSH003",
      position: "B1",
      operator: "OP003",
      isoSize: "20RF",
      fe: "F",
      handlingInstructions: "Temperature control",
      cargoType: "Perishables",
      weightGroup: "Medium",
      cargoClass: "Refrigerated",
      temperature: -5,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y03",
      block: "B3",
      bay: 3,
      row: 3,
      tier: 3,
      area: "East",
      notes: "Maintain -5°C",
    },
    {
      Vesselid: 104,
      containerNumber: "CNSH004",
      position: "B2",
      operator: "OP004",
      isoSize: "40GP",
      fe: "E",
      handlingInstructions: "Fragile",
      cargoType: "Glassware",
      weightGroup: "Light",
      cargoClass: "General",
      temperature: null,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y04",
      block: "B4",
      bay: 4,
      row: 4,
      tier: 4,
      area: "West",
      notes: "Handle carefully",
    },
    {
      Vesselid: 105,
      containerNumber: "CNSH005",
      position: "C1",
      operator: "OP005",
      isoSize: "20HC",
      fe: "F",
      handlingInstructions: "Do not double stack",
      cargoType: "Machinery",
      weightGroup: "Heavy",
      cargoClass: "General",
      temperature: null,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y05",
      block: "B5",
      bay: 5,
      row: 5,
      tier: 5,
      area: "Central",
      notes: "Special equipment needed",
    },
    {
      Vesselid: 106,
      containerNumber: "CNSH006",
      position: "C2",
      operator: "OP006",
      isoSize: "40RF",
      fe: "F",
      handlingInstructions: "Temperature control",
      cargoType: "Frozen Food",
      weightGroup: "Medium",
      cargoClass: "Refrigerated",
      temperature: -18,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y06",
      block: "B6",
      bay: 6,
      row: 6,
      tier: 6,
      area: "East",
      notes: "Maintain -18°C",
    },
    {
      Vesselid: 107,
      containerNumber: "CNSH007",
      position: "D1",
      operator: "OP007",
      isoSize: "20GP",
      fe: "E",
      handlingInstructions: "Stack at base",
      cargoType: "Chemicals",
      weightGroup: "Heavy",
      cargoClass: "Hazardous",
      temperature: null,
      classCode: "5.1",
      unno: "UN2014",
      yardPosition: "Y07",
      block: "B7",
      bay: 7,
      row: 7,
      tier: 7,
      area: "South",
      notes: "Hazmat precautions",
    },
    {
      Vesselid: 108,
      containerNumber: "CNSH008",
      position: "D2",
      operator: "OP008",
      isoSize: "40HC",
      fe: "F",
      handlingInstructions: "Fragile",
      cargoType: "Electronics",
      weightGroup: "Light",
      cargoClass: "General",
      temperature: null,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y08",
      block: "B8",
      bay: 8,
      row: 8,
      tier: 8,
      area: "West",
      notes: "Handle carefully",
    },
    {
      Vesselid: 109,
      containerNumber: "CNSH009",
      position: "E1",
      operator: "OP009",
      isoSize: "20GP",
      fe: "E",
      handlingInstructions: "Stack on top",
      cargoType: "Clothing",
      weightGroup: "Medium",
      cargoClass: "General",
      temperature: null,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y09",
      block: "B9",
      bay: 9,
      row: 9,
      tier: 9,
      area: "Central",
      notes: "No special instructions",
    },
    {
      Vesselid: 110,
      containerNumber: "CNSH010",
      position: "E2",
      operator: "OP010",
      isoSize: "40RF",
      fe: "F",
      handlingInstructions: "Temperature control",
      cargoType: "Pharmaceuticals",
      weightGroup: "Light",
      cargoClass: "Refrigerated",
      temperature: 2,
      classCode: "N/A",
      unno: "N/A",
      yardPosition: "Y10",
      block: "B10",
      bay: 10,
      row: 10,
      tier: 10,
      area: "North",
      notes: "Maintain 2°C",
    },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
        key: "containerNumber",
      },
      {
        field: "position",
        headerName: t("position"),
        editable: true,
        key: "position",
      },
      {
        field: "operator",
        headerName: t("operator"),
        editable: true,
        key: "operator",
      },
      {
        field: "isoSize",
        headerName: t("isoSize"),
        editable: true,
        key: "isoSize",
      },
      { field: "fe", headerName: t("fe"), editable: true, key: "fe" },
      {
        field: "handlingInstructions",
        headerName: t("handlingInstructions"),
        editable: true,
        key: "handlingInstructions",
      },
      {
        field: "cargoType",
        headerName: t("cargoType"),
        editable: true,
        key: "cargoType",
      },
      {
        field: "weightGroup",
        headerName: t("weightGroup"),
        editable: true,
        key: "weightGroup",
      },
      {
        field: "cargoClass",
        headerName: t("cargoClass"),
        editable: true,
        key: "cargoClass",
      },
      {
        field: "temperature",
        headerName: t("temperature"),
        editable: true,
        key: "temperature",
      },
      {
        field: "classCode",
        headerName: t("classCode"),
        editable: true,
        key: "classCode",
      },
      { field: "unno", headerName: t("unno"), editable: true, key: "unno" },
      {
        field: "yardPosition",
        headerName: t("yardPosition"),
        editable: true,
        key: "yardPosition",
      },
      { field: "block", headerName: t("block"), editable: true, key: "block" },
      { field: "bay", headerName: t("bay"), editable: true, key: "bay" },
      { field: "row", headerName: t("row"), editable: true, key: "row" },
      { field: "tier", headerName: t("tier"), editable: true, key: "tier" },
      { field: "area", headerName: t("area"), editable: true, key: "area" },
      { field: "notes", headerName: t("notes"), editable: true, key: "notes" },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api?.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  // Select mini component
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

  // Book modal
  const bookModal = (
    <div style={{ width: 300, padding: "10px" }}>
      <Row gutter={[12, 12]}>
        <Col span={12}>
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
              {": H"}
            </span>
          </div>
        </Col>
        <Col span={12}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <FaLock size={30} />
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": T"}
            </span>
          </div>
        </Col>
        <Col span={12}>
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
        <Col span={12}>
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
              {": U"}
            </span>
          </div>
        </Col>
        <Col span={12}>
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
              20
            </div>
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": K"}
            </span>
          </div>
        </Col>
        <Col span={12}>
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
              {": R"}
            </span>
          </div>
        </Col>
        <Col span={12}>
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
              40
            </div>
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": L"}
            </span>
          </div>
        </Col>
        <Col span={12}>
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
              {": E"}
            </span>
          </div>
        </Col>
        <Col span={12}>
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
        <Col span={12}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <FaRegSnowflake size={30} />
            <span style={{ marginLeft: 8, fontSize: 20, fontWeight: 600 }}>
              {": W"}
            </span>
          </div>
        </Col>
        <Col span={12}>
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
              {": F"}
            </span>
          </div>
        </Col>
        <Col span={12}>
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
              {": Q"}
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

  const inbounds: Inbound[] = [
    { name: "VNDAD", color: "#FF80FF" },
    { name: "VNHAP", color: "#00FF00" },
    { name: "VNSGN", color: "#FF8080" },
    { name: "VNVUT", color: "#FFFF00" },
    { name: "VNCMY", color: "#7EFDFF" },
    { name: "INKAT", color: "#00FF80" },
    { name: "MYPKL", color: "#8080FF" },
    { name: "KRINC", color: "#408080" },
    { name: "HKHKG", color: "#FF8000" },
  ];

  // Define hidden cells for each bay
  interface HiddenCellsByBay {
    [bayIndex: number]: {
      [rowIndex: number]: number[];
    };
  }

  const hiddenCellsByBay: HiddenCellsByBay = {
    0: { 4: [0, 1, 5, 6], 5: [0, 1, 5, 6], 6: [0, 1, 5, 6] },
    1: { 4: [2, 3], 5: [0, 1, 4], 6: [1, 2, 3] },
    2: { 0: [1], 1: [0, 2], 2: [], 3: [1, 2] }, // Example layout for Bay 3
    // Add other bays and their layouts as needed
  };

  const [gridData, setGridData] = useState<BaySlotProps[][][]>(() =>
    Array.from({ length: bays }, (_, bayIndex) =>
      Array.from({ length: rows }, (_, rowIndex) =>
        Array.from({ length: columns }, (_, colIndex) => ({
          id: `${bayIndex}-${rowIndex}-${colIndex}`,
          color: "#fff",
          content: undefined,
          inbound: undefined,
          isHidden:
            hiddenCellsByBay[bayIndex]?.[rowIndex]?.includes(colIndex) || false,
        }))
      )
    )
  );

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      switch (event.key.toUpperCase()) {
        case "A":
          setSelectedAction((prev) => (prev === "Add" ? null : "Add"));
          break;
        case "S":
          setSelectedAction((prev) => (prev === "Select" ? null : "Select"));
          break;
        case "F":
          setSelectedAction((prev) => (prev === "Finish" ? null : "Finish"));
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

  const handleInboundSelect = (inbound: Inbound) => {
    setSelectedInbound(inbound);
  };

  const handleCellClick = (
    bayIndex: number,
    rowIndex: number,
    colIndex: number
  ) => {
    if (!selectedInbound || selectedAction !== "Add") return;

    updateGridData(bayIndex, rowIndex, colIndex, {
      color: selectedInbound.color,
      content: {
        top: "",
        bottom: "",
        number: selectedInbound.name,
      },
    });
  };

  const updateGridData = (
    bay: number,
    row: number,
    col: number,
    data: Partial<BaySlotProps>
  ) => {
    setGridData((prev) =>
      prev.map((bayData, bayIndex) =>
        bayIndex === bay
          ? bayData.map((rowData, rowIndex) =>
              rowData.map((slot, colIndex) =>
                rowIndex === row && colIndex === col
                  ? { ...slot, ...data }
                  : slot
              )
            )
          : bayData
      )
    );
  };

  const bayTitles = [
    "BAY 01",
    "BAY 02",
    "BAY 03",
    "BAY 04",
    "BAY 05",
    "BAY 06",
    "BAY 07",
  ];

  return (
    <>
      {/* Menu */}
      <Row
        style={{
          backgroundColor: "white",
          padding: "12px",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          border: "1px solid #BBBBBB",
        }}
        gutter={12}
      >
        <Col span={9}>
          <div style={{ width: "50%", display: "flex", alignItems: "center" }}>
            <CiMenuKebab size={30} />
            <CInputLabel label={t("weight")} />
          </div>
        </Col>
        <Col span={9} style={{ fontSize: "20px" }}>
          <p>HKHKG: 33/34 | VNDAD: 21/0</p>
        </Col>
        <Col span={3} style={{ display: "flex", alignItems: "center" }}>
          <h3>Current Action: </h3>
          <div
            style={{
              backgroundColor: selectedAction ? "#5dc9ef" : "#ccc",
              padding: 12,
              marginLeft: 8,
              width: 60,
              textAlign: "center",
              color: "black",
              border: "1.5px solid black",
              borderRadius: 8,
            }}
            className=""
          >
            {selectedAction || "None"}
          </div>
        </Col>
        <Col className="gutter-row" style={{ cursor: "pointer" }} span={1}>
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
        <Col span={2}>
          <Cbutton onClick={() => setIsModalOpen(true)}>
            {t("openVesselList")}
          </Cbutton>
        </Col>
      </Row>
      {/* Block */}
      <Row style={{ marginTop: 12 }}>
        {inbounds.map((inbound) => (
          <Col
            key={inbound.name}
            style={{
              backgroundColor: inbound.color,
              width: 90,
              height: 36,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              border: "1.4px solid black",
            }}
            onClick={() => handleInboundSelect(inbound)}
          >
            {inbound.name}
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
      >
        <Row gutter={[16, 16]} style={{ padding: "12px", overflow: "auto" }}>
          {bayTitles.map((title, bayIndex) => (
            <Col key={title} span={6.5}>
              <h3>{title}</h3>
              {gridData[bayIndex]?.map((row, rowIndex) => (
                <div key={rowIndex} style={{ display: "flex" }}>
                  {row.map(
                    (slot, colIndex) =>
                      !slot.isHidden && (
                        <div
                          key={slot.id}
                          onClick={() =>
                            handleCellClick(bayIndex, rowIndex, colIndex)
                          }
                        >
                          <BaySlot {...slot} />
                        </div>
                      )
                  )}
                </div>
              ))}
            </Col>
          ))}
        </Row>
      </div>
      {/* Vessel list modal */}
      {isModalOpen && (
        <div
          className={`modal-background modal-content ${
            isAnimating ? "hidden" : ""
          }`}
        >
          <Draggable handle=".draggable-handle">
            <div
              ref={modalRef}
              className={`draggable-modal draggable-handle`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onClick={toggleModal}
                style={{ float: "right", cursor: "pointer" }}
                className=""
              >
                <IoMdClose size={20} />
              </div>
              <Row style={{ marginTop: "30px" }} gutter={12}>
                <Col span={12}>
                  <Cselect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="VNHAP"
                  />
                </Col>
                <Col span={6}>
                  <Cselect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Area"
                  />
                </Col>
                <Col span={6}>
                  <Cselect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Position"
                  />
                </Col>
              </Row>

              <Row style={{ marginTop: "12px" }} gutter={12}>
                <Col span={12}>
                  <Row gutter={12}>
                    {select("All")}
                    {select("20'")}
                    {select("20H")}
                    {select("40'")}
                    {select("40H")}
                    {select("45'")}
                  </Row>
                </Col>
                <Col span={6}>
                  <Cselect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Block"
                  />
                </Col>
                <Col span={6}>
                  <Cselect
                    style={{ width: "100%", height: "36px" }}
                    placeholder="Bay"
                  />
                </Col>
              </Row>

              <div style={{ marginTop: "12px" }}>
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={columnDefs}
                  gridRef={gridRef}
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
