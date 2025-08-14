/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBoxGroup from "@/components/basicUI/CcheckBoxGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import { BayDesign } from "@/model/enums";
import { BayData } from "@/model/ship/ship-definition/shipInfo";
import { Col, Popconfirm, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { FaPencilAlt } from "react-icons/fa";
import { FcUnlock } from "react-icons/fc";
import { PiRectangleDashedDuotone } from "react-icons/pi";
import { TiDelete } from "react-icons/ti";

interface Option {
  label: string;
  value: string;
}

interface ShipDesignSidebarProps {
  selectedValues: any[];
  handleChange: (checkedValues: Option[]) => void;
  value: any;
  onChangeRadio: (e: RadioChangeEvent) => void;
  dataBay: BayData[];
  selectedBay: string;
  hamTier: number | null;
  soKhoang: number | null;
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "maxHoldTier" | "hatchAmount"
  ) => void;
  handleInputKeyDown: (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: "maxHoldTier" | "hatchAmount"
  ) => void;
  handleCopyClick: () => void;
  handlePasteClick: () => void;
  isCopyActive: boolean;
  isPasteActive: boolean;
  isChoose: boolean;
  isBlock: boolean;
  isDelete: boolean;
  isDanger: boolean;
  isHigh: boolean;
  isSnow: boolean;
  handleChoose: () => void;
  handleDelete: () => void;
  handleBlock: () => void;
  handleDanger: () => void;
  handleHigh: () => void;
  handleSnow: () => void;
  handleAddBay: () => void;
  handleBayClick: (bayItem: BayData) => void;
  isEditing: string | null;
  editableValue: string;
  editInputRef: React.RefObject<HTMLInputElement>;
  handleBayChange: (
    e: React.ChangeEvent<HTMLInputElement>,
    bayItem: any
  ) => void;
  handleEditBlur: () => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handleEditClick: (bay: string, value: string) => void;
  handleDeleteBay: (bayToDelete: string) => void;
  handleClear: () => void;
  handleSave: () => void;
}

