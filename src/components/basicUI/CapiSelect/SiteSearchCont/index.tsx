import React, { useState } from "react";
import { Modal, Input } from "antd";
import { useTranslations } from "next-intl";
import "./index.scss";
import { IoSearch } from "react-icons/io5";

interface InputNumKeyboardProps {
  onSearch?: (inputValue: string) => void;
  placeholder?: string;
}

const InputNumKeyboard: React.FC<InputNumKeyboardProps> = ({ onSearch }) => {
  const t = useTranslations("InputNumKeyboard");
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleSearch = () => {
    if (!inputValue) {
      if (onSearch) {
        onSearch(""); // Gửi chuỗi rỗng để hiển thị tất cả kết quả
      }
      setIsModalOpen(false);
      return;
    }
    if (onSearch) {
      onSearch(inputValue);
    }
    setIsModalOpen(false);
  };

  const handleKeyPress = (num: string) => {
    setInputValue((prev) => prev + num);
  };

  const handleClear = () => {
    setInputValue("");
  };

  const handleMouseDown = (key: string) => {
    setActiveKey(key);
  };

  const handleMouseUp = () => {
    setActiveKey(null);
  };

  return (
    <>
      <div onClick={showModal} style={{ position: "relative" }}>
        <Input
          value={inputValue}
          placeholder={t("searchPlaceholder")}
          className="input-container"
          readOnly
          style={{
            border: "1px solid #0056b3",
            borderRadius: "4px",
            boxShadow: "0 2px 5px rgba(0, 86, 179, 0.5)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            borderStartEndRadius: "4px",
            borderEndEndRadius: "4px",
            width: 40,
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#0056b3",
            cursor: "pointer",
          }}
        >
          <IoSearch size={20} color="white" />
        </div>
      </div>

      {/* Modal */}
      <Modal
        width={450}
        height={360}
        onCancel={handleCancel}
        className="numpad-modal"
        open={isModalOpen}
        style={{ position: "relative" }}
        footer={null}
        centered
      >
        {/* Screen */}
        <div className="calculator">
          <div className="screen">
            <div className="screenContent">
              <p className="calculation">
                <span>{inputValue}</span>
              </p>
            </div>
          </div>
          {/* Numpad */}
          <div className="numPad">
            {[7, 8, 9, 4, 5, 6, 1, 2, 3].map((num) => (
              <div
                key={num}
                id={`num${num}`}
                className={`style zero ${
                  activeKey === `num${num}` ? "styleOnClick" : ""
                }`}
                onMouseDown={() => handleMouseDown(`num${num}`)}
                onMouseUp={handleMouseUp}
                onClick={() => handleKeyPress(String(num))}
              >
                {num}
              </div>
            ))}
            {/* Function button */}
            <div
              id="clear"
              className={`style zero ${
                activeKey === "clear" ? "styleOnClick" : ""
              }`}
              onClick={handleClear}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="#eb3b5a"
              >
                <path d="M17.573 1.848c.083.699-.476 1.152-1.182 1.152h-8.774c-.704 0-1.266-.452-1.182-1.156-1.329.281-4.435 1.159-4.435 2.516 0 .303.103.7.235 1.361 3.175 2.953 15.758 3.088 19.476.244.159-.824.289-1.278.289-1.611 0-1.333-3.091-2.223-4.427-2.506zm3.113 6.897c-.868 4.587-2.184 10.54-2.709 13.287-1.079 1.312-3.545 1.968-6.013 1.968s-4.935-.656-6.013-1.968c-.529-2.884-1.834-8.868-2.684-13.414 3.154 1.274 7.398 1.401 8.895 1.401 1.771 0 5.561-.151 8.524-1.274zm-13.069-6.763c.922 0 1.669-1.08 1.669-1.982h5.437c0 .902.747 1.982 1.668 1.982h-8.774z" />
              </svg>
            </div>
            <div
              id="num0"
              className={`style zero circle ${
                activeKey === "num0" ? "styleOnClick" : ""
              }`}
              onMouseDown={() => handleMouseDown("num0")}
              onMouseUp={handleMouseUp}
              onClick={() => handleKeyPress("0")}
            >
              0
            </div>
            <div
              id="equal"
              className={`style zero circle ${
                activeKey === "equal" ? "styleOnClick" : ""
              }`}
              onClick={handleSearch}
            >
              <IoSearch size={22} color="lightgreen" />
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default InputNumKeyboard;
