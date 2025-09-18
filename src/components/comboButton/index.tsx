import React from "react";
import Cbutton from "../basicUI/Cbutton";
import { FiRotateCcw, FiSend } from "react-icons/fi";
import { TbCloudDownload } from "react-icons/tb";
import { useTranslations } from "next-intl";
interface ComboButtonProps {
  handleResetForm?: () => void;
  handleSaveEdiConfig?: () => void;
  handleCreateEDI?: () => void;
  hideReset?: boolean;
  hideSave?: boolean;
  hideCreateEDI?: boolean;
}
function ComboButton({
  handleResetForm,
  handleSaveEdiConfig,
  handleCreateEDI,
  hideReset,
  hideSave,
  hideCreateEDI,
}: ComboButtonProps) {
  const t = useTranslations("EDISubmissionSetup");
  const e = useTranslations("ExportEDIByContainer");
  return (
    <>
      {hideReset ? null : (
        <Cbutton
          icon={<FiRotateCcw size={18} />}
          style={{
            textTransform: "uppercase",
            letterSpacing: "1px",
            padding: "0 24px",
          }}
          origin={{ bgcolor: "#c77b10", hoverBgColor: "#c77b10" }}
          onClick={handleResetForm}
        >
          {t("reset")}
        </Cbutton>
      )}
      {hideSave ? null : (
        <Cbutton
          icon={<TbCloudDownload size={20} />}
          style={{
            display: "flex",
            textTransform: "uppercase",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            padding: "0 24px",
          }}
          origin={{ bgcolor: "#106754", hoverBgColor: "#106754" }}
          onClick={handleSaveEdiConfig}
        >
          {t("save")}
        </Cbutton>
      )}
      {hideCreateEDI ? null : (
        <Cbutton
          icon={<FiSend size={18} />}
          style={{
            display: "flex",
            textTransform: "uppercase",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            padding: "0 24px",
          }}
          origin={{
            color: "white",
            bgcolor: "#0077B6",
            hoverBgColor: "#005B8E",
          }}
          onClick={handleCreateEDI}
        >
          {e("createEDI")}
        </Cbutton>
      )}
    </>
  );
}

export default ComboButton;
