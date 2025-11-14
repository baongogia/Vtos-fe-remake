/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { Button, Col, Form, Row } from "antd";
import { FormInstance } from "antd/lib";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FormValues } from "../../types";

interface Props {
  form: FormInstance;
  onFinish: (values: FormValues) => void;
  t: (key: string) => string;
}

export default function GateJobFilter({ form, onFinish, t }: Props) {
  return (
    <div className="cargo-container" style={{ width: "100%", height: "100%" }}>
      <Form form={form} onFinish={onFinish}>
        <Row gutter={12}>
          <Col className="gutter-row" span={4}>
            <Form.Item style={{ margin: 0 }} name="eirNo">
              <CInputLabel label={t("commandNo")} />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={4}>
            <Form.Item style={{ margin: 0 }} name="cntrNo">
              <CInputLabel label={t("containerNo")} />
            </Form.Item>
          </Col>
          <Col className="gutter-row" span={4}>
            <Form.Item style={{ margin: 0 }} name="cGateJob">
              <CInputLabel label={t("typeOfGateJob")} />
            </Form.Item>
          </Col>
          <Col
            style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}
            className="gutter-row"
            span={12}
          >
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
              onClick={() => {
                form.submit();
              }}
            >
              {t("query")}
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
