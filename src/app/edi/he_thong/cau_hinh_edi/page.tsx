// "use client";
// import React, { useState } from "react";
// import { Row, Col, Form, Input, Button, message, Card, Typography } from "antd";
// import {
//   FolderOpenOutlined,
//   UploadOutlined,
//   DeleteOutlined,
//   SettingOutlined,
// } from "@ant-design/icons";
// import FilePreviewModal from "@/components/FilePreviewModal";
// import "./index.scss";

// const { Title } = Typography;

// type FileLike = {
//   name: string;
//   size: number;
//   type: string;
//   lastModified: number;
// } | null;

// interface FileInfo {
//   name: string;
//   size: number;
//   type: string;
//   lastModified: Date;
//   content?: string;
// }

// type SectionField = {
//   key: string;
//   label: string;
// };

// type sectionProps = {
//   title: string;
// };

// const fields: SectionField[] = [
//   { key: "import", label: "Import" },
//   { key: "outboxAuto", label: "Outbox (Auto)" },
//   { key: "outboxManual", label: "Outbox (Manual)" },
//   { key: "sentOk", label: "SentOk" },
//   { key: "logFile", label: "Log File" },
// ];

// function EDIConfiguration() {
//   const [form] = Form.useForm();
//   const [, setSelectedFiles] = useState<Record<string, FileLike>>({});
//   const [previewModalVisible, setPreviewModalVisible] = useState(false);
//   const [currentFileInfo, setCurrentFileInfo] = useState<FileInfo | null>(null);
//   const [pendingFileField, setPendingFileField] = useState<string>("");
//   const columns = ["Folder", "Maintain Folder", "Engine"];

//   const openNativeFilePicker = async (fieldKey: string) => {
//     try {
//       const input = document.createElement("input");
//       input.type = "file";
//       input.accept = "*/*";
//       input.onchange = () => {
//         const file = input.files?.[0];
//         if (file) {
//           onFileChange(fieldKey, file);
//         } else {
//           message.info("Không có tệp nào được chọn");
//         }
//       };
//       input.click();
//     } catch (error) {
//       console.error("openNativeFilePicker error", error);
//       message.error("Không mở được hộp thoại chọn tệp");
//     }
//   };

//   const onFileChange = (fieldKey: string, file: File) => {
//     const msgKey = `file-read-${fieldKey}`;
//     message.loading({ content: "Đang đọc tệp...", key: msgKey, duration: 0 });

//     // Tạo fileInfo cơ bản trước
//     const basicFileInfo: FileInfo = {
//       name: file.name,
//       size: file.size,
//       type: file.type || "application/octet-stream",
//       lastModified: new Date(file.lastModified),
//     };

