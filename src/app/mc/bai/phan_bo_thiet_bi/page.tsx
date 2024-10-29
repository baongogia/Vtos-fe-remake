import LayoutContent from "@/components/layoutContent";
import { Tabs } from "antd";
import React from "react";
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
  return (
    <LayoutContent
      layoutType={1}
      content1={<Tabs defaultActiveKey="1" items={items} />}
    />
  );
}
