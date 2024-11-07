/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import "./index.scss";
import { Divider } from "antd";
import { useTranslations } from "next-intl";
import ChooseShip from "@/components/modalChooseShip";
import { Ship } from "@/model/ship/ship-definition/ship";
import CcheckBox from "@/components/basicUI/CcheckBox";
import { CheckboxProps } from "antd/lib";

function PrintShipPlan() {
  const t = useTranslations("PrintShipPlan");
  const handleSelectShip = (selectedShip: Ship) => {
    localStorage.setItem("selectedData", JSON.stringify(selectedShip));
    window.location.reload();
  };

  const storedShipData = localStorage.getItem("selectedData");
  const selectedData = storedShipData ? JSON.parse(storedShipData) : null;

  if (!selectedData) {
    return <ChooseShip onSelectShip={handleSelectShip} />;
  }

  const onChange: CheckboxProps["onChange"] = (e) => {
    console.log(`checked = ${e.target.checked}`);
  };
  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div>
          <Divider orientation="left" orientationMargin="0">
            {t("PrintShipPlan")}
          </Divider>
          <CcheckBox onChange={onChange}>{t("general")}</CcheckBox>
          <br />
          <CcheckBox onChange={onChange}>{t("detail")}</CcheckBox>
        </div>
      }
    />
  );
}

export default PrintShipPlan;
