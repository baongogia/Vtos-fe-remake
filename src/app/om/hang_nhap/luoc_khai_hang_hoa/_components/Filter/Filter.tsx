/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import InputShip from "@/components/chooseShip";
import { Button, Col, Form, Row } from "antd";
import { FormInstance } from "antd/lib";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FormValues } from "../../_types";
import { useCallback } from "react";

interface Props {
  form: FormInstance<FormValues>;
  onFinish: (values: FormValues) => void;
  t: (key: string) => string;
}

export default function ProductManifestFilter({ form, onFinish, t }: Props) {
  // Handle Ship Selection
  const handleShipChange = useCallback(
    (selectedShipData: any) => {
      form.setFieldValue(
        "shipKey",
        selectedShipData ? selectedShipData.shipKey : null
      );
      //LKKH-${selectedShipData.shipCD}-${selectedShipData.vessel?.shipName}-${selectedShipData.imVoy}-${selectedShipData.exVoy}
      form.setFieldValue(
        "shipData",
        `LKKH-${selectedShipData.shipCD}-${selectedShipData.vessel?.shipName}-${selectedShipData.imVoy}-${selectedShipData.exVoy}`
      );
    },
    [form]
  );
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
            <Form.Item style={{ height: 0 }} name="shipKey">
              <InputShip
                style={{ width: "100%", height: 36 }}
                onSelectShip={handleShipChange}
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
            <Form.Item style={{ height: 0 }} name="blNo">
              <CInputLabel
                style={{ width: "100%", height: 36 }}
                label={`${t("blNumber")}`}
                allowClear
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
                allowClear
              />
            </Form.Item>
          </Col>
          <Form.Item style={{ height: 0 }} name="shipData" hidden></Form.Item>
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
