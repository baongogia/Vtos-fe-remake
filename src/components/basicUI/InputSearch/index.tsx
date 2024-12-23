import React, { useState } from "react";
import { CiSearch } from "react-icons/ci";
import "./index.scss";

interface InputSearchProps {
  id?: string;
  placeholder?: string;
  onInput?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSearch?: (value: string) => void;
  onPressEnter?: () => void; // Thêm thuộc tính onPressEnter
}

const InputSearch: React.FC<InputSearchProps> = ({
  id,
  placeholder = "Search...",
  onSearch,
  onPressEnter,
  onInput,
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
    if (e.key === "Enter") {
      if (onSearch) onSearch(inputValue); // Gọi hàm onSearch khi nhấn Enter
      if (onPressEnter) onPressEnter(); // Gọi hàm onPressEnter khi nhấn Enter
    }
  };

  return (
    <div className="search">
      <input
        id={id}
        onInput={onInput}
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
