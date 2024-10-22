"use client";
import { Tabs } from "antd";
import { TabsProps } from "antd/lib";
import ProductionShift from "./productionShift";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import ContainerStatus from "./containerStatus";
import Country from "./Country";
import CleaningType from "./CleaningType";
import DamageType from "./DamageType";
import DamageUnit from "./DamageUnit";
import ContainerSection from "./ContainerSection";
import ReviewStatus from "./ReviewStatus";
import DamageStatus from "./DamageStatus";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Define the SharedDirectory interface

function SharedDirectory() {
  const t = useTranslations("SharedDirectory"); // Assuming 'SharedDirectory' is the namespace for translations
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("productionShift"), // Translated key for "Ca sản xuất"
      children: (
        <>
          <ProductionShift />
        </>
      ),
    },
    {
      key: "2",
      label: t("containerStatus"), // Translated key for "Tình Trạng Container"
      children: <ContainerStatus />,
    },
    {
      key: "3",
      label: t("country"), // Translated key for "Quốc Gia"
      children: <Country />,
    },
    {
      key: "4",
      label: t("cleaningType"), // Translated key for "Loại vệ sinh"
      children: <CleaningType />,
    },
    {
      key: "5",
      label: t("damageType"), // Translated key for "Loại hư hỏng"
      children: <DamageType />,
    },
    {
      key: "6",
      label: t("damageUnit"), // Translated key for "Đơn vị tính hư hỏng"
      children: <DamageUnit />,
    },
    {
      key: "7",
      label: t("containerSection"), // Translated key for "Bộ phận Container"
      children: <ContainerSection />,
    },
    {
      key: "8",
      label: t("reviewStatus"), // Translated key for "Tình trạng xem xét"
      children: <ReviewStatus />,
    },
    {
      key: "9",
      label: t("damageStatus"), // Translated key for "Tình trạng hư hỏng"
      children: <DamageStatus />,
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

export default SharedDirectory;
