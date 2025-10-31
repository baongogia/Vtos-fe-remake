/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { dtoTerminalInformation } from "@/model/ca/danh_muc_chung/terminalInformation";
import {
  getFile,
  getTerminalInformation,
  updateTerminalInformation,
} from "@/services/ca/api";
import { PlusOutlined } from "@ant-design/icons";
import {
  Button,
  Col,
  Form,
  GetProp,
  Row,
  Upload,
  UploadFile,
  Modal,
  Image,
} from "antd";
import FormItem from "antd/es/form/FormItem";
import { UploadProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { FaRegSave } from "react-icons/fa";

function TerminalInformation() {
  const [form] = Form.useForm();
  const [terminalData, setTerminalData] =
    useState<dtoTerminalInformation | null>(null);
  // const [loading, setLoading] = useState(true);
  const t = useTranslations("TerminalInformation");
  const mes = useTranslations("HandleNotion");
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");

  const createFormItem = (
    name: string,
    label: string,
    required = false,
    disabled = false
  ) => (
    <Form.Item
      className="antd-form__item"
      name={name}
      rules={
        required
          ? [{ required: true, message: `${t("plsinput")} ${label}` }]
          : []
      }
    >
      <CInputLabel label={label} disabled={disabled} />
    </Form.Item>
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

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
    // Ensure we only keep the latest file
    const updatedFileList = newFileList.slice(-1);
    setFileList(
      updatedFileList.map((item) => {
        if (item.uid === file.uid) {
          return { ...item, status: file.status };
        }
        return item;
      })
    );
  };

  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview && file.originFileObj) {
      file.preview = await getBase64(file.originFileObj as FileType);
    }

    setPreviewImage(file.url || (file.preview as string));
    setPreviewOpen(true);
    setPreviewTitle(file.name || "Image preview");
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
  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if ("vatCD" in values) {
        values.vatCd = values.vatCD;
        delete values.vatCD;
      }
      const file =
        fileList[1]?.originFileObj ?? fileList[0]?.originFileObj ?? null;
      const updatedPayload = {
        ...terminalData,
        ...values,
        file,
      };
      await updateTerminalInformation(updatedPayload.id, updatedPayload);
      setTerminalData(updatedPayload);
      showSuccess(mes("success.saveData"));
      await getImageLogo(updatedPayload.logo || "");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Unknown error";
      showError(mes("error.processingRows", { error: errorMessage }));
    }
  };

  const getImageLogo = useCallback(async (filePath: string) => {
    try {
      const res = await getFile(filePath);
      const blob = new Blob([res.data], { type: "image/png" });
      const imageUrl = URL.createObjectURL(blob);
      setFileList([
        {
          uid: "1",
          name: "logo.png",
          status: "done",
          url: imageUrl,
        },
      ]);
    } catch (error: any) {
      console.error("Error loading logo:", error);
      showError(mes("error.serverInfor"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchTerminalData = async () => {
      // setLoading(true);
      try {
        const response = await getTerminalInformation();
        const snsData: dtoTerminalInformation | undefined = response.data;

        if (snsData) {
          setTerminalData(snsData);
          form.setFieldsValue(snsData);
          if (snsData.logo) {
            getImageLogo(snsData.logo);
          }
        } else {
          showWarning(mes("nofind") + "terminalCode");
        }
      } catch (error) {
        console.log(error);

        showError(mes("error.fetchingData"));
      } finally {
        // setLoading(false);
      }
    };

    fetchTerminalData();
  }, [form, mes, getImageLogo]);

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
            {createFormItem("terminalCode", t("PortCode"), true, true)}
          </Col>
          {/* Upload image */}
          <Col span={6} style={{ transform: "translateY(-10px)" }}>
            <Upload
              action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
              customRequest={customRequest}
              listType="picture-card"
              fileList={fileList}
              onPreview={handlePreview}
              maxCount={1}
              onChange={handleChange}
              className="upload-image-full"
            >
              {fileList.length < 1 && uploadButton}
            </Upload>
            <Modal
              open={previewOpen}
              title={previewTitle}
              footer={null}
              onCancel={() => setPreviewOpen(false)}
            >
              <Image
                alt="preview"
                style={{ width: "100%" }}
                preview={false}
                src={previewImage}
              />
            </Modal>
          </Col>
        </Row>

        {createFormItem("terminalName", t("PortName"), true)}
        {createFormItem("terminalEnglishName", t("EnName"))}

        {/* Thông tin liên hệ */}
        <div
          style={{ fontWeight: "600", fontSize: "18px", marginBottom: "8px" }}
        >
          {t("contact")}
        </div>

        <Row gutter={12}>
          <Col span={12}>{createFormItem("tel", t("phone"))}</Col>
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
          <Col span={12}>{createFormItem("vatCode", t("taxCode"), true)}</Col>
          <Col span={12}>
            {createFormItem("registerName", t("registrationName"), true)}
          </Col>
        </Row>

        {createFormItem("certification", t("certificate"))}

        {/* Nút lưu */}
        <div style={{ textAlign: "right" }}>
          <Button
            className="save-btn"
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
          <style jsx global>{`
            .upload-image-full .ant-upload-list-item-thumbnail img {
              width: 100% !important;
              height: 100% !important;
              object-fit: cover !important;
              border-radius: 4px !important;
            }
            .ant-upload-list-item.ant-upload-list-item-done {
              border: none !important;
              padding: 0 !important;
            }
            .ant-upload-list-item.ant-upload-list-item-done:before {
              width: 100% !important;
              height: 100% !important;
              border-radius: 4px !important;
            }
          `}</style>
        </section>
      }
    />
  );
}

export default TerminalInformation;
