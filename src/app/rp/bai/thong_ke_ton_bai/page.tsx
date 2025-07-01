/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import Detail from "./Detail";
import { useState } from "react";
import General from "./General";
import "./index.scss";

function YardInventoryStatistics() {
  const t = useTranslations("YardInventoryStatistics");
  const [filter, setFilter] = useState<any>({});
  // const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("detail"),
      children:
        <Detail
          filter={filter}
          setFilter={setFilter}
          // onSubmit={submitCount}
          activeTabKey={activeTabKey}
        />,
    },
    {
      key: "2",
      label: t("general"), // Translated key for "Đã đặt Trước"
      children:
        <General
          filter={filter}
          // onSubmit={submitCount}
          activeTabKey={activeTabKey}
        />,
    },
  ];
  return (
    <div className="statistics-container">
      <Tabs items={items} tabBarStyle={{ paddingLeft: 12, paddingRight: 12, paddingTop: 12 }} onChange={setActiveTabKey} />
    </div>
  );
}

export default YardInventoryStatistics;