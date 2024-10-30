import React, { useState } from "react";
import { CiSearch } from "react-icons/ci";
import "./index.scss";

interface InputSearchProps {
  placeholder?: string;
  onSearch?: (value: string) => void;
}

const InputSearch: React.FC<InputSearchProps> = ({
  placeholder = "Search...",
  onSearch,
}) => {
  const [inputValue, setInputValue] = useState<string>("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleSearch = () => {
    if (onSearch) {
      onSearch(inputValue); // Gọi hàm onSearch khi nhấn vào biểu tượng tìm kiếm
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && onSearch) {
      onSearch(inputValue); // Gọi hàm onSearch khi nhấn Enter
    }
  };

  return (
    <div className="search">
      <input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onKeyPress={handleKeyPress} // Thêm sự kiện cho Enter
      />
      <CiSearch size={20} className="search__icon" onClick={handleSearch} />
    </div>
  );
};

export default InputSearch;
