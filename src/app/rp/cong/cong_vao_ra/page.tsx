/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  Button,
  Card,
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
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import CTransferPortSelect from "@/components/basicUI/CapiSelect/TransferPortSelect";
import CDeliveryPortSelect from "@/components/basicUI/CapiSelect/DeliveryPortSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";

function GateInOut() {
  const t = useTranslations("GateInOut");
  const [form] = Form.useForm();
  const [filter, setFilter] = useState<any>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [fullData, setFullData] = useState<any>({});
  const [orderOverdue, setOrderOverdue] = useState(false);

  const [sizeCheckboxes, setSizeCheckboxes] = useState({
    chkInCheck: false,
    chkOutCheck: false,
  });

  const [stuffUnStuff, setStuffUnStuff] = useState({
    loadCargo: false,
    unloadCargo: false,
    exclude: false,
  });

  const handleSizeChange = (key: "chkInCheck" | "chkOutCheck") => {
    setSizeCheckboxes((prev) => ({
      ...prev,
      [key]: !prev[key], // Đảo giá trị true/false khi click
    }));
  };

  const handleStuffUnStuffChange = (key: "loadCargo" | "unloadCargo" | "exclude") => {
    setStuffUnStuff((prev) => ({
      ...prev,
      [key]: !prev[key], // Đảo trạng thái true/false
    }));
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
            setFullData={setFullData}
          />
        </>
      ),
    },
    {
      key: "2",
      label: t("Total"),
      children: <Total
        filter={filter}
        onSubmit={submitCount}
        activeTabKey={activeTabKey}
      />,
    },
  ];

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: any) => {
    const { ...filteredValues } = values;
    const timeIn = form.getFieldValue("timeIn");
    const timeOut = form.getFieldValue("timeOut");
    const chkIn = sizeCheckboxes.chkInCheck;
    const chkOut = sizeCheckboxes.chkOutCheck;
    const chkQuaHanLenh = orderOverdue;

    // Xây dựng mảng chkStuffUnStuff
    const chkStuffUnStuff: string[] = [];
    if (stuffUnStuff.loadCargo) chkStuffUnStuff.push("0");
    if (stuffUnStuff.unloadCargo) chkStuffUnStuff.push("1");
    if (stuffUnStuff.exclude) chkStuffUnStuff.push("2");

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
    <LayoutContent
      layoutType={10}
      content1={
        <Form form={form} onFinish={onFinish}>
          <Row gutter={[12, 12]}>
            <Col span={4}>
              <Row gutter={[12, 4]}>
                {/* <Col span={2}>
                <p style={{ fontWeight: 600 }}>{t("size")}</p>
              </Col> */}
                <Col span={12}>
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
                <Col span={12}>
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
            </Col>
            <Col span={8}>
              <Form.Item name="shipKey">
                <InputShip onSelectShip={handleSelectShip} />
              </Form.Item>
            </Col>

            <Col span={8}>
              <CRangePicker
                placeholder={[t("timeIn"), t("timeOut")]}
                className="input-field"
                onChange={(dates) => {
                  if (dates && dates[0] && dates[1]) {
                    // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                    const timeIn = dates[0].toISOString();
                    const timeOut = dates[1].toISOString();
                    // Cập nhật lại giá trị form với ngày đã chuyển đổi
                    form.setFieldsValue({
                      timeIn,
                      timeOut,
                    });
                  }
                }}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>

            <Col
              style={{
                display: "flex",
                justifyContent: "space-around",
                alignItems: "center",
                // gap: 6,
                fontWeight: 600,
              }}
              span={2}
            >
              <p>{t("orderOverdue")}</p>
              <Switch
              checked={orderOverdue}
              onChange={(checked) => setOrderOverdue(checked)}
                style={{
                  border: "1.5px solid #5dc9ef",
                }}
              />
            </Col>
            <Col span={2}>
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
            </Col>
          </Row>
        </Form>
      }
      content2={
        <Form form={form} onFinish={onFinish}>

          <Row
            style={{ display: "flex", justifyContent: "center" }}
            gutter={[12, 12]}
          >
            <Col span={24}>
              <Form.Item name="operationCode">
                <CoperatorSelect className="full" label={t("operator")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="">
                <CntrClassSelect className="full" label={t("direction")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cjModeCD">
                <CSolutionSelect className="full" label={t("plan")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="isTruckBarge">
                <Cselect className="full" label={t("vehicle")}
                  options={[
                    {
                      value: "0",
                      label: "*",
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
              <Form.Item name="dMethodCD">
                <DeliveryMethodSelect className="full" label={t("deliveryMethod")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cargoType">
                <CcargoTypeSelect className="full" label={t("cargoType")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="isLocal">
                <CLFSelect className="full" label={t("domesticOrForeign")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="isoSztp">
                <Cselect className="full" label={t("size")}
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
                  ]} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="status">
                <CFESelect className="full" label={t("F/E")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cmStatus">
                <CStateModeSelect className="full" label={t("status")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="transistCD">
                <CTransferPortSelect className="full" label={t("transshipmentPort")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="terminalCD">
                <CDeliveryPortSelect className="full" label={t("deliveryPort")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="paymentType">
                <Cselect className="full" label={t("paymentMethod")}
                  options={[
                    {
                      value: null,
                      label: "*",
                    },
                    {
                      value: "C",
                      label: t("payNow"),
                    },
                    {
                      value: "M",
                      label: t("payAfter"),
                    },
                  ]} />
              </Form.Item>
            </Col>
            <Card
              style={{
                width: "97%",
                borderColor: "#5dc9ef",
                borderWidth: 2,
                maxHeight: 200,
                overflowY: "auto",
              }}
            >
              <Row gutter={[12, 12]}>
                <Form.Item name="chkStuffUnStuff">
                  <Col span={24}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={stuffUnStuff.loadCargo}
                      onChange={() => handleStuffUnStuffChange("loadCargo")}
                    >
                      {t("loadCargo")}
                    </Checkbox>
                  </Col>
                  <Col span={24}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={stuffUnStuff.unloadCargo}
                      onChange={() => handleStuffUnStuffChange("unloadCargo")}
                    >
                      {t("unloadCargo")}
                    </Checkbox>
                  </Col>
                  <Col span={24}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={stuffUnStuff.exclude}
                      onChange={() => handleStuffUnStuffChange("exclude")}
                    >
                      {t("exclude")}
                    </Checkbox>
                  </Col>
                </Form.Item>
              </Row>
            </Card>
          </Row>
        </Form>
      }
      content3={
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
      content4={
        <div
          style={{ display: "flex", flexDirection: "column", gap: "24px" }}
          className=""
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "16px",
            }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>

              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20f" initialValue={0} noStyle>
                      <span>{fullData?.sum20f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20e" initialValue={0} noStyle>
                      <span>{fullData?.sum20e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40f" initialValue={0} noStyle>
                      <span>{fullData?.sum40f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40e" initialValue={0} noStyle>
                      <span>{fullData?.sum40e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>45F:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum45f" initialValue={0} noStyle>
                      <span>{fullData?.sum45f ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>45E:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum45e" initialValue={0} noStyle>
                      <span>{fullData?.sum45e ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20F RF:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20frf" initialValue={0} noStyle>
                      <span>{fullData?.sum20frf ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>20E RF:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum20erf" initialValue={0} noStyle>
                      <span>{fullData?.sum20erf ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40F RF:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40frf" initialValue={0} noStyle>
                      <span>{fullData?.sum40frf ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>40E RF:</b></span>
                <span>
                  <b>
                    <Form.Item name="sum40erf" initialValue={0} noStyle>
                      <span>{fullData?.sum40erf ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>{t("totalContainers")}:</b></span>
                <span>
                  <b>
                    <Form.Item name="totalContainers" initialValue={0} noStyle>
                      <span>{fullData?.totalContainers ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span><b>{t("totalTEU")}:</b></span>
                <span>
                  <b>
                    <Form.Item name="totalTeu" initialValue={0} noStyle>
                      <span>{fullData?.totalTeu ?? 1}</span>
                    </Form.Item>
                  </b>
                </span>
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "2px",
            }}
            className=""
          >
            <div style={{ display: "flex", gap: "12px" }}>
              <span><b>{t("totalWeight")}:</b></span>
              <span>
                <b>
                  <Form.Item name="totalWeight" initialValue={0} noStyle>
                    <span>{fullData?.totalWeight ?? 1}</span>
                  </Form.Item>
                </b>
              </span>
            </div>
          </div>
        </div>
      }
    />
  );
}

export default GateInOut;
