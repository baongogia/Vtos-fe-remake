/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useContext } from "react";
import { Button, Select, Input } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import {
  BoldOutlined,
  ItalicOutlined,
  UnderlineOutlined,
  BgColorsOutlined,
} from "@ant-design/icons";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { AddTextElementContext } from "./page";

const { Option } = Select;

interface ToolbarProps {
  quillRef: React.RefObject<ReactQuill>;
  editingId: string | null;
  setEditingId: React.Dispatch<React.SetStateAction<string | null>>;
  textElements: any[];
  setTextElements: React.Dispatch<React.SetStateAction<any[]>>;
  defaultTextBoxContent: string;
  setDefaultTextBoxContent: React.Dispatch<React.SetStateAction<string>>;
  selectedId: string | null;
  setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
}

const Toolbar: React.FC<ToolbarProps> = ({
  quillRef,
  setEditingId,
  textElements,
  setTextElements,
  setDefaultTextBoxContent,
  selectedId,
  setSelectedId,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<Set<string>>(new Set());
  const addTextElement = useContext(AddTextElementContext);

  const toggleFormat = (format: string) => {
    const newFormats = new Set(selectedFormat);
    if (newFormats.has(format)) {
      newFormats.delete(format);
    } else {
      newFormats.add(format);
    }
    setSelectedFormat(newFormats);

    const editor = quillRef.current?.getEditor();
    if (editor) {
      editor.format(format, !editor.getFormat()[format]);
    }
  };

  const handleFontChange = (value: string) => {
    const editor = quillRef.current?.getEditor();
    if (editor) {
      editor.format("font", value);
    }
  };

  const handleFontSizeChange = (value: string) => {
    const editor = quillRef.current?.getEditor();
    if (editor) {
      editor.format("size", value);
    }
  };

  const handleBgColorChange = (color: string) => {
    const editor = quillRef.current?.getEditor();
    if (editor) {
      editor.format("background", color);
    }
  };

  const handleTextColorChange = (color: string) => {
    const editor = quillRef.current?.getEditor();
    if (editor) {
      editor.format("color", color);
    }
  };

  return (
    <>
      <div className="toolbar">
        <Button
          icon={<BoldOutlined />}
          onClick={() => toggleFormat("bold")}
          style={{
            backgroundColor: selectedFormat.has("bold") ? "lightgray" : "white",
          }}
        >
          Bold
        </Button>
        <Button
          icon={<ItalicOutlined />}
          onClick={() => toggleFormat("italic")}
          style={{
            backgroundColor: selectedFormat.has("italic")
              ? "lightgray"
              : "white",
          }}
        >
          Italic
        </Button>
        <Button
          icon={<UnderlineOutlined />}
          onClick={() => toggleFormat("underline")}
          style={{
            backgroundColor: selectedFormat.has("underline")
              ? "lightgray"
              : "white",
          }}
        >
          Underline
        </Button>
        <Button
          icon={<BgColorsOutlined />}
          onClick={() => handleBgColorChange("#ff0")}
        >
          Background Color
        </Button>
        <Button type="primary" onClick={addTextElement}>
          Add Text Box
        </Button>
        <Button
          danger
          icon={<DeleteOutlined />}
          onClick={() => {
            if (selectedId) {
              const targetElement = textElements.find(
                (el) => el.i === selectedId
              );
              if (targetElement) {
                setTextElements(
                  textElements.filter((el) => el.i !== selectedId)
                );
              }
              if (selectedId === "defaultTextBox") {
                setDefaultTextBoxContent("");
              }
              setSelectedId(null);
              setEditingId(null);
            }
          }}
        >
          Delete
        </Button>
        <Select defaultValue="Arial" onChange={handleFontChange}>
          <Option value="Arial">Arial</Option>
          <Option value="Times New Roman">Times New Roman</Option>
          <Option value="Courier New">Courier New</Option>
        </Select>
        <Select defaultValue="14px" onChange={handleFontSizeChange}>
          <Option value="12px">12px</Option>
          <Option value="14px">14px</Option>
          <Option value="16px">16px</Option>
          <Option value="18px">18px</Option>
          <Option value="20px">20px</Option>
        </Select>

        <Input
          type="color"
          style={{
            width: 100,
          }}
          onChange={(e) => handleTextColorChange(e.target.value)}
        />
      </div>
    </>
  );
};

export default Toolbar;
