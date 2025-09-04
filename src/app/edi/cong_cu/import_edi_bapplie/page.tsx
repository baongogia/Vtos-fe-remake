"use client";
import React, { useState } from "react";
import { Row, Col, Button, message } from "antd";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
import "./index.scss";
import InputShip from "@/components/chooseShip";
import AgGridComponent from "@/components/basicUI/cTableAG";
import FilePreviewModal from "@/components/FilePreviewModal";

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

function ImportEDIBapplie() {
  const t = useTranslations("ImportEDIBapplie");
  const [mode, setMode] = useState<"import" | "export">("import");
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
  // Grid schema
  const columnDefs = [
    { headerName: t("shipPosition"), field: "shipPosition" },
    { headerName: t("containerNo"), field: "containerNo" },
    { headerName: t("isoSize"), field: "isoSize" },
    { headerName: t("pol1"), field: "pol1" },
    { headerName: t("pol"), field: "pol" },
    { headerName: t("pod1"), field: "pod1" },
    { headerName: t("pod"), field: "pod" },
    { headerName: t("destination"), field: "destination" },
    { headerName: t("opol"), field: "opol" },
    { headerName: t("blNo"), field: "blNo" },
    { headerName: t("weight"), field: "weight" },
    { headerName: t("fe"), field: "fe" },
    { headerName: t("operator"), field: "operator" },
    { headerName: t("isDangerous"), field: "isDangerous" },
    { headerName: t("dangerousType"), field: "dangerousType" },
    { headerName: t("dangerousGroup"), field: "dangerousGroup" },
    { headerName: t("temperature"), field: "temperature" },
    { headerName: t("olow"), field: "olow" },
    { headerName: t("oh"), field: "oh" },
  ];

  const rowData: Array<Record<string, unknown>> = [];
  const handleSelectShip = () => {
    // selectedShip: any
    // form.setFieldsValue({ shipKey: selectedShip.shipKey });
    // setSelectedShipKey(selectedShip.shipKey);
    // setSelectedShipData(selectedShip);
    // setCurrentPage(1);
    // setRowData([]);
  };
  return (
    <div className="import-bapplie-page">
      <div className="ib-header section-container">
        <Row gutter={[12, 12]} align="middle" wrap>
          {/* Selected ship */}
          <Col xs={24} sm={24} md={6}>
            <InputShip
              style={{ width: "100%", height: 36 }}
              onSelectShip={handleSelectShip}
            />
          </Col>
          {/* Import/Export EDI */}
          <Col xs={24} sm={24} md={4}>
            <div
              className="edi-toggle"
              data-active={mode}
              role="tablist"
              aria-label="Import/Export EDI"
            >
              <div className="slider" aria-hidden="true" />
              <button
                type="button"
                className={`toggle-btn ${mode === "import" ? "active" : ""}`}
                onClick={() => setMode("import")}
                role="tab"
                aria-selected={mode === "import"}
              >
                {`${t("import")} EDI`}
              </button>
              <button
                type="button"
                className={`toggle-btn ${mode === "export" ? "active" : ""}`}
                onClick={() => setMode("export")}
                role="tab"
                aria-selected={mode === "export"}
              >
                {`${t("export")} EDI`}
              </button>
            </div>
          </Col>
          {/* Button */}
          <Col xs={24} sm={24} md={14}>
            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}
            >
              <Button
                type="primary"
                onClick={() => openNativeFilePicker("edi")}
              >
                {t("importFile")}
              </Button>
              <Button
                type="primary"
                onClick={() => openNativeFilePicker("baplie")}
              >
                {t("readfilebaplie")}
              </Button>
              <Button type="default">{t("clearpreplan")}</Button>
            </div>
          </Col>
        </Row>
      </div>

      <Row gutter={[12, 12]} wrap>
        {/* Header */}
        <Col xs={24} lg={14}>
          <div className="section-container">
            <div className="section-header">{t("header")}</div>
            <Row gutter={[12, 12]} wrap>
              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("messageType")} />
              </Col>
              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("messageVersionNumber")} />
              </Col>
              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("messageReleaseNumber")} />
              </Col>
              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("interchangeAgreementIdentifier")} />
              </Col>

              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("controllingAgencyCoded")} />
              </Col>
              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("associationAssignedCode")} />
              </Col>
              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("senderIdentification")} />
              </Col>
              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("recipientIdentification")} />
              </Col>

              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("date")} />
              </Col>
              <Col xs={24} sm={12} md={12} lg={8}>
                <CInputLabel label={t("time")} />
              </Col>
            </Row>
          </div>
        </Col>

        {/* Details */}
        <Col xs={24} lg={10}>
          <div className="section-container">
            <div className="section-header">{t("details")}</div>
            <Row gutter={[12, 12]} wrap>
              <Col xs={24} sm={12}>
                <CInputLabel label={t("carrierIdentifier")} />
              </Col>
              <Col xs={24} sm={12}>
                <CInputLabel label={t("transportMeansIdentificationName")} />
              </Col>
              <Col xs={24} sm={12}>
                <CInputLabel label={t("locationName")} />
              </Col>
              <Col xs={24} sm={12}>
                <CInputLabel label={t("meansOfTransportJourneyIdentifier")} />
              </Col>
              <Col xs={24} sm={12}>
                <CInputLabel label={t("locationNameCode")} />
              </Col>
            </Row>
          </div>
        </Col>
      </Row>

      <div style={{ marginTop: 12 }} className="section-container">
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          maxRowsVisible={7}
          showSearch={true}
          columnFlex={0}
          gridRef={React.createRef()}
        />
      </div>
      <FilePreviewModal
        visible={previewModalVisible}
        onCancel={handleCancelPreview}
        onConfirm={handleConfirmFile}
        fileInfo={currentFileInfo}
      />
    </div>
  );
}

export default ImportEDIBapplie;
