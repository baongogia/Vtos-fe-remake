/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Cmodal from "@/components/basicUI/Cmodal";
import { Divider } from "antd";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import TextArea from "antd/es/input/TextArea";
import { CheckboxChangeEvent } from "antd/es/checkbox";

type Props = {
  visible: boolean;
  onSave: () => void;
  onCancel: () => void;
  t?: (k: string) => string;
};

const AdjustJobModal: React.FC<Props> = ({ visible, onSave, onCancel, t }) => {
  const [isChecked, setIsChecked] = React.useState(false);

  const handleCheckboxChange = (e: CheckboxChangeEvent) => {
    setIsChecked(e.target.checked);
  };

  return (
    <Cmodal
      className="shipJob__modal"
      open={visible}
      title={
        <p className="hearderModal">{t ? t("adjustJobTitle") : "Adjust Job"}</p>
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
        {t ? t("trailer") : "Trailer"}
      </Divider>
      <div className="xekeo">
        <Cselect
          placeholder={t ? t("trailerInfo") : "Trailer info"}
          showSearch
          style={{ width: 200 }}
          options={[]}
        />
        <CcheckBox
          checked={isChecked}
          onChange={handleCheckboxChange}
          className="my-custom-checkbox"
        >
          {t ? t("changeAll") : "Change all"}
        </CcheckBox>
      </div>

      <Divider
        style={{ borderColor: "#808080", color: "#5DC9EF" }}
        orientation="left"
        orientationMargin="0"
      >
        {t ? t("sealNo") : "Seal No"}
      </Divider>
      <div className="xekeo">
        <CInputLabel label="Seal No" />
        <CInputLabel label="Seal No1" />
        <CInputLabel label="Seal No2" />
      </div>

      <Divider
        style={{ borderColor: "#808080", color: "#5DC9EF" }}
        orientation="left"
        orientationMargin="0"
      >
        {t ? t("notes") : "Notes"}
      </Divider>
      <TextArea rows={4} style={{ color: "#999", fontSize: "16px" }} />
    </Cmodal>
  );
};

export default AdjustJobModal;
