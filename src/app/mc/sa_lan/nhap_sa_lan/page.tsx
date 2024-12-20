/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputShip from "@/components/chooseShip";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { useState } from "react";
import CRadio from "@/components/basicUI/Cradio";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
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
    },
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
          <Row
            style={{
              display: "flex",
              alignContent: "center",
            }}
            gutter={24}
          >
            <Col span={6}>
              <InputShip />
            </Col>
            <Col
              style={{ display: "flex", alignContent: "center", gap: 12 }}
              span={8}
            >
              <div
                style={{
                  fontWeight: 600,
                  textWrap: "nowrap",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {t("orderDate")}
              </div>
              <CRangePicker
                placeholder={[t("fromDate"), t("toDate")]}
                className="input-field"
              />
            </Col>
            <Col
              style={{ display: "flex", alignContent: "center", gap: 12 }}
              span={7}
            >
              <div
                style={{
                  fontWeight: 600,
                  textWrap: "nowrap",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {t("activity")}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "70%",
                }}
              >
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
            </Col>
            <Col
              style={{
                display: "flex",
                alignContent: "end",
                height: "100%",
              }}
              span={2}
            >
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
                <AiOutlineLoading3Quarters size={20} />
                {t("query")}
              </Button>
            </Col>
          </Row>
        }
        content2={<Tabs defaultActiveKey="1" items={items} />}
      />
    </>
  );
}

export default BargeImport;
