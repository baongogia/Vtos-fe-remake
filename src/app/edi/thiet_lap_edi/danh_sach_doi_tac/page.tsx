/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoPartnerSchedulesList, dtoPartnersList } from "@/model/edi/ediSetting/partnersList";
import { addPartnerSchedulesList, addPartnersList, detelePartnerSchedulesList, detelePartnersList, getPartnerSchedulesList, getPartnersList, updatePartnerSchedulesList, updatePartnersList } from "@/services/edi/api";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { TimePickerCellEditor } from "@/utils/client/EditorTimeTable";
// import AntdTimePickerCellEditor from "@/utils/client/EditorTimeTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Modal } from "antd";
import moment from "moment";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

function PartnersList() {
  const t = useTranslations("PartnersList");
  const mes = useTranslations("HandleNotion");
  const partnerGridRef = useRef<AgGridReact>(null);
  const partnerScheduleGridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [rowDataTempPartner, setRowDataTempPartner] = useState<any[]>([]);
  const [rowDataTempSchedule, setRowDataTempSchedule] = useState<any[]>([]);
  const [rowData2, setRowData2] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [editedPartnerRows, setEditedPartnerRows] = useState<dtoPartnersList[]>([]);
  const [editedScheduleRows, setEditedScheduleRows] = useState<dtoPartnerSchedulesList[]>([]);
  const [rowPartnerSelected, setRowPartnerSelected] = useState<number>(0);
  const [rowPartnerScheduleSelected, setRowPartnerScheduleSelected] = useState<number>(0);
  const [partnerCode, setPartnerCode] = useState("");
  const [partnerType, setPartnerType] = useState("");
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const [duplicateMessageId, setDuplicateMessageId] = useState<string[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const res = await getPartnersList();
      const allData = res.data.data;
      setRowDataTempPartner(allData);
      setRowData(allData);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRowSelect = async () => {
    const selectedRows = partnerGridRef.current?.api.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) {
      toast.warning("No row selected.");
      return;
    }

    const rowData = selectedRows[0];
    const partnerCode = rowData.partnerCode;
    setPartnerCode(partnerCode);
    setPartnerType(rowData.partnerType);

    if (partnerCode) {
      try {
        const responseShipSchedule = await getPartnerSchedulesList(partnerCode);
        const detailData = Array.isArray(responseShipSchedule.data.data) ? responseShipSchedule.data.data : [];
        setRowDataTempSchedule(detailData);
        setRowData2(detailData);
      } catch (error: any) {
        console.error("Error fetching ship schedule:", error);
        toast.error("Unable to fetch ship schedule data.");
      }
    }
  };

  const columnDefs = [
    {
      headerName: t("customerCode"),
      field: "partnerCode",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("description"),
      field: "description",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("email"),
      field: "email",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("ccMail"),
      field: "ccEmail",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("senderId"),
      field: "senderId",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("areaCode"),
      field: "locationId",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("relationship"),
      field: "relatedString",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("relatedDateFormat"),
      field: "relatedDateFormat",
      sortable: true,
      filter: true,
      flex: 1,
      // type: "date",
      // cellEditor: DatepickerCellEditor,
      // cellEditorParams: {
      //   // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
      //   format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
      // },
      // valueFormatter: (params: any) => {
      //   const date = moment(params.value);
      //   return date.isValid() ? date.utc().format("DD/MM/YYYY hh:mm:ss") : "";
      // },
    },
    {
      headerName: t("operation"),
      field: "chkStuffUnStuff",
      flex: 1,
    },
  ];

  const columnDefs2 = [
    {
      headerName: t("messageId") + (validationErrors.includes("messageId") ? " ⚠️" : ""),
      headerClass: "header-with-asterisk",
      field: "messageId",
      sortable: true,
      filter: true,
      flex: 1,
      headerTooltip:
        validationErrorsFromRedux.find((err: any) => err.field === "messageId")
          ?.message || "",
      cellStyle: (params: any) => {
        return duplicateMessageId.includes(params.value)
          ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
          : null;
      },
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.messageId = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("startTime"),
      field: "timeFrom",
      // sortable: true,
      // filter: true,
      // flex: 1,
      // type: "time",
      cellEditor: TimePickerCellEditor,
      cellEditorParams: {
        // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
        format: "HH:mm:ss", // Định dạng ngày và giờ
      },
      // cellEditorPopup: true, 
      valueFormatter: (params: any) => {
        const date = moment(params.value);
        return date.isValid() ? date.format("HH:mm:ss") : "";
      },      
    },
    {
      headerName: t("endTime"),
      field: "timeTo",
      sortable: true,
      filter: true,
      flex: 1,
      type: "time",
      cellEditor: TimePickerCellEditor,
      cellEditorParams: {
        // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
        format: "HH:mm:ss", // Định dạng ngày và giờ
      },
      valueFormatter: (params: any) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("hh:mm:ss") : "";
      },
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.timeTo = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("sentTime"),
      field: "sendAt",
      sortable: true,
      filter: true,
      flex: 1,
      type: "time",
      cellEditor: DatepickerCellEditor,
      cellEditorParams: {
        // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
        format: "HH:mm:ss", // Định dạng ngày và giờ
      },
      valueFormatter: (params: any) => {
        const date = moment(params.value);
        return date.isValid() ? date.utc().format("hh:mm:ss") : "";
      },
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.sendAt = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("subject"),
      field: "strSubject",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.strSubject = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("content"),
      field: "strBody",
      sortable: true,
      filter: true,
      flex: 1,
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.strBody = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      headerName: t("dateFormat"),
      field: "dateFormat",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];

  const [changedPartnerValues, setChangedPartnerValues] = useState<ChangedValue[]>([]);
  const [changedScheduleValues, setChangedScheduleValues] = useState<ChangedValue[]>([]);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const fieldName: any = event.colDef.field; // Tên trường
      const newValue = event.newValue; // Giá trị mới

      // Cập nhật mảng changedValues
      setChangedPartnerValues((prevChangedValues) => {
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

      setChangedScheduleValues((prevChangedValues) => {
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

      // Cập nhật danh sách các dòng đã chỉnh sửa
      setEditedPartnerRows((prev) => {
        const updatedRows = prev.filter((row) => row.id !== event.data.id);
        updatedRows.push(event.data);

        if (partnerGridRef.current) {
          partnerGridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });

      setEditedScheduleRows((prev) => {
        const updatedRows = prev.filter((row) => row.id !== event.data.id);
        updatedRows.push(event.data);

        const allMessageIds = rowData2.map((row) => row.messageId);
        const duplicates = allMessageIds.filter(
          (id, index) => allMessageIds.indexOf(id) !== index
        );

        setDuplicateMessageId(
          Array.from(
            new Set(duplicates.filter((id): id is string => id !== undefined))
          )
        );

        if (partnerScheduleGridRef.current) {
          partnerScheduleGridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData2]
  );

  const validateRowData2 = useCallback((data: dtoPartnerSchedulesList): boolean => {
    const currentStatus = rowStatus.get(data.id || data.messageId || "") || {
      isSaved: false,
      isError: false,
    };

    if (currentStatus.isSaved) return true;
    let isValid = true;
    const newErrors: string[] = [];

    if (!validateField(t("messageId"), data.messageId, true, "messageId")) {
      newErrors.push("messageId");
      isValid = false;
    }
    setValidationErrors(newErrors);

    setRowStatus((prev) =>
      new Map(prev).set(data.messageId || "", {
        isSaved: isValid,
        isError: !isValid,
      })
    );

    // Cập nhật lại rowData nếu cần (ở đây bạn có thể xử lý thêm flag isError, isSaved nếu muốn)
    setRowData2((prev) =>
      prev.map((row) =>
        row.messageId === data.messageId
          ? { ...row, isError: !isValid, isSaved: isValid }
          : row
      )
    );

    return isValid;
  }, [t, rowStatus]);

  const onSavePartnersList = useCallback(async () => {
    if (editedPartnerRows.length > 0) {

      const newRows = editedPartnerRows.filter(
        (row) =>
          !rowDataTempPartner.some((existing) => existing.id === row.id)
      );
      const updatedRows = editedPartnerRows.filter((row) =>
        rowDataTempPartner.some((existing) => existing.id === row.id)
      );

      try {
        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([value]) => value !== "")
              ) as unknown as dtoPartnersList;
              await addPartnersList(filteredRow);
            })
          );
          toast.success(mes("success.newCustomersAdded", { count: newRows.length }));
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            changedPartnerValues.map(async (row) => {
              const updateData: any = {
                ...row.data,
              };
              await updatePartnersList(row.id || "", updateData);
            })
          );
          setChangedPartnerValues([]);
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Làm mới dữ liệu sau khi lưu
        setRowData((prevRowData) =>
          prevRowData.map((row) => ({
            ...row,
            isNew: false, // Xóa trạng thái isNew sau khi lưu
          }))
        );
        // setChangedPartnerValues([]);
        setEditedPartnerRows([]);
        fetchData(); // Làm mới dữ liệu từ API
      } catch (error: any) {
        toast.error(mes("error.saveChanges", { error: error.message }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedPartnerRows, mes, fetchData, rowDataTempPartner, changedPartnerValues]);

  const onSavePartnerSchedulesList = useCallback(async () => {
    if (editedScheduleRows.length > 0) {

      // Lọc các dòng đã chỉnh sửa, chỉ lấy các dòng duy nhất dựa trên messageId
      const uniqueEditedRows = editedScheduleRows.reduce((acc, row) => {
        if (!acc.some((r: any) => r.messageId === row.messageId)) acc.push(row);
        return acc;
      }, [] as dtoPartnerSchedulesList[]);

      // Kiểm tra trùng lặp: duplicate nếu messageId giống nhau
      const duplicateRows = uniqueEditedRows.filter((row: any) =>
        rowDataTempSchedule.some(
          (existingRow) =>
            existingRow.messageId === row.messageId &&
            !row.id &&
            existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row: any) =>
            mes("duplicateEntry", {
              messageId: row.messageId || "null",
            })
          )
        );
        toast.error(t("duplicateEntries"));
        return;
      }
      const updatedRowIds = new Set<string>();

      const newRows = uniqueEditedRows.filter(
        (row: any) => !rowDataTempSchedule.some((existing) => existing.messageId === row.messageId)
      );

      const updatedRows = editedScheduleRows.filter((row) => {
        const isUpdated = rowDataTempSchedule.some(
          (existing) => existing.messageId === row.messageId
        );
        if (isUpdated && !updatedRowIds.has(row.messageId || "")) {
          updatedRowIds.add(row.messageId || "");
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedScheduleRows.filter((row) => !validateRowData2(row));

        if (invalidRows.length > 0) {
          toast.error(mes("error.invalidData"));
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData2((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => invalidRow.messageId === row.messageId
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }

        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row: any) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([value]) => value !== "")
              ) as dtoPartnerSchedulesList;
              await addPartnerSchedulesList(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Cập nhật các hàng đã chỉnh sửa
        if (updatedRows.length > 0) {
          await Promise.all(
            changedScheduleValues.map(async (row) => {
              const updateData: any = {
                ...row.data,
              };
              await updatePartnerSchedulesList(row.id || "", updateData);
            })
          );
          setChangedScheduleValues([]);
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        setRowData2((prevRowData) =>
          prevRowData.map((row) =>
            editedScheduleRows.some((editedRow) => editedRow.messageId === row.messageId)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedScheduleRows([]);
        setDuplicateMessageId([]);
        fetchData();
      } catch (error: any) {
        toast.error(mes("error.saveChanges", { error: error.message }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [t, editedScheduleRows, rowDataTempSchedule, mes, validateRowData2, changedScheduleValues, fetchData]);


  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalPartnersOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoPartnersList[] = [];

      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          partnerCode: "",
          partnerType: "*",
          description: null,
          email: null,
          isSender: null,
          senderId: null,
          locationId: null,
          relatedString: null,
          relatedDateFormat: null,
          chkStuffUnStuff: false,
          ccEmail: null,
          prepartionDate: null,
        });
      }

      setRowData((prev) => [...newRows, ...prev]); // Thêm các dòng mới vào danh sách
      setIsModalVisible(false); // Đóng modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  const handleModalPartnerSchedulesOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoPartnerSchedulesList[] = [];

      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          partnerCode: partnerCode,
          partnerType: partnerType,
          messageId: null,
          timeFrom: null,
          timeTo: null,
          sendAt: null,
          strSubject: null,
          strBody: null,
          dateFormat: null,
        });
      }

      setRowData2((prev) => [...newRows, ...prev]); // Thêm các dòng mới vào danh sách
      setIsModalVisible(false); // Đóng modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, partnerCode, partnerType]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deletePartnerRow = useCallback(async () => {
    const selectedNodes = partnerGridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning(mes("warning.noRowsSelected"));
      return;
    }

    const selectedData = selectedNodes.map((node) => node.data);
    const remainingRows = [...rowData];

    try {
      for (const data of selectedData) {
        if (data.id) {
          await detelePartnersList(data.id); // Xóa dòng qua API nếu có ID
        }
        const index = remainingRows.findIndex((row) => row.id === data.id);
        if (index !== -1) remainingRows.splice(index, 1); // Xóa dòng khỏi danh sách
      }
      setRowData(remainingRows);
      toast.success(mes("success.rowsDeleted"));
      fetchData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      toast.error(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData, mes]);

  const deletePartnerScheduleRow = useCallback(async () => {
    const selectedNodes = partnerScheduleGridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning(mes("warning.noRowsSelected"));
      return;
    }

    const selectedData = selectedNodes.map((node) => node.data);
    const remainingRows = [...rowData2];

    try {
      for (const data of selectedData) {
        if (data.id) {
          await detelePartnerSchedulesList(data.id); // Xóa dòng qua API nếu có ID
        }
        const index = remainingRows.findIndex((row) => row.id === data.id);
        if (index !== -1) remainingRows.splice(index, 1); // Xóa dòng khỏi danh sách
      }
      setRowData2(remainingRows);
      toast.success(mes("success.rowsDeleted"));
      fetchData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      toast.error(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData2, mes, fetchData]);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedPartnerNodes = partnerGridRef.current?.api.getSelectedNodes();
    setRowPartnerSelected(selectedPartnerNodes ? selectedPartnerNodes.length : 0);

    const selectedPartnerScheduleNodes = partnerGridRef.current?.api.getSelectedNodes();
    setRowPartnerScheduleSelected(selectedPartnerScheduleNodes ? selectedPartnerScheduleNodes.length : 0);
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    partnerGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
    partnerScheduleGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    // Apply custom CSS for tooltips
    const styleElement = document.createElement("style");
    styleElement.textContent = `
        .ag-tooltip {
          background-color: #ffeeee !important;
          color: #d32f2f !important;
          font-weight: bold !important;
          border: 1px solid #d32f2f !important;
          padding: 6px 10px !important;
        }
      `;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  useEffect(() => {
    if (partnerGridRef.current) {
      partnerGridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    if (partnerScheduleGridRef.current) {
      partnerScheduleGridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t, validationErrors]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <>
      <Modal
        title={t("title")}
        visible={isModalVisible}
        onOk={handleModalPartnersOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <Modal
        title={t("title")}
        visible={isModalVisible}
        onOk={handleModalPartnerSchedulesOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            // Khi rời khỏi ô input, kiểm tra giá trị
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={3}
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
                onDelete={deletePartnerRow}
                onSave={onSavePartnersList}
                rowSelected={rowPartnerSelected}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={partnerGridRef}
              maxRowsVisible={8}
              columnFlex={1}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={() => {
                onRowSelect();
                onSelectionChanged();
              }}
            />
          </>
        }
        content2={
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
                onDelete={deletePartnerScheduleRow}
                onSave={onSavePartnerSchedulesList}
                rowSelected={rowPartnerScheduleSelected}
              />
            </div>

            <AgGridComponent
              rowData={rowData2}
              columnDefs={columnDefs2}
              gridRef={partnerScheduleGridRef}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              maxRowsVisible={6}
              columnFlex={1}
            />
          </>
        }
      />
    </>
  );
}

export default PartnersList;
