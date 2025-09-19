/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import {
  Row,
  Col,
  Input,
  Radio,
  Checkbox,
  Button,
  message,
  Form,
  Tooltip,
} from "antd";
import { useTranslations } from "next-intl";
import Title from "antd/es/typography/Title";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { FaPlay, FaFileAlt, FaCheck, FaPause } from "react-icons/fa";
import "./custom.scss";
import { FaEllipsis } from "react-icons/fa6";
import FilePreviewModal from "@/components/FilePreviewModal";
import SubmissionTable from "./submissionTable";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import {
  getEdiSystemConfig,
  updatePartnersList,
  getPartnersListById,
} from "@/services/edi/api";
import { showError, showInfo, showSuccess } from "@/hooks/useNotification";
import EdiConfigForm from "./ediConfigForm";
import ComboButton from "@/components/comboButton";
import CdatePicker from "@/components/basicUI/CdatePicker";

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
  const [, setSelectedFiles] = useState<Record<string, FileLike>>({});
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [currentFileInfo, setCurrentFileInfo] = useState<FileInfo | null>(null);
  const [pendingFileField, setPendingFileField] = useState<string>("");

  // Handle file picker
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

  const [autoPlay, setAutoPlay] = useState(false);

  const [templateData, setTemplateData] = useState<any[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<Array<string>>([]);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  const [selectedTemplateIds, setSelectedTemplateIds] = useState<Array<string>>(
    []
  );
  const [activeMessageType, setActiveMessageType] = useState<string | null>(
    null
  );
  const [codecoTransit, setCodecoTransit] = useState<
    "all" | "transist" | "none"
  >("all");

  // Handle play
  const handlePlay = () => {
    setAutoPlay(!autoPlay);
  };

  // Handle fetch template
  const fetchTemplate = useCallback(async () => {
    try {
      const res = await getEdiSystemConfig();
      setTemplateData(res.data.data);
    } catch (error: any) {
      showError(error.response?.data || error.message);
    }
  }, []);

  useEffect(() => {
    fetchTemplate();
  }, [fetchTemplate]);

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

  // Handle display templates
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

  const handleTemplateSelectAll = (tabKey: string) => {
    // Get current tab templates
    const currentTabTemplates =
      tabKey === t("allTab")
        ? allTemplates
        : (groupedTemplates[tabKey] as any[]) || [];

    const currentTabIds = currentTabTemplates.map((t) => t.id);
    const currentTabNames = currentTabTemplates.map((t) => t.templateName);
    const selectedInCurrentTab = selectedTemplateIds.filter((id) =>
      currentTabIds.includes(id)
    );

    if (selectedInCurrentTab.length === currentTabIds.length) {
      // Deselect all templates in current tab
      const newSelectedIds = selectedTemplateIds.filter(
        (id) => !currentTabIds.includes(id)
      );
      const newSelectedNames = selectedTemplates.filter(
        (name) => !currentTabNames.includes(name)
      );

      setSelectedTemplateIds(newSelectedIds);
      setSelectedTemplates(newSelectedNames);
    } else {
      // Select all templates in current tab
      const newSelectedIds = Array.from(
        new Set([...selectedTemplateIds, ...currentTabIds])
      );
      const newSelectedNames = Array.from(
        new Set([...selectedTemplates, ...currentTabNames])
      );

      setSelectedTemplateIds(newSelectedIds);
      setSelectedTemplates(newSelectedNames);
    }
  };

  const isTabAllSelected = (tabKey: string) => {
    // Get current tab templates
    const currentTabTemplates =
      tabKey === t("allTab")
        ? allTemplates
        : (groupedTemplates[tabKey] as any[]) || [];

    const currentTabIds = currentTabTemplates.map((t) => t.id);
    const selectedInCurrentTab = selectedTemplateIds.filter((id) =>
      currentTabIds.includes(id)
    );

    return (
      selectedInCurrentTab.length === currentTabIds.length &&
      currentTabIds.length > 0
    );
  };

  // Disable scroll
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  // Handle logic
  const handleRowClick = async (rowData: any) => {
    try {
      const response = await getPartnersListById(rowData.id);
      const detailedData = response.data;

      if (
        detailedData.ediOperatorSchedule &&
        detailedData.ediOperatorSchedule.length > 0
      ) {
        const schedule = detailedData.ediOperatorSchedule[0];
        if (
          schedule.ediOperatorScheduleDtl &&
          schedule.ediOperatorScheduleDtl.length > 0
        ) {
          const templateIds = schedule.ediOperatorScheduleDtl.map(
            (dtl: any) => dtl.ediTemplateId
          );
          setSelectedTemplateIds(templateIds);

          const templateNames = schedule.ediOperatorScheduleDtl
            .map((dtl: any) => {
              if (dtl.ediTemplates && dtl.ediTemplates.length > 0) {
                return dtl.ediTemplates[0].templateName;
              }
              return null;
            })
            .filter(Boolean);
          setSelectedTemplates(templateNames);
        } else {
          setSelectedTemplateIds([]);
          setSelectedTemplates([]);
        }
      } else {
        setSelectedTemplateIds([]);
        setSelectedTemplates([]);
      }
    } catch (error: any) {
      showError(error.response?.data?.message);
    }
  };

  const handleSave = async () => {
    try {
      if (selectedRows.length === 0) {
        showInfo("Vui lòng chọn ít nhất một dòng để lưu");
        return;
      }

      const payload = selectedRows.map((row) => {
        const selectedTemplateData = templateData.filter((template) =>
          selectedTemplateIds.includes(template.id)
        );
        const ediOperatorScheduleDtl = selectedTemplateData.map((template) => ({
          isDeleted: false,
          ediOperatorScheduleDtlId: null,
          operatorCode: row.operatorCode,
          ediTemplateId: template.id,
          ediTemplates: [template],
        }));
        const updatedEdiOperatorSchedule =
          row.ediOperatorSchedule?.map((schedule: any) => {
            return {
              ...schedule,
              ediOperatorScheduleId: Number(schedule.id),
              ediOperatorScheduleDtl: ediOperatorScheduleDtl,
            };
          }) || [];

        return {
          ...row,
          unitKey: `${Date.now()}_${Math.random()}`,
          ediOperatorId: Number(row.id),
          isAutoStart: row.isAutoStart,
          ediOperatorSchedule: updatedEdiOperatorSchedule,
        };
      });

      await updatePartnersList(payload);
      showSuccess("Cập nhật thông tin thành công");

      setSelectedRows([]);
      setSelectedTemplateIds([]);
      setSelectedTemplates([]);

      setRefreshTrigger((prev) => prev + 1);
    } catch (error: any) {
      showError(error.response?.data?.message);
    }
  };

  const handleResetForm = () => {
    setSelectedRows([]);
    setSelectedTemplateIds([]);
    setSelectedTemplates([]);
  };

  return (
    <div className="edi-submission-setup">
      <LayoutContent
        layoutType={113}
        option={{
          hideContent: 1,
          sizeAdjust: [1.2, 3],
        }}
        content1={<></>}
        content2={<EdiConfigForm />}
        content3={
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              position: "relative",
            }}
          >
            {/* FTP Info */}
            <div
              style={{
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                marginTop: 16,
              }}
            >
              <Title level={5} className="card-title">
                {t("ftpInfo")}
              </Title>
              <Row gutter={[8, 8]} wrap>
                <Col span={4}>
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
                      height: "36px",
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

                <Col span={12}>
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
                <Col span={12}>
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
                {/* <Col span={8}> */}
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
                    handleSaveEdiConfig={handleSave}
                    hideCreateEDI={true}
                  />
                </div>
                {/* </Col> */}
              </Row>
            </div>
            {/* Template */}
            <div
              style={{
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Title level={5} className="card-title" style={{ margin: 0 }}>
                {t("template")}
              </Title>

              <div
                className="template-groups-container"
                style={{
                  overflow: "auto",
                  minHeight: "24vh",
                  maxHeight: "24vh",
                }}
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
                          <Tooltip title="Chọn tất cả">
                            <div
                              className="tab-select-all"
                              style={{
                                position: "absolute",
                                right: "8px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                cursor: "pointer",
                                padding: "4px",
                                border: "1px solid #666",
                                borderRadius: "50%",
                                backgroundColor: isTabAllSelected(tab.key)
                                  ? "#1890ff"
                                  : "transparent",
                                color: isTabAllSelected(tab.key)
                                  ? "white"
                                  : "#666",
                                transition: "all 0.2s ease",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: "20px",
                                height: "20px",
                                fontSize: "12px",
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTemplateSelectAll(tab.key);
                              }}
                            >
                              <FaCheck />
                            </div>
                          </Tooltip>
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
                                      {selectedTemplateIds.includes(
                                        item.id
                                      ) && <FaCheck />}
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
            {/* Submission */}
            <div>
              <Title level={5} className="card-title">
                {t("submission")}
              </Title>
              <div
                style={{
                  position: "relative",
                  height: "100%",
                  display: "flex",
                  gap: 12,
                  flexDirection: "column",
                }}
              >
                <Row gutter={12} wrap align="middle">
                  <Col xs={24} sm={12} md={3}>
                    <CoperatorSelect
                      isOpr
                      style={{ width: "100%", height: "36px" }}
                      label={t("partner")}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={5}>
                    <CdatePicker
                      label={t("resendInterval")}
                      picker="time"
                      style={{ width: "100%", height: "36px" }}
                      format="HH:mm"
                    />
                  </Col>

                  <Col xs={24} sm={4} md={2}>
                    <div className="play-button" onClick={handlePlay}>
                      {autoPlay ? <FaPause size={18} /> : <FaPlay size={18} />}
                    </div>
                  </Col>
                </Row>

                <div style={{ flex: 1, overflow: "auto" }}>
                  <SubmissionTable
                    selectedRows={selectedRows}
                    onSelectionChange={setSelectedRows}
                    refreshTrigger={refreshTrigger}
                    onRowClick={handleRowClick}
                  />
                </div>
              </div>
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
