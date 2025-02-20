"use client";
import { Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect } from "react";

import LayoutContent from "@/components/layoutContent";
import UnfinishedCommandList from "./unfinishedList";
import FinishedCommandList from "./finishedList";

function ConfirmServiceOrder() {
  const t = useTranslations("ConfirmServiceOrder");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("commandListNotFinish"),
      children: <UnfinishedCommandList />,
    },
    {
      key: "2",
      label: t("commandListFinish"),
      children: <FinishedCommandList />,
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
    <>
      <LayoutContent
        layoutType={1}
        content1={<Tabs defaultActiveKey="1" items={items} />}
      />
    </>
  );
}

export default ConfirmServiceOrder;
