/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import Detail from "./Detail";
import General from "./General";

function YardInventoryStatistics() {
  const t = useTranslations("YardInventoryStatistics");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("detail"),
      children: <Detail />,
    },
    {
      key: "2",
      label: t("general"), // Translated key for "Đã đặt Trước"
      children: <General />,
    },
  ];
  return (
    <div style={{ backgroundColor: "white" }} className="">
      <Tabs items={items} tabBarStyle={{ paddingLeft: 12, paddingRight: 12, paddingTop: 12 }} />
    </div>
  );
}

export default YardInventoryStatistics;