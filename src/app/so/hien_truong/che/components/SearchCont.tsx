/* eslint-disable @typescript-eslint/no-explicit-any */
import { searchContainer } from "@/services/so/api";
import { Input, Modal } from "antd";
import React, { useCallback, useState } from "react";
import { IoBackspace, IoSearch } from "react-icons/io5";
import "../index.scss";
import { showError } from "@/hooks/useNotification";
import { useTranslations } from "next-intl";

interface InputNumKeyboardProps {
  onSearch?: (inputValue: string) => void;
  equNo: string;
  placeholder?: string;
}

const InputNumKeyboard: React.FC<InputNumKeyboardProps> = ({
  onSearch,
  equNo,
}) => {
  const t = useTranslations("CHE");
  const [inputValue, setInputValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const handleSearchCont = useCallback(async () => {
    try {
      const searchFilters: any[] = [];
      const response = await searchContainer(searchFilters, equNo, inputValue);
      const res = response.data.data;
      console.log(res);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
      showError(t("errorFetchingEquipmentData"));
    }
  }, [t, equNo, inputValue]);

  console.log(handleSearchCont);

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
      <div onClick={showModal} className="input-wrapper">
        <Input
          defaultValue="Container No"
          className="equipment-input"
          readOnly
        />
      </div>

      {/* Modal */}
      <Modal
        width={450}
        height={400}
        onCancel={handleCancel}
        className="modern-numpad-modal"
        open={isModalOpen}
        footer={null}
        centered
        maskStyle={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
      >
        {/* Calculator Container */}
        <div className="modern-calculator">
          {/* Screen */}
          <div className="modern-screen">
            <div className="screen-content">
              <div className="input-display">
                {inputValue || (
                  <span className="placeholder-text">Nhập số...</span>
                )}
              </div>
            </div>
          </div>

          {/* Numpad */}
          <div className="modern-numpad">
            {[7, 8, 9, 4, 5, 6, 1, 2, 3].map((num) => (
              <button
                key={num}
                className={`num-button ${
                  activeKey === `num${num}` ? "active" : ""
                }`}
                onMouseDown={() => handleMouseDown(`num${num}`)}
                onMouseUp={handleMouseUp}
                onClick={() => handleKeyPress(String(num))}
              >
                {num}
              </button>
            ))}

            {/* Function buttons */}
            <button
              className={`function-button clear-button ${
                activeKey === "clear" ? "active" : ""
              }`}
              onClick={handleClear}
              title="Xóa tất cả"
            >
              <IoBackspace size={18} />
            </button>

            <button
              className={`num-button ${activeKey === "num0" ? "active" : ""}`}
              onMouseDown={() => handleMouseDown("num0")}
              onMouseUp={handleMouseUp}
              onClick={() => handleKeyPress("0")}
            >
              0
            </button>

            <button
              className={`function-button search-button ${
                activeKey === "equal" ? "active" : ""
              }`}
              onClick={handleSearch}
              title="Tìm kiếm"
            >
              <IoSearch size={20} />
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default InputNumKeyboard;
