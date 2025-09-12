/* eslint-disable @typescript-eslint/no-explicit-any */
import Cselect from "@/components/basicUI/Cselect";
import { Button, Col, Form, Row } from "antd";
import Title from "antd/es/typography/Title";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React from "react";
import { IoSearchOutline } from "react-icons/io5";
import OrderList from "./orderList";
import CInputLabel from "@/components/basicUI/CInputLabel";

type FilterProps = {
  orders: any[];
  onSearch: (values: any) => void;
  onSelectOrder?: (params: unknown) => void;
  onSave?: () => void;
};

function Filter({ orders, onSearch, onSelectOrder, onSave }: FilterProps) {
  const [form] = Form.useForm();
  const t = useTranslations("UpdateOrder");
  const handleFormSubmit = (values: any) => {
    onSearch(values);
  };
  return (
    <Form
      form={form}
      layout="vertical"
      className="order-form"
      onFinish={handleFormSubmit}
      initialValues={{
        orderDate: dayjs(),
        deliveryOrder: "",
      }}
    >
      <Row gutter={12} className="order-form-row">
        <Col span={4}>
          <div className="gutter-row">
            <Title level={5} className="card-title">
              {t("queryOrder")}
            </Title>
            <Form.Item className="order-form-item" name="orderType">
              <Cselect
                label={t("orderType")}
                allowClear
                options={[
                  {
                    value: "all",
                    label: t("all"),
                  },
                  {
                    value: "nh",
                    label: t("nh"),
                  },
                  {
                    value: "2",
                    label: t("dichVu"),
                  },
                ]}
              />
            </Form.Item>
            <Form.Item className="order-form-item" name="orderNo">
              <CInputLabel label={t("orderNo")} />
            </Form.Item>
            <Form.Item className="order-form-item" name="contNo">
              <CInputLabel label={t("contNo")} />
            </Form.Item>
            <Form.Item className="order-form-item" name="pinNo">
              <CInputLabel label={t("pinNo")} />
            </Form.Item>
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item className="order-form-item" name="orderDate">
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    style={{
                      padding: "17px",
                      border: "1px solid #cf8c06",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      textAlign: "center",
                      color: "#cf8c06",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      width: "100%",
                    }}
                  >
                    <IoSearchOutline size={20} /> {t("search")}
                  </Button>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item className="order-form-item" name="orderDate">
                  <Button
                    onClick={onSave}
                    style={{
                      padding: "17px",
                      border: "1px solid #0e58a1",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      textAlign: "center",
                      color: "#0e58a1",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      width: "100%",
                    }}
                  >
                    {t("saveData")}
                  </Button>
                </Form.Item>
              </Col>
            </Row>
          </div>
        </Col>
        <Col span={20}>
          <div className="gutter-row">
            <Title level={5} className="card-title">
              {t("orderList")}
            </Title>
            <OrderList rowData={orders} onRowClicked={onSelectOrder} />
          </div>
        </Col>
      </Row>
    </Form>
  );
}

export default Filter;
