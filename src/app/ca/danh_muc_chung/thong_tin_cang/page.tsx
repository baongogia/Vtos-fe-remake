/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Col, Form, GetProp, Image, message, Row, Upload } from "antd";
import { UploadProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FaRegSave } from "react-icons/fa";

function TerminalInformation() {
  type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];
  const getBase64 = (img: FileType, callback: (url: string) => void) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => callback(reader.result as string));
    reader.readAsDataURL(img);
  };

  const beforeUpload = (file: FileType) => {
    const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
    if (!isJpgOrPng) {
      message.error("You can only upload JPG/PNG file!");
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error("Image must smaller than 2MB!");
    }
    return isJpgOrPng && isLt2M;
  };

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>();
  const t = useTranslations("TerminalInformation");

  const handleChange: UploadProps["onChange"] = (info) => {
    if (info.file.status === "uploading") {
      setLoading(true);
      return;
    }
    if (info.file.status === "done") {
      // Get this url from response in real world.
      getBase64(info.file.originFileObj as FileType, (url) => {
        setLoading(false);
        setImageUrl(url);
      });
    }
  };

  const uploadButton = (
    <button style={{ border: 0, background: "none" }} type="button">
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  );

  const createFormItem = (name: string, label: string) => (
    <Form.Item
      className="antd-form__item"
      name={name}
      rules={[{ required: true, message: `Please input the ${label}` }]}
      required={false}
    >
      <CInputLabel label={label} />
    </Form.Item>
  );

  const formItem = (
    <>
      {/* Thông tin chung */}
      <div style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}>
        {t("information")}
      </div>

      <Row gutter={24}>
        <Col span={18}>
          {createFormItem("PortCode", t("PortCode"))}
          {createFormItem("shortName", t("shortName"))}
        </Col>
        {/* Upload image */}
        <Col
          span={5}
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "top",
            marginTop: "6px",
          }}
        >
          <Upload
            name="avatar"
            listType="picture-card"
            className="avatar-uploader"
            showUploadList={false}
            action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
            beforeUpload={beforeUpload}
            onChange={handleChange}
          >
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt="avatar"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              uploadButton
            )}
          </Upload>
        </Col>
      </Row>

      {createFormItem("PortName", t("PortName"))}
      {createFormItem("EnName", t("EnName"))}

      {/* Thông tin liên hệ */}
      <div style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}>
        {t("contact")}
      </div>

      <Row gutter={24}>
        <Col span={12}>{createFormItem("phone", t("phone"))}</Col>
        <Col span={12}>{createFormItem("fax", t("fax"))}</Col>
      </Row>

      {createFormItem("address", t("address"))}

      <Row gutter={24}>
        <Col span={12}>{createFormItem("email", t("email"))}</Col>
        <Col span={12}>{createFormItem("website", t("website"))}</Col>
      </Row>

      {/* Thông tin thuế */}
      <div style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}>
        {t("taxInfor")}
      </div>

      <Row gutter={24}>
        <Col span={12}>{createFormItem("taxCode", t("taxCode"))}</Col>
        <Col span={12}>
          {createFormItem("registrationName", t("registrationName"))}
        </Col>
      </Row>

      {createFormItem("certificate", t("certificate"))}

      {/* Nút lưu */}
      <div style={{ textAlign: "right" }}>
        <Button
          className="btn-save"
          type="primary"
          style={{
            padding: "18px",
            border: "1px solid #12825F",
            borderRadius: "4px",
            backgroundColor: "white",
            color: "#12825F",
            fontWeight: "bold",
          }}
        >
          <FaRegSave size={20} /> {t("save")}
        </Button>
      </div>
    </>
  );

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <section>
          <Form
            form={form}
            colon={false}
            className="antd-form"
          >
            {formItem}
          </Form>
        </section>
      }
    />
  );
}

export default TerminalInformation;
