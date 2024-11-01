"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { Col, Row } from "antd";
import { PiBookOpenTextLight } from "react-icons/pi";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Cbutton from "@/components/basicUI/Cbutton";
import { CiMenuKebab } from "react-icons/ci";
import BayContainer from "./Bay";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import Draggable from "react-draggable";
import { IoMdClose } from "react-icons/io";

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

export default function ContainerLoadingPlan() {
  const t = useTranslations("ContainerLoadingPlan");
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const gridRef = useRef<AgGridReact>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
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

  // Block
  const block = (title: string, bgcolor: string, color?: string) => {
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
        className=""
      >
        {title}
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
        <Cbutton
          style={{ width: "100%" }}
          origin={{
            bgcolor: "#E8F7FD",
            border: isActive ? "1px solid #FF0000" : "1px solid #5DC9EF",
            color: isActive ? "#FF0000" : "#5DC9EF",
          }}
          onClick={handleClick}
        >
          {title}
        </Cbutton>
      </Col>
    );
  };
  return (
    <>
      {/* Menu */}
      <Row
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
        <Col className="gutter-row" span={9}>
          <div
            style={{ width: "50%", display: "flex", alignItems: "center" }}
            className=""
          >
            <CiMenuKebab size={30} />
            <CInputLabel label={t("weight")} />
          </div>
        </Col>
        <Col className="gutter-row" style={{ fontSize: "20px" }} span={9}>
          <p>HKHKG: 33/34 | VNDAD: 21/0</p>
        </Col>
        <Col className="gutter-row" span={1}>
          <PiBookOpenTextLight size={25} />
        </Col>
        <Col className="gutter-row" span={2}>
          <Cbutton onClick={toggleModal}>{t("openVesselList")}</Cbutton>
        </Col>
      </Row>
      {/* Information */}
      <Row style={{ marginTop: 12 }}>
        <Col>{block("Inbound:", "#808080", "white")}</Col>
        <Col>{block("VNDAD", "#FF80FF")}</Col>
        <Col>{block("VNHAP", "#00FF00")}</Col>
        <Col>{block("VNSGN", "#FF8080")}</Col>
        <Col>{block("VNVUT", "#FFFF00")}</Col>
        <Col>{block("VNCMY", "#7EFDFF")}</Col>
        <Col>{block("INKAT", "#00FF80")}</Col>
        <Col>{block("MYPKL", "#8080FF")}</Col>
        <Col>{block("KRINC", "#408080")}</Col>
        <Col>{block("HKHKG", "#FF8000")}</Col>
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
        <BayContainer />
      </div>
      {/* Modal */}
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
