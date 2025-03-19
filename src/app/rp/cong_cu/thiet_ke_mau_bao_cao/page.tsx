/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useRef,
  useState,
  createContext,
  useEffect,
  useCallback,
} from "react";
import { Image, message, Upload, UploadProps } from "antd";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import ReactGridLayout from "react-grid-layout";
import ReactQuill from "react-quill";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "./index.scss";
import Toolbar from "./Toolbar";
import { GetProp } from "antd/lib";

export const AddTextElementContext = createContext<() => void>(() => {});

const TemplatePage: React.FC = () => {
  const quillRef = useRef<ReactQuill>(null);
  const [textElements, setTextElements] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [defaultTextBoxContent, setDefaultTextBoxContent] = useState(
    `Address: 1st Floor, Hai An Building, Km2 Dinh Vu Street, Dong Hai 2 Ward, Hai An District,
Hai Phong City, VietNam\nTel: 0225 710 6886 - 0225 3979 721\nFax: 0225 3979 721`
  );
  const [centerTitleContent, setCenterTitleContent] = useState(
    `<h2>BÁO CÁO TỔNG KẾT GATE IN-OUT</h2><p>Từ ngày: 01/01/2020 00:00:00 Đên ngày: 14/03/2025 23:59:59</p>`
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Set default layout
  const layout = [
    { i: "header", x: 0, y: 2, w: 12, h: 5 },
    { i: "imageUpload", x: 0, y: 8, w: 2, h: 6 },
    { i: "defaultTextBox", x: 6.5, y: 14, w: 5.4, h: 6 },
    { i: "centerTitle", x: 3, y: 18, w: 6, h: 2 },
  ];
  // Set default text element
  const addTextElement = () => {
    const newElement = {
      i: `text-${Date.now()}`,
      x: 0,
      y: 0,
      w: 12,
      h: 2,
      content: "",
      isEditable: true,
    };
    setTextElements([...textElements, newElement]);
  };
  // Set default text element
  const handleChangeText = (value: string, id: string) => {
    setTextElements(
      textElements.map((element) =>
        element.i === id ? { ...element, content: value } : element
      )
    );
  };
  // Handle image change
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>();
  type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];

  const getBase64 = (file: FileType): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const handleChange: UploadProps["onChange"] = (info) => {
    if (info.file.status === "uploading") {
      setLoading(true);
    }
    if (info.file.status === "done") {
      getBase64(info.file.originFileObj as FileType).then((imageUrl) => {
        setLoading(false);
        setImageUrl(imageUrl);
      });
      message.success("Image uploaded successfully");
    } else if (info.file.status === "error") {
      setLoading(false);
      getBase64(info.file.originFileObj as FileType).then((imageUrl) => {
        setLoading(false);
        setImageUrl(imageUrl);
      });
      message.success("Image uploaded successfully");
    }
  };

  const beforeUpload = (file: File) => {
    const isImage = file.type.startsWith("image/");
    if (!isImage) {
      message.error("You can only upload image files!");
    }
    return isImage;
  };

  const uploadButton = (
    <button
      style={{
        border: 0,
        background: "none",
      }}
      type="button"
    >
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  );

  // Handle click outside to close the editor
  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      if (
        editingId &&
        !(event.target as Element)?.closest(".react-quill") &&
        !(event.target as Element)?.closest(
          `.editing-container-${editingId}`
        ) &&
        !(event.target as Element)?.closest(".toolbar")
      ) {
        setEditingId(null);
      }
    },
    [editingId]
  );

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [editingId, handleClickOutside]);

  return (
    <AddTextElementContext.Provider value={addTextElement}>
      <div className="template-page">
        {/* Toolbar */}
        <Toolbar
          quillRef={quillRef}
          editingId={editingId}
          setEditingId={setEditingId}
          textElements={textElements}
          setTextElements={setTextElements}
          defaultTextBoxContent={defaultTextBoxContent}
          setDefaultTextBoxContent={setDefaultTextBoxContent}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
        />
        {/* Content */}
        <ReactGridLayout
          className="layout"
          layout={layout}
          cols={12}
          rowHeight={30}
          width={window.innerWidth - 45}
          isDraggable={!loading && !editingId}
          isResizable={!editingId}
        >
          {/* Image & Logo */}
          <div key="imageUpload" className="left-section">
            <Upload
              name="avatar"
              listType="picture-card"
              className="avatar-uploader"
              showUploadList={false}
              action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
              onChange={handleChange}
              beforeUpload={beforeUpload}
            >
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt="avatar"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center",
                  }}
                  preview={false}
                />
              ) : (
                uploadButton
              )}
            </Upload>
          </div>
          {/* Right default content */}
          <div
            key="defaultTextBox"
            style={{
              border: "1px solid #000",
              display: "flex",
              alignItems: "center",
              padding: "10px",
            }}
            onClick={() => setSelectedId("defaultTextBox")}
          >
            {editingId === "defaultTextBox" ? (
              <div className="editing-container-defaultTextBox">
                <ReactQuill
                  ref={quillRef}
                  theme="snow"
                  value={defaultTextBoxContent}
                  placeholder="Edit your text here"
                  onChange={(value) => setDefaultTextBoxContent(value)}
                  style={{ width: "100%", backgroundColor: "white" }}
                />
              </div>
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  textAlign: "right",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  whiteSpace: "pre-wrap",
                }}
                onDoubleClick={() => setEditingId("defaultTextBox")}
                onMouseDown={(e) => e.stopPropagation()}
                dangerouslySetInnerHTML={{
                  __html: defaultTextBoxContent.replace(/\n/g, "<br/>"),
                }}
              />
            )}
          </div>
          {/* Center Title */}
          <div
            key="centerTitle"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid #000",
              padding: "10px",
              flexDirection: "column",
            }}
          >
            {editingId === "centerTitle" ? (
              <div
                className="editing-container-centerTitle"
                style={{ width: "100%" }}
              >
                <ReactQuill
                  ref={quillRef}
                  theme="snow"
                  value={centerTitleContent}
                  placeholder="Edit your title here"
                  onChange={(value) => setCenterTitleContent(value)}
                  style={{ width: "100%", backgroundColor: "white" }}
                />
              </div>
            ) : (
              <div
                style={{
                  width: "100%",
                  cursor: "pointer",
                  textAlign: "center",
                }}
                onDoubleClick={() => setEditingId("centerTitle")}
                onMouseDown={(e) => e.stopPropagation()}
                dangerouslySetInnerHTML={{ __html: centerTitleContent }}
              />
            )}
          </div>
          {/* Dynamically added text boxes */}
          {textElements.map((element) => (
            <div
              key={element.i}
              style={{
                border: "1px solid #000",
                display: "flex",
                alignItems: "center",
              }}
              onClick={() => setSelectedId(element.i)}
            >
              <div
                className={`editing-container-${element.i}`}
                style={{ width: "100%" }}
              >
                {editingId === element.i ? (
                  <ReactQuill
                    ref={quillRef}
                    theme="snow"
                    value={element.content}
                    placeholder="Edit your text here"
                    onChange={(value) => handleChangeText(value, element.i)}
                    style={{
                      width: "100%",
                      height: "100%",
                      backgroundColor: "white",
                    }}
                  />
                ) : (
                  <div
                    onDoubleClick={() => setEditingId(element.i)}
                    onMouseDown={(e: any) => e.stopPropagation()}
                  >
                    <ReactQuill
                      value={element.content}
                      readOnly
                      theme="bubble"
                      style={{ width: "100%" }}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </ReactGridLayout>
      </div>
    </AddTextElementContext.Provider>
  );
};

export default TemplatePage;
