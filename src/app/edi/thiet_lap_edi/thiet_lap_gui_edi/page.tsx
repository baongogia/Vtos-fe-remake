/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { Row, Col, Input, Radio, Checkbox, Button, message, Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { FaPlay, FaFileAlt, FaCheck } from "react-icons/fa";
import "./custom.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { FaEllipsis } from "react-icons/fa6";
import FilePreviewModal from "@/components/FilePreviewModal";
import SubmissionTable from "./submissionTable";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import {
  getEdiSystemConfig,
  getEdiConfig,
  addEdiConfig,
  updateEdiConfig,
} from "@/services/edi/api";
import { showError, showSuccess } from "@/hooks/useNotification";
import TextArea from "antd/es/input/TextArea";

type FileLike = {
  name: string;
  size: number;
  type: string;
  lastModified: number;
} | null;

interface FileInfo {
  name: string;
  size: number;
  type: string;
  lastModified: Date;
  content?: string;
}
function EDISubmissionSetup() {
  const t = useTranslations("EDISubmissionSetup");
  const [form] = Form.useForm();

  // Disable scroll
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const [, setSelectedFiles] = useState<Record<string, FileLike>>({});
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [currentFileInfo, setCurrentFileInfo] = useState<FileInfo | null>(null);
  const [pendingFileField, setPendingFileField] = useState<string>("");

  const openNativeFilePicker = async (fieldKey: string) => {
    try {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "*/*";
      input.onchange = () => {
        const file = input.files?.[0];
        if (file) {
          onFileChange(fieldKey, file);
        } else {
          message.info("Không có tệp nào được chọn");
        }
      };
      input.click();
    } catch (error) {
      console.error("openNativeFilePicker error", error);
      message.error("Không mở được hộp thoại chọn tệp");
    }
  };

  const onFileChange = (fieldKey: string, file: File) => {
    const msgKey = `file-read-${fieldKey}`;
    message.loading({ content: "Đang đọc tệp...", key: msgKey, duration: 0 });

    // Tạo fileInfo cơ bản trước
    const basicFileInfo: FileInfo = {
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      lastModified: new Date(file.lastModified),
    };

    // Nếu là file text hoặc XML, đọc nội dung
    if (
      file.type.startsWith("text/") ||
      file.type.includes("json") ||
      file.type.includes("xml") ||
      file.name.toLowerCase().endsWith(".xml") ||
      file.name.toLowerCase().endsWith(".txt") ||
      file.name.toLowerCase().endsWith(".json")
    ) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileInfoWithContent: FileInfo = {
          ...basicFileInfo,
          content: e.target?.result as string,
        };
        setCurrentFileInfo(fileInfoWithContent);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.success({
          content: "Đã đọc tệp văn bản",
          key: msgKey,
          duration: 1.5,
        });
      };
      reader.onerror = () => {
        setCurrentFileInfo(basicFileInfo);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.warning({
          content: "Không đọc được nội dung, hiển thị thông tin cơ bản",
          key: msgKey,
          duration: 2,
        });
      };
      reader.readAsText(file);
    }
    // Nếu là file hình ảnh, đọc dưới dạng DataURL
    else if (
      file.type.startsWith("image/") ||
      file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|bmp|webp)$/)
    ) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileInfoWithContent: FileInfo = {
          ...basicFileInfo,
          content: e.target?.result as string,
        };
        setCurrentFileInfo(fileInfoWithContent);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.success({
          content: "Đã đọc hình ảnh",
          key: msgKey,
          duration: 1.5,
        });
      };
      reader.onerror = () => {
        setCurrentFileInfo(basicFileInfo);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.warning({
          content: "Không đọc được hình ảnh, hiển thị thông tin cơ bản",
          key: msgKey,
          duration: 2,
        });
      };
      reader.readAsDataURL(file);
    }
    // Cho tất cả các file khác (PDF, DOC, v.v.)
    else {
      setCurrentFileInfo(basicFileInfo);
      setPendingFileField(fieldKey);
      setPreviewModalVisible(true);
      message.success({ content: "Đã chọn tệp", key: msgKey, duration: 1.5 });
    }
  };

  const handleConfirmFile = () => {
    if (currentFileInfo && pendingFileField) {
      setSelectedFiles((prev) => ({
        ...prev,
        [pendingFileField]: {
          name: currentFileInfo.name,
          size: currentFileInfo.size,
          type: currentFileInfo.type,
          lastModified: currentFileInfo.lastModified.getTime(),
        },
      }));
      message.success("Đã chọn tệp thành công");
    }
    setPreviewModalVisible(false);
    setCurrentFileInfo(null);
    setPendingFileField("");
  };

  const handleCancelPreview = () => {
    setPreviewModalVisible(false);
    setCurrentFileInfo(null);
    setPendingFileField("");
  };
  const [templateData, setTemplateData] = useState<any[]>([]);
  // Holds names of selected templates as required
  const [selectedTemplates, setSelectedTemplates] = useState<Array<string>>([]);
  // Holds ids for stable selection even if names duplicate
  const [selectedTemplateIds, setSelectedTemplateIds] = useState<Array<string>>(
    []
  );
  const [activeMessageType, setActiveMessageType] = useState<string | null>(
    null
  );
  const [codecoTransit, setCodecoTransit] = useState<
    "all" | "transist" | "none"
  >("all");
  console.log({ selectedTemplates });

  // State cho EDI Config form data
  const [ediConfigData, setEdiConfigData] = useState<any>(null);

  const fetchTemplate = async () => {
    try {
      const res = await getEdiSystemConfig();
      setTemplateData(res.data.data);
    } catch (error: any) {
      showError(error.response?.data || error.message);
    }
  };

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
          intervalHours: allData.intervalHours || "",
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
    fetchTemplate();
    fetchEdiConfig();
  }, [fetchEdiConfig]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateIds((prevIds) => {
      const nextIds = prevIds.includes(templateId)
        ? prevIds.filter((id) => id !== templateId)
        : [...prevIds, templateId];

      // Map ids to names for the external array of names
      const idToName = new Map<string, string>();
      for (const tpl of templateData) {
        if (tpl?.id) {
          idToName.set(tpl.id, tpl.templateName);
        }
      }
      const nextNames = nextIds
        .map((id) => idToName.get(id))
        .filter((name): name is string => Boolean(name));
      setSelectedTemplates(nextNames);

      return nextIds;
    });
  };

  // Group templates by messageType
  const groupedTemplates = templateData.reduce((acc, template) => {
    const messageType = template.messageType || "Other";
    if (!acc[messageType]) {
      acc[messageType] = [];
    }
    acc[messageType].push(template);
    return acc;
  }, {} as Record<string, any[]>);

  const allTemplates = useMemo(() => {
    return Object.values(groupedTemplates).flat() as any[];
  }, [groupedTemplates]);

  const tabs = useMemo(() => {
    const entries = Object.entries(groupedTemplates)
      .filter(([, list]) => (list as any[]).length > 0)
      .map(([key, list]) => ({ key, count: (list as any[]).length }));
    return [{ key: t("allTab"), count: allTemplates.length }, ...entries];
  }, [groupedTemplates, allTemplates, t]);

  const activeTabIndex = useMemo(() => {
    if (!activeMessageType) return 0;
    const idx = tabs.findIndex((t) => t.key === activeMessageType);
    return idx === -1 ? 0 : idx;
  }, [activeMessageType, tabs]);

  useEffect(() => {
    if (tabs.length === 0) {
      setActiveMessageType(null);
      return;
    }
    if (!activeMessageType) {
      setActiveMessageType(t("allTab"));
      return;
    }
    if (activeMessageType && !tabs.some((t) => t.key === activeMessageType)) {
      setActiveMessageType(t("allTab"));
    }
  }, [tabs, activeMessageType, t]);

  const showCodecoOptions = useMemo(() => {
    return (activeMessageType || "").toLowerCase() === "codeco";
  }, [activeMessageType]);

  const isAllTabSelected = useMemo(() => {
    return activeMessageType === t("allTab");
  }, [activeMessageType, t]);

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
          ? parseInt(values.intervalHours, 10)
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
    <div className="edi-submission-setup">
      <LayoutContent
        layoutType={7}
        content1={
          <Form
            form={form}
            layout="vertical"
            className="form-section-email"
            style={{ height: "100%", display: "flex", flexDirection: "column" }}
          >
            <Row gutter={[12, 0]} wrap style={{ flex: 1, overflow: "auto" }}>
              <Col span={24}>
                <h3 style={{ marginBottom: 8 }}>{t("emailInfo")}</h3>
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
                <h3 style={{ marginBottom: 8 }}>{t("serverInfo")}</h3>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="smtpServer"
                  className="custom-form-item"
                  rules={[
                    { required: true, message: "Vui lòng nhập mail server" },
                  ]}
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
                <h3 style={{ marginBottom: 8 }}>{t("loginInfo")}</h3>
              </Col>

              <Col span={12}>
                <Form.Item
                  name="authUsername"
                  className="custom-form-item"
                  rules={[
                    { required: true, message: "Vui lòng nhập username" },
                  ]}
                >
                  <CInputLabel label={t("username")} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="authPassword"
                  className="custom-form-item"
                  rules={[
                    { required: true, message: "Vui lòng nhập password" },
                  ]}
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
                  <Checkbox className="custom-checkbox">
                    {t("secureLogin")}
                  </Checkbox>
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
                  rules={[
                    { required: true, message: "Vui lòng nhập nội dung" },
                  ]}
                >
                  <TextArea
                    rows={2}
                    style={{ width: "100%" }}
                    placeholder={t("body")}
                  />
                </Form.Item>
              </Col>
              <div className="button-area">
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
            </Row>
          </Form>
        }
        content2={
          <Form
            form={form}
            layout="vertical"
            style={{
              height: "100%",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Row
              gutter={[8, 12]}
              wrap
              style={{ minWidth: 0, flex: 1, overflow: "auto" }}
            >
              {/* Time Setup Section */}
              <Col span={24}>
                <div className="section-container" style={{ height: "100%" }}>
                  <div className="section-header">{t("timeSetup")}</div>
                  <Row gutter={[8, 8]} wrap>
                    <Col span={24}>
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
                        <CInputLabel
                          label={t("resendInterval")}
                          type="number"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        name="scheduleStartHour"
                        className="custom-form-item"
                        style={{ marginBottom: 8 }}
                        rules={[
                          {
                            required: true,
                            message:
                              "Giờ bắt đầu lịch trình không được để trống",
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
                            message:
                              "Loại tiêu chí truy vấn không được để trống",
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
                              message:
                                "Số phút timeout gatein không được để trống",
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
        }
        content3={
          <div
            style={{
              height: "100%",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Row
              gutter={[8, 8]}
              wrap
              style={{ minWidth: 0, flex: 1, overflow: "auto" }}
            >
              <Col span={4}>
                <h3 style={{ fontSize: "14px", marginBottom: 8 }}>
                  {t("ftpInfo")}
                </h3>
                <Form.Item
                  name="ftpHost"
                  className="custom-form-item"
                  style={{ marginBottom: 8 }}
                >
                  <CInputLabel
                    label={t("ftpHost")}
                    style={{ width: "100%", maxWidth: "100%" }}
                  />
                </Form.Item>
              </Col>

              <Col span={8}>
                <h3 style={{ fontSize: "14px", marginBottom: 8 }}>
                  {t("loginInfo")}
                </h3>
                <Row gutter={12}>
                  <Col xs={24} sm={12} md={12}>
                    <Form.Item
                      name="ftpUsername"
                      className="custom-form-item"
                      style={{ marginBottom: 8 }}
                    >
                      <CInputLabel
                        label={t("username")}
                        style={{ width: "100%", maxWidth: "100%" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={12}>
                    <Form.Item
                      name="ftpPassword"
                      className="custom-form-item"
                      style={{ marginBottom: 8 }}
                    >
                      <CInputLabel
                        label={t("password")}
                        style={{ width: "100%", maxWidth: "100%" }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col span={12}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginTop: "20px",
                    height: "100%",
                    width: "100%",
                  }}
                >
                  <Checkbox
                    className="custom-checkbox"
                    style={{ flexShrink: 0 }}
                  >
                    {t("secretKey")}
                  </Checkbox>
                  <Radio.Group>
                    <Radio
                      className="custom-radio"
                      style={{ fontWeight: 600 }}
                      value="sftp"
                    >
                      {t("sftp")}
                    </Radio>
                  </Radio.Group>
                  <Form.Item
                    name="secretKey"
                    className="custom-form-item"
                    style={{ margin: 0, flex: 1 }}
                  >
                    <Input
                      placeholder=""
                      style={{
                        flex: 1,
                        minWidth: 0,
                        maxWidth: "calc(100% - 120px)",
                        border: "1px solid #d9d9d9",
                      }}
                      disabled
                    />
                  </Form.Item>
                  <Button
                    type="primary"
                    icon={<FaEllipsis />}
                    onClick={() => openNativeFilePicker("secretKey")}
                    style={{ flexShrink: 0 }}
                  />
                </div>
              </Col>

              <Col span={8}>
                <Form.Item
                  name="passPhrase"
                  className="custom-form-item"
                  style={{ marginBottom: 8 }}
                >
                  <CInputLabel
                    label={t("passPhrase")}
                    style={{ width: "100%", maxWidth: "100%" }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="folder"
                  className="custom-form-item"
                  style={{ marginBottom: 8 }}
                >
                  <CInputLabel
                    label={t("folder")}
                    style={{ width: "100%", maxWidth: "100%" }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <div className="button-area">
                  <Cbutton
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      padding: "0 20px",
                      fontSize: "12px",
                    }}
                    origin={{ bgcolor: "#bd2319", hoverBgColor: "#bd2319" }}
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
                      padding: "0 20px",
                      fontSize: "12px",
                    }}
                    origin={{ bgcolor: "#0f81ba", hoverBgColor: "#0f81ba" }}
                  >
                    {t("save")}
                  </Cbutton>
                </div>
              </Col>
            </Row>
          </div>
        }
        content4={
          <div
            style={{
              height: "100%",
              overflow: "hidden",
              padding: "12px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* <Title level={5} className="card-title">
              {t("template")}
            </Title> */}
            <div
              className="template-groups-container"
              style={{ overflow: "auto" }}
            >
              {showCodecoOptions && (
                <div className="codeco-options">
                  <span className="codeco-label">{t("codecoLabel")}</span>
                  <Radio.Group
                    value={codecoTransit}
                    onChange={(e) => setCodecoTransit(e.target.value)}
                    size="small"
                  >
                    <Radio className="custom-radio" value="all">
                      {t("codeco.allTransit")}
                    </Radio>
                    <Radio className="custom-radio" value="transist">
                      {t("codeco.transit")}
                    </Radio>
                    <Radio className="custom-radio" value="none">
                      {t("codeco.noneTransit")}
                    </Radio>
                  </Radio.Group>
                </div>
              )}
              <div className="template-tabs">
                <div className="tabs">
                  {tabs.map((tab) => (
                    <div key={tab.key} className="tab-column">
                      <button
                        className={`tab ${
                          activeMessageType === tab.key ? "active" : ""
                        }`}
                        onClick={() =>
                          setActiveMessageType((prev) =>
                            prev === tab.key ? null : tab.key
                          )
                        }
                      >
                        <span className="tab-label">{tab.key}</span>
                        <span className="tab-count">{tab.count}</span>
                      </button>

                      {activeMessageType === null && (
                        <div className="tab-list">
                          {(groupedTemplates[tab.key] as any[])?.map(
                            (item: any) => (
                              <div
                                key={item.id}
                                className={`template-card ${
                                  selectedTemplateIds.includes(item.id)
                                    ? "selected"
                                    : ""
                                }`}
                                onClick={() => handleTemplateSelect(item.id)}
                              >
                                <div className="template-card-content">
                                  <div className="template-icon">
                                    <FaFileAlt />
                                  </div>
                                  <div className="template-info">
                                    <span className="template-name">
                                      {item.templateName}
                                    </span>
                                    <span className="template-type">
                                      {item.messageType}
                                    </span>
                                  </div>
                                  <div className="selection-indicator">
                                    {selectedTemplateIds.includes(item.id) && (
                                      <FaCheck />
                                    )}
                                  </div>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      )}

                      {activeMessageType === tab.key && null}
                    </div>
                  ))}
                  {tabs.length > 0 && activeMessageType && (
                    <div
                      className="tab-slider"
                      style={{
                        width: `${100 / tabs.length}%`,
                        transform: `translateX(${activeTabIndex * 100}%)`,
                      }}
                    />
                  )}
                </div>
              </div>

              {activeMessageType && !isAllTabSelected && (
                <Row
                  gutter={[8, 8]}
                  wrap
                  className="group-templates"
                  style={{ marginTop: 8 }}
                >
                  {(
                    groupedTemplates[activeMessageType] as any[] | undefined
                  )?.map((item: any) => (
                    <Col span={8} key={item.id}>
                      <div
                        className={`template-card ${
                          selectedTemplateIds.includes(item.id)
                            ? "selected"
                            : ""
                        }`}
                        onClick={() => handleTemplateSelect(item.id)}
                      >
                        <div className="template-card-content">
                          <div className="template-icon">
                            <FaFileAlt />
                          </div>
                          <div className="template-info">
                            <span className="template-name">
                              {item.templateName}
                            </span>
                            <span className="template-type">
                              {item.messageType}
                            </span>
                          </div>
                          <div className="selection-indicator">
                            {selectedTemplateIds.includes(item.id) && (
                              <FaCheck />
                            )}
                          </div>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              )}
              {isAllTabSelected && (
                <Row
                  gutter={[8, 8]}
                  wrap
                  className="group-templates"
                  style={{ marginTop: 8 }}
                >
                  {allTemplates.map((item: any) => (
                    <Col span={8} key={item.id}>
                      <div
                        className={`template-card ${
                          selectedTemplateIds.includes(item.id)
                            ? "selected"
                            : ""
                        }`}
                        onClick={() => handleTemplateSelect(item.id)}
                      >
                        <div className="template-card-content">
                          <div className="template-icon">
                            <FaFileAlt />
                          </div>
                          <div className="template-info">
                            <span className="template-name">
                              {item.templateName}
                            </span>
                            <span className="template-type">
                              {item.messageType}
                            </span>
                          </div>
                          <div className="selection-indicator">
                            {selectedTemplateIds.includes(item.id) && (
                              <FaCheck />
                            )}
                          </div>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              )}
            </div>
          </div>
        }
        content5={
          <div
            style={{
              position: "relative",
              padding: 12,
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Row
              style={{
                position: "absolute",
                top: 12,
                left: 12,
                right: 0,
                zIndex: 1,
              }}
              gutter={12}
              wrap
              align="middle"
            >
              <Col xs={24} sm={12} md={3}>
                <CoperatorSelect
                  isOpr
                  style={{ width: "100%", height: "36px" }}
                  label={
                    <>
                      {t("partner")}
                      <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                    </>
                  }
                  // value={operationCode || undefined}
                  // onChange={(value) => setOperationCode(value)}
                />
              </Col>
              <Col xs={24} sm={12} md={4}>
                <CInputLabel
                  label={t("resendInterval")}
                  style={{ width: "100%", height: 38 }}
                  placeholder=""
                />
              </Col>

              <Col xs={24} sm={4} md={2}>
                <div
                  style={{
                    backgroundColor: "#1489cc",
                    height: 38,
                    width: "100%",
                    borderRadius: 8,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    color: "white",
                    boxShadow: "0 2px 4px rgba(93, 201, 239, 0.3)",
                    cursor: "pointer",
                  }}
                >
                  <FaPlay size={18} />
                </div>
              </Col>
            </Row>

            <div style={{ flex: 1, overflow: "auto" }}>
              <SubmissionTable />
            </div>
          </div>
        }
      />
      <FilePreviewModal
        visible={previewModalVisible}
        onCancel={handleCancelPreview}
        onConfirm={handleConfirmFile}
        fileInfo={currentFileInfo}
      />
    </div>
  );
}

export default EDISubmissionSetup;
