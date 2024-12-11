/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useTranslations } from "next-intl";
import React from "react";

export interface dataTotal {
  sum20E?: number | 0;
  sum20F?: number | 0;
  sum40E?: number | 0;
  sum40F?: number | 0;
  sum45E?: number | 0;
  sum45F?: number | 0;
  totalWeight?: string | null;
  totalContainers?: number | 0;
  totalTEU?: number | 0;
}

interface totalComponentProps {
  data: dataTotal;
}

export const TotalComponent: React.FC<totalComponentProps> = React.memo(
  ({ data }) => {
    const t = useTranslations("TotalComponent");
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
              <b>20F: </b> {data.sum20F}
            </span>
            <span>
              <b>20E: </b> {data.sum20E}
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
              <b>40F: </b> {data.sum40F}
            </span>
            <span>
              <b>40E: </b> {data.sum40E}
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
              <b>45F: </b> {data.sum45F}
            </span>
            <span>
              <b>45E: </b> {data.sum45E}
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
              <b>{t("totalcont")}: </b> {data.totalContainers}
            </span>
            <span
              style={{
                textAlign: "left",
              }}
            >
              <b>{t("totalteu")}: </b> {data.totalTEU}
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
          <b> {t("totalweight")}: </b> {data.totalWeight}
        </div>
      </div>
    );
  }
);
TotalComponent.displayName = "TotalComponent";