import { Button, Popconfirm } from "antd";
import React from "react";
import { FaRegSave } from "react-icons/fa";
import { IoIosAddCircle } from "react-icons/io";
import { RiDeleteBin6Line } from "react-icons/ri";
import "./index.scss";
import { useTranslations } from "next-intl";

type ActionButtonsProps = {
  onAdd?: () => void;
  onSave?: () => void;
  onDelete?: () => void;
  // onQuery: () => void; // Thêm hàm cho nút Truy vấn
  isAddHidden?: boolean;
  isSaveHidden?: boolean;
  isDeleteHidden?: boolean;
  // isQueryHidden?: boolean; // Ẩn hoặc hiện nút Truy vấn
  isAddDelete?: boolean;
  isDeleteDelete?: boolean;
};

const ActionButtons: React.FC<ActionButtonsProps> = ({
  onAdd,
  onSave,
  onDelete,
  // onQuery,
  isAddHidden = false,
  isSaveHidden = false,
  isDeleteHidden = false,
  // isQueryHidden = false, // Mặc định là không ẩn
  isAddDelete = false,
  isDeleteDelete = false,
}) => {
  const t = useTranslations("ActionButtons");
  return (
    <div
      style={{
        display: "flex",
        gap: "12px",
        justifyContent: "flex-end",
        marginBottom: "12px ",
      }}
    >
      <>
        {/* Button Query */}
        {/* <Button
          className="btn-query"
          type="default"
          onClick={onQuery}
          disabled={isQueryHidden}
          style={{
            padding: "18px",
            border: "1px solid #EFB008",
            borderRadius: "4px",
            fontWeight: "bold",
            backgroundColor: "white",
            color: "#EFB008",
            opacity: isQueryHidden ? 0.3 : 1,
          }}
        >
          <BiSearchAlt size={20} /> Truy vấn
        </Button> */}

        {/* Button Add */}
        <Button
          className="btn-add"
          type="primary"
          onClick={onAdd}
          disabled={isAddHidden}
          style={{
            padding: "18px",
            border: "1px solid #5DC9EF",
            borderRadius: "4px",
            fontWeight: "bold",
            backgroundColor: "white",
            color: "#5DC9EF",
            opacity: isAddHidden ? 0.3 : 1,
            display: isAddDelete ? "none" : "",
          }}
        >
          <IoIosAddCircle size={20} /> {t("add")}
        </Button>

        {/* Button Delete */}
        <Popconfirm
          title="Are you sure to delete this item?"
          onConfirm={onDelete}
          okText="Yes"
          cancelText="No"
        >
          <Button
            className="btn-delete"
            danger
            disabled={isDeleteHidden}
            style={{
              padding: "18px",
              border: "1px solid #D83232",
              backgroundColor: "white",
              borderRadius: "4px",
              fontWeight: "bold",
              opacity: isDeleteHidden ? 0.3 : 1,
              display: isDeleteDelete ? "none" : "",
            }}
          >
            <RiDeleteBin6Line size={20} /> {t("delete")}
          </Button>
        </Popconfirm>

        <div className="vertical-divider"></div>

        {/* Button Save */}
        <Button
          className="btn-save"
          type="primary"
          onClick={onSave}
          disabled={isSaveHidden}
          style={{
            padding: "18px",
            border: "1px solid #12825F",
            borderRadius: "4px",
            backgroundColor: "white",
            color: "#12825F",
            fontWeight: "bold",
            opacity: isSaveHidden ? 0.3 : 1,
          }}
        >
          <FaRegSave size={20} /> {t("save")}
        </Button>
      </>
    </div>
  );
};

export default ActionButtons;
