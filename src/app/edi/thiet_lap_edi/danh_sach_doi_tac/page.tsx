/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useCallback, useEffect, useState } from "react";
import "./index.scss";
import { PartnersTable, PartnerSchedulesTable } from "./components";

function PartnersList() {
  const [partnerCode, setPartnerCode] = useState("");
  const [partnerType, setPartnerType] = useState("");
  const [selectedPartnerId, setSelectedPartnerId] = useState("");
  const handlePartnerSelect = useCallback(
    (
      selectedPartnerCode: string,
      selectedPartnerType: string,
      partnerId: string
    ) => {
      setPartnerCode(selectedPartnerCode);
      setPartnerType(selectedPartnerType);
      setSelectedPartnerId(partnerId);
    },
    []
  );

  useEffect(() => {
    // Apply custom CSS for tooltips
    const styleElement = document.createElement("style");
    styleElement.textContent = `
        .ag-tooltip {
          background-color: #ffeeee !important;
          color: #d32f2f !important;
          font-weight: bold !important;
          border: 1px solid #d32f2f !important;
          padding: 6px 10px !important;
        }
      `;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <div className="partners-list">
      <LayoutContent
        layoutType={3}
        content1={<PartnersTable onRowSelect={handlePartnerSelect} />}
        content2={
          <PartnerSchedulesTable
            partnerCode={partnerCode}
            partnerType={partnerType}
            selectedPartnerId={selectedPartnerId}
          />
        }
      />
    </div>
  );
}

export default PartnersList;
