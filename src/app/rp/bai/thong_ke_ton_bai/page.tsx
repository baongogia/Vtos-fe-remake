/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import Detail from "./Detail";
import { useState } from "react";
import General from "./General";
import "./index.scss";
import LayoutContent from "@/components/layoutContent";

function YardInventoryStatistics() {
  const t = useTranslations("YardInventoryStatistics");
  const [filter, setFilter] = useState<any>({});
  const [activeTabKey, setActiveTabKey] = useState("1");

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("detail"),
      children: (
        <Detail
          filter={filter}
          setFilter={setFilter}
          activeTabKey={activeTabKey}
        />
      ),
    },
    {
      key: "2",
      label: t("general"),
      children: <General filter={filter} activeTabKey={activeTabKey} />,
    },
  ];
  return (
    <>
      <LayoutContent
        layoutType={1}
        content1={
          <div
            className="yardInventoryStatistics_page-area"
            style={{ height: "100%" }}
          >
            <Tabs items={items} onChange={setActiveTabKey} />
          </div>
        }
      />
    </>
  );
}

export default YardInventoryStatistics;
