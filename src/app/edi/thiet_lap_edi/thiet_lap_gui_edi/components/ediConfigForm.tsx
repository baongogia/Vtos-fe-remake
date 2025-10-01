/* eslint-disable @typescript-eslint/no-explicit-any */
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import ComboButton from "@/components/comboButton";
import { showError, showSuccess } from "@/hooks/useNotification";
import {
  addEdiConfig,
  getEdiConfig,
  updateEdiConfig,
} from "@/services/edi/api";
import { Checkbox, Col, Form, Input, Row } from "antd";
import Title from "antd/es/typography/Title";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";

function EdiConfigForm() {
  const t = useTranslations("EDISubmissionSetup");
  const [form] = Form.useForm();
  const [ediConfigData, setEdiConfigData] = useState<any>(null);

  // Convert a Dayjs time (interpreted in local timezone) to an ISO time part in UTC
  // Example: 08:00 local (VN GMT+7) -> 01:00:00, then we will append trailing Z
  const toUtcTimePart = (
    timeValue: dayjs.Dayjs | string | Date | null | undefined
  ) => {
    if (!timeValue) return null;
    const d = dayjs(timeValue);
    if (!d.isValid()) return null;
    const utcShifted = d.subtract(d.utcOffset(), "minute");
    return utcShifted.format("HH:mm:ss");
  };

  const fetchEdiConfig = useCallback(async () => {
    try {
      const res = await getEdiConfig();
      const allData = res.data;
      if (allData) {
        setEdiConfigData(allData);
        const toTimeOnly = (isoString?: string) => {
          if (!isoString || typeof isoString !== "string") return null;
          const m = isoString.match(/T(\d{2}):(\d{2})(?::(\d{2}))?/);
          if (!m) return null;
          const utcHours = parseInt(m[1], 10);
          const utcMinutes = parseInt(m[2], 10);
          if (Number.isNaN(utcHours) || Number.isNaN(utcMinutes)) return null;
          const offsetMinutes = dayjs().utcOffset();
          const total = utcHours * 60 + utcMinutes + offsetMinutes;
          const wrapped = ((total % 1440) + 1440) % 1440;
          const localHours = Math.floor(wrapped / 60);
          const localMinutes = wrapped % 60;
          return dayjs()
            .hour(localHours)
            .minute(localMinutes)
            .second(0)
            .millisecond(0);
        };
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
          // interval: support both legacy hour/min fields and new time string
          intervalHours: allData.intervalTime
            ? toTimeOnly(allData.intervalTime)
            : allData.intervalHours !== undefined &&
              allData.intervalMinutes !== undefined
            ? dayjs()
                .hour(allData.intervalHours)
                .minute(allData.intervalMinutes)
            : null,
          // schedule start: support both styles
          scheduleStartHour: allData.scheduleStartTime
            ? toTimeOnly(allData.scheduleStartTime)
            : allData.scheduleStartHour !== undefined &&
              allData.scheduleStartMinutes !== undefined
            ? dayjs()
                .hour(allData.scheduleStartHour)
                .minute(allData.scheduleStartMinutes)
            : allData.scheduleStartHour !== undefined
            ? dayjs().hour(allData.scheduleStartHour).minute(0)
            : null,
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
      const payload: any = {
        ...values,
        terminalCode: "VNCMY", // Default value như trong API response
        // Convert string numbers to actual numbers
        smtpPort: values.smtpPort ? parseInt(values.smtpPort, 10) : undefined,
        gateinTimeoutMinutes: values.gateinTimeoutMinutes
          ? parseInt(values.gateinTimeoutMinutes, 10)
          : undefined,
        queryCriteriaType: values.queryCriteriaType
          ? parseInt(values.queryCriteriaType, 10)
          : undefined,
      };

      // Preserve original time field format based on existing data
      const hasStringInterval = Boolean(ediConfigData?.intervalTime);
      const hasStringStart = Boolean(ediConfigData?.scheduleStartTime);

      if (hasStringInterval) {
        const utcPart = toUtcTimePart(values.intervalHours);
        payload.intervalTime = utcPart
          ? `1970-01-01T${utcPart}.000Z`
          : undefined;
      } else {
        payload.intervalHours = values.intervalHours
          ? dayjs(values.intervalHours).hour()
          : undefined;
        payload.intervalMinutes = values.intervalHours
          ? dayjs(values.intervalHours).minute()
          : undefined;
      }

      if (hasStringStart) {
        const utcPart = toUtcTimePart(values.scheduleStartHour);
        payload.scheduleStartTime = utcPart
          ? `1970-01-01T${utcPart}.000Z`
          : undefined;
      } else {
        payload.scheduleStartHour = values.scheduleStartHour
          ? dayjs(values.scheduleStartHour).hour()
          : undefined;
        payload.scheduleStartMinutes = values.scheduleStartHour
          ? dayjs(values.scheduleStartHour).minute()
          : undefined;
      }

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
        <ComboButton
          handleResetForm={handleResetForm}
          handleSaveEdiConfig={handleSaveEdiConfig}
          hideCreateEDI={true}
        />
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
              rows={3}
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
                      message: "Khoảng thời gian gửi lại không được để trống",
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
                      message: "Thời gian bắt đầu không được để trống",
                    },
                  ]}
                >
                  <CdatePicker
                    picker="time"
                    format="HH:mm"
                    style={{ width: "100%", height: 36 }}
                    label={t("startTime")}
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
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
      </Row>
    </Form>
  );
}

export default EdiConfigForm;
