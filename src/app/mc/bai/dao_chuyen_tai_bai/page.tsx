"use client";
import LayoutContent from "@/components/layoutContent";
import { Tabs } from "antd";
import React, { useEffect } from "react";
import Waiting from "./Waiting";
import Complete from "./Complete";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";

export default function ShiftingInYard() {
  const t = useTranslations("ShiftingInYard");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Waiting"),
      children: (
        <>
          <Waiting />
        </>
      ),
    },
    {
      key: "2",
      label: t("Complete"),
      children: <Complete />,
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
