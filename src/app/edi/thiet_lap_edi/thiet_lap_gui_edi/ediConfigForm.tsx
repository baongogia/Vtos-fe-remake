/* eslint-disable @typescript-eslint/no-explicit-any */
import Cbutton from "@/components/basicUI/Cbutton";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import { showError, showSuccess } from "@/hooks/useNotification";
import {
  addEdiConfig,
  getEdiConfig,
  updateEdiConfig,
} from "@/services/edi/api";
import { Checkbox, Col, Form, Input, Radio, Row } from "antd";
import Title from "antd/es/typography/Title";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";

function EdiConfigForm() {
  const t = useTranslations("EDISubmissionSetup");
  const [form] = Form.useForm();
  const [ediConfigData, setEdiConfigData] = useState<any>(null);

  const fetchEdiConfig = useCallback(async () => {
    try {
      const res = await getEdiConfig();
      const allData = res.data;
      if (allData) {
        setEdiConfigData(allData);
        // Populate form với dữ liệu từ API
        form.setFieldsValue({
          senderName: allData.senderName || "",
          senderEmail: allData.senderEmail || "",
          smtpServer: allData.smtpServer || "",
          smtpPort: allData.smtpPort || "",
          enableSsl: allData.enableSsl || false,
          authUsername: allData.authUsername || "",
          authPassword: allData.authPassword || "",
          useSecureAuth: allData.useSecureAuth || false,
          emailSubject: allData.emailSubject || "",
          emailBody: allData.emailBody || "",
          intervalHours: allData.intervalHours
            ? dayjs().hour(allData.intervalHours).minute(0)
            : null,
          intervalMinutes: allData.intervalMinutes || "",
          scheduleStartHour: allData.scheduleStartHour || "",
          queryCriteriaType: allData.queryCriteriaType || 1,
          gateinTimeoutEnabled: allData.gateinTimeoutEnabled || false,
          gateinTimeoutMinutes: allData.gateinTimeoutMinutes || "",
          ftpHost: allData.ftpHost || "",
          ftpUsername: allData.ftpUsername || "",
          ftpPassword: allData.ftpPassword || "",
          secretKey: allData.secretKey || "",
          passPhrase: allData.passPhrase || "",
          folder: allData.folder || "",
        });
      }
    } catch (error: any) {
      // Nếu không có data thì để form trống
      console.log("No EDI config data found, using empty form", error);
    }
  }, [form]);

  useEffect(() => {
    fetchEdiConfig();
  }, [fetchEdiConfig]);

  // Handle save EDI config
  const handleSaveEdiConfig = async () => {
    try {
      const values = await form.validateFields();

      // Convert number fields from string to number
      const payload = {
        ...values,
        terminalCode: "VNCMY", // Default value như trong API response
        // Convert string numbers to actual numbers
        smtpPort: values.smtpPort ? parseInt(values.smtpPort, 10) : undefined,
        intervalHours: values.intervalHours
          ? dayjs(values.intervalHours).hour()
          : undefined,
        intervalMinutes: values.intervalMinutes
          ? parseInt(values.intervalMinutes, 10)
          : undefined,
        scheduleStartHour: values.scheduleStartHour
          ? parseInt(values.scheduleStartHour, 10)
          : undefined,
        gateinTimeoutMinutes: values.gateinTimeoutMinutes
          ? parseInt(values.gateinTimeoutMinutes, 10)
          : undefined,
        queryCriteriaType: values.queryCriteriaType
          ? parseInt(values.queryCriteriaType, 10)
          : undefined,
      };

      if (ediConfigData?.id) {
        // Có id thì update
        await updateEdiConfig(ediConfigData.id, payload);
        showSuccess("Cập nhật cấu hình EDI thành công");
      } else {
        // Không có id thì create
        await addEdiConfig(payload);
        showSuccess("Tạo cấu hình EDI thành công");
      }

      // Refresh data sau khi save
      await fetchEdiConfig();
    } catch (error: any) {
      if (error.errorFields) {
        showError("Vui lòng kiểm tra lại các trường bắt buộc");
      } else if (error.response?.data) {
        // Handle API validation errors
        const errorData = error.response.data;

        // Check if it's the new error structure with subErrors
        if (errorData.subErrors && Array.isArray(errorData.subErrors)) {
          showError(`Lỗi validation: ${errorData.subErrors.join(", ")}`);
        }
        // Check if it's an array of validation rules (old format)
        else if (Array.isArray(errorData)) {
          showError(`Lỗi validation: ${errorData.join(", ")}`);
        } else if (typeof errorData === "string") {
          showError(errorData);
        } else {
          showError("Có lỗi xảy ra khi lưu cấu hình");
        }
      } else {
        showError(error.message || "Có lỗi xảy ra khi lưu cấu hình");
      }
    }
  };

  // Handle reset form
  const handleResetForm = () => {
    form.resetFields();
  };
  return (
    <Form
      form={form}
      layout="vertical"
      className="form-section-email"
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
        }}
        className="button-area"
      >
        <Cbutton
          style={{
            textTransform: "uppercase",
            letterSpacing: "1px",
            padding: "0 24px",
          }}
          origin={{ bgcolor: "#bd2319", hoverBgColor: "#bd2319" }}
          onClick={handleResetForm}
        >
          {t("reset")}
        </Cbutton>
        <Cbutton
          style={{
            display: "flex",
            textTransform: "uppercase",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            padding: "0 24px",
          }}
          origin={{ bgcolor: "#0f81ba", hoverBgColor: "#0f81ba" }}
          onClick={handleSaveEdiConfig}
        >
          {t("save")}
        </Cbutton>
      </div>

      <Row
        style={{
          marginTop: 16,
        }}
        gutter={[12, 12]}
        wrap
      >
        <Col span={24}>
          <Title level={5} className="card-title">
            {t("info")}
          </Title>
          <h3>{t("emailInfo")}</h3>
        </Col>
        <Col span={12}>
          <Form.Item
            name="senderName"
            className="custom-form-item"
            rules={[{ required: true, message: "Vui lòng nhập tên" }]}
          >
            <CInputLabel label={t("name")} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="senderEmail"
            className="custom-form-item"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              { type: "email", message: "Email không hợp lệ" },
            ]}
          >
            <CInputLabel label={t("emailAddress")} />
          </Form.Item>
        </Col>

        <Col span={24}>
          <h3>{t("serverInfo")}</h3>
        </Col>
        <Col span={12}>
          <Form.Item
            name="smtpServer"
            className="custom-form-item"
            rules={[{ required: true, message: "Vui lòng nhập mail server" }]}
          >
            <CInputLabel label={t("mailServer")} />
          </Form.Item>
        </Col>
        <Col span={9}>
          <Form.Item
            name="smtpPort"
            className="custom-form-item"
            rules={[
              {
                required: true,
                message: "Cổng SMTP không được để trống",
              },
            ]}
          >
            <CInputLabel label={t("port")} type="number" />
          </Form.Item>
        </Col>
        <Col style={{ display: "flex", alignItems: "center" }} span={3}>
          <Form.Item
            name="enableSsl"
            valuePropName="checked"
            className="custom-form-item"
            style={{ margin: 0 }}
          >
            <Checkbox className="custom-checkbox">{t("ssl")}</Checkbox>
          </Form.Item>
        </Col>

        <Col span={24}>
          <h3>{t("loginInfo")}</h3>
        </Col>

        <Col span={12}>
          <Form.Item
            name="authUsername"
            className="custom-form-item"
            rules={[{ required: true, message: "Vui lòng nhập username" }]}
          >
            <CInputLabel label={t("username")} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="authPassword"
            className="custom-form-item"
            rules={[{ required: true, message: "Vui lòng nhập password" }]}
          >
            <CInputLabel type="password" label={t("password")} />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            name="useSecureAuth"
            valuePropName="checked"
            className="custom-form-item"
            style={{ marginTop: "8px" }}
          >
            <Checkbox className="custom-checkbox">{t("secureLogin")}</Checkbox>
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            name="emailSubject"
            className="custom-form-item"
            rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}
          >
            <CInputLabel label={t("subject")} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            name="emailBody"
            className="custom-form-item"
            rules={[{ required: true, message: "Vui lòng nhập nội dung" }]}
          >
            <CTextAreaLabel
              style={{ width: "100%" }}
              label={t("body")}
              rows={5}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={[8, 12]} wrap>
        {/* Time Setup Section */}
        <Col span={24}>
          <Title level={5} style={{ marginTop: 12 }} className="card-title">
            {t("timeSetup")}
          </Title>
          <div className="section-container" style={{ height: "100%" }}>
            <Row gutter={[8, 8]} wrap>
              <Col span={12}>
                <Form.Item
                  name="intervalHours"
                  className="custom-form-item"
                  style={{ marginBottom: 8 }}
                  rules={[
                    {
                      required: true,
                      message: "Số giờ khoảng cách không được để trống",
                    },
                  ]}
                >
                  <CdatePicker
                    label={t("resendInterval")}
                    picker="time"
                    style={{ width: "100%", height: "36px" }}
                    format="HH:mm"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="scheduleStartHour"
                  className="custom-form-item"
                  style={{ marginBottom: 8 }}
                  rules={[
                    {
                      required: true,
                      message: "Giờ bắt đầu lịch trình không được để trống",
                    },
                  ]}
                >
                  <CInputLabel label={t("startTime")} type="number" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={12}>
                <Form.Item
                  name="intervalMinutes"
                  className="custom-form-item"
                  style={{ marginBottom: 8 }}
                  rules={[
                    {
                      required: true,
                      message: "Số phút khoảng cách không được để trống",
                    },
                  ]}
                >
                  <CInputLabel label={t("delayMinutes")} type="number" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={12}>
                <Form.Item
                  name="fileExtension"
                  className="custom-form-item"
                  style={{ marginBottom: 8 }}
                  rules={[
                    {
                      required: false,
                      message: "Tệp mở rộng không được để trống",
                    },
                  ]}
                >
                  <CInputLabel label={t("extraFile")} />
                </Form.Item>
              </Col>
            </Row>
          </div>
        </Col>

        {/* Radio and Tally Time Section */}
        <Col span={24}>
          <div className="section-container" style={{ height: "100%" }}>
            <Row gutter={[8, 8]} wrap>
              <Col span={24}>
                <Form.Item
                  name="queryCriteriaType"
                  className="custom-form-item"
                  style={{ marginBottom: 8 }}
                  rules={[
                    {
                      required: true,
                      message: "Loại tiêu chí truy vấn không được để trống",
                    },
                  ]}
                >
                  <Radio.Group>
                    <Radio
                      style={{ marginBottom: 6, fontSize: "13px" }}
                      className="custom-radio"
                      value={1}
                    >
                      {t("queryByTimePoint")}
                    </Radio>
                    <Radio
                      className="custom-radio"
                      style={{ fontSize: "13px" }}
                      value={2}
                    >
                      {t("queryByGateIn")}
                    </Radio>
                  </Radio.Group>
                </Form.Item>
                <Form.Item
                  name="gateinTimeoutEnabled"
                  valuePropName="checked"
                  className="custom-form-item"
                  style={{ marginTop: "8px", marginBottom: 8 }}
                >
                  <Checkbox
                    className="custom-checkbox"
                    style={{ fontSize: "13px" }}
                  >
                    {t("queryGateIn")}
                  </Checkbox>
                </Form.Item>
              </Col>

              <Col span={24}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    width: "100%",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      whiteSpace: "nowrap",
                      minWidth: "fit-content",
                    }}
                  >
                    {t("tallyTime")}
                  </span>
                  <Form.Item
                    name="gateinTimeoutMinutes"
                    className="custom-form-item"
                    style={{ margin: 0, flex: 1 }}
                    rules={[
                      {
                        required: true,
                        message: "Số phút timeout gatein không được để trống",
                      },
                    ]}
                  >
                    <Input
                      type="number"
                      placeholder=""
                      addonAfter={t("minutes")}
                      style={{
                        minWidth: 0,
                        maxWidth: "200px",
                        color: "#000",
                        borderRadius: 4,
                      }}
                    />
                  </Form.Item>
                </div>
              </Col>
            </Row>
          </div>
        </Col>

        {/* EDI Send Options Section */}
        <Col span={24}>
          <div
            className="section-container"
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Form.Item
              name="ediSendOption"
              className="custom-form-item"
              style={{ margin: 0 }}
            >
              <Radio.Group>
                <Radio
                  className="custom-radio"
                  style={{ fontSize: "13px", marginBottom: 6 }}
                  value="timePoint"
                >
                  {t("sendEDIByCycle")}
                </Radio>
                <Radio
                  className="custom-radio"
                  style={{ fontSize: "13px" }}
                  value="gateIn"
                >
                  {t("sendEDIByInterval")}
                </Radio>
              </Radio.Group>
            </Form.Item>
          </div>
        </Col>
      </Row>
    </Form>
  );
}

export default EdiConfigForm;