function ShipDesignSidebar({
  selectedValues,
  handleChange,
  value,
  onChangeRadio,
  dataBay,
  selectedBay,
  hamTier,
  soKhoang,
  handleInputChange,
  handleInputKeyDown,
  handleCopyClick,
  handlePasteClick,
  isCopyActive,
  isPasteActive,
  isChoose,
  isBlock,
  isDelete,
  isDanger,
  isHigh,
  isSnow,
  handleChoose,
  handleDelete,
  handleBlock,
  handleDanger,
  handleHigh,
  handleSnow,
  handleAddBay,
  handleBayClick,
  isEditing,
  editableValue,
  editInputRef,
  handleBayChange,
  handleEditBlur,
  handleKeyDown,
  handleEditClick,
  handleDeleteBay,
  handleClear,
  handleSave,
}: ShipDesignSidebarProps) {
  const { DECK, COVER, HOLD } = BayDesign;
  const t = useTranslations("ShipDesign");

  const options: Option[] = [
    { label: t("deck"), value: DECK },
    { label: t("hold"), value: HOLD },
    { label: t("cover"), value: COVER },
  ];

  return (
    <>
      <div className="option-coppy-feature">
        <div
          onClick={handleChoose}
          className={`tick ${isChoose ? "active" : ""}`}
        >
          <PiRectangleDashedDuotone size={40} />
        </div>
        <div
          onClick={handleDelete}
          className={`tick ${isDelete ? "active" : ""}`}
        >
          <PiRectangleDashedDuotone size={40} color="#fff" />
        </div>
        <div
          onClick={handleBlock}
          className={`tick ${isBlock ? "active" : ""}`}
        >
          <FcUnlock size={35} />
        </div>
        <div
          onClick={handleDanger}
          className={`tick ${isDanger ? "active" : ""}`}
        >
          DG
        </div>
        <div onClick={handleHigh} className={`tick ${isHigh ? "active" : ""}`}>
          HI
        </div>
        <div onClick={handleSnow} className={`tick ${isSnow ? "active" : ""}`}>
          RF
        </div>
      </div>
      <hr />
      <div className="numner_bay">
        <h4
          style={{
            marginTop: "10px",
            marginLeft: "8px",
            color: "#5DC9EF",
          }}
        >
          {t("bayNumber")}
        </h4>
        <Row style={{ textAlign: "center" }}>
          {dataBay.map((bayItem, index) => (
            <Col key={index} span={8}>
              <input
                type="text"
                placeholder={`Bay ${bayItem.bayAmount}`}
                className={`row-bay ${
                  selectedBay === bayItem.bayAmount ? "selected" : ""
                }`}
                value={
                  isEditing === bayItem.bayAmount
                    ? editableValue
                    : bayItem.bayAmount
                }
                readOnly={isEditing !== bayItem.bayAmount}
                ref={isEditing === bayItem.bayAmount ? editInputRef : null}
                onChange={(e) => handleBayChange(e, bayItem)}
                onBlur={handleEditBlur}
                onClick={() => handleBayClick(bayItem)}
                onKeyDown={handleKeyDown}
              />
              {selectedBay === bayItem.bayAmount && (
                <>
                  <FaPencilAlt
                    className="edit-icon"
                    onClick={() =>
                      handleEditClick(bayItem.bayAmount, bayItem.bayAmount)
                    }
                  />
                  <Popconfirm
                    title={t("confirmDelete")}
                    onConfirm={() => handleDeleteBay(bayItem.bayAmount)}
                    okText={t("yes")}
                    cancelText={t("no")}
                  >
                    <TiDelete className="delete-icon" />
                  </Popconfirm>
                </>
              )}
            </Col>
          ))}
          <Col span={8}>
            <Cbutton
              className="add-bay"
              origin={{
                bgcolor: "transparent",
                border: "1px solid black",
                color: "gray",
                hoverBgColor: "#add8e6",
              }}
              style={{
                width: "90px",
                textAlign: "center",
                height: "48px",
                borderRadius: "4px",
                margin: "5px",
                fontSize: "30px",
              }}
              onClick={handleAddBay}
            >
              +
            </Cbutton>
          </Col>
        </Row>
      </div>
      <div className="info-bay">
        <CInputLabel
          label={t("holdTierNumber")}
          key={`hamTier-${hamTier}`}
          value={hamTier !== null ? hamTier.toString() : ""}
          style={{ width: "105px" }}
          onChange={(e) => handleInputChange(e, "maxHoldTier")}
          onKeyDown={(e) => handleInputKeyDown(e, "maxHoldTier")}
        />
        <CInputLabel
          label={t("hatchNumber")}
          key={`soKhoang-${soKhoang}`}
          value={soKhoang !== null ? soKhoang.toString() : ""}
          style={{ width: "105px" }}
          onChange={(e) => handleInputChange(e, "hatchAmount")}
          onKeyDown={(e) => handleInputKeyDown(e, "hatchAmount")}
        />
      </div>

      <hr />
      <div className="#2" style={{ marginBottom: "12px" }}>
        <h4 style={{ marginTop: "10px", color: "#5DC9EF" }}>
          {t("copyOptions")}
        </h4>
        <div className="option-coppy">
          <CcheckBoxGroup
            options={options}
            value={selectedValues}
            onChange={handleChange}
            disabled={false}
            className="custom-checkbox-group"
          />
          <div className="option-coppy-right">
            <div
              onClick={handleCopyClick}
              className={isCopyActive ? "active" : ""}
            >
              <Image
                alt="copy"
                src="/assets/image/tsCopy.png"
                width={15}
                height={15}
                style={{ marginTop: "6px" }}
              />
            </div>
            <div
              onClick={handlePasteClick}
              className={isPasteActive ? "active" : ""}
            >
              <Image
                alt="paste"
                src="/assets/image/paste32.png"
                width={15}
                height={15}
                style={{ marginTop: "6px" }}
              />
            </div>
          </div>
        </div>
      </div>
      <hr />
      <div className="#3">
        <h4
          style={{
            marginTop: "10px",
            color: "#5DC9EF",
            marginBottom: "10px",
          }}
        >
          {t("review")}
        </h4>
        <Row>
          <Col span={24} style={{ marginLeft: "30px" }}>
            <Radio.Group onChange={onChangeRadio} value={value}>
              <CRadio value={1}>{t("bayDiagram")}</CRadio>
              <CRadio value={2}>{t("overallDiagram")}</CRadio>
            </Radio.Group>
          </Col>
        </Row>
      </div>

      <div
        style={{
          textAlign: "right",
          marginTop: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Cbutton
          origin={{
            bgcolor: "white",
            border: "1px solid green",
            color: "green",
            hoverBgColor: "green",
            hoverColor: "#fff",
          }}
        >
          {t("import")}
        </Cbutton>
        <Cbutton
          origin={{
            bgcolor: "white",
            border: "1px solid red",
            color: "red",
            hoverBgColor: "red",
            hoverColor: "#fff",
          }}
          onClick={handleClear}
        >
          {t("clear")}
        </Cbutton>
        <Cbutton
          origin={{
            bgcolor: "white",
            border: "1px solid orange",
            color: "orange",
            hoverBgColor: "orange",
            hoverColor: "#fff",
          }}
          onClick={handleSave}
        >
          {t("save")}
        </Cbutton>
      </div>
    </>
  );
}

export default ShipDesignSidebar;
