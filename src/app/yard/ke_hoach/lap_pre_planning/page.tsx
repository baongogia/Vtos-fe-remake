/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Tabs } from "antd";
import { TabsProps } from "antd/lib";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import BlockGrading from "./BlockGrading";
// import SelectBarge from "./SelectBarge";
import MainScreen from "./MainScreen";
import { useEffect } from "react";

// Define the SharedDirectory interface

function CreatePrePlanning() {
  const t = useTranslations("CreatePrePlanning"); // Assuming 'CreatePrePlanning' is the namespace for translations
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("mainScreen"),
      children: (
        <>
          <MainScreen />
        </>
      ),
    },
    {
      key: "2",
      label: t("blockGrading"),
      children: (
        <>
          <BlockGrading />
        </>
      ),
    },
    // {
    //   key: "3",
    //   label: t("selectBarge"),
    //   children: <SelectBarge />,
    // }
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

export default CreatePrePlanning;
