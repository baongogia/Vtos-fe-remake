/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import BayMap from "@/app/so/hien_truong/che/components/BayMap";
import { useTranslations } from "next-intl";
import Draggable from "react-draggable";
import { IoIosCloseCircleOutline } from "react-icons/io";
import { MdFullscreen, MdFullscreenExit } from "react-icons/md";
import "./DraggableBayMap.scss";

interface ContainerData {
  id: string;
  cntrNo: string;
  oprCD: string;
  cntrDetailCD: string;
  isoSztp: string;
  status: string;
  contCondition: string | null;
  cBlock: string;
  cBay: string;
  cRow: string;
  cTier: string;
  TruckNo: string;
  cmdWeight: string;
  pod: string | null;
  cntrClassCD: string | null;
  contCode: string | null;
  cYardJob?: string;
  ctractor?: string;
  isFromCard?: boolean;
  isTail?: boolean;
}

interface DraggableBayMapProps {
  visible: boolean;
  onClose: () => void;
  containerData?: ContainerData[];
  bayData?: {
    tier: string;
    row: string;
    bay: string;
  };
}

const DraggableBayMap: React.FC<DraggableBayMapProps> = ({
  visible,
  onClose,
  containerData = [],
  bayData = { tier: "6", row: "8", bay: "01" },
}) => {
  const t = useTranslations("YardJob");
  const [isAnimating, setIsAnimating] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sample container data for demo purposes
  const sampleContainerData: ContainerData[] = [
    {
      id: "1",
      cntrNo: "ABCD1234567",
      oprCD: "MSK",
      cntrDetailCD: "001",
      isoSztp: "22G1",
      status: "F",
      contCondition: "D",
      cBlock: "A1",
      cBay: "01",
      cRow: "02",
      cTier: "01",
      TruckNo: "TK001",
      cmdWeight: "25000",
      pod: "VNHPH",
      cntrClassCD: "1",
      contCode: "GP",
    },
    {
      id: "2",
      cntrNo: "EFGH9876543",
      oprCD: "CMA",
      cntrDetailCD: "002",
      isoSztp: "42G1",
      status: "E",
      contCondition: "A",
      cBlock: "A1",
      cBay: "01",
      cRow: "03",
      cTier: "02",
      TruckNo: "TK002",
      cmdWeight: "28000",
      pod: "VNSGN",
      cntrClassCD: "2",
      contCode: "GP",
    },
  ];

  const displayData = containerData.length > 0 ? containerData : sampleContainerData;

  const closeModalWithAnimation = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      onClose();
      setIsFullscreen(false);
    }, 300);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (!visible && !isAnimating) {
    return null;
  }

  return (
    <div
      className={`${isFullscreen ? 'fullscreen-overlay' : 'modal-background'} modal-content ${
        isAnimating ? "hidden" : ""
      }`}
    >
      {!isFullscreen ? (
        <Draggable handle=".draggable-handle">
          <div
            className="draggable-modal draggable-handle"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with controls */}
            <div className="bay-map-header">
              <div className="header-title">
                <h3>{t("yardmap")} - Bay {bayData.bay}</h3>
              </div>
              <div className="header-controls">
                <div
                  onClick={toggleFullscreen}
                  style={{ cursor: "pointer", marginRight: "8px" }}
                  title="Fullscreen"
                >
                  <MdFullscreen size={20} />
                </div>
                <div
                  onClick={closeModalWithAnimation}
                  style={{ cursor: "pointer" }}
                  title="Close"
                >
                  <IoIosCloseCircleOutline size={22} />
                </div>
              </div>
            </div>

            {/* BayMap content */}
            <div className="bay-map-content">
              <BayMap
                tier={bayData.tier}
                row={bayData.row}
                containerOnByBay={displayData}
                bay={bayData.bay}
                changeJobPosition={() => {}}
              />
            </div>
          </div>
        </Draggable>
      ) : (
        /* Fullscreen mode */
        <div className="fullscreen-container">
          {/* Fullscreen header */}
          <div className="fullscreen-header">
            <div className="fullscreen-title">
              <h2>{t("yardmap")} - Bay {bayData.bay} (Fullscreen)</h2>
            </div>
            <div className="fullscreen-controls">
              <div
                onClick={toggleFullscreen}
                style={{ cursor: "pointer", marginRight: "16px" }}
                title="Exit Fullscreen"
              >
                <MdFullscreenExit size={24} />
              </div>
              <div
                onClick={closeModalWithAnimation}
                style={{ cursor: "pointer" }}
                title="Close"
              >
                <IoIosCloseCircleOutline size={26} />
              </div>
            </div>
          </div>

          {/* Fullscreen BayMap content */}
          <div className="fullscreen-bay-map-content">
            <BayMap
              tier={bayData.tier}
              row={bayData.row}
              containerOnByBay={displayData}
              bay={bayData.bay}
              changeJobPosition={() => {}}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DraggableBayMap;
