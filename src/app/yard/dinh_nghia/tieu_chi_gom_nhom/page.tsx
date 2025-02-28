"use client";
import LayoutContent from "@/components/layoutContent";
import { Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect } from "react";
import LocalExport from "./LocalExport";
import LocalImport from "./LocalImport";
import StorageExport from "./StorageExport";
import StorageImport from "./StorageImport";
import PrePlan from "./PrePlan";

export default function GroupingCriteria() {
  const t = useTranslations("GroupingCriteria");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("LocalExport"),
      children: (
        <>
          <LocalExport />
        </>
      ),
    },
    {
      key: "2",
      label: t("LocalImport"),
      children: <LocalImport />,
    },
    {
      key: "3",
      label: t("StorageExport"),
      children: <StorageExport />,
    },
    {
      key: "4",
      label: t("StorageImport"),
      children: <StorageImport />,
    },
    {
      key: "5",
      label: t("PrePlan"),
      children: <PrePlan />,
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
