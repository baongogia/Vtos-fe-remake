/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";

const TotalComponent = () => {
  const t = useTranslations("TotalComponent");
  const [rowData] = useState({
    "20E": 0,
    "20F": 0,
    "40E": 0,
    "40F": 0,
    "45E": 0,
    "45F": 0,
  });
  const [totalContainers] = useState(0);
  const [totalWeight] = useState(0);
  const [totalTeu] = useState(0);
  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: "24px" }}
      className=""
    >
      <div
        className=""
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <span>
            <b>20F: </b> {rowData["20F"]}
          </span>
          <span>
            <b>20E: </b> {rowData["20E"]}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <span>
            <b>40F: </b> {rowData["40F"]}
          </span>
          <span>
            <b>40E: </b> {rowData["40E"]}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <span>
            <b>45F: </b> {rowData["45F"]}
          </span>
          <span>
            <b>45E: </b> {rowData["45E"]}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            textAlign: "left",
            gap: "16px",
          }}
        >
          <span>
            <b>{t("totalcont")}: </b> {totalContainers}
          </span>
          <span
            style={{
              textAlign: "left",
            }}
          >
            <b>{t("totalteu")}: </b> {totalTeu}
          </span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "2px",
        }}
        className=""
      >
        <b> {t("totalweight")}: </b> {totalWeight}
      </div>
    </div>
  );
};

export default TotalComponent;
