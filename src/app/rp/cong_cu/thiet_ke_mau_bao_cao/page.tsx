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
import { toast } from "react-toastify";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";

export const AddTextElementContext = createContext<() => void>(() => {});

const TemplatePage: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [defaultTextBoxContent, setDefaultTextBoxContent] = useState("");
  const [centerTitleContent, setCenterTitleContent] = useState<string>("");
  const [textElements, setTextElements] = useState<any[]>([
    {
      i: "defaultTextBox",
      content: `Address: 1st Floor, Hai An Building, Km2 Dinh Vu Street, Dong Hai 2 Ward, Hai An District,</br>Hai Phong City,
            VietNam </br>Tel: 0225 710 6886 - 0225 3979 721</br>Fax: 0225 3979 721`,
      x: 0,
      y: 8,
      w: 2,
      h: 6,
    },
    {
      i: "centerTitle",
      content: `<h2>BÁO CÁO TỔNG KẾT GATE IN-OUT</h2><p>Từ ngày: 01/01/2020 00:00:00 Đến ngày: 14/03/2025 23:59:59</p>`,
    },
    {
      i: "agGridTable",
      content: "",
    },
  ]);

  // Set default layout
  const layout = [
    { i: "imageUpload", x: 0, y: 8, w: 2, h: 6 },
    { i: "defaultTextBox", x: 6.5, y: 14, w: 5.4, h: 6 },
    { i: "centerTitle", x: 3, y: 18, w: 6, h: 2 },
    { i: "agGridTable", x: 3, y: 20, w: 6, h: 6 },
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

  // Handle get all template data
  const quillRefs = useRef<{ [key: string]: ReactQuill | null }>({});
  const [layoutData, setLayoutData] = useState<any>(null);
  // Handle layout change
  const handleLayoutChange = (newLayout: any) => {
    const updatedLayout = newLayout.filter(
      (item: any, index: number, self: any) =>
        index === self.findIndex((t: any) => t.i === item.i)
    );
    setLayoutData(updatedLayout);
    console.log(updatedLayout);
  };
  // Lặp qua tất cả các phần tử văn bản
  const handleSave = () => {
    // Lấy dữ liệu của các phần tử thêm mới với thông tin layout
    const updatedElements = textElements.map((element) => {
      const quillEditor = quillRefs.current[element.i];
      const delta = quillEditor?.getEditor()?.getContents();
      const format = quillEditor?.getEditor()?.getFormat();

      // Tìm thông tin layout của phần tử
      const layoutElement = layoutData.find(
        (item: any) => item.i === element.i
      );

      return {
        id: element.i,
        content: delta || [],
        bold: format?.bold || false,
        italic: format?.italic || false,
        underline: format?.underline || false,
        background: format?.background || "transparent",
        color: format?.color || "black",
        font: format?.font || "sans-serif",
        size: format?.size || "16px",
        lineHeight: format?.lineHeight || "1.5",
        textDecoration: format?.textDecoration || "none",
        align: format?.align || "left",
        // Thêm thông tin layout vào phần tử văn bản
        x: layoutElement?.x || 0,
        y: layoutElement?.y || 0,
        w: layoutElement?.w || 12,
        h: layoutElement?.h || 2,
      };
    });

    // Lấy dữ liệu cho defaultTextBox và centerTitle
    const defaultTextBoxEditor = quillRefs.current["defaultTextBox"];
    const defaultTextBoxFormat = defaultTextBoxEditor?.getEditor()?.getFormat();

    const centerTitleEditor = quillRefs.current["centerTitle"];
    const centerTitleContent = centerTitleEditor?.getEditor()?.getContents();
    const centerTitleFormat = centerTitleEditor?.getEditor()?.getFormat();
    const defaultTextBoxContent = defaultTextBoxEditor
      ?.getEditor()
      ?.getContents();

    const defaultTextBoxData = {
      id: "defaultTextBox",
      content: defaultTextBoxContent || [],
      bold: defaultTextBoxFormat?.bold || false,
      italic: defaultTextBoxFormat?.italic || false,
      underline: defaultTextBoxFormat?.underline || false,
      background: defaultTextBoxFormat?.background || "transparent",
      color: defaultTextBoxFormat?.color || "black",
      font: defaultTextBoxFormat?.font || "sans-serif",
      size: defaultTextBoxFormat?.size || "16px",
      lineHeight: defaultTextBoxFormat?.lineHeight || "1.5",
      textDecoration: defaultTextBoxFormat?.textDecoration || "none",
      align: defaultTextBoxFormat?.align || "left",
      x: 6.5,
      y: 14,
      w: 5.4,
      h: 6,
    };
    const centerTitleData = {
      id: "centerTitle",
      content: centerTitleContent || [],
      bold: centerTitleFormat?.bold || false,
      italic: centerTitleFormat?.italic || false,
      underline: centerTitleFormat?.underline || false,
      background: centerTitleFormat?.background || "transparent",
      color: centerTitleFormat?.color || "black",
      font: centerTitleFormat?.font || "sans-serif",
      size: centerTitleFormat?.size || "16px",
      lineHeight: centerTitleFormat?.lineHeight || "1.5",
      textDecoration: centerTitleFormat?.textDecoration || "none",
      align: centerTitleFormat?.align || "center",
      x: 3,
      y: 18,
      w: 6,
      h: 2,
    };

    const finalData = {
      layout: layoutData
        .filter((layoutItem: any) => {
          return (
            layoutItem.i !== "defaultTextBox" && layoutItem.i !== "centerTitle"
          );
        })
        .concat([
          {
            i: "defaultTextBox",
            x: 6.5,
            y: 14,
            w: 5.4,
            h: 6,
          },
          {
            i: "centerTitle",
            x: 3,
            y: 18,
            w: 6,
            h: 2,
          },
        ]),
      elements: [
        ...updatedElements,
        ...(updatedElements.find((el) => el.id === "defaultTextBox")
          ? []
          : [defaultTextBoxData]),
        ...(updatedElements.find((el) => el.id === "centerTitle")
          ? []
          : [centerTitleData]),
      ],
    };

    console.log({ finalData });

    if (!finalData.elements || finalData.elements.length === 0) {
      toast.error("Error when get data");
      return;
    }
    toast.success("Get data successfully !");
  };

  return (
    <AddTextElementContext.Provider value={addTextElement}>
      <div className="template-page">
        {/* Toolbar */}
        <Toolbar
          editingId={editingId}
          setEditingId={setEditingId}
          textElements={textElements}
          setTextElements={setTextElements}
          defaultTextBoxContent={defaultTextBoxContent}
          setDefaultTextBoxContent={setDefaultTextBoxContent}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          handleSave={handleSave}
          quillRefs={quillRefs}
        />
        {/* Content */}
        <ReactGridLayout
          className="layout"
          layout={layout || []}
          cols={12}
          rowHeight={30}
          width={window.innerWidth - 45}
          isDraggable={!loading && !editingId}
          isResizable={!editingId}
          onLayoutChange={handleLayoutChange}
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
            }}
            onClick={() => setSelectedId("defaultTextBox")}
          >
            {editingId === "defaultTextBox" ? (
              <div className="editing-container-defaultTextBox">
                <ReactQuill
                  ref={(el) => {
                    quillRefs.current["defaultTextBox"] = el;
                  }}
                  theme="snow"
                  value={defaultTextBoxContent}
                  placeholder="Edit your text here"
                  onChange={(value) => setDefaultTextBoxContent(value)}
                  style={{
                    width: "100%",
                    height: "90%",
                    backgroundColor: "white",
                  }}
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
          <div key="centerTitle">
            {editingId === "centerTitle" ? (
              <div
                className="editing-container-centerTitle"
                style={{ width: "100%" }}
              >
                <ReactQuill
                  ref={(el) => {
                    quillRefs.current["centerTitle"] = el;
                  }}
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
          {/* AG Grid Table */}
          <div
            key="agGridTable"
            style={{
              border: "1px solid #000",
              display: "flex",
              alignItems: "center",
            }}
          >
            <div
              style={{ height: "100%", width: "100%" }}
              className="ag-theme-alpine"
            >
              <AgGridComponent
                columnDefs={[
                  { headerName: "Column 1", field: "column1" },
                  { headerName: "Column 2", field: "column2" },
                  { headerName: "Column 3", field: "column3" },
                ]}
                rowData={[
                  { column1: "Data 1", column2: "Data 2", column3: "Data 3" },
                  { column1: "Data 4", column2: "Data 5", column3: "Data 6" },
                  { column1: "Data 7", column2: "Data 8", column3: "Data 9" },
                ]}
                maxRowsVisible={12}
                columnFlex={0}
                gridRef={gridRef}
              />
            </div>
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
                    ref={(el) => {
                      quillRefs.current[element.i] = el;
                    }}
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
