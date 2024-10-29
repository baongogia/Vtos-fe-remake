import { Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React from "react";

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
