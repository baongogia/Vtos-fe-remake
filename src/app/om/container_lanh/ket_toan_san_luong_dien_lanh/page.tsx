/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Ctable from "@/components/basicUI/Ctable";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { Col, Row } from "antd";
import { ColumnsType } from "antd/es/table";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface ReportReferOutput {
  Id: number;
  select: boolean;
  shipNo: string;
  trip: string;
  containerNo: string;
  operator: string;
  type20: string;
  type40: string;
  isoSize: string;
  status: string;
  direction: string;
  plugDate: Date;
  unplugDate: Date;
  realTimePlug: number;
}

function ReportElectricalOutput() {
  const t = useTranslations("ReportElectricalOutput");
  const [data, setData] = useState<ReportReferOutput[]>([
    {
      Id: 1,
      select: true,
      shipNo: "VN12345",
      trip: "03",
      containerNo: "CONT1234567",
      operator: "OPR001",
      type20: "4",
      type40: "1",
      isoSize: "22G1",
      status: "Active",
      direction: "Import",
      plugDate: new Date("2024-10-01T08:00:00Z"),
      unplugDate: new Date("2024-10-05T14:00:00Z"),
      realTimePlug: 96,
    },
    {
      Id: 2,
      select: false,
      shipNo: "VN98765",
      trip: "07",
      containerNo: "CONT7654321",
      operator: "OPR002",
      type20: "2",
      type40: "2",
      isoSize: "45G1",
      status: "Inactive",
      direction: "Export",
      plugDate: new Date("2024-10-10T12:00:00Z"),
      unplugDate: new Date("2024-10-15T16:00:00Z"),
      realTimePlug: 120,
    },
    {
      Id: 3,
      select: true,
      shipNo: "VN45678",
      trip: "05",
      containerNo: "CONT4567890",
      operator: "OPR003",
      type20: "3",
      type40: "1",
      isoSize: "22R1",
      status: "Active",
      direction: "Import",
      plugDate: new Date("2024-10-12T09:00:00Z"),
      unplugDate: new Date("2024-10-14T11:00:00Z"),
      realTimePlug: 50,
    },
    {
      Id: 4,
      select: false,
      shipNo: "VN65432",
      trip: "01",
      containerNo: "CONT6543210",
      operator: "OPR004",
      type20: "1",
      type40: "3",
      isoSize: "42G1",
      status: "Inactive",
      direction: "Export",
      plugDate: new Date("2024-10-18T10:00:00Z"),
      unplugDate: new Date("2024-10-20T13:00:00Z"),
      realTimePlug: 75,
    },
    {
      Id: 5,
      select: true,
      shipNo: "VN11111",
      trip: "09",
      containerNo: "CONT1111222",
      operator: "OPR005",
      type20: "5",
      type40: "0",
      isoSize: "22U1",
      status: "Active",
      direction: "Import",
      plugDate: new Date("2024-10-21T15:00:00Z"),
      unplugDate: new Date("2024-10-22T17:00:00Z"),
      realTimePlug: 30,
    },
  ]);
  const handleCheckboxChange = (index: number) => {
    const newData = [...data];
    newData[index].select = !newData[index].select;
    setData(newData);
  };
  const columns: ColumnsType<ReportReferOutput> = [
    {
      title: "",
      dataIndex: "key",
      key: "index",
      width: "50px",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: t("select"),
      dataIndex: "select",
      key: "select",
      width: "80px",
      render: (_: any, record: ReportReferOutput, index: number) => (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <CcheckBox
            checked={record.select}
            onChange={() => handleCheckboxChange(index)}
          />
        </div>
      ),
    },
    {
      title: t("shipNo"),
      dataIndex: "shipNo",
      key: "shipNo",
      width: "150px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.shipNo.localeCompare(b.shipNo),
    },
    {
      title: t("trip"),
      dataIndex: "trip",
      key: "trip",
      width: "150px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.trip.localeCompare(b.trip),
    },
    {
      title: t("containerNo"),
      dataIndex: "containerNo",
      key: "containerNo",
      width: "150px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.containerNo.localeCompare(b.containerNo),
    },
    {
      title: t("operator"),
      dataIndex: "operator",
      key: "operator",
      width: "170px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.operator.localeCompare(b.operator),
    },
    {
      title: "20",
      dataIndex: "type20",
      key: "type20",
      width: "100px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.type20.localeCompare(b.type20),
    },
    {
      title: "40",
      dataIndex: "type40",
      key: "type40",
      width: "100px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.type40.localeCompare(b.type40),
    },
    {
      title: t("isoSize"),
      dataIndex: "isoSize",
      key: "isoSize",
      width: "170px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.isoSize.localeCompare(b.isoSize),
    },
    {
      title: t("status"),
      dataIndex: "status",
      key: "status",
      width: "170px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.status.localeCompare(b.status),
    },
    {
      title: t("direction"),
      dataIndex: "direction",
      key: "direction",
      width: "150px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.direction.localeCompare(b.direction),
    },
    {
      title: t("plugDate"),
      dataIndex: "plugDate",
      key: "plugDate",
      width: "170px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        new Date(a.plugDate).getTime() - new Date(b.plugDate).getTime(),
      render: (date: Date) => new Date(date).toLocaleDateString(),
    },
    {
      title: t("unplugDate"),
      dataIndex: "unplugDate",
      key: "unplugDate",
      width: "170px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        new Date(a.unplugDate).getTime() - new Date(b.unplugDate).getTime(),
      render: (date: Date) => new Date(date).toLocaleDateString(),
    },
    {
      title: t("realTimePlug"),
      dataIndex: "realTimePlug",
      key: "realTimePlug",
      width: "200px",
      sorter: (a: ReportReferOutput, b: ReportReferOutput) =>
        a.realTimePlug - b.realTimePlug,
    },
  ];

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <div className="container">
          <div className="container__section1">
            <Row gutter={12}>
              <Col className="gutter-row" span={1}>
                <CcheckBox></CcheckBox>
              </Col>
              <Col className="gutter-row" span={10}>
                <CdatePicker
                  placeholder="Từ ngày"
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
              <Col className="gutter-row" span={10}>
                <CdatePicker
                  placeholder="Đến ngày"
                  style={{ width: "100%", height: "36px" }}
                />
              </Col>
            </Row>
          </div>
          <div className="container__section2"></div>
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

export default ReportElectricalOutput;
