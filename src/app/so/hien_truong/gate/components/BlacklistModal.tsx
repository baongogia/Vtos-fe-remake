/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { Button, Card, Col, Form, Input, Modal, Row, Tooltip } from "antd";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { IoAddCircleOutline } from "react-icons/io5";
import { BsShieldExclamation } from "react-icons/bs";

const BlacklistModal: React.FC = () => {
  const t = useTranslations("Gate");
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = () => {
    form
      .validateFields()
      .then(() => {
        // Giữ nguyên hành vi: chỉ validate, chưa có API
        setOpen(false);
      })
      .catch(() => {});
  };

  return (
    <>
      <Tooltip placement="bottom" title={t("addBlacklist")}>
        <Button
          size="small"
          onClick={() => setOpen(true)}
          style={{
            height: 28,
            padding: "0 8px",
            fontSize: "0.75rem",
            display: "flex",
            alignItems: "center",
            gap: 4,
            background: open
              ? "linear-gradient(135deg, #dc3545, #c82333)"
              : "linear-gradient(135deg, #ffebee, #ffcdd2)",
            border: "1px solid #f44336",
            color: open ? "white" : "#c62828",
            boxShadow: open ? "0 2px 8px rgba(220, 53, 69, 0.3)" : undefined,
            transform: open ? "scale(1.02)" : undefined,
            transition: "all 0.3s ease",
          }}
        >
          <BsShieldExclamation style={{ width: 14, height: 14, color: open ? "white" : "#d32f2f" }} />
          {/* {t("addBlacklist")} */}
        </Button>
      </Tooltip>

      <Modal
        title={t("blacklist.title")}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width="95%"
        style={{ maxWidth: 800, margin: "auto" }}
        centered
      >
        <Card style={{ boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)" }}>
          <Form form={form} layout="vertical">
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <Form.Item
                  name="containerNo"
                  style={{ marginBottom: 0 }}
                  rules={[{ required: true, message: t("pleaseEnterTruckNumber") }]}
                >
                  <CInputLabel label={t("truckNumber")} type="number" />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  style={{ marginBottom: 0 }}
                  name="reason"
                  rules={[{ required: true, message: t("pleaseEnterReason") }]}
                >
                  <Input.TextArea style={{ minHeight: "200px" }} placeholder={t("reason")} />
                </Form.Item>
              </Col>
            </Row>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                className="btn-add"
                type="primary"
                onClick={handleSubmit}
                style={{ padding: 18, border: "1px solid #265b8e", borderRadius: 4, marginTop: 12, fontWeight: "bold", backgroundColor: "white", color: "#265b8e" }}
              >
                <IoAddCircleOutline size={20} /> {t("addToBlacklist")}
              </Button>
            </div>
          </Form>
        </Card>
      </Modal>
    </>
  );
};

export default BlacklistModal;


