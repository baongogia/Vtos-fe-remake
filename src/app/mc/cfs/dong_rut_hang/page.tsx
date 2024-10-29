import { Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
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
