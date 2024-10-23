/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Col, DatePicker, Input, Row, Select } from "antd";
import LayoutContent from "@/components/layoutContent";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import ActionButtons from "@/components/action-button";
import Ctable from "@/components/basicUI/Ctable";
import { ColumnsType } from "antd/es/table";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputShip from "@/components/chooseShip";

interface usageHours {
  containerNo: string;
  type20: string;
  type40: string;
  shipTrip: string;
  arrivalDate: Date;
  plugDate: Date;
  unplugDate: Date;
  hour: number;
}

function ReeferElectricityUsageHours() {
  const t = useTranslations("ReeferElectricityUsageHours");
  const [data] = useState<usageHours[]>([
    {
      containerNo: "ABC123",
      type20: "TypeA",
      type40: "TypeB",
      shipTrip: "Titanic / Trip1",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 0,
    },
    {
      containerNo: "DEF456",
      type20: "TypeC",
      type40: "TypeD",
      shipTrip: "Addressa / Trip2",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 30,
    },
    {
      containerNo: "GHI789",
      type20: "TypeE",
      type40: "TypeF",
      shipTrip: "Bossanova / Trip3",
      arrivalDate: new Date(),
      plugDate: new Date(),
      unplugDate: new Date(),
      hour: 60,
    },
  ]);
  const columns: ColumnsType<usageHours> = [
    {
      title: "",
      dataIndex: "key",
      key: "index",
      width: "50px",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: t("containerNo"),
      dataIndex: "containerNo",
      key: "containerNo",
      sorter: (a: usageHours, b: usageHours) =>
        a.containerNo.localeCompare(b.containerNo),
    },
    {
      title: "20",
      dataIndex: "type20",
      key: "type20",
      sorter: (a: usageHours, b: usageHours) =>
        a.type20.localeCompare(b.type20),
    },
    {
      title: "40",
      dataIndex: "type40",
      key: "type40",
      sorter: (a: usageHours, b: usageHours) =>
        a.type40.localeCompare(b.type40),
    },
    {
      title: t("shipTrip"),
      dataIndex: "shipTrip",
      key: "shipTrip",
      sorter: (a: usageHours, b: usageHours) =>
        a.shipTrip.localeCompare(b.shipTrip),
    },
    {
      title: t("arrivalDate"),
      dataIndex: "arrivalDate",
      key: "arrivalDate",
      sorter: (a: usageHours, b: usageHours) =>
        new Date(a.arrivalDate).getTime() - new Date(b.arrivalDate).getTime(),
      render: (date: Date) => new Date(date).toLocaleDateString(),
    },
    {
      title: t("plugDate"),
      dataIndex: "plugDate",
      key: "plugDate",
      sorter: (a: usageHours, b: usageHours) =>
        new Date(a.plugDate).getTime() - new Date(b.plugDate).getTime(),
      render: (date: Date) => new Date(date).toLocaleDateString(),
    },
    {
      title: t("unplugDate"),
      dataIndex: "unplugDate",
      key: "unplugDate",
      sorter: (a: usageHours, b: usageHours) =>
        new Date(a.unplugDate).getTime() - new Date(b.unplugDate).getTime(),
      render: (date: Date) => new Date(date).toLocaleDateString(),
    },
    {
      title: t("hour"),
      dataIndex: "hour",
      key: "hour",
      sorter: (a: usageHours, b: usageHours) => a.hour - b.hour,
    },
  ];
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <div>
          <Row gutter={12}>
            <Col className="gutter-row" span={3}>
              <DatePicker
                placeholder={t("selectMonth")}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>
            <Col className="gutter-row" span={3}>
              <DatePicker
                placeholder={t("selectYear")}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>
            <Col className="gutter-row" span={3}>
              <InputShip />
            </Col>
            <Col className="gutter-row" span={3}>
              <Input
                placeholder={t("inputSize")}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>
            <Col className="gutter-row" span={3}>
              <Select
                showSearch
                placeholder={t("selectStatus")}
                optionFilterProp="label"
                style={{ width: "100%", height: "36px" }}
                options={[
                  { value: "jack", label: "Jack" },
                  { value: "lucy", label: "Lucy" },
                  { value: "Yiminghe", label: "Yiminghe" },
                ]}
              />
            </Col>
            <Col className="gutter-row" span={3}>
              <Select
                showSearch
                placeholder={t("selectShipCompany")}
                optionFilterProp="label"
                style={{ width: "100%", height: "36px" }}
                options={[
                  { value: "jack", label: "Jack" },
                  { value: "lucy", label: "Lucy" },
                  { value: "Yiminghe", label: "Yiminghe" },
                  { value: "disabled", label: "Disabled", disabled: true },
                ]}
              />
            </Col>
            <Col className="gutter-row" span={3}>
              <Select
                showSearch
                placeholder={t("selectDirection")}
                optionFilterProp="label"
                style={{ width: "100%", height: "36px" }}
                options={[
                  { value: "jack", label: "Jack" },
                  { value: "lucy", label: "Lucy" },
                  { value: "Yiminghe", label: "Yiminghe" },
                  { value: "disabled", label: "Disabled", disabled: true },
                ]}
              />
            </Col>
            <Col className="gutter-row" span={3}>
              <Button
                className="query-button"
                icon={<AiOutlineLoading3Quarters />}
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                }}
              >
                {t("query")}
              </Button>
            </Col>
          </Row>
        </div>
      }
      content2={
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

export default ReeferElectricityUsageHours;
