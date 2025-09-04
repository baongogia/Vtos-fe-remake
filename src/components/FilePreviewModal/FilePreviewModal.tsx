import React from "react";
import { Modal, Row, Col, Typography, Divider, Tag, Image, Spin } from "antd";
import {
  FileTextOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FileOutlined,
  CalendarOutlined,
  DatabaseOutlined,
} from "@ant-design/icons";
import "./FilePreviewModal.scss";

const { Title, Text, Paragraph } = Typography;

interface FileInfo {
  name: string;
  size: number;
  type: string;
  lastModified: Date;
  content?: string;
}

interface FilePreviewModalProps {
  visible: boolean;
  onCancel: () => void;
  fileInfo: FileInfo | null;
  onConfirm?: () => void;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  visible,
  onCancel,
  fileInfo,
  onConfirm,
}) => {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileExtension = (filename: string) => {
    return filename.toLowerCase().split(".").pop() || "";
  };

  const isImageFile = (type: string, name: string) => {
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"];
    const extension = getFileExtension(name);
    return type.includes("image") || imageExtensions.includes(extension);
  };

  const isTextFile = (type: string, name: string) => {
    const textExtensions = [
      "txt",
      "json",
      "xml",
      "csv",
      "log",
      "md",
      "js",
      "ts",
      "css",
      "html",
    ];
    const extension = getFileExtension(name);
    return type.includes("text") || textExtensions.includes(extension);
  };

  const isPdfFile = (type: string, name: string) => {
    const extension = getFileExtension(name);
    return type.includes("pdf") || extension === "pdf";
  };

  const isWordFile = (type: string, name: string) => {
    const wordExtensions = ["doc", "docx"];
    const extension = getFileExtension(name);
    return (
      type.includes("word") ||
      type.includes("document") ||
      wordExtensions.includes(extension)
    );
  };

  const isExcelFile = (type: string, name: string) => {
    const excelExtensions = ["xls", "xlsx"];
    const extension = getFileExtension(name);
    return (
      type.includes("sheet") ||
      type.includes("excel") ||
      excelExtensions.includes(extension)
    );
  };

  const getFileIcon = (type: string, name: string) => {
    if (isImageFile(type, name)) return <FileImageOutlined />;
    if (isPdfFile(type, name)) return <FilePdfOutlined />;
    if (isWordFile(type, name)) return <FileWordOutlined />;
    if (isExcelFile(type, name)) return <FileExcelOutlined />;
    if (isTextFile(type, name)) return <FileTextOutlined />;
    return <FileOutlined />;
  };

  const getFileTypeTag = (type: string, name: string) => {
    if (isImageFile(type, name)) return <Tag color="green">Hình ảnh</Tag>;
    if (isPdfFile(type, name)) return <Tag color="red">PDF</Tag>;
    if (isTextFile(type, name)) return <Tag color="blue">Văn bản</Tag>;
    if (isWordFile(type, name)) return <Tag color="purple">Word</Tag>;
    if (isExcelFile(type, name)) return <Tag color="orange">Excel</Tag>;
    if (getFileExtension(name) === "xml") return <Tag color="cyan">XML</Tag>;
    return <Tag color="default">Khác</Tag>;
  };

  const renderFilePreview = () => {
    if (!fileInfo) return null;

    const { type, content, name } = fileInfo;

    if (isImageFile(type, name)) {
      return (
        <div className="file-preview__image-container">
          <Image
            src={content || URL.createObjectURL(new Blob())}
            alt={name}
            className="file-preview__image"
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
          />
        </div>
      );
    }

    if (isTextFile(type, name) && content) {
      return (
        <div className="file-preview__text-container">
          <pre className="file-preview__text-content">{content}</pre>
        </div>
      );
    }

    return (
      <div className="file-preview__no-preview">
        <div className="file-preview__no-preview-icon">
          {getFileIcon(type, name)}
        </div>
        <Text type="secondary">Không thể xem trước file này</Text>
      </div>
    );
  };

  // Always render the modal; if fileInfo is not ready yet, show a placeholder

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onCancel}
      onOk={onConfirm}
      width={1000}
      className="file-preview-modal"
      okText="Chọn file"
      cancelText="Hủy"
      centered
      destroyOnClose
    >
      {!fileInfo ? (
        <div className="file-preview__content-area" style={{ minHeight: 300 }}>
          <Spin tip="Đang tải xem trước..." />
        </div>
      ) : (
        <div className="file-preview">
          <Row gutter={[24, 0]} className="file-preview__content">
            <Col span={10} className="file-preview__info-panel">
              <div className="file-info">
                <div className="file-info__header">
                  <div className="file-info__icon">
                    {getFileIcon(fileInfo.type, fileInfo.name)}
                  </div>
                  <div className="file-info__title-section">
                    <Title level={4} className="file-info__title">
                      {fileInfo.name}
                    </Title>
                    {getFileTypeTag(fileInfo.type, fileInfo.name)}
                  </div>
                </div>

                <Divider className="file-info__divider" />

                <div className="file-info__details">
                  <div className="file-info__detail-item">
                    <DatabaseOutlined className="file-info__detail-icon" />
                    <div className="file-info__detail-content">
                      <Text strong>Kích thước</Text>
                      <Text>{formatFileSize(fileInfo.size)}</Text>
                    </div>
                  </div>

                  <div className="file-info__detail-item">
                    <CalendarOutlined className="file-info__detail-icon" />
                    <div className="file-info__detail-content">
                      <Text strong>Ngày sửa đổi</Text>
                      <Text>
                        {fileInfo.lastModified.toLocaleString("vi-VN")}
                      </Text>
                    </div>
                  </div>

                  <div className="file-info__detail-item">
                    <FileOutlined className="file-info__detail-icon" />
                    <div className="file-info__detail-content">
                      <Text strong>Loại file</Text>
                      <Text>{fileInfo.type || "Không xác định"}</Text>
                    </div>
                  </div>
                </div>

                <Divider className="file-info__divider" />

                <div className="file-info__description">
                  <Title level={5}>Mô tả</Title>
                  <Paragraph>
                    Vui lòng xem trước nội dung bên phải trước khi xác nhận.
                  </Paragraph>
                </div>
              </div>
            </Col>

            <Col span={14} className="file-preview__preview-panel">
              <div className="file-preview__header">
                <Title level={5}>Xem trước</Title>
              </div>
              <div className="file-preview__content-area">
                {renderFilePreview()}
              </div>
            </Col>
          </Row>
        </div>
      )}
    </Modal>
  );
};

export default FilePreviewModal;
