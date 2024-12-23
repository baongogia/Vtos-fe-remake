/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import Draggable from "react-draggable";
import { IoMdClose } from "react-icons/io";
import "./index.scss";
import { Col, Input, Radio, Row } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { RadioChangeEvent } from "antd/lib";
import { Block } from "./page";

interface DraggableComponentProps {
  isOpen: boolean;
  selectedBlock: Block | null;
  onClose: () => void;
}

const DraggableComponent: React.FC<DraggableComponentProps> = ({
  isOpen,
  selectedBlock,
  onClose,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [value, setValue] = useState("20");
  const [gridValues, setGridValues] = useState<{ [key: string]: string }>({}); // Track input values
  console.log(value);

  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  if (!isOpen && !isAnimating) return null;

  const handleClose = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      onClose();
    }, 300); // Adjust duration to match animation timing
  };
  const renderGrid = () => {
    const rows = Number(selectedBlock?.mxRow) || 0; // Số hàng
    const columns = Number(selectedBlock?.mxBay) || 0; // Số cột

    const grid = [];

    const handleInputChange = (row: number, col: number, newValue: string) => {
      const key = `${row}-${col}`;
      const updatedValues = { ...gridValues, [key]: newValue };
      console.log(updatedValues);

      // Nếu nhập cả ô 0-1 và 0-2 chính xác, tự động cập nhật giá trị còn lại
      if (row === 0) {
        const value1 = updatedValues["0-1"];
        const value2 = updatedValues["0-2"];

        if (value === "20" && value1 === "01" && value2 === "03") {
          for (let c = 3; c <= (Number(selectedBlock?.mxBay) || 0); c++) {
            const colKey = `0-${c}`;
            updatedValues[colKey] = (parseInt(value2, 10) + (c - 2) * 2)
              .toString()
              .padStart(2, "0");
          }
        } else if (value === "40" && value1 === "02" && value2 === "06") {
          for (let c = 3; c <= (Number(selectedBlock?.mxBay) || 0); c++) {
            const colKey = `0-${c}`;
            updatedValues[colKey] = (parseInt(value2, 10) + (c - 2) * 4)
              .toString()
              .padStart(2, "0");
          }
        }
      }

      setGridValues(updatedValues); // Cập nhật trạng thái
    };
    for (let row = 0; row < rows + 1; row++) {
      const cells = [];
      for (let col = 0; col < columns + 1; col++) {
        const isFirstRow = row === 0; // Kiểm tra nếu là hàng đầu tiên
        const isFirstColumn = col === 0; // Kiểm tra nếu là cột đầu tiên
        const isFirstCell = row === 0 && col === 0; // Kiểm tra nếu là ô đầu tiên (B/R)
        const isEditable = isFirstRow || isFirstColumn;
        const key = `${row}-${col}`;
        let cellValue = gridValues[key] || (isFirstCell ? "B/R" : ""); // Sử dụng gridValues để lưu giá trị nhập vào
        if (isFirstColumn && row !== 0) {
          cellValue = row.toString().padStart(2, "0");
        }
        cells.push(
          <Input
            key={`${row}-${col}`}
            className={`grid-cell-input ${
              !isFirstCell && (isFirstRow || isFirstColumn)
                ? "highlight-cell"
                : ""
            }`}
            onChange={(e) => {
              if (isEditable) {
                handleInputChange(row, col, e.target.value); // Cập nhật giá trị khi nhập liệu
              }
            }}
            value={cellValue}
            readOnly={!isEditable || isFirstCell}
          />
        );
      }
      grid.push(
        <div key={`row-${row}`} className="grid-row">
          {cells}
        </div>
      );
    }

    return <div className="grid-container">{grid}</div>;
  };

  return (
    <div className="yardDesign">
      <div
        className={`modal-background modal-content ${
          isAnimating ? "hidden" : ""
        }`}
      >
        <Draggable handle=".draggable-handle">
          <div className="draggable-modal">
            <div className="modal-header draggable-handle">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ float: "left", cursor: "pointer" }} className="">
                  <span className="modal-title">Block Design</span>
                </div>
                <div
                  onClick={handleClose}
                  style={{ float: "right", cursor: "pointer" }}
                  className=""
                >
                  <IoMdClose size={20} />
                </div>
              </div>
              <Row gutter={16} className="modal-body">
                <Col
                  span={21}
                  className="modal-body__left"
                >
                  {renderGrid()}
                </Col>
                <Col span={3} className="modal-body__right">
                  <Radio.Group
                    onChange={onChangeRadio}
                    value={value}
                    className="rows-gap"
                    defaultValue={"20"}
                  >
                    <Radio value={"20"}>20</Radio>
                    <Radio value={"40"}>40</Radio>
                  </Radio.Group>
                  <CInputLabel
                    disabled
                    value={selectedBlock?.block}
                    label="Block"
                    className="input_info"
                  />
                  <CInputLabel
                    disabled
                    value={selectedBlock?.mxBay}
                    label="Bay"
                    className="input_info"
                  />
                  <CInputLabel
                    disabled
                    value={selectedBlock?.mxRow}
                    label="Row"
                    className="input_info"
                  />
                  <CInputLabel
                    disabled
                    value={selectedBlock?.mxTier}
                    label="Tier"
                    className="input_info"
                  />
                  <CInputLabel
                    disabled
                    value={selectedBlock?.equNo}
                    label="Thiết bị"
                    className="input_info"
                  />
                </Col>
              </Row>
            </div>
          </div>
        </Draggable>
      </div>
    </div>
  );
};

export default DraggableComponent;
