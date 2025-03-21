/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useRef,
  useState,
  createContext,
  useEffect,
  useCallback,
} from "react";
import { Image, message, Upload, UploadProps, Modal, Checkbox } from "antd";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import ReactGridLayout from "react-grid-layout";
import ReactQuill from "react-quill";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "react-quill/dist/quill.snow.css";
import "./index.scss";
import Toolbar from "./Toolbar";
import { GetProp } from "antd/lib";
import { toast } from "react-toastify";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";

export const AddTextElementContext = createContext<() => void>(() => {});

const TemplatePage: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null);
  const quillRefs = useRef<{ [key: string]: ReactQuill | null }>({});
  // State to manage the layout of the grid
  const [layoutData, setLayoutData] = useState<any>([
    { i: "imageUpload", x: 0, y: 8, w: 2, h: 6 },
    { i: "defaultTextBox", x: 6.5, y: 14, w: 5.4, h: 6 },
    { i: "centerTitle", x: 3, y: 18, w: 6, h: 2 },
    { i: "agGridTable", x: 1, y: 20, w: 10, h: 6.5 },
  ]);
  // State to manage the selected text element for editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [defaultTextBoxHTML, setDefaultTextBoxHTML] = useState<string>("");
  const [centerTitleHTML, setCenterTitleHTML] = useState<string>("");
  // Set default text box content
  const [defaultTextBoxContent, setDefaultTextBoxContent] = useState<any>(
    `<div style="text-align: right">Address: 1st Floor, Hai An Building, Km2 Dinh Vu Street, Dong Hai 2 Ward, Hai An District,</br>Hai Phong City,VietNam</br>Tel: 0225 710 6886 - 0225 3979 721</br>Fax: 0225 3979 721</div>`
  );
  const [centerTitleContent, setCenterTitleContent] = useState<any>(
    `<div style="text-align: center"><h2>BÁO CÁO TỔNG KẾT GATE IN-OUT</h2><p>Từ ngày: 01/01/2020 00:00:00 Đến ngày: 14/03/2025 23:59:59</p></div>`
  );
  const [textElements, setTextElements] = useState<any[]>([]);

  // Set default table
  // setRowData
  const [rowData] = useState([
    {
      column1: "Data 1",
      column2: "Data 2",
      column3: "Data 3",
      column4: "Data 45",
      column5: "Data 8",
    },
    {
      column1: "Data 4",
      column2: "Data 5",
      column3: "Data 6",
      column4: "Data 45",
      column5: "Data 8",
    },
    {
      column1: "Data 7",
      column2: "Data 8",
      column3: "Data 9",
      column4: "Data 45",
      column5: "Data 8",
    },
  ]);
  const columnDefs = [
    {
      headerName: "Column 1",
      field: "column1",
      sortable: false, // Tắt tính năng sắp xếp
      resizable: false, // Tắt tính năng thay đổi kích thước
      pinned: false, // Tắt tính năng ghim cột
      lockPosition: true, // Tắt tính năng di chuyển cột
      filter: false, // Tắt tính năng lọc
    },
    {
      headerName: "Column 2",
      field: "column2",
      sortable: false,
      resizable: false,
      pinned: false,
      lockPosition: true,
      filter: false,
    },
    {
      headerName: "Column 3",
      field: "column3",
      sortable: false,
      resizable: false,
      pinned: false,
      lockPosition: true,
      filter: false,
    },
    {
      headerName: "Column 4",
      field: "column4",
      sortable: false,
      resizable: false,
      pinned: false,
      lockPosition: true,
      filter: false,
    },
    {
      headerName: "Column 5",
      field: "column5",
      sortable: false,
      resizable: false,
      pinned: false,
      lockPosition: true,
      filter: false,
    },
  ];

  // Handle layout change
  const handleLayoutChange = (newLayout: any) => {
    const updatedLayout = newLayout.filter(
      (item: any, index: number, self: any) =>
        index === self.findIndex((t: any) => t.i === item.i)
    );

    setLayoutData(updatedLayout);

    // Cập nhật layout trong textElements
    setTextElements((prevElements) =>
      prevElements.map((element) => {
        const layoutElement = updatedLayout.find(
          (item: any) => item.i === element.i
        );

        if (!layoutElement) {
          // Nếu không có layout cho phần tử, gán giá trị mặc định
          return {
            ...element,
            x: 0,
            y: 0,
            w: 12,
            h: 2,
          };
        }

        // Nếu có layout, cập nhật các giá trị của phần tử
        return {
          ...element,
          x: layoutElement.x || 0,
          y: layoutElement.y || 0,
          w: layoutElement.w || 12,
          h: layoutElement.h || 2,
        };
      })
    );
  };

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

  // Handle merge columns
  const [gridColumnApi, setGridColumnApi] = useState<any>(null);
  const [isMergeModalVisible, setIsMergeModalVisible] = useState(false);
  const [selectedColumnsToMerge, setSelectedColumnsToMerge] = useState<
    string[]
  >([]);

  const handleGridReady = (params: any) => {
    setGridColumnApi(params.columnApi);

    // Đăng ký sự kiện khi người dùng click vào cột
    params.api.addEventListener("columnClicked", (event: any) => {
      const clickedColumn = event.column;
      const clickedColId = clickedColumn.getColId();
      console.log(`Column clicked: ${clickedColId}`);
      setSelectedColumnsToMerge([clickedColId]); // Cập nhật cột được chọn

      // Ngừng sự kiện sortChanged ảnh hưởng
      event.stopPropagation(); // Dừng sự kiện để không bị ảnh hưởng bởi sự kiện sort.
    });

    // Lắng nghe sự kiện sortChanged nhưng không cần hiển thị log cho mỗi lần click
    params.api.addEventListener("sortChanged", (event: any) => {
      const sortedColumns = event.columnApi.getAllColumns();
      sortedColumns.forEach((col: any) => {
        console.log(`Column sorted: ${col.getColId()}`);
        // Logic xử lý sau khi cột được sort có thể được đặt ở đây
      });
    });

    params.api.addEventListener("columnResized", (event: any) => {
      const resizedColumns = event.columnApi.getAllColumns();
      resizedColumns.forEach((col: any) => {
        console.log(`Column resized: ${col.getColId()}`);
        // Logic xử lý sau khi cột được resize
      });
    });

    params.api.addEventListener("columnMoved", (event: any) => {
      const movedColumns = event.columns;
      console.log("Moved columns:", movedColumns);
      // Logic xử lý sau khi cột được di chuyển
    });
  };
  const handleMergeColumns = () => {
    if (selectedColumnsToMerge.length !== 2) {
      toast.error("Please select exactly 2 columns.");
      return;
    }

    // const [colId1, colId2] = selectedColumnsToMerge;
    // const mergedField = `${colId1}_${colId2}`;

    // const mergedColumn = {
    //   headerName: "Merged Column", // New merged column name
    //   field: mergedField,
    //   children: [{ field: colId1 }, { field: colId2 }],
    //   valueGetter: (params: any) => {
    //     return `${params.data[colId1] || ""} ${params.data[colId2] || ""}`;
    //   },
    // };

    // setColumnDefs((prevDefs) => [
    //   mergedColumn,
    //   ...prevDefs.filter((def) => def.field !== colId1 && def.field !== colId2),
    // ]);

    // setRowData((prevRowData) =>
    //   prevRowData.map((row) => ({
    //     ...row,
    //     [mergedField]: `${row[colId1] || ""} ${row[colId2] || ""}`,
    //   }))
    // );

    toast.success("Columns merged successfully!");
    setSelectedColumnsToMerge([]);
    setIsMergeModalVisible(false);
  };
  const handleConfirmedMerge = () => {
    if (selectedColumnsToMerge.length !== 2) {
      toast.error("Please select exactly 2 columns.");
      return;
    }

    // const [colId1, colId2] = selectedColumnsToMerge;
    // const mergedField = `${colId1}_${colId2}`;

    const newHeaderName = prompt(
      "Enter new merged column name",
      "Merged Column"
    );

    if (newHeaderName) {
      // Tạo cột cha mới
      // const mergedColumn = {
      //   headerName: newHeaderName,
      //   field: mergedField,
      //   children: [{ field: colId1 }, { field: colId2 }],
      //   valueGetter: (params: any) => {
      //     return `${params.data[colId1] || ""} ${params.data[colId2] || ""}`;
      //   },
      // };

      // Cập nhật lại columnDefs, xóa các cột con và thay bằng cột cha
      // setColumnDefs((prevDefs) => [
      //   mergedColumn,
      //   ...prevDefs.filter(
      //     (def) => def.field !== colId1 && def.field !== colId2
      //   ),
      // ]);

      toast.success("Merged columns successfully!");
      setSelectedColumnsToMerge([]);
      setIsMergeModalVisible(false);
    }
  };
  useEffect(() => {
    // Thêm sự kiện click vào tất cả các phần tử có class "ag-header-cell" hoặc "ag-header-cell-comp-wrapper"
    const headerCells = document.querySelectorAll(
      ".ag-header-cell, .ag-header-cell-comp-wrapper"
    );

    const handleColumnClick = (event: any) => {
      const clickedColumn = event.target;

      // Chắc chắn rằng click vào đúng phần tử cột
      if (clickedColumn && clickedColumn.classList.contains("ag-header-cell")) {
        const colId = clickedColumn.getAttribute("col-id");
        console.log(`Column clicked: ${colId}`);

        // Cập nhật cột được chọn
        setSelectedColumnsToMerge([colId]);
      }
    };

    // Gắn sự kiện click vào mỗi cột header
    headerCells.forEach((headerCell) => {
      headerCell.addEventListener("click", handleColumnClick);
    });

    // Cleanup khi component unmount
    return () => {
      headerCells.forEach((headerCell) => {
        headerCell.removeEventListener("click", handleColumnClick);
      });
    };
  }, []);
  // Set default text element
  const handleChangeText = useCallback((value: any, id: string) => {
    setTextElements((prevElements) =>
      prevElements.map((element) =>
        element.i === id ? { ...element, content: value } : element
      )
    );
  }, []);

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
        const quillEditor = quillRefs.current[editingId];
        if (quillEditor) {
          const editor = quillEditor.getEditor();
          const updatedContent = editor.getContents();
          const updatedHTML = editor.root.innerHTML;
          console.log(updatedContent);

          if (editingId === "defaultTextBox") {
            setDefaultTextBoxContent(updatedContent);
            setDefaultTextBoxHTML(updatedHTML);
          } else if (editingId === "centerTitle") {
            setCenterTitleContent(updatedContent);
            setCenterTitleHTML(updatedHTML);
          }
        }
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
  const handleSave = () => {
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
      layout: layoutData.filter((layoutItem: any) => {
        return (
          layoutItem.i !== "defaultTextBox" && layoutItem.i !== "centerTitle"
        );
      }),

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
          handleMergeColumns={handleMergeColumns}
        />
        {/* Content */}
        <ReactGridLayout
          className="layout"
          layout={layoutData || []}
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
                    height: `${6 * 30}px`,
                    backgroundColor: "white",
                  }}
                />
              </div>
            ) : (
              <div
                style={{
                  width: "100%",
                  height: `${6 * 30}px`,
                  backgroundColor: "transparent",
                  cursor: "pointer",
                }}
                onDoubleClick={() => setEditingId("defaultTextBox")}
                onMouseDown={(e) => e.stopPropagation()}
                dangerouslySetInnerHTML={{
                  __html: defaultTextBoxHTML || defaultTextBoxContent,
                }}
              />
            )}
          </div>
          {/* Center Title */}
          <div key="centerTitle" onClick={() => setSelectedId("centerTitle")}>
            {editingId === "centerTitle" ? (
              <div
                className="editing-container-centerTitle"
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <ReactQuill
                  ref={(el) => {
                    quillRefs.current["centerTitle"] = el;
                  }}
                  theme="snow"
                  value={centerTitleContent}
                  placeholder="Edit your title here"
                  onChange={(value) => setCenterTitleContent(value)}
                  style={{
                    width: "100%",
                    height: "auto",
                    backgroundColor: "white",
                  }}
                />
              </div>
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "auto",
                  cursor: "pointer",
                }}
                onDoubleClick={() => setEditingId("centerTitle")}
                onMouseDown={(e) => e.stopPropagation()}
                dangerouslySetInnerHTML={{
                  __html: centerTitleHTML || centerTitleContent,
                }}
              />
            )}
          </div>
          {/* AG Grid Table */}
          <div key="agGridTable">
            <div
              style={{ height: "100%", width: "100%" }}
              className="ag-theme-alpine"
            >
              <AgGridComponent
                columnDefs={columnDefs}
                rowData={rowData}
                maxRowsVisible={12}
                columnFlex={1}
                gridRef={gridRef}
                onGridReady={handleGridReady}
                rowSelection="multiple"
              />
            </div>
          </div>
          {/* Dynamically added text boxes */}
          {textElements.map((element) => (
            <div
              key={element.i}
              style={{
                display: "flex",
                alignItems: "center",
              }}
              onClick={() => setSelectedId(element.i)}
            >
              <div
                className={`editing-container-${element.i}`}
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  overflow: "hidden",
                }}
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
                      height: "94%",
                      backgroundColor: "white",
                    }}
                  />
                ) : (
                  <div
                    onDoubleClick={() => setEditingId(element.i)}
                    onMouseDown={(e: any) => e.stopPropagation()}
                    style={{ height: `${element.h * 30}px`, width: "100%" }}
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
        {isMergeModalVisible && (
          <Modal
            title="Select 2 columns to merge"
            open={isMergeModalVisible}
            onOk={handleConfirmedMerge}
            onCancel={() => setIsMergeModalVisible(false)}
          >
            {gridColumnApi ? (
              <Checkbox.Group
                value={selectedColumnsToMerge}
                onChange={(checkedValues) =>
                  setSelectedColumnsToMerge(checkedValues as string[])
                }
              >
                {gridColumnApi.getAllDisplayedColumns().map((col: any) => (
                  <Checkbox key={col.getColId()} value={col.getColId()}>
                    {col.getColDef().headerName}
                  </Checkbox>
                ))}
              </Checkbox.Group>
            ) : (
              <p>Loading columns...</p>
            )}
          </Modal>
        )}
      </div>
    </AddTextElementContext.Provider>
  );
};

export default TemplatePage;
