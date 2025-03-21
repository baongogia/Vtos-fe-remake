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
import { toast } from "react-toastify";
import { FaAlignCenter, FaAlignLeft, FaAlignRight } from "react-icons/fa";
import { IoMdAdd } from "react-icons/io";

const { Option } = Select;

interface ToolbarProps {
  quillRefs: React.MutableRefObject<{ [key: string]: ReactQuill | null }>;
  editingId: string | null;
  setEditingId: React.Dispatch<React.SetStateAction<string | null>>;
  textElements: any[];
  setTextElements: React.Dispatch<React.SetStateAction<any[]>>;
  defaultTextBoxContent: string;
  setDefaultTextBoxContent: React.Dispatch<React.SetStateAction<string>>;
  selectedId: string | null;
  setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
  handleSave: () => void;
  handleMergeColumns: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  quillRefs,
  setEditingId,
  textElements,
  setTextElements,
  setDefaultTextBoxContent,
  selectedId,
  setSelectedId,
  handleSave,
  handleMergeColumns,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<Set<string>>(new Set());
  const addTextElement = useContext(AddTextElementContext);

  const toggleFormat = (format: string) => {
    const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
    if (quillEditor) {
      const editor = quillEditor.getEditor();
      editor.format(format, !editor.getFormat()[format]);
      const newFormats = new Set(selectedFormat);
      if (newFormats.has(format)) {
        newFormats.delete(format);
      } else {
        newFormats.add(format);
      }
      setSelectedFormat(newFormats);
    }
  };

  const handleFontChange = (value: string) => {
    const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
    if (quillEditor) {
      const editor = quillEditor.getEditor();
      editor.format("font", value);
    }
  };

  const handleFontSizeChange = (value: string) => {
    const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
    if (quillEditor) {
      const editor = quillEditor.getEditor();
      editor.format("size", value);
    }
  };

  const handleBgColorChange = (color: string) => {
    const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
    if (quillEditor) {
      const editor = quillEditor.getEditor();
      editor.format("background", color);
    }
  };

  const handleTextColorChange = (color: string) => {
    const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
    if (quillEditor) {
      const editor = quillEditor.getEditor();
      editor.format("color", color);
    }
  };

  const handleAlignmentChange = (alignment: "left" | "center" | "right") => {
    const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
    if (quillEditor) {
      const editor = quillEditor.getEditor();
      const range = editor.getSelection();
      const currentAlignment = editor.getFormat().align;
      if (alignment === "left" && currentAlignment !== "left") {
        editor.format("align", false);
      } else if (alignment !== "left" && currentAlignment !== alignment) {
        editor.format("align", alignment);
      }
      if (!range) {
        editor.format("align", alignment);
      }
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
        ></Button>
        <Button
          icon={<ItalicOutlined />}
          onClick={() => toggleFormat("italic")}
          style={{
            backgroundColor: selectedFormat.has("italic")
              ? "lightgray"
              : "white",
          }}
        ></Button>
        <Button
          icon={<UnderlineOutlined />}
          onClick={() => toggleFormat("underline")}
          style={{
            backgroundColor: selectedFormat.has("underline")
              ? "lightgray"
              : "white",
          }}
        ></Button>
        <Button
          icon={<BgColorsOutlined />}
          onClick={() => handleBgColorChange("#ff0")}
        ></Button>
        <Input
          type="color"
          style={{
            width: 50,
          }}
          onChange={(e) => handleTextColorChange(e.target.value)}
        />
        <Button
          icon={<IoMdAdd />}
          style={{
            backgroundColor: "rgba(6, 160, 191, 0.4)",
          }}
          onClick={addTextElement}
        >
          Text Box
        </Button>
        <Button
          style={{
            backgroundColor: "rgba(6, 160, 191, 0.4)",
          }}
          onClick={handleMergeColumns}
        >
          Merge Columns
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
              toast.success("Text box deleted successfully");
            }
          }}
        >
          Delete
        </Button>
        {/* Add Alignment Buttons */}
        <Button onClick={() => handleAlignmentChange("left")}>
          <FaAlignLeft />
        </Button>
        <Button onClick={() => handleAlignmentChange("center")}>
          <FaAlignCenter />
        </Button>
        <Button onClick={() => handleAlignmentChange("right")}>
          <FaAlignRight />
        </Button>
        {/* Font and Size Selectors */}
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
        {/* Save */}
        <Button
          style={{
            backgroundColor: "rgba(6, 160, 191, 0.4)",
            padding: "0 20px",
          }}
          onClick={handleSave}
        >
          Save
        </Button>
      </div>
    </>
  );
};

export default Toolbar;
