/* eslint-disable react/display-name */
import {
  checkPermissionByRsname,
  selectPermissions,
} from "@/lib/store/slices/permissions";
import { getCookie } from "@/utils/client/getCookie";
import { Button, Popconfirm } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect } from "react";
import { FaRegSave } from "react-icons/fa";
import { IoIosAddCircle } from "react-icons/io";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useDispatch, useSelector } from "react-redux";
import "./index.scss";

type ActionButtonsProps = {
  onAdd?: () => void;
  onSave?: () => void;
  onDelete?: () => void;
  hideAdd?: boolean;
  hideSave?: boolean;
  hideDelete?: boolean;
  hideDivider?: boolean;
  // onQuery: () => void; // Thêm hàm cho nút Truy vấn
  rowSelected?: string | number | undefined;
  style?: React.CSSProperties; // Thêm prop containerStyle
};

const ActionButtons: React.FC<ActionButtonsProps> = React.memo(
  ({
    onAdd,
    onSave,
    onDelete,
    rowSelected,
    hideAdd = false,
    hideSave = false,
    hideDelete = false,
    hideDivider = false,
    style,
  }) => {
    const t = useTranslations("ActionButtons");
    const dispatch = useDispatch();
    const url = getCookie("_url");

    const urlMain = url?.toString().replace(/^\/+/, "");
    // Get selectedPermission from Redux store
    const { selectedPermission } = useSelector(selectPermissions);
    useEffect(() => {
      if (urlMain) {
        // Dispatch the action to find the permission by rsname
        dispatch(checkPermissionByRsname(urlMain));
      }
    }, [dispatch, urlMain]);
    const normalizedScopes = selectedPermission?.props?.scopes.map((scope) =>
      scope.toLowerCase()
    );
    const normalizedMenuScopes = selectedPermission?.props?.menuScopes?.map(
      (menuScope) => menuScope.toLowerCase()
    );

    const canAdd = normalizedScopes?.includes("create");
    const canSave = normalizedScopes?.includes("update");
    const canDelete = normalizedScopes?.includes("delete");
    const hiddenAdd = normalizedMenuScopes?.includes("create");
    const hiddenSave = normalizedMenuScopes?.includes("update");
    const hiddenDelete = normalizedMenuScopes?.includes("delete");

    // // Update scopes when selectedPermission changes
    // useEffect(() => {
    //   if (selectedPermission) {
    //     setScopes(selectedPermission.props.scopes); // Set scopes from selected permission
    //   }
    // }, [selectedPermission]);
    return (
      <div
        style={{
          display: "flex",
          gap: "12px",
          justifyContent: "flex-end",
          marginBottom: "12px ",
          ...style, // Nhúng prop containerStyle vào đây
        }}
      >
        <>
          {/* Button Add */}
          <Button
            className="btn-add"
            type="primary"
            onClick={onAdd}
            disabled={!canAdd}
            style={{
              padding: "18px",
              border: "1px solid #5DC9EF",
              borderRadius: "4px",
              fontWeight: "bold",
              backgroundColor: "white",
              color: "#5DC9EF",
              opacity: !canAdd ? 0.3 : 1,
              display: hideAdd ? "none" : !hiddenAdd ? "none" : "",
            }}
          >
            <IoIosAddCircle size={20} /> {t("add")}
          </Button>

          {/* Button Delete */}
          <Popconfirm
            title={`${t("confirmDelete")} ${rowSelected} ${t("item")}`}
            onConfirm={onDelete}
            okText={t("Yes")}
            cancelText={t("No")}
            placement="bottom"
          >
            <Button
              className="btn-delete"
              danger
              disabled={!canDelete}
              style={{
                padding: "18px",
                border: "1px solid #D83232",
                backgroundColor: "white",
                borderRadius: "4px",
                fontWeight: "bold",
                opacity: !canDelete ? 0.3 : 1,
                display: hideDelete ? "none" : !hiddenDelete ? "none" : "",
              }}
            >
              <RiDeleteBin6Line size={20} /> {t("delete")}
            </Button>
          </Popconfirm>
          <div
            className="vertical-divider"
            style={{
              display: hideDivider ? "none" : "inline-block",
            }}
          ></div>

          {/* Button Save */}
          <Button
            className="btn-save"
            type="primary"
            onClick={onSave}
            disabled={!canSave}
            style={{
              padding: "18px",
              border: "1px solid #12825F",
              borderRadius: "4px",
              backgroundColor: "white",
              color: "#12825F",
              fontWeight: "bold",
              opacity: !canSave ? 0.3 : 1,
              display: hideSave ? "none" : !hiddenSave ? "none" : "",
            }}
          >
            <FaRegSave size={20} /> {t("save")}
          </Button>
        </>
      </div>
    );
  }
);

export default ActionButtons;
