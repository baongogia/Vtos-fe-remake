"use client";
import LayoutContent from "@/components/layoutContent";
import { Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import CleaningType from "./CleaningType";
import ContainerSection from "./ContainerSection";
import ContainerStatus from "./containerStatus";
import Country from "./Country";
import DamageReviewStatus from "./DamageReviewStatus";
import DamageStatus from "./DamageStatus";
import DamageType from "./DamageType";
import DamageUnit from "./DamageUnit";
import PortOfDelivery from "./PortOfDelivery";
import PowerFailureStatus from "./PowerFailureStatus";
import ProductionShift from "./productionShift";
import SanitaryReviewStatus from "./ReviewStatus";
import { useEffect } from "react";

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
      children: <SanitaryReviewStatus />,
    },
    {
      key: "9",
      label: t("DamageReviewStatus"), // Translated key for "Tình trạng hư hỏng"
      children: <DamageReviewStatus />,
    },
    {
      key: "10",
      label: t("damageStatus"), // Translated key for "Tình trạng hư hỏng"
      children: <DamageStatus />,
    },
    {
      key: "11",
      label: t("PowerFailureStatus"), // Translated key for "Tình trạng hư hỏng"
      children: <PowerFailureStatus />,
    },
    {
      key: "12",
      label: t("PortOfDelivery"), // Translated key for "Tình trạng hư hỏng"
      children: <PortOfDelivery />,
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

export default SharedDirectory;
