/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "./style.scss";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  Col,
  Row,
  Divider,
  Checkbox,
  Card,
  Switch,
  Tabs,
  TabsProps,
  Form,
  Button,
} from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CTransferPortSelect from "@/components/basicUI/CapiSelect/TransferPortSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CDeliveryPortSelect from "@/components/basicUI/CapiSelect/DeliveryPortSelect";
import Total from "./Total";
import Detail from "./Detail";
import CRangePicker from "@/components/basicUI/CrangePicker";
import dayjs from "dayjs";

function OrderIssuance() {
  const [form] = Form.useForm();
  const t = useTranslations("OrderIssuance");
  const [enableDay, setEnableDay] = useState(false);
  const [filter, setFilter] = useState<any>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );

  // Handle select order
  const [containerCheckboxes, setContainerCheckboxes] = useState({
    containerDeliveryOrder: true,
    containerServiceOrder: false,
  });
  const handleContainerCheckboxChange = (
    key: keyof typeof containerCheckboxes
  ) => {
    setContainerCheckboxes({
      containerDeliveryOrder: key === "containerDeliveryOrder",
      containerServiceOrder: key === "containerServiceOrder",
    });
  };

  // Handle filter cjModeCode
  const allName = [
    "shipImport",
    "shipExport",
    "yardDrop",
    "returnEmpty",
    "provideEmpty",
    "pickupFull",
  ];
  const allOptions = [
    "Nhập tàu",
    "Xuất tàu",
    "Hạ bãi",
    "Trả rỗng",
    "Cấp rỗng",
    "Lấy nguyên",
  ];

  // map label -> backend code
  const cjModeCodeMap: Record<string, string> = {
    "Nhập tàu": "shipImport",
    "Xuất tàu": "shipExport",
    "Hạ bãi": "yardDrop",
    "Trả rỗng": "returnEmpty",
    "Cấp rỗng": "provideEmpty",
    "Lấy nguyên": "pickupFull",
  };

  // reverse map code -> label (useful if form has codes initially)
  const codeToLabelMap: Record<string, string> = Object.fromEntries(
    Object.entries(cjModeCodeMap).map(([label, code]) => [code, label])
  );

  const modeOptions = allOptions.map((opt, i) => ({
    label: t(allName[i]),
    value: opt,
  }));

  // states for Checkbox.Group + explicit ALL checkbox
  const [allSelected, setAllSelected] = useState<boolean>(false);
  const [checkedList, setCheckedList] = useState<string[]>([]);

  const allCodes = allOptions.map((label) => cjModeCodeMap[label]);

  // initialize checkedList from form initial value if necessary (form may hold codes)
  useEffect(() => {
    const initialCodes = form.getFieldValue("cjModeCode") || [];
    if (Array.isArray(initialCodes) && initialCodes.length > 0) {
      // convert codes -> labels
      const labels = initialCodes
        .map((code: string) => codeToLabelMap[code])
        .filter(Boolean);
      setCheckedList(labels);
      setAllSelected(labels.length === allOptions.length);
    } else {
      // default: nothing selected
      setCheckedList([]);
      setAllSelected(false);
      // ensure form field is consistent (store codes in form)
      form.setFieldsValue({ cjModeCode: [] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // when user toggles explicit ALL checkbox
  const handleAllChange = () => {
    const next = !allSelected;
    setAllSelected(next);

    if (next) {
      // set all labels in the checkbox group
      setCheckedList(allOptions.slice());
      // set trực tiếp vào form: form quản lý field cjModeCode (use backend codes)
      form.setFieldsValue({ cjModeCode: allCodes });
    } else {
      setCheckedList([]);
      form.setFieldsValue({ cjModeCode: [] });
    }
  };

  // when user changes group selection
  const handleGroupChange = (list: string[]) => {
    setCheckedList(list);
    // auto toggle ALL nếu tất cả được chọn:
    setAllSelected(list.length === allOptions.length);
    // cập nhật form với backend codes tương ứng
    const codes = list.map((label) => cjModeCodeMap[label]).filter(Boolean);
    form.setFieldsValue({ cjModeCode: codes });
  };

  // Handle select status
  const [statusCheckboxes, setStatusCheckboxes] = useState({
    all: false,
    completed: true,
    notCompleted: false,
  });
  const handleStatusCheckboxChange = (key: keyof typeof statusCheckboxes) => {
    setStatusCheckboxes((prev) => {
      let updatedStatus = { ...prev, [key]: !prev[key] };

      if (key === "all") {
        const isAllChecked = !prev.all;
        updatedStatus = {
          all: isAllChecked,
          completed: isAllChecked,
          notCompleted: isAllChecked,
        };
      } else {
        updatedStatus.all =
          updatedStatus.completed && updatedStatus.notCompleted;
      }

      return updatedStatus;
    });
  };

  // Tabs
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("details"),
      children: (
        <div
          style={{
            position: "relative",
            height: "100%",
          }}
        >
          <Detail
            filter={filter}
            onSubmit={submitCount}
            activeTabKey={activeTabKey}
          />
        </div>
      ),
    },
    {
      key: "2",
      label: t("statistics"),
      children: (
        <>
          <Total filter={filter} onSubmit={submitCount} activeTabKey={activeTabKey} />
        </>
      ),
    },
  ];

  // Handle select ship
  const handleSelectShip = (selectedShip: { shipKey: string }) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  // On submit
  const onFinish = (values: any) => {
    const { ...filteredValues } = values;

    const fromDate = startDate ? dayjs(startDate).toISOString() : "";
    const toDate = endDate ? dayjs(endDate).toISOString() : "";

    // ensure we pass backend codes for cjModeCode
    const cjModeCodeValues = checkedList.map((label) => cjModeCodeMap[label]);

    setFilter({
      ...filteredValues,
      cjModeCode: cjModeCodeValues,
      fromDate,
      toDate,
    });
    setSubmitCount((prev) => prev + 1);

    console.log("Payload:", { ...filteredValues, cjModeCode: cjModeCodeValues, fromDate, toDate });
  };

  return (
    <div className="orderIssuance-area">
    <LayoutContent
      layoutType={5}
      option={{ sizeAdjust: [3, 7] }}
      content1={
        <Form
          form={form}
          onFinish={onFinish}
          initialValues={{
            filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
            cjModeCode: [],
          }}
        >
          <Row gutter={[12, 12]}>
            <Col span={24}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <Col
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 12,
                    width: "max-content",
                  }}
                >
                  <div style={{ width: "max-content" }}>{t("orderDate")}</div>
                  <Switch onClick={() => setEnableDay(!enableDay)} />
                </Col>
                <Col style={{ width: "100%" }}>
                  <Form.Item name="filterDateRange" style={{ margin: 0 }}>
                    <CRangePicker
                      placeholder={[t("startDate"), t("endDate")]}
                      className="input-field"
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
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
              </div>
            </Col>

            <Col span={24}>
              <Form.Item name="shipKey" style={{ margin: 0 }}>
                <InputShip onSelectShip={handleSelectShip} />
              </Form.Item>
            </Col>

            {/* Select order */}
            <Col span={24}>
              <Row
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                  border: "1px solid #d9d9d9",
                  borderRadius: "8px",
                  margin: "0px",
                }}
                gutter={[12, 12]}
              >
                <Col span={12}>
                  <Form.Item name="containerDeliveryOrder" style={{ margin: 0, textAlign: "center" }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={containerCheckboxes.containerDeliveryOrder}
                      onChange={() => handleContainerCheckboxChange("containerDeliveryOrder")}
                    >
                      {t("containerDeliveryOrder")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="containerServiceOrder" style={{ margin: 0, textAlign: "center" }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={containerCheckboxes.containerServiceOrder}
                      onChange={() => handleContainerCheckboxChange("containerServiceOrder")}
                    >
                      {t("containerServiceOrder")}
                    </Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Col>

            {/* Select status */}
            <Col span={24}>
              <Row
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                  border: "1px solid #d9d9d9",
                  borderRadius: "8px",
                  margin: "0px",
                }}
                gutter={[12, 12]}
              >
                <Col span={8}>
                  <Form.Item name="all" style={{ margin: 0, textAlign: "center" }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.all}
                      onChange={() => handleStatusCheckboxChange("all")}
                    >
                      {t("all")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="completed" style={{ margin: 0, textAlign: "center" }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.completed}
                      onChange={() => handleStatusCheckboxChange("completed")}
                    >
                      {t("completed")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="notCompleted" style={{ margin: 0, textAlign: "center" }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.notCompleted}
                      onChange={() => handleStatusCheckboxChange("notCompleted")}
                    >
                      {t("notCompleted")}
                    </Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Col>

            <Col span={24}>
              <Form.Item name="cargoType" style={{ margin: 0 }}>
                <CcargoTypeSelect
                  label={t("cargoType")}
                  style={{
                    width: "100%",
                    height: 36,
                    borderRadius: 12,
                  }}
                  allowClear
                />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="operator" style={{ margin: 0 }}>
                <CoperatorSelect style={{ width: "100%", height: "36px" }} label={`${t("operator")}`} isOpr />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="portTransfer" style={{ margin: 0 }}>
                <CTransferPortSelect className="full" label={t("portTransfer")} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="deliveryPort" style={{ margin: 0 }}>
                <CDeliveryPortSelect className="full" label={t("deliveryPort")} />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="bookingNumber" style={{ margin: 0 }}>
                <CInputLabel label={t("bookingNumber")} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="billOfLading" style={{ margin: 0 }}>
                <CInputLabel label={t("billOfLading")} />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="size" style={{ margin: 0 }}>
                <Cselect
                  className="full"
                  label={t("size")}
                  allowClear
                  options={[
                    { value: null, label: t("all") },
                    { value: "20", label: "20" },
                    { value: "40", label: "40" },
                    { value: "45", label: "45" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="paymentMethod" style={{ margin: 0 }}>
                <Cselect
                  className="full"
                  label={t("paymentMethod")}
                  allowClear
                  options={[
                    { value: null, label: t("all") },
                    { value: "C", label: t("payNow") },
                    { value: "M", label: t("payAfter") },
                  ]}
                />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="creator" style={{ margin: 0 }}>
                <CInputLabel label={t("creator")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="orderNumber" style={{ margin: 0 }}>
                <CInputLabel label={t("orderNumber")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Divider style={{ margin: 0 }} />
            </Col>

            {/* Check box */}
            <Card
              style={{
                width: "100%",
                borderWidth: 2,
                maxHeight: 200,
                overflowY: "auto",
                border: "1px solid #d9d9d9",
                borderRadius: "8px",
                margin: "0px 6px",
              }}
            >
              <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                <Row gutter={12}>
                  {/* <div> */}
                  <Col span={12}>
                    <h4>{t("solution")}</h4>
                  </Col>
                  <Col span={12} style={{ textAlign: "left" }}>
                    <Checkbox className="custom-checkbox" checked={allSelected} onChange={handleAllChange}>
                      {t("all")}
                    </Checkbox>
                  </Col>
                  {/* </div> */}

                  <Col span={24} style={{ paddingTop: 8 }}>
                    {/* Controlled Checkbox.Group: value comes from checkedList */}
                    <Checkbox.Group
                    style={{width: "100%"}}
                      className="custom-checkbox checkbox-group"
                      options={modeOptions}
                      value={checkedList}
                      onChange={(vals) => handleGroupChange(vals as string[])}
                    />
                  </Col>
                </Row>
              </Form.Item>
            </Card>

            {/* Submit  */}
            <Col style={{ display: "flex", textAlign: "center", justifyContent: "center" }} span={24}>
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
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </Form>
      }
      content2={<Tabs defaultActiveKey="1" items={items} activeKey={activeTabKey}
        onChange={(key) => {
          setActiveTabKey(key);
        }}></Tabs>}
    />
    </div>
  );
}

export default OrderIssuance;
