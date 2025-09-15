/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  Button,
  Checkbox,
  Col,
  Form,
  Row,
  Switch,
  Tabs,
  TabsProps,
} from "antd";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import "./style.scss";
import Total from "./Total";
import Details from "./Details";
import CcheckBox from "@/components/basicUI/CcheckBox";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import CTransferPortSelect from "@/components/basicUI/CapiSelect/TransferPortSelect";
import CDeliveryPortSelect from "@/components/basicUI/CapiSelect/DeliveryPortSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import dayjs from "dayjs";

export interface SumCont {
  sum20f?: number;
  sum20e?: number;
  sum20r?: number;
  sum40f?: number;
  sum40e?: number;
  sum40r?: number;
  sum45f?: number;
  sum45e?: number;
  sum45r?: number;
  sum20frf?: number;
  sum20erf?: number;
  sum40erf?: number;
  sum40frf?: number;
  totalContainers?: number;
  totalTeu?: number;
  totalWeight?: number;
}

function GateInOut() {
  const t = useTranslations("GateInOut");
  const [form] = Form.useForm();
  const [filter, setFilter] = useState<any>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [orderOverdue, setOrderOverdue] = useState(false);

  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  const [sizeCheckboxes, setSizeCheckboxes] = useState({
    chkInCheck: false,
    chkOutCheck: false,
  });

  const [stuffUnStuff, setStuffUnStuff] = useState({
    loadCargo: false,
    unloadCargo: false,
    exclude: true,
  });

  const handleSizeChange = (key: "chkInCheck" | "chkOutCheck") => {
    setSizeCheckboxes((prev) => ({
      ...prev,
      [key]: !prev[key], // Đảo giá trị true/false khi click
    }));
  };

  const handleStuffUnStuffChange = (
    key: "loadCargo" | "unloadCargo" | "exclude",
    checked: boolean
  ) => {
    setStuffUnStuff((prev) => {
      if (key === "exclude") {
        // nếu đang bật exclude => tắt 2 chọn còn lại
        if (checked) {
          return { loadCargo: false, unloadCargo: false, exclude: true };
        }
        // tắt exclude thôi
        return { ...prev, exclude: false };
      } else {
        // key là loadCargo hoặc unloadCargo
        if (checked) {
          // bật 1 trong 2 => tắt exclude
          return { ...prev, [key]: true, exclude: false };
        } else {
          // tắt checkbox đó thôi
          return { ...prev, [key]: false };
        }
      }
    });
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("details"),
      children: (
        <>
          <Details
            filter={filter}
            onSubmit={submitCount}
            activeTabKey={activeTabKey}
            // setFullData={setFullData}
          />
        </>
      ),
    },
    {
      key: "2",
      label: t("Total"),
      children: (
        <Total
          filter={filter}
          onSubmit={submitCount}
          activeTabKey={activeTabKey}
          // fullData={fullData}
        />
      ),
    },
  ];

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const toUtcStartOfDay = (d: dayjs.Dayjs) =>
    new Date(Date.UTC(d.year(), d.month(), d.date(), 0, 0, 0, 0)).toISOString();
  const toUtcEndOfDay = (d: dayjs.Dayjs) =>
    new Date(
      Date.UTC(d.year(), d.month(), d.date(), 23, 59, 59, 999)
    ).toISOString();

  const onFinish = (values: any) => {
    const { ...filteredValues } = values;
    const timeIn = startDate ? toUtcStartOfDay(startDate) : "";
    const timeOut = endDate ? toUtcEndOfDay(endDate) : "";
    const chkIn = sizeCheckboxes.chkInCheck;
    const chkOut = sizeCheckboxes.chkOutCheck;
    const chkQuaHanLenh = orderOverdue;

    // Xây dựng mảng chkStuffUnStuff
    const chkStuffUnStuff: string[] = [];
    if (stuffUnStuff.loadCargo) chkStuffUnStuff.push("DONGHANG");
    if (stuffUnStuff.unloadCargo) chkStuffUnStuff.push("RUTHANG");
    if (stuffUnStuff.exclude) chkStuffUnStuff.push("LOAITRU");

    setFilter({
      ...filteredValues,
      chkQuaHanLenh,
      timeIn,
      timeOut,
      chkIn,
      chkOut,
      chkStuffUnStuff,
    });
    setSubmitCount((prev) => prev + 1);
  };

  return (
    <div className="gateInOut_area">
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [2, 8] }}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            initialValues={{
              filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
            }}
          >
            <Row
              style={{ display: "flex", justifyContent: "center" }}
              gutter={[12, 12]}
            >
              <Col span={24}>
                <div className="inOut-checkbox">
                  <Row gutter={[12, 4]} className="inOut-checkbox-row">
                    <Col style={{ width: "max-content" }}>
                      <Form.Item name="chkIn">
                        <CcheckBox
                          className="custom-checkbox"
                          checked={sizeCheckboxes.chkInCheck}
                          onChange={() => handleSizeChange("chkInCheck")}
                        >
                          {t("enterGate")}
                        </CcheckBox>
                      </Form.Item>
                    </Col>
                    <Col>
                      <Form.Item name="chkOut">
                        <CcheckBox
                          className="custom-checkbox"
                          checked={sizeCheckboxes.chkOutCheck}
                          onChange={() => handleSizeChange("chkOutCheck")}
                        >
                          {t("exitGate")}
                        </CcheckBox>
                      </Form.Item>
                    </Col>
                  </Row>
                  <Col className="orderOverdue-switch">
                    <p>{t("orderOverdue")}</p>
                    <Switch
                      checked={orderOverdue}
                      onChange={(checked) => setOrderOverdue(checked)}
                      style={{
                        border: "1.5px solid #5dc9ef",
                      }}
                    />
                  </Col>
                </div>
              </Col>
              <Col span={24}>
                <Form.Item name="filterDateRange" style={{ width: "100%" }}>
                  <CRangePicker
                    placeholder={[t("timeIn"), t("timeOut")]}
                    className="input-field"
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                        setStartDate(dates[0]);
                        setEndDate(dates[1]);
                      } else {
                        setStartDate(null);
                        setEndDate(null);
                      }
                    }}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="operationCode">
                  <CoperatorSelect
                    className="full"
                    label={t("operator")}
                    isOpr
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="">
                  <CntrClassSelect className="full" label={t("direction")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="isTruckBarge">
                  <Cselect
                    className="full"
                    label={t("vehicle")}
                    options={[
                      {
                        value: "0",
                        label: t("all"),
                      },
                      {
                        value: "B",
                        label: t("barge"),
                      },
                      {
                        value: "T",
                        label: t("truck"),
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="cjModeCD">
                  {/* <CSolutionSelect className="full" label={t("plan")} /> */}
                  <Cselect
                    className="full"
                    label={t("plan")}
                    options={[
                      {
                        value: null,
                        label: t("all"),
                      },
                      {
                        value: "HBAI",
                        label: t("haBai"),
                      },
                      {
                        value: "CAPR",
                        label: t("capRong"),
                      },
                      {
                        value: "TRAR",
                        label: t("traRong"),
                      },
                      {
                        value: "LAYN",
                        label: t("layNguyen"),
                      },
                    ]}
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="dMethodCD">
                  <DeliveryMethodSelect
                    className="full"
                    label={t("deliveryMethod")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="cargoType">
                  <CcargoTypeSelect className="full" label={t("cargoType")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="paymentType">
                  <Cselect
                    className="full"
                    label={t("paymentMethod")}
                    allowClear
                    options={[
                      {
                        value: null,
                        label: t("all"),
                      },
                      {
                        value: "C",
                        label: t("payNow"),
                      },
                      {
                        value: "M",
                        label: t("payAfter"),
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="isLocal">
                  <CLFSelect className="full" label={t("domesticOrForeign")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="isoSztp">
                  <Cselect
                    className="full"
                    label={t("size")}
                    allowClear
                    options={[
                      {
                        value: "20",
                        label: "20",
                      },
                      {
                        value: "40",
                        label: "40",
                      },
                      {
                        value: "45",
                        label: "45",
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="status">
                  <CFESelect className="full" label={t("F/E")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="cmStatus">
                  <CStateModeSelect className="full" label={t("status")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="transistCD">
                  <CTransferPortSelect
                    className="full"
                    label={t("transshipmentPort")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="receiveDeliveryPort">
                  <CDeliveryPortSelect
                    className="full"
                    label={t("deliveryPort")}
                  />
                </Form.Item>
              </Col>
              <div
                style={{
                  width: "100%",
                  paddingLeft: "6px",
                  paddingRight: "6px",
                }}
              >
                <Col
                  span={24}
                  style={{
                    border: "1px solid #d9d9d9",
                    padding: "6px 12px",
                    height: "auto",
                    display: "flex",
                    flexDirection: "column",
                    width: "100%",
                    borderRadius: "8px",
                  }}
                >
                  <Form.Item name="chkStuffUnStuff" style={{ width: "100%" }}>
                    <div className="checkBoxRow">
                      <div className="checkBox-item">
                        <Checkbox
                          className="custom-checkbox"
                          checked={stuffUnStuff.loadCargo}
                          onChange={(e) => handleStuffUnStuffChange("loadCargo", e.target.checked)}
                        >
                          {t("loadCargo")}
                        </Checkbox>
                      </div>
                      <div className="checkBox-item">
                        <Checkbox
                          className="custom-checkbox"
                          checked={stuffUnStuff.unloadCargo}
                          onChange={(e) =>
                            handleStuffUnStuffChange("unloadCargo", e.target.checked)
                          }
                        >
                          {t("unloadCargo")}
                        </Checkbox>
                      </div>
                      <div className="checkBox-item">
                        <Checkbox
                          className="custom-checkbox"
                          checked={stuffUnStuff.exclude}
                          onChange={(e) => handleStuffUnStuffChange("exclude", e.target.checked)}
                        >
                          {t("exclude")}
                        </Checkbox>
                      </div>
                    </div>
                  </Form.Item>
                </Col>
              </div>
              <div className="">
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    textAlign: "center",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    width: "100%",
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("query")}
                </Button>
              </div>
            </Row>
          </Form>
        }
        content2={
          <>
            <Tabs
              defaultActiveKey="1"
              items={items}
              activeKey={activeTabKey}
              onChange={(key) => {
                setActiveTabKey(key);
                // setSubmitCount(0);
              }}
            ></Tabs>
          </>
        }
      />
    </div>
  );
}

export default GateInOut;
