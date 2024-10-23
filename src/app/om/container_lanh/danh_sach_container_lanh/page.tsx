/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Button, Checkbox, Col, Row, Select } from "antd";
import LayoutContent from "@/components/layoutContent";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import ActionButtons from "@/components/action-button";
import Ctable from "@/components/basicUI/Ctable";
import { ColumnsType } from "antd/es/table";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputShip from "@/components/chooseShip";

interface coldReefer {
  shipNo: string;
  year: number;
  trip: number;
  direction: string;
  containerNo: string;
  owner: string;
  yardPosition: string;
  isoSize: string;
  fe: string;
  temPlug: string;
  unplugDate: Date;
  temUnplug: string;
  testDate: Date;
  testTem: string;
  note: string;
  lsrf: string;
}
function ReeferList() {
  const t = useTranslations("ReeferList");
  const [data] = useState<coldReefer[]>([
    {
      shipNo: "12345",
      year: 2024,
      trip: 1,
      direction: "North",
      containerNo: "ABC123",
      owner: "OwnerA",
      yardPosition: "YP-1",
      isoSize: "20",
      fe: "FE-1",
      temPlug: "4°C",
      unplugDate: new Date(),
      temUnplug: "6°C",
      testDate: new Date(),
      testTem: "5°C",
      note: "Test note",
      lsrf: "LSRF-123",
    },
    {
      shipNo: "67890",
      year: 2024,
      trip: 2,
      direction: "South",
      containerNo: "DEF456",
      owner: "OwnerB",
      yardPosition: "YP-2",
      isoSize: "40",
      fe: "FE-2",
      temPlug: "5°C",
      unplugDate: new Date(),
      temUnplug: "7°C",
      testDate: new Date(),
      testTem: "6°C",
      note: "Test note 2",
      lsrf: "LSRF-456",
    },
    {
      shipNo: "11223",
      year: 2024,
      trip: 3,
      direction: "East",
      containerNo: "GHI789",
      owner: "OwnerC",
      yardPosition: "YP-3",
      isoSize: "45",
      fe: "FE-3",
      temPlug: "3°C",
      unplugDate: new Date(),
      temUnplug: "4°C",
      testDate: new Date(),
      testTem: "4.5°C",
      note: "Test note 3",
      lsrf: "LSRF-789",
    },
  ]);
  const columns: ColumnsType<coldReefer> = [
    {
      title: "",
      dataIndex: "key",
      key: "index",
      width: "50px",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: t("shipNo"),
      dataIndex: "shipNo",
      key: "shipNo",
      width: "150px",
      sorter: (a: coldReefer, b: coldReefer) =>
        a.shipNo.localeCompare(b.shipNo),
    },
    {
      title: t("year"),
      dataIndex: "year",
      key: "year",
      width: "100px",
      sorter: (a: coldReefer, b: coldReefer) => a.year - b.year,
    },
    {
      title: t("trip"),
      dataIndex: "trip",
      key: "trip",
      width: "100px",
      sorter: (a: coldReefer, b: coldReefer) => a.trip - b.trip,
    },
    {
      title: t("direction"),
      dataIndex: "direction",
      key: "direction",
      width: "100px",
      sorter: (a: coldReefer, b: coldReefer) =>
        a.direction.localeCompare(b.direction),
    },
    {
      title: t("containerNo"),
      dataIndex: "containerNo",
      key: "containerNo",
      width: "150px",
      sorter: (a: coldReefer, b: coldReefer) =>
        a.containerNo.localeCompare(b.containerNo),
    },
    {
      title: t("owner"),
      dataIndex: "owner",
      key: "owner",
      width: "150px",
      sorter: (a: coldReefer, b: coldReefer) => a.owner.localeCompare(b.owner),
    },
    {
      title: t("yardPosition"),
      dataIndex: "yardPosition",
      key: "yardPosition",
      width: "150px",
      sorter: (a: coldReefer, b: coldReefer) =>
        a.yardPosition.localeCompare(b.yardPosition),
    },
    {
      title: t("isoSize"),
      dataIndex: "isoSize",
      key: "isoSize",
      width: "150px",
      sorter: (a: coldReefer, b: coldReefer) =>
        a.isoSize.localeCompare(b.isoSize),
    },
    {
      title: t("fe"),
      dataIndex: "fe",
      key: "fe",
      width: "100px",
      sorter: (a: coldReefer, b: coldReefer) => a.fe.localeCompare(b.fe),
    },
    {
      title: t("temPlug"),
      dataIndex: "temPlug",
      key: "temPlug",
      width: "200px",
      sorter: (a: coldReefer, b: coldReefer) =>
        a.temPlug.localeCompare(b.temPlug),
    },
    {
      title: t("unplugDate"),
      dataIndex: "unplugDate",
      key: "unplugDate",
      width: "150px",
      sorter: (a: coldReefer, b: coldReefer) =>
        new Date(a.unplugDate).getTime() - new Date(b.unplugDate).getTime(),
      render: (date: Date) => new Date(date).toLocaleDateString(),
    },
    {
      title: t("temUnplug"),
      dataIndex: "temUnplug",
      key: "temUnplug",
      width: "200px",
      sorter: (a: coldReefer, b: coldReefer) =>
        a.temUnplug.localeCompare(b.temUnplug),
    },
    {
      title: t("testDate"),
      dataIndex: "testDate",
      key: "testDate",
      width: "150px",
      sorter: (a: coldReefer, b: coldReefer) =>
        new Date(a.testDate).getTime() - new Date(b.testDate).getTime(),
      render: (date: Date) => new Date(date).toLocaleDateString(),
    },
    {
      title: t("testTem"),
      dataIndex: "testTem",
      key: "testTem",
      width: "200px",
      sorter: (a: coldReefer, b: coldReefer) =>
        a.testTem.localeCompare(b.testTem),
    },
    {
      title: t("note"),
      dataIndex: "note",
      key: "note",
      width: "100px",
    },
    {
      title: t("lsrf"),
      dataIndex: "lsrf",
      key: "lsrf",
      width: "100px",
      sorter: (a: coldReefer, b: coldReefer) => a.lsrf.localeCompare(b.lsrf),
    },
  ];
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <div>
          <Row gutter={12}>
            <Col className="gutter-row" span={2}>
              <Checkbox style={{ padding: "7px 0px 0px 30px" }}>
                {t("saveyard")}
              </Checkbox>
            </Col>
            <Col className="gutter-row" span={4}>
              <InputShip />
            </Col>
            <Col className="gutter-row" span={4}>
              <Select
                showSearch
                placeholder={t("shipBrand")}
                optionFilterProp="label"
                style={{ width: "100%", height: "36px" }}
                options={[
                  { value: "jack", label: "Jack" },
                  { value: "lucy", label: "Lucy" },
                  { value: "Yiminghe", label: "Yiminghe" },
                ]}
              />
            </Col>
            <Col className="gutter-row" span={4}>
              <Select
                showSearch
                placeholder={t("shipStatus")}
                optionFilterProp="label"
                style={{ width: "100%", height: "36px" }}
                options={[
                  { value: "jack", label: "Jack" },
                  { value: "lucy", label: "Lucy" },
                  { value: "Yiminghe", label: "Yiminghe" },
                ]}
              />
            </Col>
            <Col className="gutter-row" span={4}>
              <Select
                showSearch
                placeholder={t("operator")}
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
            <Col className="gutter-row" span={4}>
              <Select
                showSearch
                placeholder={t("plugDirection")}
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
            <Col className="gutter-row" span={2}>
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
          <Ctable
            columns={columns}
            pageSize={14}
            dataSource={data}
            // rowKey={(record, index) => index.toString()} // Use index as key
          />
        </>
      }
    />
  );
}

export default ReeferList;
