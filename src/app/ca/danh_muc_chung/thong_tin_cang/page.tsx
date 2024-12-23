/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { PlusOutlined } from "@ant-design/icons";
import {
  Button,
  Col,
  Form,
  GetProp,
  Image,
  Row,
  Upload,
  UploadFile,
} from "antd";
import FormItem from "antd/es/form/FormItem";
import { UploadProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FaRegSave } from "react-icons/fa";

function TerminalInformation() {
  const [form] = Form.useForm();
  const t = useTranslations("TerminalInformation");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const createFormItem = (name: string, label: string) => (
    <Form.Item
      className="antd-form__item"
      name={name}
      rules={[{ required: true, message: `${t("plsinput")} ${label}` }]}
      required={false}
    >
      <CInputLabel label={label} />
    </Form.Item>
  );
  // Upload
  type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];
  const getBase64 = (file: FileType): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  const handleChange: UploadProps["onChange"] = ({
    file,
    fileList: newFileList,
  }) => {
    setFileList(
      newFileList.map((item) => {
        if (item.uid === file.uid) {
          return { ...item, status: file.status };
        }
        return item;
      })
    );
  };
  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as FileType);
    }

    setPreviewImage(file.url || (file.preview as string));
    setPreviewOpen(true);
  };
  const customRequest = async ({ file, onSuccess, onError }: any) => {
    try {
      setTimeout(() => {
        onSuccess({ status: "success" }, file);
      }, 2000);
    } catch (error) {
      onError(error);
    }
  };
  const uploadButton = (
    <button style={{ border: 0, background: "none" }} type="button">
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  );
  // Save
  const [setSavedData] = useState<any>(null);

  const handleSave = () => {
    form
      .validateFields()
      .then((values) => {
        const savedPayload = {
          ...values,
          image: fileList[0]?.url || fileList[0]?.preview || "",
        };
        setSavedData(savedPayload);
        form.setFieldsValue(savedPayload);
        alert("Data saved successfully!");
      })
      .catch((errorInfo) => {
        console.error("Validation failed:", errorInfo);
        alert("Please fill in all required fields correctly.");
      });
  };

  const formItem = (
    <>
      {/* Thông tin chung */}
      <Form form={form} colon={false} onFinish={handleSave}>
        <div
          style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}
        >
          <FormItem style={{ margin: 0 }} name="information">
            {t("information")}
          </FormItem>
        </div>

        <Row style={{ display: "flex", alignItems: "center" }} gutter={24}>
          <Col span={18}>
            {createFormItem("PortCode", t("PortCode"))}
            {createFormItem("shortName", t("shortName"))}
          </Col>
          {/* Upload image */}
          <Col span={5} style={{ transform: "translateY(-10px)" }}>
            <Upload
              action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
              customRequest={customRequest}
              listType="picture-card"
              fileList={fileList}
              onPreview={handlePreview}
              onChange={handleChange}
            >
              {uploadButton}
            </Upload>
            {previewImage && (
              <Image
                wrapperStyle={{ display: "none" }}
                alt="preview"
                preview={{
                  visible: previewOpen,
                  onVisibleChange: (visible) => setPreviewOpen(visible),
                  afterOpenChange: (visible) => !visible && setPreviewImage(""),
                }}
                src={previewImage}
              />
            )}
          </Col>
        </Row>

        {createFormItem("PortName", t("PortName"))}
        {createFormItem("EnName", t("EnName"))}

        {/* Thông tin liên hệ */}
        <div
          style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}
        >
          {t("contact")}
        </div>

        <Row gutter={12}>
          <Col span={12}>{createFormItem("phone", t("phone"))}</Col>
          <Col span={12}>{createFormItem("fax", t("fax"))}</Col>
        </Row>

        {createFormItem("address", t("address"))}

        <Row gutter={12}>
          <Col span={12}>{createFormItem("email", t("email"))}</Col>
          <Col span={12}>{createFormItem("website", t("website"))}</Col>
        </Row>

        {/* Thông tin thuế */}
        <div
          style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}
        >
          {t("taxInfor")}
        </div>

        <Row gutter={12}>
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
            onClick={handleSave}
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
      </Form>
    </>
  );

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <section>
          <Form form={form} colon={false} className="antd-form">
            {formItem}
          </Form>
        </section>
      }
    />
  );
}

export default TerminalInformation;
