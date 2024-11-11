/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React from "react";
import CancelVesselTransfer from "./CancelVesselTransfer";
import ChargeEmptyContainer from "./ChargeEmptyContainer";
import TemporaryImportForReExport from "./TemporaryImport";

const VesselTransfer: React.FC = () => {
  const t = useTranslations("VesselTransfer");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("cancel"), // Translated key for "Hủy xuất tàu"
      children: (
        <>
          <CancelVesselTransfer />
        </>
      ),
    },
    {
      key: "2",
      label: t("tab2"), // Translated key for "Xếp dỡ rỗng"
      children: <ChargeEmptyContainer />,
    },
    {
      key: "3",
      label: t("tab3"), // Translated key for "Tạm nhập tái xuất"
      children: <TemporaryImportForReExport />,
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
};

export default VesselTransfer;
