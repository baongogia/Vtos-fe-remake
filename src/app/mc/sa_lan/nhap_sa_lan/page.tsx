/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputShip from "@/components/chooseShip";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { useState } from "react";
import CRadio from "@/components/basicUI/Cradio";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss"
import Allocation from "./Allocation";
import JobRotation from "./JobRotation";

// Define the SharedDirectory interface

function BargeImport() {
  const t = useTranslations("BargeImport"); // Assuming 'BargeImport' is the namespace for translations
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("allocation"), // Translated key for "Ca sản xuất"
      children: (
        <>
          <Allocation />
        </>
      ),
    },
    {
      key: "2",
      label: t("jobRotation"), // Translated key for "Tình Trạng Container"
      children: <JobRotation />,
    }
  ];

  const [activeSelects, setActiveSelects] = useState({
    beforeExit: false,
    afterExit: false,
  });

  const handleSelectChange = (option: any) => {
    setActiveSelects({
      beforeExit: option === "beforeExit",
      afterExit: option === "afterExit",
    });
  };


  return (
    <>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="bargeImport-component">
            <div className="ship-input">
            <InputShip />
            </div>
            <div className="filter-with-title">
              <h3 className="title-filter">{t("orderDate")}</h3>
              <CRangePicker placeholder={[t("fromDate"), t("toDate")]} className="input-field"/>
            </div>
            <div className="filter-with-title">
              <h3 className="title-filter">{t("activity")}</h3>
              <div style={{display: "flex", justifyContent: "space-between", width: "70%"}}>
                <CRadio
                  value={activeSelects.beforeExit}
                  checked={activeSelects.beforeExit}
                  onChange={() => handleSelectChange("beforeExit")}
                >
                  {t("beforeExit")}
                </CRadio>
                <CRadio
                  value={activeSelects.afterExit}
                  checked={activeSelects.afterExit}
                  onChange={() => handleSelectChange("afterExit")}
                >
                  {t("afterExit")}
                </CRadio>
              </div>
            </div>
            <div style={{ display: "flex", alignContent: "end", height: "100%"}}>
              <Button
                className="btn-query"
                type="default"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                  opacity: "0.3 : 1",
                  height: "36px",
                }}
              >
                <AiOutlineLoading3Quarters size={20} />{t("query")}
              </Button>
            </div>

          </div>
        }
        content2={<Tabs defaultActiveKey="1" items={items} />}
      />
    </>
  );
}

export default BargeImport;


