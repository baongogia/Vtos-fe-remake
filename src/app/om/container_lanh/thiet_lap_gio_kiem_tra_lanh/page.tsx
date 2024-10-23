/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Ctable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { ColumnsType } from "antd/es/table";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

interface SettingTime {
  usage: boolean;
  checkTime: number;
}

function SettingContInspectionTime() {
  const t = useTranslations("SettingContInspectionTime");

  const [data, setData] = useState<SettingTime[]>([
    { usage: true, checkTime: 0 },
    { usage: false, checkTime: 30 },
    { usage: true, checkTime: 60 },
    { usage: false, checkTime: 120 },
    { usage: true, checkTime: 240 },
    { usage: true, checkTime: 15 },
    { usage: false, checkTime: 90 },
    { usage: true, checkTime: 180 },
    { usage: false, checkTime: 45 },
    { usage: true, checkTime: 300 },
  ]);

  const handleCheckboxChange = (index: number) => {
    const newData = [...data];
    newData[index].usage = !newData[index].usage;
    setData(newData);
  };

  const columns: ColumnsType<SettingTime> = [
    {
      title: "",
      dataIndex: "key",
      key: "index",
      width: "50px",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: t("usage"),
      dataIndex: "usage",
      key: "usage",
      render: (_: any, record: SettingTime, index: number) => (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <CcheckBox
            checked={record.usage}
            onChange={() => handleCheckboxChange(index)}
          />
        </div>
      ),
    },
    {
      title: t("checkTime"),
      dataIndex: "checkTime",
      key: "checkTime",
      sorter: (a: SettingTime, b: SettingTime) => a.checkTime - b.checkTime,
    },
  ];

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <InputSearch placeholder={t("search")} />
            <ActionButtons
              onAdd={() => console.log("Add clicked")}
              onSave={() => console.log("Save clicked")}
              onDelete={() => console.log("Delete clicked")}
            />
          </div>
          <Ctable columns={columns} pageSize={14} dataSource={data} />
        </>
      }
    />
  );
}

export default SettingContInspectionTime;
