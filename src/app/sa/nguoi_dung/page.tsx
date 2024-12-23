/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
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
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Form, InputNumber, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

function User() {
  const t = useTranslations("User");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoUser[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoUser[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoUser[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [roleOption, setRoleOption] = useState<dtoRole[]>([]);
  const [selectedRole] = useState<string | null>(null);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [form] = Form.useForm();

  const fetchRole = useCallback(async () => {
    try {
      const resRole = await getRole();
      setRoleOption(resRole.data);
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
        toast.success(t("changePassSuccess"));
      } catch (error) {
        console.log("Error when updating password: " + error);
        toast.error(t("changePassFail"));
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
      // lấy status của username, nếu k đặt mặc định là false
      const currentStatus = rowStatus.get(data.username) || {
        isSaved: false,
        isError: false,
      };
      // Nếu hàng hợp lệ, return true
      if (currentStatus.isSaved) {
        return true;
      }
      // biến để theo dõi tính hợp lệ
      let isValid = true;
      const newErrors: string[] = [];

      // Nhận vào field, value, type. Nếu k hợp lệ thì push username vào mảng newErrors
      if (!validateField(t("userID"), data.username, true)) {
        newErrors.push("username");
        isValid = false;
      }
      if (!validateField(t("firstName"), data.firstName, true)) {
        newErrors.push("firstName");
        isValid = false;
      }
      if (!validateField(t("lastName"), data.lastName, true)) {
        newErrors.push("lastName");
        isValid = false;
      }
      if (!validateField(t("email"), data.email, true)) {
        newErrors.push("email");
        isValid = false;
      }
      const password = data.credentials.find((cred) => cred.value)?.value;
      if (!validateField(t("password"), password, true)) {
        newErrors.push("password");
        isValid = false;
      }

      setValidationErrors(newErrors);
      // Cập nhật trạng thái hàng
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.username, {
          isSaved: isValid,
          isError: !isValid,
        })
      );
      // Cập nhật dữ liệu hàng
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.username === data.username
            ? { ...row, isError: !isValid, isSaved: isValid }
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

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      if (!event.data.isNew && event.colDef.field === "username") {
        toast.error(t("cannotEditUserName"));
        fetchData(); // Khôi phục dữ liệu gốc
        return;
      }
      setEditedRows((prev) => {
        // Cập nhật các dòng đã thay đổi
        const updatedRows = prev.filter(
          (row) => row.username !== event.data.username
        );
        updatedRows.push(event.data); // Thêm dòng đã chỉnh sửa vào cuối danh sách
        return updatedRows;
      });

      // Tính toán lại danh sách duplicateCusIDs
      const allCusIDs = rowData.map((row) => row.username);
      const duplicates = allCusIDs.filter(
        (id, index) => allCusIDs.indexOf(id) !== index
      );
      setDuplicateCusIDs(Array.from(new Set(duplicates))); // Lọc ra các ID trùng và set lại

      // Refresh lại grid nếu có thay đổi
      if (gridRef.current) {
        gridRef.current.api.refreshCells({ force: true });
      }

      // Cập nhật trường 'credentials.value' nếu có thay đổi trong cột đó
      if (event.colDef.field === "credentials.value") {
        event.data.credentials = [{ value: event.newValue }];
      }
    },
    [rowData] // Chỉ gọi lại khi rowData thay đổi
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "groups.name",
        headerName: t("userGroup"),
        valueGetter: (params) => {
          if (params.data.groups && params.data.groups[0]) {
            return params.data.groups[0].name; // Lấy tên của nhóm đầu tiên
          }
          return ""; // Trả về chuỗi rỗng nếu không có nhóm
        },
        valueSetter: (params) => {
          if (params.data.groups && params.data.groups[0]) {
            const selectedRole = roleOption.find(
              (role) => role.roleName === params.newValue
            );
            if (selectedRole) {
              params.data.groups[0].id = selectedRole.id;
              params.data.groups[0].name = selectedRole.roleName;
              return true;
            }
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
        width: 230,
      },
      {
        field: "username",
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
        width: 230,
      },
      {
        field: "firstName",
        headerName:
          t("firstName") +
          (validationErrors.includes("firstName") ? " ⚠️" : ""),
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("firstName")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        editable: true,
        headerClass: "header-with-asterisk",
        width: 230,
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
        headerClass: "header-with-asterisk",
      },
      {
        field: "credentials.value",
        headerName:
          t("password") + (validationErrors.includes("password") ? " ⚠️" : ""),
        cellStyle: (params) =>
          params.data.isError && validationErrors.includes("password")
            ? { border: "1px solid orange" }
            : null, // Trả về null nếu không có lỗi
        editable: true,
        valueFormatter: () => "*****",
        onCellDoubleClicked: () => showModal(),
        headerClass: "header-with-asterisk",
      },
      {
        field: "defaultPassword",
        headerName: t("defaultPassword"),
        editable: true,
        valueFormatter: () => "*****",
        width: 230,
      },
      { field: "dob", headerName: t("dob"), editable: true },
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
        // Loại bỏ các bản sao trùng lặp trong editedRows (giữ lại mục cuối cùng)
        const uniqueEditedRows = editedRows.reduce((acc, row) => {
          const exists = acc.find((r) => r.username === row.username);
          if (!exists) acc.push(row);
          return acc;
        }, [] as dtoUser[]);

        //Tìm các hàng mà id đã tồn tại trong rowDataTemp nhưng nội dung khác nhau
        const duplicateRows = uniqueEditedRows.filter((row) =>
          rowDataTemp.some(
            (existingRow) =>
              existingRow.username === row.username && existingRow !== row
          )
        );

        // Hiển thị lỗi nếu trùng lặp
        if (duplicateRows.length > 0) {
          setValidationErrors(
            duplicateRows.map((row) => t("duplicateID", { id: row.username }))
          );
          toast.error(t("duplicateIDs"));
          return;
        }

        // Xử lý các hàng có id ko tồn tại trong rowDataTemp (thêm mới)
        const updatedRowIds = new Set<string>();
        const newRows = editedRows.filter(
          (row) =>
            !rowDataTemp.some((existing) => existing.username === row.username)
        );
        // Xử lý các hàng có id tồn tại trong rowDataTemp (update)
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
          // Kiểm tra dữ liệu trước khi lưu
          const invalidRows = editedRows.filter((row) => !validateRowData(row));
          if (invalidRows.length > 0) {
            toast.error(t("error.invalidData"));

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

          // Xử lý thêm dòng mới, lọc các trường có giá trị undefined hoặc ""
          if (newRows.length > 0) {
            await Promise.all(
              newRows.map(async (row) => {
                const filteredRow = Object.fromEntries(
                  Object.entries(row).filter(
                    ([, value]) => value !== undefined && value !== ""
                  )
                ) as dtoUser;
                await postUser(filteredRow);
              })
            );
            toast.success(
              t("success.newUsersAdded", { count: newRows.length })
            );
          }

          // Xử lý cập nhật dòng
          if (updatedRows.length > 0) {
            await Promise.all(
              updatedRows.map(async (row: any) => {
                const {
                  credentials,
                  id,
                  username,
                  ...rowDataForProfileUpdate
                } = {
                  ...row,
                  firstName: row.firstName,
                  lastName: row.lastName,
                  email: row.email,
                  emailVerified: row.emailVerified,
                  attributes: row.attributes || {
                    phone: [""],
                    birthday: [""],
                  },
                  enabled: row.enabled,
                  groups: row.groups,
                };
                console.log(credentials);
                console.log(id);
                console.log(username);
                // Gửi yêu cầu cập nhật thông tin người dùng
                await updateUserProfile(row.id, rowDataForProfileUpdate);
              })
            );
            toast.success(
              t("success.usersUpdated", { count: updatedRows.length })
            );
          }

          // Cập nhật lại rowData sau khi lưu thành công
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              editedRows.some(
                (editedRow) => editedRow.username === row.username
              )
                ? { ...row, isError: false, isSaved: true }
                : row
            )
          );
          setEditedRows([]);
          setDuplicateCusIDs([]);
        } catch (error: any) {
          const errorMessage =
            error.response?.data?.message || error.message || "Unknown error";
          toast.error(t("error.processingRows", { error: errorMessage }));
        }
        fetchData();
      } else {
        toast.info(t("info.noChanges"));
      }
    }
  }, [editedRows, rowDataTemp, validateRowData, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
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
      setIsModalVisible(false); // Đóng modal
      toast.success(`${newRowsCount} ${t("success.rowadded")}`);
    } else {
      toast.error(t("plsvalid"));
    }
  }, [newRowsCount, rowData, roleOption, selectedRole, t]);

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
        toast.success(t("success.rowsDeleted"));
        fetchData();
      } catch (error: any) {
        toast.error(
          t("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(t("warning.noRowsSelected"));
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
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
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
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
                rowSelected={rowSelected}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              onSelectionChanged={onSelectionChanged}
              maxRowsVisible={12}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
}

export default User;
