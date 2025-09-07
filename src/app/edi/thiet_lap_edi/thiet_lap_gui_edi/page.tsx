"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { Row, Col, Input, Radio, Checkbox, Button, message } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { FaPlay } from "react-icons/fa";
import "./custom.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { FaEllipsis } from "react-icons/fa6";
import FilePreviewModal from "@/components/FilePreviewModal";
import Cselect from "@/components/basicUI/Cselect";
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
  const [transitOption, setTransitOption] = useState<string | null>(null);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Row, Column data
  const rowData = [
    {
      selected: true,
      customerCode: "SML",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: true,
      customerCode: "SML",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
    {
      selected: false,
      customerCode: "ONE",
      description: "SML",
      email: "khuong.lv@haiants.vn",
      ccMail: "khuonglv@gmail.com",
      partnerType: "*",
    },
  ];

  const columnDefs = [
    {
      headerName: t("select"),
      field: "selected",
      width: 100,
      flex: 0.8,
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      },
    },
    {
      headerName: t("customerCode"),
      field: "customerCode",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("description"),
      field: "description",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("email"),
      field: "email",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("ccMail"),
      field: "ccMail",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("partnerType"),
      field: "partnerType",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];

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

  return (
    <>
      <LayoutContent
        layoutType={7}
        content1={
          <div style={{ position: "relative" }}>
            <Row
              style={{ position: "absolute", top: 0, left: 0, right: 0 }}
              gutter={12}
              wrap
              align="middle"
            >
              <Col xs={24} sm={12} md={5}>
                <Cselect
                  label={t("partner")}
                  style={{ width: "100%", height: 38 }}
                  placeholder=""
                />
              </Col>
              <Col xs={24} sm={12} md={5}>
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

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              maxRowsVisible={10}
              columnFlex={1}
              gridRef={React.createRef()}
              showSearch={false}
              showActionButtons={true}
              actionButtonsProps={{}}
            />
          </div>
        }
        content2={
          <div
            className="form-section"
            style={{ height: "100%", overflow: "hidden" }}
          >
            <Row gutter={[8, 8]} wrap style={{ minWidth: 0, height: "100%" }}>
              <Col span={12}>
                <h3 style={{ fontSize: "14px", marginBottom: 8 }}>
                  {t("ftpInfo")}
                </h3>
                <CInputLabel
                  label={t("ftpHost")}
                  style={{ width: "100%", maxWidth: "100%" }}
                />
              </Col>

              <Col span={12}>
                <h3 style={{ fontSize: "14px", marginBottom: 8 }}>
                  {t("loginInfo")}
                </h3>
                <Row gutter={12}>
                  <Col xs={24} sm={12} md={12}>
                    <CInputLabel
                      label={t("username")}
                      style={{ width: "100%", maxWidth: "100%" }}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={12}>
                    <CInputLabel
                      label={t("password")}
                      style={{ width: "100%", maxWidth: "100%" }}
                    />
                  </Col>
                </Row>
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
                  <Input
                    placeholder=""
                    style={{
                      flex: 1,
                      minWidth: 0,
                      maxWidth: "calc(100% - 120px)",
                      backgroundColor: "#f5f5f5",
                      border: "1px solid #d9d9d9",
                    }}
                    disabled
                  />
                  <Button
                    type="primary"
                    icon={<FaEllipsis />}
                    onClick={() => openNativeFilePicker("secretKey")}
                    style={{ flexShrink: 0 }}
                  />
                </div>
              </Col>

              <Col span={12}>
                <CInputLabel
                  label={t("passPhrase")}
                  style={{ width: "100%", maxWidth: "100%" }}
                />
              </Col>
              <Col span={12}>
                <CInputLabel
                  label={t("folder")}
                  style={{ width: "100%", maxWidth: "100%" }}
                />
              </Col>
              <Col span={24}>
                <div className="button-area">
                  <Cbutton
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      padding: "0 20px",
                      fontSize: "12px",
                    }}
                    origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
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
                    origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
                  >
                    {t("save")}
                  </Cbutton>
                </div>
              </Col>
            </Row>
          </div>
        }
        content3={
          <Row
            className="fullheight"
            style={{ padding: 8 }}
            gutter={[16, 16]}
            wrap
          >
            <Col className="fullheight" xs={24} sm={12} md={7}>
              <div className="section-container">
                <div className="section-header">{t("containerTitle")}</div>
                <Row gutter={[12, 8]} wrap>
                  <Radio.Group
                    value={transitOption}
                    onChange={(e) =>
                      setTransitOption((prev) =>
                        prev === e.target.value ? null : e.target.value
                      )
                    }
                  >
                    <Radio
                      style={{ marginBottom: 8 }}
                      className="custom-radio"
                      value="typeFile"
                    >
                      {t("eachTypeFile")}
                    </Radio>
                    <Radio className="custom-radio" value="allFiles">
                      {t("allInOneFile")}
                    </Radio>
                  </Radio.Group>

                  <div className="enhanced-divider-horizontal"></div>
                  <Checkbox className="custom-checkbox">
                    {t("sendForwardFile")}
                  </Checkbox>
                  <Checkbox className="custom-checkbox">
                    {t("sendEmptyCODECO")}
                  </Checkbox>
                </Row>
              </div>
            </Col>
            {/* CODECO Options */}
            <Col xs={24} sm={12} md={6}>
              <div className="section-container">
                <Row gutter={[12, 12]} wrap>
                  <Checkbox className="custom-checkbox">
                    {t("allCODECOCY")}
                  </Checkbox>
                  <Checkbox className="custom-checkbox">
                    {t("allCODEShipside")}
                  </Checkbox>
                  <Checkbox className="custom-checkbox">
                    {t("allCODECOFile")}
                  </Checkbox>
                  <Col style={{ padding: 0 }} span={24}>
                    <Checkbox className="custom-checkbox">
                      {t("loading")}
                    </Checkbox>
                  </Col>
                  <Checkbox className="custom-checkbox">
                    {t("discharge")}
                  </Checkbox>
                </Row>
              </div>
            </Col>

            {/* Additional operations */}
            <Col xs={24} sm={12} md={5}>
              <div className="section-container">
                <Row gutter={[12, 12]} wrap>
                  <Checkbox className="custom-checkbox">
                    {t("stuffing")}
                  </Checkbox>
                  <Col style={{ padding: 0 }} span={24}>
                    <Checkbox className="custom-checkbox">
                      {t("unstuffing")}
                    </Checkbox>
                  </Col>
                  <Checkbox className="custom-checkbox">
                    {t("deliverGate")}
                  </Checkbox>
                  <Checkbox className="custom-checkbox">
                    {t("emptyPropose")}
                  </Checkbox>
                  <Checkbox className="custom-checkbox">
                    {t("containerRepair")}
                  </Checkbox>
                </Row>
              </div>
            </Col>

            <Col xs={24} sm={12} md={6}>
              <div className="section-container">
                <Row gutter={[12, 12]} wrap>
                  <Col style={{ padding: 0 }} span={24}>
                    <Checkbox className="custom-checkbox">
                      {t("emptyGate")}
                    </Checkbox>
                  </Col>
                  <Col style={{ padding: 0 }} span={24}>
                    <Checkbox className="custom-checkbox">
                      {t("fullExportGate")}
                    </Checkbox>
                  </Col>
                  <Col style={{ padding: 0 }} span={24}>
                    <Checkbox className="custom-checkbox">
                      {t("emptyShipGate")}
                    </Checkbox>
                  </Col>
                  <Col style={{ padding: 0 }} span={24}>
                    <Checkbox className="custom-checkbox">
                      {t("fullExportShipGate")}
                    </Checkbox>
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>
        }
        content4={
          <div className="form-section">
            <Row gutter={[12, 20]} wrap>
              <Col span={24}>
                <h3>{t("emailInfo")}</h3>
              </Col>
              <Col span={12}>
                <CInputLabel label={t("name")} />
              </Col>
              <Col span={12}>
                <CInputLabel label={t("emailAddress")} />
              </Col>

              <Col span={24}>
                <h3>{t("serverInfo")}</h3>
              </Col>
              <Col span={12}>
                <CInputLabel label={t("mailServer")} />
              </Col>
              <Col span={9}>
                <CInputLabel label={t("port")} />
              </Col>
              <Col style={{ display: "flex", alignItems: "center" }} span={3}>
                <Checkbox className="custom-checkbox"> {t("ssl")}</Checkbox>
              </Col>

              <Col span={24}>
                <h3>{t("loginInfo")}</h3>
              </Col>

              <Col span={12}>
                <CInputLabel label={t("username")} />
              </Col>
              <Col span={12}>
                <CInputLabel label={t("password")} />
              </Col>

              <Col span={24}>
                <Checkbox
                  className="custom-checkbox"
                  style={{ marginTop: "8px" }}
                >
                  {t("secureLogin")}
                </Checkbox>
              </Col>

              <Col span={12}>
                <CInputLabel label={t("subject")} />
              </Col>
              <Col span={12}>
                <CInputLabel label={t("body")} />
              </Col>
              <div className="button-area">
                <Cbutton
                  style={{
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    padding: "0 24px",
                  }}
                  origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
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
                  origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
                >
                  {t("save")}
                </Cbutton>
              </div>
            </Row>
          </div>
        }
        content5={
          <div style={{ height: "100%", overflow: "hidden", padding: "8px" }}>
            <Row gutter={[8, 12]} wrap style={{ minWidth: 0, height: "100%" }}>
              {/* Time Setup Section */}
              <Col span={24}>
                <div className="section-container" style={{ height: "100%" }}>
                  <div className="section-header">{t("timeSetup")}</div>
                  <Row gutter={[8, 8]} wrap>
                    <Col span={24}>
                      <CInputLabel
                        style={{ width: "100%", maxWidth: "100%", height: 34 }}
                        label={t("resendInterval")}
                      />
                    </Col>
                    <Col span={24}>
                      <CInputLabel
                        style={{ width: "100%", maxWidth: "100%", height: 34 }}
                        label={t("startTime")}
                      />
                    </Col>
                    <Col xs={24} sm={12} md={12}>
                      <CInputLabel
                        style={{ width: "100%", maxWidth: "100%", height: 34 }}
                        label={t("delayMinutes")}
                      />
                    </Col>
                    <Col xs={24} sm={12} md={12}>
                      <CInputLabel
                        style={{ width: "100%", maxWidth: "100%", height: 34 }}
                        label={t("extraFile")}
                      />
                    </Col>
                  </Row>
                </div>
              </Col>

              {/* Radio and Tally Time Section */}
              <Col span={24}>
                <div className="section-container" style={{ height: "100%" }}>
                  <Row gutter={[8, 8]} wrap>
                    <Col span={24}>
                      <Radio.Group>
                        <Radio
                          style={{ marginBottom: 6, fontSize: "13px" }}
                          className="custom-radio"
                          value="timePoint"
                        >
                          {t("queryByTimePoint")}
                        </Radio>
                        <Radio
                          className="custom-radio"
                          style={{ fontSize: "13px" }}
                          value="gateIn"
                        >
                          {t("queryByGateIn")}
                        </Radio>
                      </Radio.Group>
                      <div style={{ marginTop: "8px" }}>
                        <Checkbox
                          className="custom-checkbox"
                          style={{ fontSize: "13px" }}
                        >
                          {t("queryGateIn")}
                        </Checkbox>
                      </div>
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
                        <Input
                          placeholder=""
                          addonAfter={t("minutes")}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            maxWidth: "200px",
                            backgroundColor: "#e6f7ff",
                            borderRadius: 4,
                          }}
                        />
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
                  <Checkbox
                    className="custom-checkbox"
                    style={{ fontSize: "13px" }}
                    value="timePoint"
                  >
                    {t("sendEDIByCycle")}
                  </Checkbox>
                  <Checkbox
                    className="custom-checkbox"
                    style={{ marginTop: 12, fontSize: "13px" }}
                    value="gateIn"
                  >
                    {t("sendEDIByInterval")}
                  </Checkbox>
                </div>
              </Col>
            </Row>
          </div>
        }
      />
      <FilePreviewModal
        visible={previewModalVisible}
        onCancel={handleCancelPreview}
        onConfirm={handleConfirmFile}
        fileInfo={currentFileInfo}
      />
    </>
  );
}

export default EDISubmissionSetup;
