/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/rules-of-hooks */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Card, Col, Input, Row, Select } from "antd";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import React, { useEffect, useRef, useState } from "react";
import { FaCheck } from "react-icons/fa";
import LayoutContent from "./../../../../components/layoutContent/index";
import { ColDef } from "@ag-grid-community/core";
import "./style.scss";
import { showError } from "@/hooks/useNotification";

export default function page() {
  // const t = useTranslations();
  const [search, setSearch] = useState("");
  const [selectedValue, setSelectedValue] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const [selectedContainer, setSelectedContainer] = useState<any>(null);
  // const [blockValue, setBlockValue] = useState<string | null>(null);
  // const [regionValue, setRegionValue] = useState<string | null>(null);

  dayjs.extend(utc);
  dayjs.extend(timezone);

  const handleChange = (value: string) => {
    console.log(`selected ${value}`);
    setSelectedValue(value);
  };
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);

    if (value.trim() === "") {
      gridRef.current?.api.setFilterModel(null);
    } else {
      const filterModel: any = {};

      if (selectedValue === "EIRNo") {
        filterModel.EIRNo = {
          filterType: "text",
          type: "contains",
          filter: value,
        };
      } else if (selectedValue === "TruckNo") {
        filterModel.TruckNo = {
          filterType: "text",
          type: "contains",
          filter: value,
        };
      }

      gridRef.current?.api.setFilterModel(filterModel);
    }
  };

  useEffect(() => {
    console.log(selectedContainer);
  }, [selectedContainer]);

  const rowDataContainerDetail: any[] = [];

  const columnDefsContainerDetail: ColDef[] = [
    { headerName: "Số Container", field: "containerQuantity", width: 160 },
    { headerName: "TT", field: "TT", width: 130 },
    { headerName: "Vị trí", field: "location", width: 140 },
    { headerName: "Tồn bãi", field: "unknow", width: 100 },
    { headerName: "Cảng đích", field: "fpod", width: 140 },
  ];

  const rowDataContainer = [
    {
      myRG: "F40F91E6-8110-47D5-84AC-4DCB9A29345A",
      EIRNo: "2410150010",
      TruckNo: "51N23234",
      EIR_SEQ: "1",
      ISO_SZTP: "25G0",
      OprID: "MSC",
      Note: " ",
      POD: null,
      FPOD: null,
      BookingNo: "BL8989",
      CmdID: null,
      TimeIn: "2024-10-15 13:31:39.750",
    },
    {
      myRG: "16D4FCCA-B08D-471E-92B6-58F368C1D9D2",
      EIRNo: "2410150018",
      TruckNo: "51A88887",
      EIR_SEQ: "1",
      ISO_SZTP: "22G0",
      OprID: "MAE",
      Note: " ",
      POD: null,
      FPOD: null,
      BookingNo: "BOOK1001",
      CmdID: null,
      TimeIn: "2024-10-15 14:06:45.583",
    },
    {
      myRG: "2176A89E-3D46-4323-8136-5828B9387D90",
      EIRNo: "2410150021",
      TruckNo: "GDTW5343",
      EIR_SEQ: "1",
      ISO_SZTP: "25G0",
      OprID: "MSC",
      Note: " ",
      POD: null,
      FPOD: null,
      BookingNo: "BK999",
      CmdID: null,
      TimeIn: "2024-10-15 14:18:28.553",
    },
    {
      myRG: "918478B6-31C8-4321-9A7A-35993169ABAC",
      EIRNo: "2410150022",
      TruckNo: "12345",
      EIR_SEQ: "1",
      ISO_SZTP: "25G0",
      OprID: "MAE",
      Note: " ",
      POD: null,
      FPOD: null,
      BookingNo: "BL5656",
      CmdID: null,
      TimeIn: "2024-10-15 14:20:31.997",
    },
    {
      myRG: "BBFF94D8-6248-483C-B71D-30F3CAC41A36",
      EIRNo: "2410150010",
      TruckNo: "51N23234",
      EIR_SEQ: "1",
      ISO_SZTP: "25G0",
      OprID: "MSC",
      Note: " ",
      POD: null,
      FPOD: null,
      BookingNo: "BL8989",
      CmdID: null,
      TimeIn: "2024-10-15 13:36:59.073",
    },
    {
      myRG: "5172DC8F-01BD-47F2-92F5-C721F61C7C9A",
      EIRNo: "2410150018",
      TruckNo: "1234566",
      EIR_SEQ: "1",
      ISO_SZTP: "22G0",
      OprID: "MAE",
      Note: " ",
      POD: null,
      FPOD: null,
      BookingNo: "BOOK1001",
      CmdID: null,
      TimeIn: "2024-10-15 14:12:26.987",
    },
    {
      myRG: "37B2FB58-3372-4844-98B6-1E07DE052618",
      EIRNo: "2410150024",
      TruckNo: "1234567",
      EIR_SEQ: "1",
      ISO_SZTP: "22G0",
      OprID: "MAE",
      Note: " ",
      POD: null,
      FPOD: null,
      BookingNo: "BK8386",
      CmdID: null,
      TimeIn: "2024-10-15 14:32:13.170",
    },
    {
      myRG: "ADC01118-565B-4B9F-A585-7CFA6B3393A5",
      EIRNo: "2502250005",
      TruckNo: "51r5565",
      EIR_SEQ: "1",
      ISO_SZTP: "22G0",
      OprID: "VOC",
      Note: " ",
      POD: null,
      FPOD: null,
      BookingNo: "556677",
      CmdID: null,
      TimeIn: "2025-02-25 10:54:25.590",
    },
  ];

  const columnDefsContainer: ColDef[] = [
    { headerName: "Số lệnh", field: "EIRNo", width: 160 },
    { headerName: "Số xe", field: "TruckNo", width: 150 },
    {
      headerName: "Thời gian",
      field: "TimeIn",
      width: 100,
      valueFormatter: (params) =>
        params.value
          ? dayjs.utc(params.value).tz("Asia/Ho_Chi_Minh").format("HH:mm")
          : "",
    },
  ];

  return (
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [3.5, 6.5], floatButton: true }}
      content1={
        <div className="left left-panel">
          <Row gutter={[12, 12]}>
            <Col span={16}>
              <Input
                className="input-search"
                placeholder="Tìm kiếm số lệnh hoặc số xe"
                value={search}
                onChange={handleSearch}
                allowClear
              />
            </Col>
            <Col span={8} style={{ display: "flex", justifyContent: "end" }}>
              <Select
                className="select-search"
                defaultValue="EIRNo"
                style={{ width: "100%" }}
                onChange={handleChange}
                options={[
                  { value: "EIRNo", label: "--Số lệnh--" },
                  { value: "TruckNo", label: "--Số xe--" },
                ]}
              />
            </Col>
          </Row>
          <Row>
            <Col span={24} style={{ marginTop: "10px" }}>
              <div className="aggrid-modern">
                <AgGridComponent
                  rowData={rowDataContainer || []}
                  columnDefs={columnDefsContainer}
                  gridRef={gridRef as React.RefObject<AgGridReact<any>>}
                  rowSelection="single"
                  columnFlex={1}
                  onRowDoubleClicked={(event) =>
                    setSelectedContainer(event.data)
                  }
                />
              </div>
            </Col>
          </Row>
        </div>
      }
      content2={
        <div className="content_empty right-panel">
          <Card
            className="top card-top"
            title={
              <div className="top__title">
                <h1>Số lệnh: {selectedContainer?.EIRNo}</h1>
              </div>
            }
          >
            <div className="top__content">
              <Row gutter={[16, 8]}>
                <Col span={4} className="top__content--item">
                  <span>Hãng khai thác: </span>
                  <span>{selectedContainer?.OprID}</span>
                </Col>
                <Col span={4} className="top__content--item">
                  <span>Kích cỡ: </span>
                  <span>{selectedContainer?.ISO_SZTP}</span>
                </Col>
                <Col span={6} className="top__content--item">
                  <span>Số Booking: </span>
                  <span>{selectedContainer?.BookingNo}</span>
                </Col>
                <Col span={6} className="top__content--item">
                  <span>Cảng dỡ/ cảng đích: </span>
                  <span>
                    {selectedContainer?.POD
                      ? selectedContainer?.POD / selectedContainer?.FPOD
                      : ".../..."}
                  </span>
                </Col>
              </Row>
            </div>
          </Card>
          <Card className="mid card-mid">
            <Row gutter={[16, 12]}>
              <Col span={6}>
                <Input
                  className="input-container"
                  name="containerNo"
                  placeholder="Số Container"
                  style={{ width: "100%" }}
                />
              </Col>
              <Col span={6}>
                <Select
                  className="select-block"
                  defaultValue="1"
                  style={{ width: "100%" }}
                  // onChange={(value) => setBlockValue(value)}
                  options={[
                    { value: "1", label: "--Chọn block--" },
                    { value: "A", label: "A" },
                  ]}
                />
              </Col>
              <Col span={6}>
                <Select
                  className="select-region"
                  defaultValue="EIRNo"
                  style={{ width: "100%" }}
                  // onChange={(value) => setRegionValue(value)}
                  options={[
                    { value: "1", label: "--Chọn Vùng--" },
                    { value: "A", label: "MR" },
                  ]}
                />
              </Col>
              <Col span={6}>
                <Button
                  className="btn-load"
                  type="primary"
                  style={{ width: "100%" }}
                  onClick={() =>
                    showError("Load fail/ Không có dữ liệu Cont stacking")
                  }
                >
                  Nạp dữ liệu
                </Button>
              </Col>
            </Row>
            <Row>
              <Col span={24} style={{ marginTop: "10px" }}>
                <div className="aggrid-modern">
                  <AgGridComponent
                    rowData={rowDataContainerDetail || []}
                    columnDefs={columnDefsContainerDetail}
                    gridRef={gridRef as React.RefObject<AgGridReact<any>>}
                    rowSelection="single"
                    columnFlex={1}
                    onRowDoubleClicked={(event) =>
                      setSelectedContainer(event.data)
                    }
                  />
                </div>
              </Col>
            </Row>
          </Card>
          <Card className="bot card-bot">
            <Row style={{ height: "100%" }} gutter={[0, 12]}>
              <Col span={20}>
                <Row className="row">
                  <Col span={24} className="textTitle">
                    <span>Số Container: </span>
                    <span>{selectedContainer?.containerNo}</span>
                  </Col>
                  <Col span={24} className="">
                    <span>Vị trí cont: </span>
                    <span>{selectedContainer?.location}</span>
                  </Col>
                  <Col span={24} className="">
                    <span>Thiết bị: </span>
                    <span>{selectedContainer?.device}</span>
                  </Col>
                </Row>
                <Row className="row">
                  <Col span={24} className="text">
                    <span>Ghi chú: </span>
                  </Col>
                </Row>
              </Col>
              <Col span={4}>
                <Button
                  className="btn-confirm"
                  onClick={() => showError("Vui lòng xác định số container")}
                  style={{ width: "100%", height: "100%" }}
                  type="primary"
                >
                  <FaCheck fontSize="32" color="white" />
                </Button>
              </Col>
            </Row>
          </Card>
        </div>
      }
    />
  );
}
