
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  Button,
  Col,
  Form,
  Radio,
  Row,
  Tabs,
  TabsProps,
} from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import "./style.scss";
import Total from "./Total";
import Details from "./Details";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import { getDeliveryMethod, getMethodDelivery } from "@/services/ca/api";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";

function ExportingImportingListVessel() {
  const t = useTranslations("ExportingImportingListVessel");
  const [form] = Form.useForm();
  const [filter, setFilter] = useState<any>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [deliveryModeOptions, setDeliveryModeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [deliveryMethodOptions, setDeliveryMethodOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [fDate, setFDate] = useState("");

  console.log("fDate", fDate);
  

  useEffect(() => {
    const fetchDeliveryModeOptions = async () => {
      try {
        const res = await getMethodDelivery();
        const options = (res?.data?.data || []).map((item: any) => ({
          label: item.cjModeName,
          value: item.cjModeCD,
        }));
        console.log("DeliveryMode", res?.data?.data);

        setDeliveryModeOptions(options);
      } catch (error) {
        console.error("Error fetching Delivery Mode options:", error);
        setDeliveryModeOptions([]);
      }
    };
    fetchDeliveryModeOptions();
  }, []);

  useEffect(() => {
    const fetchDeliveryMethodOptions = async () => {
      try {
        const res = await getDeliveryMethod();
        const options = (res?.data?.data || []).map((item: any) => ({
          label: item.dMethodName,
          value: item.dMethodCD,
        }));
        setDeliveryMethodOptions(options);
      } catch (error) {
        console.error("Error fetching Delivery Method options:", error);
        setDeliveryMethodOptions([]);
      }
    };
    fetchDeliveryMethodOptions();
  }, []);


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
          setFDate={setFDate}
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

  const onFinish = (values: any) => {
    const { ...filteredValues } = values;
    setFilter({
      ...filteredValues,
    });
    setSubmitCount((prev) => prev + 1);
  };

  useEffect(() => {
    if (fDate) {
      const d = dayjs(fDate);
      if (d.isValid()) {
        form.setFieldsValue({
          filterDateRange: [d, d], // range: [start, end]
        });
      }
    } else {
      // nếu muốn clear khi fDate rỗng
      form.setFieldsValue({ filterDateRange: [null, null] });
    }
  }, [fDate, form]);

  return (
    <div className="gateInOut_area">
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3, 7] }}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            initialValues={{
              direction: "Im",
              // filterDateRange: fDate ? [dayjs(fDate), dayjs(fDate)] : [null, null],
            }}
          >
            <Row
              style={{ display: "flex", justifyContent: "center" }}
              gutter={[12, 12]}
            >
              <Col span={24}>
                <div className="inOut-checkbox">

                  <Form.Item name="direction">
                    <Radio.Group style={{ display: "flex", gap: 10, justifyContent: "space-evenly" }} >
                      <Radio value={"Im"} className="select-item">{t("import")}</Radio>
                      <Radio value={"Ex"} className="select-item">{t("export")}</Radio>
                    </Radio.Group>
                  </Form.Item>

                </div>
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
                <Form.Item name="cargoType">
                  <CcargoTypeSelect className="full" label={t("cargoType")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="isLocal">
                  <CLFSelect className="full" label={t("domesticOrForeign")} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("solution")}
                    options={deliveryModeOptions}
                  >
                  </Cselect>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="dMethodOutCode" style={{ margin: 0 }}>
                  <Cselect
                    className="full"
                    label={t("method")}
                    options={deliveryMethodOptions}
                  ></Cselect>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="cmStatus">
                  <CStateModeSelect className="full" label={t("status")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="fe">
                  <CFESelect className="full" label="F/E" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="isoSt">
                  <Cselect
                    className="full"
                    label={t("size")}
                    allowClear
                    options={[
                      // {
                      //   value: null,
                      //   label: t("all"),
                      // },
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
                <Form.Item name="pod" style={{ margin: 0 }}>
                  <CPodSelect
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    label={t("dischargePort")}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item style={{ margin: 0 }} name="equipment">
                  {/* <CEquipmentSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("equipment")}
                  /> */}
                  <Cselect
                    className="full"
                    label={t("equipment")}
                    allowClear
                    options={[
                      // {
                      //   value: null,
                      //   label: t("all"),
                      // },
                      {
                        value: "QC1",
                        label: "QC1",
                      },
                      {
                        value: "QC2",
                        label: "QC2",
                      },
                      {
                        value: "QC3",
                        label: "QC3",
                      },
                      {
                        value: "QC4",
                        label: "QC4",
                      },
                      {
                        value: "QC5",
                        label: "QC5",
                      },
                      {
                        value: "QC6",
                        label: "QC6",
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="filterDateRange" style={{ width: "100%" }}>
                  <CRangePicker
                    label={[t("timeIn"), t("timeOut")]}
                    className="input-field"
                    // onChange={(dates) => {
                    //   if (dates && dates[0] && dates[1]) {
                    //     // Lấy giá trị timeIn và timeOut dưới dạng ISO string
                    //     setStartDate(dates[0]);
                    //     setEndDate(dates[1]);
                    //   } else {
                    //     setStartDate(null);
                    //     setEndDate(null);
                    //   }
                    // }}
                    disabled
                    // value={fDate ? [dayjs(fDate), dayjs(fDate)] : [null, null]}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>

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

export default ExportingImportingListVessel;

