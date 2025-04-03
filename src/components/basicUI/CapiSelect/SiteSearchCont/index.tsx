import React, { useState } from "react";
import { Modal, Input } from "antd";
import { useTranslations } from "next-intl";
import "./index.scss";

interface InputNumKeyboardProps {
  onSearch?: (inputValue: string) => void;
  placeholder?: string;
}

const InputNumKeyboard: React.FC<InputNumKeyboardProps> = ({
  onSearch
}) => {
  const t = useTranslations("InputNumKeyboard");
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  return (
    <>
      <Input
        value={inputValue}
        placeholder={t("searchPlaceholder")}
        className="input-container"
        onClick={showModal}
        readOnly
      />
      <Modal
        width={400}
        onCancel={handleCancel}
        open={isModalOpen}
        bodyStyle={{ backgroundColor: "#0056b3", color: "white" }} // Đổi màu nền modal
        footer={null} // Xóa footer để đặt nút vào giao diện bàn phím
      >
        <Input
        value={inputValue}
        placeholder={t("searchPlaceholder")}
        className="input-container"
        onClick={showModal}
        readOnly
      />
        <div className="number-pad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button key={num} className="num-button" onClick={() => handleKeyPress(num.toString())}>
              {num}
            </button>
          ))}
          {/* Hàng cuối cùng: Xóa - 0 - Tìm */}
          <button className="action-button clear" onClick={handleClear}>
            {t("clear")}
          </button>
          <button className="num-button" onClick={() => handleKeyPress("0")}>0</button>
          <button className="action-button search" onClick={handleSearch}>
            {t("search")}
          </button>
        </div>
      </Modal>

    </>
  );
};

export default InputNumKeyboard;
