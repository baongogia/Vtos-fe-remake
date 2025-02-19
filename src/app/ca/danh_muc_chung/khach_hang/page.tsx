/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Tabs, TabsProps } from "antd";
import Operator from "./Operator";
import Agency from "./Agency";
import Shipper from "./Shipper";
import { useTranslations } from "next-intl";
import LayoutContent from "@/components/layoutContent";
import { useEffect } from "react";
const Customer = () => {
  const t = useTranslations("Custommer");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Operator"),
      children: (
        <>
          <Operator />
        </>
      ),
    },
    {
      key: "2",
      label: t("Agent"),
      children: (
        <>
          <Agency />
        </>
      ),
    },
    {
      key: "3",
      label: t("Owner"),
      children: (
        <>
          <Shipper />
        </>
      ),
    },
  ];
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  return (
    <LayoutContent
      layoutType={1}
      content1={<Tabs defaultActiveKey="1" items={items} tabBarGutter={100} />}
    />
  );
};

export default Customer;