//     // Nếu là file text hoặc XML, đọc nội dung
//     if (
//       file.type.startsWith("text/") ||
//       file.type.includes("json") ||
//       file.type.includes("xml") ||
//       file.name.toLowerCase().endsWith(".xml") ||
//       file.name.toLowerCase().endsWith(".txt") ||
//       file.name.toLowerCase().endsWith(".json")
//     ) {
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         const fileInfoWithContent: FileInfo = {
//           ...basicFileInfo,
//           content: e.target?.result as string,
//         };
//         setCurrentFileInfo(fileInfoWithContent);
//         setPendingFileField(fieldKey);
//         setPreviewModalVisible(true);
//         message.success({
//           content: "Đã đọc tệp văn bản",
//           key: msgKey,
//           duration: 1.5,
//         });
//       };
//       reader.onerror = () => {
//         setCurrentFileInfo(basicFileInfo);
//         setPendingFileField(fieldKey);
//         setPreviewModalVisible(true);
//         message.warning({
//           content: "Không đọc được nội dung, hiển thị thông tin cơ bản",
//           key: msgKey,
//           duration: 2,
//         });
//       };
//       reader.readAsText(file);
//     }
//     // Nếu là file hình ảnh, đọc dưới dạng DataURL
//     else if (
//       file.type.startsWith("image/") ||
//       file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|bmp|webp)$/)
//     ) {
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         const fileInfoWithContent: FileInfo = {
//           ...basicFileInfo,
//           content: e.target?.result as string,
//         };
//         setCurrentFileInfo(fileInfoWithContent);
//         setPendingFileField(fieldKey);
//         setPreviewModalVisible(true);
//         message.success({
//           content: "Đã đọc hình ảnh",
//           key: msgKey,
//           duration: 1.5,
//         });
//       };
//       reader.onerror = () => {
//         setCurrentFileInfo(basicFileInfo);
//         setPendingFileField(fieldKey);
//         setPreviewModalVisible(true);
//         message.warning({
//           content: "Không đọc được hình ảnh, hiển thị thông tin cơ bản",
//           key: msgKey,
//           duration: 2,
//         });
//       };
//       reader.readAsDataURL(file);
//     }
//     // Cho tất cả các file khác (PDF, DOC, v.v.)
//     else {
//       setCurrentFileInfo(basicFileInfo);
//       setPendingFileField(fieldKey);
//       setPreviewModalVisible(true);
//       message.success({ content: "Đã chọn tệp", key: msgKey, duration: 1.5 });
//     }
//   };

//   const handleConfirmFile = () => {
//     if (currentFileInfo && pendingFileField) {
//       setSelectedFiles((prev) => ({
//         ...prev,
//         [pendingFileField]: {
//           name: currentFileInfo.name,
//           size: currentFileInfo.size,
//           type: currentFileInfo.type,
//           lastModified: currentFileInfo.lastModified.getTime(),
//         },
//       }));
//       form.setFieldsValue({ [pendingFileField]: currentFileInfo.name });
//       message.success("Đã chọn tệp thành công");
//     }
//     setPreviewModalVisible(false);
//     setCurrentFileInfo(null);
//     setPendingFileField("");
//   };

//   const handleCancelPreview = () => {
//     setPreviewModalVisible(false);
//     setCurrentFileInfo(null);
//     setPendingFileField("");
//   };

//   const onClear = (fieldKey: string) => {
//     setSelectedFiles((prev) => ({ ...prev, [fieldKey]: null }));
//     form.setFieldsValue({ [fieldKey]: "" });
//   };

//   const renderField = (field: SectionField) => (
//     <Form.Item
//       key={field.key}
//       label={field.label}
//       name={field.key}
//       className="edi-config__item"
//     >
//       <div className="edi-config__input-group">
//         <Input
//           className="edi-config__input"
//           size="large"
//           placeholder="Chọn tệp hoặc nhập đường dẫn"
//         />
//         <Button
//           type="text"
//           icon={<FolderOpenOutlined />}
//           className="edi-config__btn-browse"
//           size="large"
//           onClick={() => openNativeFilePicker(field.key)}
//         />
//         <Button
//           type="text"
//           icon={<DeleteOutlined />}
//           className="edi-config__btn-clear"
//           size="large"
//           onClick={() => onClear(field.key)}
//         />
//       </div>
//     </Form.Item>
//   );

//   const Section = ({ title }: sectionProps) => (
//     <Card bordered={false} className="edi-config__card">
//       <div className="edi-config__header">
//         <SettingOutlined className="edi-config__header-icon" />
//         <Title level={5} className="edi-config__header-title">
//           {title}
//         </Title>
//       </div>
//       <Form form={form} layout="vertical" className="edi-config__form">
//         {fields.map((f) => renderField(f))}
//       </Form>
//       <div className="edi-config__actions">
//         <Button
//           type="primary"
//           icon={<UploadOutlined />}
//           className="edi-config__btn-primary"
//           size="large"
//         >
//           Apply Changes
//         </Button>
//         <Button className="edi-config__btn-secondary" size="large">
//           Reset
//         </Button>
//       </div>
//     </Card>
//   );

//   return (
//     <div className="edi-config">
//       <Row gutter={[24, 24]} className="edi-config__row">
//         {columns.map((title) => (
//           <Col key={title} span={8} className="edi-config__col">
//             <div className="edi-panel">
//               <Section title={title} />
//             </div>
//           </Col>
//         ))}
//       </Row>

//       <FilePreviewModal
//         visible={previewModalVisible}
//         onCancel={handleCancelPreview}
//         onConfirm={handleConfirmFile}
//         fileInfo={currentFileInfo}
//       />
//     </div>
//   );
// }

// export default EDIConfiguration;
export default function EDIConfiguration() {
  return <div>EDIConfiguration</div>;
}
