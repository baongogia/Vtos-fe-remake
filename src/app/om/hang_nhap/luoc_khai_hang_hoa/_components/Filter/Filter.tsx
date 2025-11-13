/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import InputShip from "@/components/chooseShip";
import { Button, Col, Form, Row } from "antd";
import { FormInstance } from "antd/lib";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FormValues } from "../../types";

interface Props {
  form: FormInstance<FormValues>;
  onFinish: (values: FormValues) => void;
  onSelectShip: (selectedShip: any) => void;
  t: (key: string) => string;
}

export default function ProductManifestFilter({
  form,
  onFinish,
  onSelectShip,
  t,
}: Props) {
  return (
    <div className="">
      <Form form={form} onFinish={onFinish}>
        <Row gutter={[12, 16]}>
          <Col
            className="gutter-row"
            xs={12}
            sm={12}
            md={12}
            lg={5}
            style={{ marginBottom: "8px" }}
          >
            <InputShip
              style={{ width: "100%", height: 36 }}
              onSelectShip={onSelectShip}
            />
          </Col>
          <Col
            className="gutter-row"
            xs={12}
            sm={12}
            md={12}
            lg={5}
            style={{ marginBottom: "8px" }}
          >
            <Form.Item style={{ height: 0 }} name="blNo">
              <CInputLabel
                style={{ width: "100%", height: 36 }}
                label={`${t("blNumber")}`}
              />
            </Form.Item>
          </Col>
          <Col
            className="gutter-row"
            xs={12}
            sm={12}
            md={12}
            lg={5}
            style={{ marginBottom: "8px" }}
          >
            <Form.Item style={{ height: 0 }} name="fpod">
              <CportFpodSelect
                style={{ width: "100%", height: 36 }}
                label={`${t("fpod")}`}
              />
            </Form.Item>
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
            xs={12}
            sm={12}
            md={12}
            lg={9}
          >
            <Button
              className="btn-query"
              htmlType="submit"
              type="default"
              style={{
                width: 120,
                padding: "17px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
                overflow: "hidden",
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
