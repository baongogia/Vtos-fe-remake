/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import { Button, Card, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import "./index.scss";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
dayjs.extend(customParseFormat);

interface FormValues {
  cusType?: string;
  cusCD?: string;
  cusName?: string;
  vatCD?: string;
  httt?: string;
}

export interface FilterRef {
  setFilter: (filter: FormValues) => void;
  setFilterAction: React.Dispatch<React.SetStateAction<boolean>>;
}

function Filter({ setFilter, setFilterAction }: FilterRef) {
  const t = useTranslations("Custommer");
  const [form] = Form.useForm();

  const onFinish = (values: FormValues) => {
    const newFilter = { ...values };
    setFilterAction(true);
    setFilter(newFilter);
  };

  return (
    <>
      <Form
        form={form}
        layout="vertical"
        className="order-form"
        onFinish={onFinish}
        initialValues={{
          cusType: "*",
          httt: "*",
        }}
      >
        <Card
          className="order-info-card"
          title="Khách hàng"
          headStyle={{
            background:
              "linear-gradient(to right, rgb(13, 71, 161), rgb(30, 136, 229))",
            textAlign: "center",
            textTransform: "uppercase",
            fontSize: "16px",
            fontWeight: "bold",
            color: "white",
            padding: "12px",
          }}
        >
          <Row gutter={[12, 12]} className="order-form-row">
            <Col span={24}>
              <Form.Item name="cusType">
                {/* <CSolutionSelect className="full" label={t("plan")} /> */}
                <Cselect
                  className="full"
                  label={t("cusType")}
                  options={[
                    {
                      value: "*",
                      label: t("all"),
                    },
                    {
                      value: "isOpr",
                      label: t("opr"),
                    },
                    {
                      value: "isAgency",
                      label: t("agency"),
                    },
                    {
                      value: "isOwner",
                      label: t("owner"),
                    },
                    {
                      value: "isLogis",
                      label: t("isLogis"),
                    },
                    {
                      value: "isTrans",
                      label: t("isTrans"),
                    },
                    {
                      value: "isOther",
                      label: t("isOther"),
                    },
                  ]}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cusCD" style={{ margin: 0 }}>
                <CInputLabel label={t("cusCD")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="cusName" style={{ margin: 0 }}>
                <CInputLabel label={t("cusName")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="taxcode" style={{ margin: 0 }}>
                <CInputLabel label={t("taxcode")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="httt">
                {/* <CSolutionSelect className="full" label={t("plan")} /> */}
                <Cselect
                  className="full"
                  label={t("httt")}
                  options={[
                    {
                      value: "*",
                      label: t("all"),
                    },
                    {
                      value: "CRE",
                      label: t("CRE"),
                    },
                    {
                      value: "CAS",
                      label: t("CAS"),
                    },
                  ]}
                  allowClear
                />
              </Form.Item>
            </Col>
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "center",
                marginTop: "12px",
              }}
            >
              <Button
                className="btn-query"
                htmlType="submit"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  // width: "100%"
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("query")}
              </Button>
            </div>
          </Row>
        </Card>
      </Form>
    </>
  );
}

export default Filter;
