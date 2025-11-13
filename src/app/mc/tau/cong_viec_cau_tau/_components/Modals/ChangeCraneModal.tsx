/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Cmodal from "@/components/basicUI/Cmodal";
import { Divider } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { FaExchangeAlt } from "react-icons/fa";

type Props = {
  visible: boolean;
  onSave: () => void;
  onCancel: () => void;
  t?: (k: string) => string;
};

const ChangeCraneModal: React.FC<Props> = ({
  visible,
  onSave,
  onCancel,
  t,
}) => {
  return (
    <Cmodal
      className="shipJob__modal"
      open={visible}
      title={
        <p className="hearderModal">{t ? t("changeCrane") : "Change Crane"}</p>
      }
      width={800}
      onOk={onSave}
      onCancel={onCancel}
      footer={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "right",
            gap: "5px",
          }}
        >
          <button className="ant-btn ant-btn-primary" onClick={onSave}>
            {t ? t("save") : "Save"}
          </button>
          <button className="ant-btn ant-btn-danger" onClick={onCancel}>
            {t ? t("cancel") : "Cancel"}
          </button>
        </div>
      }
    >
      <Divider
        style={{ borderColor: "#808080", color: "#5DC9EF" }}
        orientation="left"
        orientationMargin="0"
      >
        {t ? t("sealNo") : "Seal No"}
      </Divider>
      <div
        className="xekeo"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <CInputLabel label={t ? t("crane") : "Crane"} disabled />
        <FaExchangeAlt size={50} style={{ color: "#5DC9EF" }} />
        <CInputLabel label={t ? t("changeCrane") : "Change to"} />
      </div>
    </Cmodal>
  );
};

export default ChangeCraneModal;
