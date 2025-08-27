/* eslint-disable @typescript-eslint/no-explicit-any */
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { Col, Input, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import Draggable from "react-draggable";
import { IoMdClose } from "react-icons/io";
import "./index.scss";
import { saveDefineYard } from "@/services/yard/api";
import { MdOutlineSaveAs } from "react-icons/md";
import { showSuccess, showError } from "@/hooks/useNotification";

// Hàm tạo mảng string từ số đầu vào
const generateNumberArray = (count: number): string[] => {
  return Array.from({ length: count }, (_, index) =>
    (index + 1).toString().padStart(2, "0")
  );
};

interface DraggableComponentProps {
  isOpen: boolean;
  blockData: any;
  bay20Values?: string[];
  bay40Values?: string[];
  onClose: () => void;
}

const DraggableComponent: React.FC<DraggableComponentProps> = ({
  isOpen,
  blockData,
  bay20Values = [],
  bay40Values = [],
  onClose,
}) => {
  const t = useTranslations("yardDesign");
  const [isAnimating, setIsAnimating] = useState(false);
  const [value, setValue] = useState("20");

  // Khởi tạo gridValues20 và gridValues40
  const [gridValues20, setGridValues20] = useState<{ [key: string]: string }>(
    {}
  );
  const [gridValues40, setGridValues40] = useState<{ [key: string]: string }>(
    {}
  );

  // Sử dụng useEffect để cập nhật giá trị khi props thay đổi
  React.useEffect(() => {
    const initialValues20: { [key: string]: string } = {};
    bay20Values.forEach((value, index) => {
      initialValues20[`0-${index + 1}`] = value;
    });
    setGridValues20(initialValues20);

    const initialValues40: { [key: string]: string } = {};
    bay40Values.forEach((value, index) => {
      initialValues40[`0-${index + 1}`] = value;
    });
    setGridValues40(initialValues40);
  }, [bay20Values, bay40Values]);

  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
    // setGridValues({});
  };
  if (!isOpen && !isAnimating) return null;

  const handleClose = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      onClose();
    }, 300);
  };

  const renderGrid = () => {
    const rows = Number(blockData?.row) || 0; // Số hàng
    const columns = Number(blockData?.bay) || 0; // Số cột

    const grid = [];

    const handleInputChange = (row: number, col: number, newValue: string) => {
      const key = `${row}-${col}`;
      const updatedValues = { ...gridValues20, [key]: newValue };
      console.log(updatedValues);

      // Nếu nhập cả ô 0-1 và 0-2 chính xác, tự động cập nhật giá trị còn lại
      if (row === 0) {
        const value1 = updatedValues["0-1"];
        const value2 = updatedValues["0-2"];

        if (value === "20" && value1 === "01" && value2 === "03") {
          for (let c = 3; c <= (Number(blockData?.bay) || 0); c++) {
            const colKey = `0-${c}`;
            updatedValues[colKey] = (parseInt(value2, 10) + (c - 2) * 2)
              .toString()
              .padStart(2, "0");
          }
          // } else if (value === "40" && value1 === "02" && value2 === "04") {
          //   for (let c = 3; c <= (Number(blockData?.bay) || 0); c++) {
          //     const colKey = `0-${c}`;
          //     updatedValues[colKey] = (parseInt(value2, 10) + (c - 2) * 4)
          //       .toString()
          //       .padStart(2, "0");
          //   }
        }
      }

      setGridValues20(updatedValues); // Cập nhật trạng thái
    };
    for (let row = 0; row < rows + 1; row++) {
      const cells = [];
      for (let col = 0; col < columns + 1; col++) {
        const isFirstRow = row === 0; // Kiểm tra nếu là hàng đầu tiên
        const isFirstColumn = col === 0; // Kiểm tra nếu là cột đầu tiên
        const isFirstCell = row === 0 && col === 0; // Kiểm tra nếu là ô đầu tiên (B/R)
        const isEditable = isFirstRow || isFirstColumn;
        const key = `${row}-${col}`;
        let cellValue = gridValues20[key] || (isFirstCell ? "B/R" : ""); // Sử dụng gridValues để lưu giá trị nhập vào
        if (isFirstColumn && row !== 0) {
          cellValue = row.toString().padStart(2, "0");
        }
        cells.push(
          <Input
            key={`cell-${row}-${col}`}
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

  const renderGrid40 = () => {
    const rows = Number(blockData?.row) || 0; // Số hàng
    const columns = Number(blockData?.bay) || 0; // Số cột

    const grid = [];

    const handleInputChange = (row: number, col: number, newValue: string) => {
      const key = `${row}-${col}`;
      const updatedValues = { ...gridValues40, [key]: newValue };
      console.log(updatedValues);

      // Nếu nhập cả ô 0-1 và 0-2 chính xác, tự động cập nhật giá trị còn lại
      if (row === 0) {
        const value1 = updatedValues["0-1"];
        const value2 = updatedValues["0-2"];

        if (value === "40" && value1 === "02" && value2 === "04") {
          for (let c = 3; c <= (Number(blockData?.bay) || 0); c++) {
            const colKey = `0-${c}`;
            updatedValues[colKey] = (parseInt(value2, 10) + (c - 2) * 2)
              .toString()
              .padStart(2, "0");
          }
        }
      }

      setGridValues40(updatedValues); // Cập nhật trạng thái
    };
    for (let row = 0; row < rows + 1; row++) {
      const cells = [];
      for (let col = 0; col < columns + 1; col++) {
        const isFirstRow = row === 0; // Kiểm tra nếu là hàng đầu tiên
        const isFirstColumn = col === 0; // Kiểm tra nếu là cột đầu tiên
        const isFirstCell = row === 0 && col === 0; // Kiểm tra nếu là ô đầu tiên (B/R)
        const isEditable = isFirstRow || isFirstColumn;
        const key = `${row}-${col}`;
        let cellValue = gridValues40[key] || (isFirstCell ? "B/R" : ""); // Sử dụng gridValues để lưu giá trị nhập vào
        if (isFirstColumn && row !== 0) {
          cellValue = row.toString().padStart(2, "0");
        }
        cells.push(
          <Input
            key={`cell-${row}-${col}`}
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

  // Validation function để kiểm tra xem tất cả các cột có được fill hay không
  const validateAllColumnsFilled = (): boolean => {
    const bayCount = Number(blockData?.bay) || 0;
    const currentGridValues = value === "20" ? gridValues20 : gridValues40;

    // Kiểm tra tất cả các cột ở hàng đầu tiên (row 0) từ cột 1 đến bayCount
    for (let col = 1; col <= bayCount; col++) {
      const key = `0-${col}`;
      const cellValue = currentGridValues[key];

      // Kiểm tra nếu ô trống hoặc chỉ chứa khoảng trắng
      if (!cellValue || cellValue.trim() === "") {
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (!blockData) {
      return;
    }

    // Kiểm tra validation trước khi lưu
    if (!validateAllColumnsFilled()) {
      showError(t("allColumnsMustBeFilled"));
      return;
    }

    try {
      // Xử lý lưu dữ liệu ở đây
      const rowData = generateNumberArray(Number(blockData?.row) || 0);
      // Convert gridValues20 từ object thành string array
      const gridValues20Array: string[] = Object.values(gridValues20);
      // Convert gridValues40 từ object thành string array
      const gridValues40Array: string[] = Object.values(gridValues40);
      const dataToSave = {
        block: blockData?.block || "",
        bayNumber: Number(blockData?.bay),
        rowNumber: Number(blockData?.row),
        bay20: gridValues20Array,
        bay40: gridValues40Array,
        row: rowData,
      };
      await saveDefineYard(dataToSave);
      showSuccess(`${t("saveSuccess")}`);
      handleClose();
    } catch (e) {
      console.error("Error converting grid values:", e);
      showError(t("saveError"));
    }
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
                <Col span={21} className="modal-body__left">
                  {/* {renderGrid()} */}
                  {value === "20" && renderGrid()}
                  {value === "40" && renderGrid40()}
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
                    value={blockData?.block}
                    label="Block"
                    className="input_info"
                  />
                  <CInputLabel
                    disabled
                    value={blockData?.bay}
                    label="Bay"
                    className="input_info"
                  />
                  <CInputLabel
                    disabled
                    value={blockData?.row}
                    label="Row"
                    className="input_info"
                  />
                  <CInputLabel
                    disabled
                    value={blockData?.tier}
                    label="Tier"
                    className="input_info"
                  />
                  <CInputLabel
                    disabled
                    value={blockData?.equipment}
                    label={t("equipment")}
                    className="input_info"
                  />
                </Col>
              </Row>
              <div className="modal-footer">
                <Cbutton
                  icon={<MdOutlineSaveAs size={20} />}
                  origin={{
                    bgcolor: "#04c2c2",
                    color: "#fff",
                    hoverBgColor: "#167979",
                    hoverColor: "#fff",
                  }}
                  onClick={handleSave}
                >
                  {t("luu")}
                </Cbutton>
              </div>
            </div>
          </div>
        </Draggable>
      </div>
    </div>
  );
};

export default DraggableComponent;
