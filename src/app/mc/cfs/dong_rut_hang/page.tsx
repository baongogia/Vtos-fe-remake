"use client";
import { Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect } from "react";
import LoadingCargo from "./loadingCargo";
import UnloadingCargo from "./unloadingCargo";
import LayoutContent from "@/components/layoutContent";

function StuffingUnstuffingEmptyContainer() {
  const t = useTranslations("StuffingUnstuffingEmptyContainer");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("stuffingCommodity"),
      children: (
        <>
          <LoadingCargo />
        </>
      ),
    },
    {
      key: "2",
      label: t("strippingCommodity"),
      children: <UnloadingCargo />,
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

export default StuffingUnstuffingEmptyContainer;
