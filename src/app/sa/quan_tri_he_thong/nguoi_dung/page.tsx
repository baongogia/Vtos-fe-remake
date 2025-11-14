/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { store } from "@/lib/store";
import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { dtoRole } from "@/model/sa/role";
import { dtoUser } from "@/model/sa/user";
import {
  deleteUser,
  getRole,
  getUser,
  postUser,
  updateUserPassword,
  updateUserProfile,
} from "@/services/sa/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { getItemId } from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Form, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { CheckboxCellEditor } from "@/utils/client/customCheckBox";
import dayjs from "dayjs";

function User() {
  const t = useTranslations("User");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoUser[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoUser[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoUser[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [roleOption, setRoleOption] = useState<dtoRole[]>([]);
  const [selectedRole] = useState<string | null>(null);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [form] = Form.useForm();
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);

  const fetchRole = useCallback(async () => {
    try {
      const resRole = await getRole();
      const rolesWithEmptyOption = [{ id: "", roleName: "" }, ...resRole.data];
      setRoleOption(rolesWithEmptyOption);
      // setRoleOption(resRole.data);
    } catch (error) {
      console.log("Error when fetching role" + error);
    }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const searchFilter: any = [];
      const response = await getUser(searchFilter);
      const res = response.data;
      // Thêm thuộc tính credentials để thực hiện hàm add
      const updatedData = res.map((user: dtoUser) => ({
        ...user,
        // tạo thêm thuộc tính để thực hiện hàm add
        credentials: [{ value: "" }],
      }));
      setRowData(updatedData);
      setrowDataTemp(updatedData);
      fetchRole();
    } catch (error) {
      console.log("Error fetching data", error);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleOk = async () => {
    const newPass = form.getFieldValue("newPass");
    const selectedNode = gridRef.current?.api.getSelectedNodes()[0];
    const id = selectedNode?.data.id;
    if (id && newPass) {
      const data = {
        credentials: [
          {
            value: newPass,
          },
        ],
      };
      try {
        await updateUserPassword(id, data);
        setIsModalOpen(false);
        showSuccess(t("changePassSuccess"));
      } catch (error) {
        console.log("Error when updating password: " + error);
        showError(t("changePassFail"));
      }
    } else {
      console.log("No row selected or password is empty");
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const validateRowData = useCallback(
    (data: dtoUser): boolean => {
      let isValid = true; // Thêm dòng này
      const newErrors: string[] = [];
      const id = getItemId(data);

      const requiredFields: Array<{
        field: keyof dtoUser;
        label: string;
      }> = [
        { field: "username", label: t("userID") },
        { field: "firstName", label: t("firstName") },
        { field: "lastName", label: t("lastName") },
        { field: "email", label: t("email") },
        { field: "groups", label: t("userGroup") },
        { field: "enabled", label: t("status") },
      ];

      requiredFields.forEach(({ field, label }) => {
        let invalid = false;
        if (field === "groups") {
          invalid =
            !Array.isArray(data.groups) ||
            data.groups.length === 0 ||
            !data.groups[0]?.id;
        } else if (field === "enabled") {
          invalid = typeof data.enabled !== "boolean";
        } else if (field === "email") {
          const email = data.email;
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          invalid =
            !email || email.trim() === "" || !emailRegex.test(email.trim());
        } else {
          invalid = !validateField(
            label,
            data[field as keyof dtoUser],
            true,
            field as keyof dtoUser,
            "string",
            id
          );
        }
        if (invalid) {
          isValid = false;
          let errorMsg = `${label} không được để trống`;
          if (field === "email" && data.email && data.email.trim() !== "") {
            errorMsg = `${label} không đúng định dạng`;
          }
          if (!newErrors.includes(errorMsg)) {
            newErrors.push(errorMsg);
          }
        }
      });
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === id
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
                errorMessages: isValid ? "" : newErrors.join("\n"),
              }
            : row
        )
      );
      setEditedRows((prev) =>
        prev.map((row) =>
          getItemId(row) === id
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
                errorMessages: isValid ? "" : newErrors.join("\n"),
              }
            : row
        )
      );
      return isValid;
    },
    [t, rowStatus]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [validationErrors]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, [duplicateCusIDs]);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const fieldName: any = event.colDef.field;

      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        if (!id) return prevChangedValues;
        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );
        if (existingItemIndex !== -1) {
          const updatedChangedValues = [...prevChangedValues];
          updatedChangedValues[existingItemIndex] = {
            ...updatedChangedValues[existingItemIndex],
            data: {
              ...updatedChangedValues[existingItemIndex].data,
              [fieldName]: newValue,
            },
          };
          return updatedChangedValues;
        } else {
          return [
            ...prevChangedValues,
            { id, data: { [fieldName]: newValue } },
          ];
        }
      });

      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        // Tính lại duplicateCusIDs nếu cần
        const allCusIDs = rowData.map((row) => row.username);
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );
        setDuplicateCusIDs(Array.from(new Set(duplicates)));
        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }
        return updatedRows;
      });

      // Nếu có logic cập nhật credentials.value thì giữ lại đoạn này
      if (event.colDef.field === "credentials.value") {
        event.data.credentials = [{ value: event.newValue }];
      }
    },
    [rowData]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "groups.name",
        width: 205,
        headerName: t("userGroup"),
        valueGetter: (params) => {
          if (params.data.groups && params.data.groups[0]) {
            return params.data.groups[0].name; // Lấy tên của nhóm đầu tiên
          }
          return ""; // Trả về chuỗi rỗng nếu không có nhóm
        },
        valueSetter: (params) => {
          // Ensure groups array exists for rows that might not have it yet
          if (!params.data.groups || !params.data.groups[0]) {
            params.data.groups = [
              {
                id: "",
                name: "",
              },
            ];
          }
          const selectedRole = roleOption.find(
            (role) => role.roleName === params.newValue
          );
          if (selectedRole) {
            params.data.groups[0].id = selectedRole.id;
            params.data.groups[0].name = selectedRole.roleName;
            return true;
          }
          return false;
        },
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values:
            roleOption.length > 0
              ? roleOption.map((role) => role.roleName)
              : [],
        },
        headerClass: "header-with-asterisk",
      },
      {
        field: "username",
        width: 189,
        headerName:
          t("userID") + (validationErrors.includes("username") ? " ⚠️" : ""),
        editable: (params) => params.node.data.isNew,
        cellStyle: (params) => {
          // Check if the current cusCDis in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        headerClass: "header-with-asterisk",
      },
      {
        field: "firstName",
        flex: 1,
        minWidth: 230,
        headerName:
          t("firstName") +
          (validationErrors.includes("firstName") ? " ⚠️" : ""),
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("firstName")
            ? { border: "1px solid orange" }
            : null,
        editable: true,
        headerClass: "header-with-asterisk",
      },
      {
        field: "lastName",
        headerName:
          t("lastName") + (validationErrors.includes("lastName") ? " ⚠️" : ""),
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("lastName")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        editable: true,
        width: 180,
        headerClass: "header-with-asterisk",
      },
      {
        field: "credentials.value",
        headerName: t("password"),
        editable: true,
        valueFormatter: () => "*****",
        onCellDoubleClicked: () => showModal(),
        headerClass: "header-with-asterisk",
        width: 155,
      },
      {
        field: "phone",
        headerName: t("phone"),
        width: 160,
        valueGetter: (params: any) => {
          const attributes = params.data?.attributes || {};
          const val = attributes?.phone ?? attributes?.soDienThoai;
          if (Array.isArray(val)) return val[0] ?? "";
          return val ?? "";
        },
        valueSetter: (params: any) => {
          params.data = params.data || {};
          const attributes = (params.data.attributes =
            params.data.attributes || {});

          // Chỉ lấy số và giới hạn tối đa 11 ký tự
          const inputValue = String(params.newValue ?? "");
          const numbersOnly = inputValue.replace(/\D/g, "");
          const normalizedValue = numbersOnly.slice(0, 11);

          const setAttributeArray = (key: string) => {
            if (!Array.isArray(attributes[key])) {
              attributes[key] = [normalizedValue];
            } else {
              attributes[key][0] = normalizedValue;
            }
          };

          setAttributeArray("phone");
          if (attributes.soDienThoai) {
            setAttributeArray("soDienThoai");
          }

          params.data.phone = normalizedValue;
          return true;
        },
        editable: true,
        cellEditorParams: {
          maxLength: 11,
          useFormatter: false,
        },
      },
      {
        field: "dob",
        headerName: t("dob"),
        width: 150,
        editable: true,
        // Return the first birthday entry for display/editing
        valueGetter: (params: any) => {
          const val = params.data?.attributes?.birthday;
          if (Array.isArray(val)) return val[0] ?? "";
          return val ?? "";
        },
        // When the cell is edited, write the new value back into attributes.birthday[0]
        valueSetter: (params: any) => {
          params.data = params.data || {};
          params.data.attributes = params.data.attributes || {
            phone: [""],
            birthday: [""],
          };
          // ensure birthday is an array
          if (!Array.isArray(params.data.attributes.birthday)) {
            params.data.attributes.birthday = [params.newValue ?? ""];
          } else {
            params.data.attributes.birthday[0] = params.newValue ?? "";
          }
          return true;
        },
        cellEditor: DatepickerCellEditor,
        cellEditorParams: {
          format: "DD/MM/YYYY",
        },
        valueFormatter: (params: any) => {
          const raw = params.value;
          const value = Array.isArray(raw) ? raw[0] : raw;
          if (!value) return "";
          const date = dayjs(value);
          return date.isValid() ? date.format("DD/MM/YYYY") : "";
        },
      },
      {
        field: "email",
        headerName:
          t("email") + (validationErrors.includes("email") ? " ⚠️" : ""),
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("email")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        editable: true,
        headerClass: "header-with-asterisk",
        width: 230,
      },
      {
        field: "enabled",
        headerName: t("status"),
        editable: true,
        cellRenderer: "agCheckboxCellRenderer",
        cellEditor: CheckboxCellEditor,
        valueGetter: (params) => !!params.data.enabled,
        valueSetter: (params) => {
          params.data.enabled = params.newValue;
          return true;
        },
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        width: 160,
        headerClass: "header-with-asterisk",
      },
    ],
    [t, validationErrors, roleOption, duplicateCusIDs] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onSave = useCallback(async () => {
    if (gridRef.current) {
      gridRef.current.api.stopEditing();
      if (editedRows.length > 0) {
        const uniqueEditedRows = editedRows.reduce((acc, row) => {
          const exists = acc.find((r) => r.username === row.username);
          if (!exists) acc.push(row);
          return acc;
        }, [] as dtoUser[]);

        const duplicateRows = uniqueEditedRows.filter((row) =>
          rowDataTemp.some(
            (existingRow) =>
              existingRow.username === row.username && existingRow.id !== row.id
          )
        );

        if (duplicateRows.length > 0) {
          setValidationErrors(
            duplicateRows.map((row) => t("duplicateID", { id: row.username }))
          );
          showError(t("duplicateIDs"));
          return;
        }

        const updatedRowIds = new Set<string>();
        const newRows = editedRows.filter(
          (row) =>
            !rowDataTemp.some((existing) => existing.username === row.username)
        );
        const updatedRows = editedRows.filter((row) => {
          const isUpdated = rowDataTemp.some(
            (existing) => existing.username === row.username
          );
          if (isUpdated && !updatedRowIds.has(row.username)) {
            updatedRowIds.add(row.username);
            return true;
          }
          return false;
        });

        try {
          const invalidRows = editedRows.filter((row) => !validateRowData(row));
          if (invalidRows.length > 0) {
            showError(t("error.invalidData"));

            // Đánh dấu lỗi cho các dòng không hợp lệ
            setRowData((prevRowData) =>
              prevRowData.map((row) =>
                invalidRows.some(
                  (invalidRow) => invalidRow.username === row.username
                )
                  ? { ...row, isNew: false, isError: true, isSaved: false }
                  : row
              )
            );
            return;
          }
          setRowData((prevRowData) =>
            prevRowData.map((row) => ({
              ...row,
              isError: false,
              isSaved: true,
            }))
          );
          setValidationErrors([]);

          if (newRows.length > 0) {
            await Promise.all(
              newRows.map(async (row) => {
                const filteredRow = Object.fromEntries(
                  Object.entries(row).filter(
                    ([, value]) => value !== undefined && value !== ""
                  )
                ) as dtoUser;

                const rawBirthday =
                  (filteredRow as any).dob ??
                  (row as any)?.attributes?.birthday?.[0] ??
                  "";
                const rawPhone =
                  (filteredRow as any).phone ??
                  (row as any)?.attributes?.phone?.[0] ??
                  (row as any)?.attributes?.soDienThoai?.[0] ??
                  "";
                const attributes = ((filteredRow as any).attributes =
                  (filteredRow as any).attributes || {});
                attributes.phone = [rawPhone];
                attributes.birthday = [rawBirthday];
                if ((filteredRow as any).dob) delete (filteredRow as any).dob;
                if ((filteredRow as any).phone)
                  delete (filteredRow as any).phone;

                try {
                  await postUser(filteredRow);
                } catch (err) {
                  const error: any = err;
                  console.error("postUser error:", error);
                  showError(
                    "Lỗi khi thêm user: " +
                      (error?.response?.data?.message || error.message)
                  );
                  return;
                }
              })
            );
            showSuccess(t("success.newUsersAdded", { count: newRows.length }));
          }

          // Xử lý cập nhật dòng
          if (updatedRows.length > 0) {
            if (changedValues.length > 0) {
              await Promise.all(
                changedValues.map(async (row: any) => {
                  const original = rowData.find((u) => u.id === row.id) || {};

                  const originalAttributes =
                    ((original as any).attributes && {
                      ...(original as any).attributes,
                    }) ||
                    {};
                  const nextPhone =
                    row.data.phone ??
                    row.data?.attributes?.phone?.[0] ??
                    originalAttributes?.phone?.[0] ??
                    originalAttributes?.soDienThoai?.[0] ??
                    "";
                  const nextBirthday =
                    row.data.dob ??
                    row.data?.attributes?.birthday?.[0] ??
                    (original as any)?.dob ??
                    originalAttributes?.birthday?.[0] ??
                    "";

                  const updateData: any = {
                    ...original,
                    ...row.data,
                    attributes: {
                      ...originalAttributes,
                      phone: [nextPhone],
                      birthday: [nextBirthday],
                    },
                  };
                  if (Object.prototype.hasOwnProperty.call(updateData, "dob")) {
                    delete updateData.dob;
                  }
                  if (
                    Object.prototype.hasOwnProperty.call(updateData, "phone")
                  ) {
                    delete updateData.phone;
                  }
                  if (
                    Object.prototype.hasOwnProperty.call(
                      updateData.attributes,
                      "soDienThoai"
                    )
                  ) {
                    updateData.attributes.soDienThoai = [nextPhone];
                  }
                  await updateUserProfile(row.id, updateData);
                })
              );
              showSuccess(
                t("success.usersUpdated", { count: changedValues.length })
              );
            }
          }

          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              editedRows.some(
                (editedRow) => getItemId(editedRow) === getItemId(row)
              )
                ? { ...row, isError: false, isSaved: true }
                : row
            )
          );
          setEditedRows([]);
          setDuplicateCusIDs([]);
          setChangedValues([]);
          fetchData();
          store.dispatch(clearAllItemErrors());
        } catch (error: any) {
          showError(t("processingRows"));
          console.log(error);
        }
      } else {
        showInfo(t("info.noChanges"));
      }
    }
  }, [editedRows, rowDataTemp, validateRowData, t]);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(
    (newRowsCount: number) => {
      if (newRowsCount > 0) {
        const newRows: dtoUser[] = [];
        const selectedRoleData =
          roleOption.find((role) => role.roleName === selectedRole) ||
          roleOption[0];
        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            id: "",
            username: "",
            firstName: "",
            lastName: "",
            email: "",
            emailVerified: true,
            enabled: true,
            attributes: {
              phone: [""],
              birthday: [""],
            },
            groups: [
              {
                id: selectedRoleData.id,
                name: selectedRoleData.roleName,
              },
            ],
            credentials: [{ value: "" }],
            isNew: true,
          });
        }
        setRowData((prev) => [...newRows, ...prev]); // Thêm các dòng mới vào rowData
        showSuccess(`${newRowsCount} ${t("success.rowadded")}`);
      } else {
        showError(t("plsvalid"));
      }
    },
    [roleOption, selectedRole, t]
  );

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          if (data.id) {
            await deleteUser(data.id); // Xóa từng khách hàng dựa trên cusID
          }
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.username === row.username)
        );
        setRowData(remainingRows);
        showSuccess(t("success.rowsDeleted"));
        fetchData();
      } catch (error: any) {
        showError(
          t("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(t("warning.noRowsSelected"));
    }
  }, [rowData, t]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Form form={form}>
        <Modal
          title={t("changePass")}
          visible={isModalOpen}
          onOk={handleOk}
          onCancel={handleCancel}
          className="modal-container"
          footer={[
            <Cbutton key="submit" onClick={handleOk}>
              {t("choose")}
            </Cbutton>,
            <Cbutton
              onClick={handleCancel}
              origin={{ color: "white", bgcolor: "#D83232" }}
              key="back"
            >
              {t("cancel")}
            </Cbutton>,
          ]}
        >
          <Form.Item name="newPass">
            <CInputLabel label={t("newPass")} />
          </Form.Item>
        </Modal>
      </Form>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            ></div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              onSelectionChanged={onSelectionChanged}
              maxRowsVisible={15}
              columnFlex={0}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: deleteRow,
                onSave: onSave,
                rowSelected,
                showAddRowsModal: true,
                modalInitialCount: 1,
                onModalOk: handleModalOk,
              }}
            />
          </>
        }
      />
    </div>
  );
}

export default User;
