import React from "react";
import { CiSearch } from "react-icons/ci";
import "./index.scss";

// Define the props type for the InputSearch component
interface InputSearchProps {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClick?: () => void;
}

const InputSearch: React.FC<InputSearchProps> = ({
  placeholder = "Search...",
  value,
  onChange,
  onClick,
}) => {
  return (
    <div className="search">
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
      <CiSearch size={20} className="search__icon" onClick={onClick} />
    </div>
  );
};

export default InputSearch;
