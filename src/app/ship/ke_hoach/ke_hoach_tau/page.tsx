/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Ctable from "@/components/basicUI/Ctable";
import LayoutContent from "@/components/layoutContent";
import { Schedule } from "@/model/ship/ship-schedule/schedule";
import {
  Col,
  Form,
  Radio,
  RadioChangeEvent,
  Row,
  Space,
  TableProps,
} from "antd";
import React, { useCallback, useEffect, useState } from "react";
import "./index.scss";
import Cselect from "@/components/basicUI/Cselect";
import { useTranslations } from "next-intl";
import Cbutton from "@/components/basicUI/Cbutton";
import { getVesselSchedule } from "@/services/om/api";
import { toast } from "react-toastify";

function ShipPlan() {
  const [value, setValue] = useState(1);
  const t = useTranslations("ShipPlan");
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const selectedShipKey = JSON.parse(
    localStorage.getItem("selectedData") || "{}"
  );

  const fetchDataCus = useCallback(async () => {
    try {
      const searchFilter: any = [];
      if (selectedShipKey?.shipCD)
        searchFilter.push({
          key: "shipCD",
          type: "ilike",
          value: selectedShipKey?.shipCD,
        });
      const res = await getVesselSchedule(searchFilter);
      const allData = res.data.data;
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, [selectedShipKey?.shipCD]);

  useEffect(() => {
    fetchDataCus();
  }, [fetchDataCus]);

  const [rowData, setRowData] = useState<Schedule[]>([]);

  const columns = [
    {
      title: "",
      dataIndex: "key",
      width: "60px",
      key: "index",
      render: (_: any, __: any, index: number) => index + 1,
      sorter: (a: any, b: any) => a.key - b.key,
      fixed: true,
    },
    {
      title: "Mã tàu",
      dataIndex: "shipCD",
      key: "shipId",
      sorter: (a: Schedule, b: Schedule) => a.shipId.localeCompare(b.shipId), // Example sorter, adjust as needed
      width: "315px",
    },
    {
      title: "Chuyến",
      dataIndex: "shipVoy",
      key: "trip",
      sorter: (a: Schedule, b: Schedule) => a.trip - b.trip, // Sorting based on string values
      width: "315px",
    },
    {
      title: "Năm",
      dataIndex: "shipYear",
      key: "year",
      sorter: (a: Schedule, b: Schedule) => a.year - b.year,
      width: "315px",
    },
    {
      title: "Key tàu",
      dataIndex: "shipKey",
      key: "shipKey",
      sorter: (a: Schedule, b: Schedule) => a.shipKey - b.shipKey,
      width: "315px",
    },
    {
      title: "Im-Voy.No",
      dataIndex: "imVoy",
      key: "imVoyNo",
      width: "315px",
      sorter: (a: Schedule, b: Schedule) => a.imVoyNo - b.imVoyNo,
    },
    {
      title: "Out-Voy.No",
      dataIndex: "exVoy",
      key: "outVoyNo",
      width: "315px",
      sorter: (a: Schedule, b: Schedule) => a.outVoyNo - b.outVoyNo,
    },
    {
      title: "Service in",
      dataIndex: "serviceIn",
      key: "serviceIn",
      width: "315px",
      sorter: (a: Schedule, b: Schedule) =>
        a.serviceIn.localeCompare(b.serviceIn),
    },
    {
      title: "Hãng tàu",
      dataIndex: "oprCD",
      key: "shipBrand",
      width: "315px",
      sorter: (a: Schedule, b: Schedule) =>
        a.shipBrand.localeCompare(b.shipBrand),
    },
    {
      title: "ATB",
      dataIndex: "atb",
      key: "ATB",
      width: "315px",
      sorter: (a: Schedule, b: Schedule) => a.ATB.localeCompare(b.ATB),
    },
    {
      title: "ATD",
      dataIndex: "atd",
      key: "ATD",
      width: "315px",
      sorter: (a: Schedule, b: Schedule) => a.ATD.localeCompare(b.ATD),
    },
  ];

  const [form] = Form.useForm();
  const [selectedRowKey, setSelectedRowKey] = useState<React.Key | null>(null);
  const [selectedData, setSelectedData] = useState<Schedule | null>(null);

  const onRowClick = (record: Schedule) => {
    if (record.shipId === selectedRowKey) {
      form.resetFields();
      setSelectedRowKey(null);
      setSelectedData(null);
    } else {
      setSelectedRowKey(record.shipId);
      setSelectedData(record);
      form.setFieldsValue(record);
    }
  };

  const onChange: TableProps<Schedule>["onChange"] = (
    pagination,
    filters,
    sorter,
    extra
  ) => {
    console.log("params", pagination, filters, sorter, extra);
  };

  const rowClassName = (record: Schedule) => {
    return record.shipId === selectedRowKey ? "selected-row" : "";
  };

  const onButtonClick = () => {
    if (selectedData) {
      localStorage.setItem("selectedData", JSON.stringify(selectedData));
      // // Trigger a custom event to notify other components that localStorage has changed
      const storageEvent = new Event("localStorageUpdate");
      window.dispatchEvent(storageEvent);
    } else {
      console.log("No data selected");
    }
  };

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Row
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: 12,
            }}
            gutter={12}
          >
            <Col span={17}>
              <Radio.Group onChange={onChangeRadio} value={value}>
                <Space direction="horizontal">
                  <Radio value={1}>Trước khi tàu cập bến</Radio>
                  <Radio value={2}>Sau khi tàu cập bến</Radio>
                </Space>
              </Radio.Group>
            </Col>

            <Col span={6}>
              <Cselect
                showSearch
                label="Năm"
                style={{ width: "100%", height: 36 }}
                options={[
                  { value: "1", label: "2024" },
                  { value: "2", label: "2023" },
                  { value: "3", label: "2022" },
                ]}
              />
            </Col>
            <Col span={1}>
              <Cbutton
                style={{ width: "100%" }}
                origin={{}}
                onClick={onButtonClick}
              >
                {t("open")}
              </Cbutton>
            </Col>
          </Row>
          <div className="tableHT">
            <Ctable<Schedule>
              columns={columns}
              dataSource={rowData}
              onChange={onChange}
              rowClassName={rowClassName}
              rowKey="shipId"
              onRow={(record) => ({
                onClick: () => onRowClick(record),
              })}
              scroll={{ x: "max-content" }}
            />
          </div>
        </>
      }
    />
  );
}

export default ShipPlan;
