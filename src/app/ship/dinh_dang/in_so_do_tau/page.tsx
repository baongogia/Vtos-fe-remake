/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import DefinitionChooseShip from "@/components/modalDefinitionShip";
import {
  selectShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { FiBox } from "react-icons/fi";
import { IoGridOutline } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import "./index.scss";
import { ShipDefinition } from "@/model/ship/ship-definition/ship";

function PrintShipPlan() {
  const t = useTranslations("PrintShipPlan");
  const [selectedData, setSelectedData] = useState("");
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      if (scrollPosition > 100) {
        console.log("Scrolled more than 100px");
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  const storedShipData = useSelector(selectShipData);
  const dispatch = useDispatch();
  const handleSelectShip = (selectedShip: ShipDefinition) => {
    dispatch(updateShipData(selectedShip));
  };
  if (storedShipData.shipData === null) {
    return <DefinitionChooseShip onSelectShip={handleSelectShip} />;
  }

  return (
    <Row>
      <Col
        onClick={() => setSelectedData("general")}
        style={{
          backgroundColor:
            selectedData === "general"
              ? "rgba(0, 204, 255, 0.5)"
              : "rgba(175, 172, 190, 0.5)",
        }}
        className="printmap"
        span={12}
      >
        {t("general")}
        <button
          style={{
            position: "absolute",
            top: "52%",
            left: "45%",
            transform: "translate(-50%,-50%)",
            margin: 20,
            opacity: selectedData === "general" ? 1 : 0,
            zIndex: 1,
          }}
          className="custom-btn btn-printmap"
        >
          <span>Print!</span>
          <span>Print</span>
        </button>
        <div className="printmap__icon">
          <IoGridOutline size={250} />
        </div>
      </Col>
      <Col
        onClick={() => setSelectedData("details")}
        style={{
          backgroundColor:
            selectedData === "details"
              ? "rgba(0, 204, 255, 0.5)"
              : "rgba(175, 172, 190, 0.5)",
        }}
        className="printmap__part2"
        span={12}
      >
        {t("detail")}
        <button
          style={{
            position: "absolute",
            top: "52%",
            left: "45%",
            transform: "translate(-50%,-50%)",
            margin: 20,
            opacity: selectedData === "details" ? 1 : 0,
            zIndex: 1,
          }}
          className="custom-btn btn-printmap"
        >
          <span>Click!</span>
          <span>Print</span>
        </button>
        <div className="printmap__icon">
          <FiBox size={250} />
        </div>
      </Col>
    </Row>
  );
}

export default PrintShipPlan;
