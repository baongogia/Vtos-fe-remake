/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "./index.scss";
import { Col, Row } from "antd";
import ChooseShip from "@/components/modalChooseShip";
import { Ship } from "@/model/ship/ship-definition/ship";
import { useEffect, useState } from "react";
import { IoGridOutline } from "react-icons/io5";
import { FiBox } from "react-icons/fi";
import { useTranslations } from "next-intl";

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
  const handleSelectShip = (selectedShip: Ship) => {
    localStorage.setItem("selectedData", JSON.stringify(selectedShip));
    window.location.reload();
  };
  const storedShipData = localStorage.getItem("selectedData");
  const selectedData1 = storedShipData ? JSON.parse(storedShipData) : null;
  if (!selectedData1) {
    return <ChooseShip onSelectShip={handleSelectShip} />;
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
