"use client";
import LayoutContent from "@/components/layoutContent";
import { Tabs } from "antd";
import React, { useEffect } from "react";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import Assignment from "./Assignment";
import Print from "./Print";

export default function EquipmentAllocation() {
  const t = useTranslations("EquipmentAllocation");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Assignment"),
      children: (
        <>
          <Assignment />
        </>
      ),
    },
    {
      key: "2",
      label: t("Print"),
      children: <Print />,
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
      content1={<Tabs defaultActiveKey="1" items={items} />}
    />
  );
}
