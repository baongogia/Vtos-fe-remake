/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Tabs } from "antd";
import { TabsProps } from "antd/lib";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import UpdateVGMInfor from "./Update";
import Query from "./Query";
import { useEffect } from "react";

// Define the SharedDirectory interface

function UpdateInforVGM() {
  const t = useTranslations("UpdateInforVGM"); // Assuming 'UpdateInforVGM' is the namespace for translations
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("update"), // Translated key for "Ca sản xuất"
      children: (
        <>
          <UpdateVGMInfor />
        </>
      ),
    },
    {
      key: "2",
      label: t("query"), // Translated key for "Tình Trạng Container"
      children: <Query />,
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

export default UpdateInforVGM;
