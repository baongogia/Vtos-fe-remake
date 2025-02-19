"use client";
import LayoutContent from "@/components/layoutContent";
import { Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect } from "react";
import Vessel from "./Vessel";
import Opr from "./Opr";
import Cargotype from "./CargoType";
import Sztp from "./Sztp";
import Port from "./Port";
import Plan from "./Plan";
import Pod from "./Pod";
import Fpod from "./Fpod";

export default function ColorDefine() {
  const t = useTranslations("ColorDefine");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("vessel"),
      children: (
        <>
          <Vessel />
        </>
      ),
    },
    {
      key: "2",
      label: t("opr"),
      children: <Opr />,
    },
    {
      key: "3",
      label: t("cargotype"),
      children: <Cargotype />,
    },
    {
      key: "4",
      label: t("sztp"),
      children: <Sztp />,
    },
    {
      key: "5",
      label: t("port"),
      children: <Port />,
    },
    {
      key: "6",
      label: t("plan"),
      children: <Plan />,
    },
    {
      key: "7",
      label: t("pod"),
      children: <Pod />,
    },
    {
      key: "8",
      label: t("fpod"),
      children: <Fpod />,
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
