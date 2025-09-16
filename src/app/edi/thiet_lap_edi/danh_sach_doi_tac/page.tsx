/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { Button, Checkbox, Input, message } from "antd";
import { Col, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { FaEllipsis } from "react-icons/fa6";
import "./index.scss";
import FilePreviewModal from "@/components/FilePreviewModal";
import { PartnersTable, PartnerSchedulesTable } from "./components";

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

function PartnersList() {
  const m = useTranslations("EDISubmissionSetup");
  const [partnerCode, setPartnerCode] = useState("");
  const [partnerType, setPartnerType] = useState("");
  const [, setSelectedFiles] = useState<Record<string, FileLike>>({});
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [currentFileInfo, setCurrentFileInfo] = useState<FileInfo | null>(null);
  const [pendingFileField, setPendingFileField] = useState<string>("");
  const handlePartnerSelect = useCallback(
    (selectedPartnerCode: string, selectedPartnerType: string) => {
      setPartnerCode(selectedPartnerCode);
      setPartnerType(selectedPartnerType);
    },
    []
  );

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

  useEffect(() => {
    // Apply custom CSS for tooltips
    const styleElement = document.createElement("style");
    styleElement.textContent = `
        .ag-tooltip {
          background-color: #ffeeee !important;
          color: #d32f2f !important;
          font-weight: bold !important;
          border: 1px solid #d32f2f !important;
          padding: 6px 10px !important;
        }
      `;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <div className="partners-list">
      <LayoutContent
        layoutType={3}
        content1={
          <div
            style={{
              display: "flex",
              gap: 12,
            }}
          >
            <PartnersTable onRowSelect={handlePartnerSelect} />
            <div
              style={{
                width: "20%",
                backgroundColor: "white",
                borderRadius: 10,
                border: "1px solid #e0e0e0",
                padding: 12,
                overflow: "hidden",
              }}
              className="form-section"
            >
              <Row gutter={[12, 20]} wrap>
                <Col span={24}>
                  <h3>{m("ftpInfo")}</h3>
                </Col>
                <Col span={24}>
                  <CInputLabel label={m("ftpHost")} />
                </Col>

                <Col span={24}>
                  <h3>{m("loginInfo")}</h3>
                </Col>

                <Col span={12}>
                  <CInputLabel label={m("username")} />
                </Col>
                <Col span={12}>
                  <CInputLabel label={m("password")} />
                </Col>

                <Col span={24}>
                  <Radio.Group>
                    <Radio
                      className="custom-radio"
                      style={{ fontWeight: 600 }}
                      value="sftp"
                    >
                      {m("sftp")}
                    </Radio>
                  </Radio.Group>
                </Col>

                <Col span={24}>
                  <Row
                    style={{
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: 8,
                      paddingRight: 8,
                    }}
                    gutter={[12, 12]}
                    wrap
                  >
                    <Checkbox className="custom-checkbox">
                      {m("secretKey")}
                    </Checkbox>
                    <Input
                      placeholder=""
                      style={{
                        marginLeft: "8px",
                        flex: 1,
                        backgroundColor: "#f5f5f5",
                        border: "1px solid #d9d9d9",
                      }}
                      disabled
                    />
                    <Button
                      type="primary"
                      icon={<FaEllipsis />}
                      onClick={() => openNativeFilePicker("secretKey")}
                      style={{ marginLeft: "8px" }}
                    />
                  </Row>
                </Col>

                <Col span={24}>
                  <CInputLabel label={m("passPhrase")} />
                </Col>
                <Col span={24}>
                  <CInputLabel label={m("folder")} />
                </Col>
                <div className="button-area">
                  <Cbutton
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      padding: "0 24px",
                    }}
                    origin={{ bgcolor: "#bd2319", hoverBgColor: "#bd2319" }}
                  >
                    {m("reset")}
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
                  >
                    {m("save")}
                  </Cbutton>
                </div>
              </Row>
            </div>
          </div>
        }
        content2={
          <PartnerSchedulesTable
            partnerCode={partnerCode}
            partnerType={partnerType}
          />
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

export default PartnersList;
