/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useTranslations } from "next-intl";
import React from "react";

export interface dataTotal {
  sum20e?: number | 0;
  sum20f?: number | 0;
  sum40e?: number | 0;
  sum40f?: number | 0;
  sum45e?: number | 0;
  sum45f?: number | 0;
  totalWeight?: string | null;
  totalContainers?: number | 0;
  totalTeu?: number | 0;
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
              <b>20F: </b> {data.sum20f}
            </span>
            <span>
              <b>20E: </b> {data.sum20e}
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
              <b>40F: </b> {data.sum40f}
            </span>
            <span>
              <b>40E: </b> {data.sum40e}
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
              <b>45F: </b> {data.sum45f}
            </span>
            <span>
              <b>45E: </b> {data.sum45e}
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
              <b>{t("totalteu")}: </b> {data.totalTeu}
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
