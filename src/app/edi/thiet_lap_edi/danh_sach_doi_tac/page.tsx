/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  dtoPartnerSchedulesList,
  dtoPartnersList,
} from "@/model/edi/ediSetting/partnersList";
import {
  addPartnerSchedulesList,
  addPartnersList,
  detelePartnerSchedulesList,
  detelePartnersList,
  getPartnerSchedulesList,
  getPartnersList,
  updatePartnerSchedulesList,
  updatePartnersList,
} from "@/services/edi/api";
import { TimePickerCellEditor } from "@/utils/client/EditorTimeTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Checkbox, Input, message } from "antd";
import { Col, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FaEllipsis } from "react-icons/fa6";
import { useSelector } from "react-redux";
import "./index.scss";
import FilePreviewModal from "@/components/FilePreviewModal";
import { getCustomer } from "@/services/ca/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";

type FileLike = {
  name: string;
  size: number;
  type: string;
  lastModified: number;
} | null;

interface FileInfo {
  name: string;
  size: number;
  type: string;
  lastModified: Date;
  content?: string;
}

function PartnersList() {
  const t = useTranslations("PartnersList");
  const m = useTranslations("EDISubmissionSetup");
  const mes = useTranslations("HandleNotion");
  const partnerGridRef = useRef<AgGridReact>(null);
  const partnerScheduleGridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [rowDataTempPartner, setRowDataTempPartner] = useState<any[]>([]);
  const [rowDataTempSchedule, setRowDataTempSchedule] = useState<any[]>([]);
  const [rowData2, setRowData2] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [editedPartnerRows, setEditedPartnerRows] = useState<dtoPartnersList[]>(
    []
  );
  const [editedScheduleRows, setEditedScheduleRows] = useState<
    dtoPartnerSchedulesList[]
  >([]);
  const [rowPartnerSelected, setRowPartnerSelected] = useState<number>(0);
  const [rowPartnerScheduleSelected, setRowPartnerScheduleSelected] =
    useState<number>(0);
  const [partnerCode, setPartnerCode] = useState("");
  const [partnerType, setPartnerType] = useState("");
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const [duplicateMessageId, setDuplicateMessageId] = useState<string[]>([]);

  const [, setSelectedFiles] = useState<Record<string, FileLike>>({});
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [currentFileInfo, setCurrentFileInfo] = useState<FileInfo | null>(null);
  const [pendingFileField, setPendingFileField] = useState<string>("");
  const [oprOptions, setOprOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const fetchData = useCallback(async () => {
    try {
      const res = await getPartnersList();
      const searchFilter: any = [];
      searchFilter.push({
        key: "isOpr",
        type: FilterOperationType.Eq,
        value: true,
      });
      const resOPR = await getCustomer(searchFilter);
      setOprOptions(
        resOPR.data.data.map((opr: any) => ({
          label: opr.cusCD,
          value: opr.cusCD,
        }))
      );

      // setOprOptions(resOPR.data.data.map);
      const allData = res.data.data;
      setRowDataTempPartner(allData);
      setRowData(allData);
    } catch (error: any) {
      showError(error.response.data);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRowSelect = async () => {
    const selectedRows = partnerGridRef.current?.api.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) {
      return;
    }
    const rowData = selectedRows[0];
    const partnerCode = rowData.partnerCode;
    setPartnerCode(partnerCode);
    setPartnerType(rowData.partnerType);

    if (partnerCode) {
      try {
        const responseShipSchedule = await getPartnerSchedulesList(partnerCode);
        const detailData = Array.isArray(responseShipSchedule.data.data)
          ? responseShipSchedule.data.data
          : [];
        setRowDataTempSchedule(detailData);
        setRowData2(detailData);
      } catch (error: any) {
        console.error("Error fetching ship schedule:", error);
        showError(mes("error.serverInfor"));
      }
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("customerCode"),
        field: "operatorCode",
        sortable: true,
        filter: true,
        flex: 1.2,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        valueFormatter: (params) => {
          const found = oprOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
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
        headerName: t("description"),
        field: "description",
        sortable: true,
        filter: true,
        flex: 0.9,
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
        flex: 0.9,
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
      },
    ],
    [t, oprOptions]
  );

  const columnDefs2 = [
    {
      headerName:
        t("messageId") + (validationErrors.includes("messageId") ? " ⚠️" : ""),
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
      sortable: true,
      filter: true,
      flex: 1,
      type: "time",
      cellEditor: TimePickerCellEditor,
    },
    {
      headerName: t("endTime"),
      field: "timeTo",
      sortable: true,
      filter: true,
      flex: 1,
      type: "time",
      cellEditor: TimePickerCellEditor,
      // cellEditorParams: {
      //   format: "HH:mm:ss", // Định dạng ngày và giờ
      // },
    },
    {
      headerName: t("sentTime"),
      field: "sendAt",
      sortable: true,
      filter: true,
      flex: 1,
      type: "time",
      cellEditor: TimePickerCellEditor,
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

  const [changedPartnerValues, setChangedPartnerValues] = useState<
    ChangedValue[]
  >([]);
  const [changedScheduleValues, setChangedScheduleValues] = useState<
    ChangedValue[]
  >([]);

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

  const validateRowData2 = useCallback(
    (data: dtoPartnerSchedulesList): boolean => {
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
    },
    [t, rowStatus]
  );

  const onSavePartnersList = useCallback(async () => {
    if (editedPartnerRows.length > 0) {
      const newRows = editedPartnerRows.filter(
        (row) => !rowDataTempPartner.some((existing) => existing.id === row.id)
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
          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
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
          showSuccess(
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
        showError(mes("error.invalidData", { error: error.message }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    editedPartnerRows,
    mes,
    fetchData,
    rowDataTempPartner,
    changedPartnerValues,
  ]);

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
        showError(t("duplicateEntries"));
        return;
      }
      const updatedRowIds = new Set<string>();

      const newRows = uniqueEditedRows.filter(
        (row: any) =>
          !rowDataTempSchedule.some(
            (existing) => existing.messageId === row.messageId
          )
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
        const invalidRows = editedScheduleRows.filter(
          (row) => !validateRowData2(row)
        );

        if (invalidRows.length > 0) {
          showError(mes("error.invalidData"));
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
          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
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
          showSuccess(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        setRowData2((prevRowData) =>
          prevRowData.map((row) =>
            editedScheduleRows.some(
              (editedRow) => editedRow.messageId === row.messageId
            )
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedScheduleRows([]);
        setDuplicateMessageId([]);
        fetchData();
      } catch (error: any) {
        showError(mes("error.saveChanges", { error: error.message }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    t,
    editedScheduleRows,
    rowDataTempSchedule,
    mes,
    validateRowData2,
    changedScheduleValues,
    fetchData,
  ]);

  // Xử lý khi nhấn OK trên Modal
  const handleModalPartnersOk = useCallback(
    (newRowsCount: number) => {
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
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  const handleModalPartnerSchedulesOk = useCallback(
    (newRowsCount: number) => {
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
        setRowData2((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, partnerCode, partnerType]
  );

  // Xóa các dòng được chọn
  const deletePartnerRow = useCallback(async () => {
    const selectedNodes = partnerGridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      showWarning(mes("warning.noRowsSelected"));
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
      showSuccess(mes("success.rowsDeleted"));
      fetchData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      showError(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData, mes, fetchData]);

  const deletePartnerScheduleRow = useCallback(async () => {
    const selectedNodes =
      partnerScheduleGridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      showWarning(mes("warning.noRowsSelected"));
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
      showSuccess(mes("success.rowsDeleted"));
      fetchData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      showError(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData2, mes, fetchData]);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn ở bảng trên
    const selectedPartnerNodes = partnerGridRef.current?.api.getSelectedNodes();
    setRowPartnerSelected(
      selectedPartnerNodes ? selectedPartnerNodes.length : 0
    );

    // Cập nhật số lượng dòng được chọn ở bảng dưới
    const selectedPartnerScheduleNodes =
      partnerScheduleGridRef.current?.api.getSelectedNodes();
    setRowPartnerScheduleSelected(
      selectedPartnerScheduleNodes ? selectedPartnerScheduleNodes.length : 0
    );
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

  const openNativeFilePicker = async (fieldKey: string) => {
    try {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "*/*";
      input.onchange = () => {
        const file = input.files?.[0];
        if (file) {
          onFileChange(fieldKey, file);
        } else {
          message.info("Không có tệp nào được chọn");
        }
      };
      input.click();
    } catch (error) {
      console.error("openNativeFilePicker error", error);
      message.error("Không mở được hộp thoại chọn tệp");
    }
  };

  const onFileChange = (fieldKey: string, file: File) => {
    const msgKey = `file-read-${fieldKey}`;
    message.loading({ content: "Đang đọc tệp...", key: msgKey, duration: 0 });

    // Tạo fileInfo cơ bản trước
    const basicFileInfo: FileInfo = {
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      lastModified: new Date(file.lastModified),
    };

    // Nếu là file text hoặc XML, đọc nội dung
    if (
      file.type.startsWith("text/") ||
      file.type.includes("json") ||
      file.type.includes("xml") ||
      file.name.toLowerCase().endsWith(".xml") ||
      file.name.toLowerCase().endsWith(".txt") ||
      file.name.toLowerCase().endsWith(".json")
    ) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileInfoWithContent: FileInfo = {
          ...basicFileInfo,
          content: e.target?.result as string,
        };
        setCurrentFileInfo(fileInfoWithContent);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.success({
          content: "Đã đọc tệp văn bản",
          key: msgKey,
          duration: 1.5,
        });
      };
      reader.onerror = () => {
        setCurrentFileInfo(basicFileInfo);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.warning({
          content: "Không đọc được nội dung, hiển thị thông tin cơ bản",
          key: msgKey,
          duration: 2,
        });
      };
      reader.readAsText(file);
    }
    // Nếu là file hình ảnh, đọc dưới dạng DataURL
    else if (
      file.type.startsWith("image/") ||
      file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|bmp|webp)$/)
    ) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileInfoWithContent: FileInfo = {
          ...basicFileInfo,
          content: e.target?.result as string,
        };
        setCurrentFileInfo(fileInfoWithContent);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.success({
          content: "Đã đọc hình ảnh",
          key: msgKey,
          duration: 1.5,
        });
      };
      reader.onerror = () => {
        setCurrentFileInfo(basicFileInfo);
        setPendingFileField(fieldKey);
        setPreviewModalVisible(true);
        message.warning({
          content: "Không đọc được hình ảnh, hiển thị thông tin cơ bản",
          key: msgKey,
          duration: 2,
        });
      };
      reader.readAsDataURL(file);
    }
    // Cho tất cả các file khác (PDF, DOC, v.v.)
    else {
      setCurrentFileInfo(basicFileInfo);
      setPendingFileField(fieldKey);
      setPreviewModalVisible(true);
      message.success({ content: "Đã chọn tệp", key: msgKey, duration: 1.5 });
    }
  };

  const handleConfirmFile = () => {
    if (currentFileInfo && pendingFileField) {
      setSelectedFiles((prev) => ({
        ...prev,
        [pendingFileField]: {
          name: currentFileInfo.name,
          size: currentFileInfo.size,
          type: currentFileInfo.type,
          lastModified: currentFileInfo.lastModified.getTime(),
        },
      }));
      message.success("Đã chọn tệp thành công");
    }
    setPreviewModalVisible(false);
    setCurrentFileInfo(null);
    setPendingFileField("");
  };

  const handleCancelPreview = () => {
    setPreviewModalVisible(false);
    setCurrentFileInfo(null);
    setPendingFileField("");
  };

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
    <div className="partners-list">
      <LayoutContent
        layoutType={3}
        content1={
          <div
            style={{
              display: "flex",
              gap: 12,
            }}
          >
            <div
              style={{
                width: "80%",
                backgroundColor: "white",
                borderRadius: 10,
                border: "1px solid #e0e0e0",
                padding: 12,
              }}
            >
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
                showSearch={true}
                inputSearchProps={{
                  id: "filter-text-box",
                  placeholder: t("search"),
                  onInput: onFilterTextBoxChanged,
                }}
                showActionButtons={true}
                actionButtonsProps={{
                  onDelete: deletePartnerRow,
                  onSave: onSavePartnersList,
                  rowSelected: rowPartnerSelected,
                  showAddRowsModal: true,
                  modalInitialCount: 1,
                  onModalOk: handleModalPartnersOk,
                }}
              />
            </div>
            <div
              style={{
                width: "20%",
                backgroundColor: "white",
                borderRadius: 10,
                border: "1px solid #e0e0e0",
                padding: 12,
                overflow: "hidden",
              }}
              className="form-section"
            >
              <Row gutter={[12, 20]} wrap>
                <Col span={24}>
                  <h3>{m("ftpInfo")}</h3>
                </Col>
                <Col span={24}>
                  <CInputLabel label={m("ftpHost")} />
                </Col>

                <Col span={24}>
                  <h3>{m("loginInfo")}</h3>
                </Col>

                <Col span={12}>
                  <CInputLabel label={m("username")} />
                </Col>
                <Col span={12}>
                  <CInputLabel label={m("password")} />
                </Col>

                <Col span={24}>
                  <Radio.Group>
                    <Radio
                      className="custom-radio"
                      style={{ fontWeight: 600 }}
                      value="sftp"
                    >
                      {m("sftp")}
                    </Radio>
                  </Radio.Group>
                </Col>

                <Col span={24}>
                  <Row
                    style={{
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: 8,
                      paddingRight: 8,
                    }}
                    gutter={[12, 12]}
                    wrap
                  >
                    <Checkbox className="custom-checkbox">
                      {m("secretKey")}
                    </Checkbox>
                    <Input
                      placeholder=""
                      style={{
                        marginLeft: "8px",
                        flex: 1,
                        backgroundColor: "#f5f5f5",
                        border: "1px solid #d9d9d9",
                      }}
                      disabled
                    />
                    <Button
                      type="primary"
                      icon={<FaEllipsis />}
                      onClick={() => openNativeFilePicker("secretKey")}
                      style={{ marginLeft: "8px" }}
                    />
                  </Row>
                </Col>

                <Col span={24}>
                  <CInputLabel label={m("passPhrase")} />
                </Col>
                <Col span={24}>
                  <CInputLabel label={m("folder")} />
                </Col>
                <div className="button-area">
                  <Cbutton
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      padding: "0 24px",
                    }}
                    origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
                  >
                    {m("reset")}
                  </Cbutton>
                  <Cbutton
                    style={{
                      display: "flex",
                      textTransform: "uppercase",
                      justifyContent: "center",
                      alignItems: "center",
                      color: "white",
                      padding: "0 24px",
                    }}
                    origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
                  >
                    {m("save")}
                  </Cbutton>
                </div>
              </Row>
            </div>
          </div>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData2}
              columnDefs={columnDefs2}
              gridRef={partnerScheduleGridRef}
              onCellValueChanged={onCellValueChanged}
              onSelectionChanged={onSelectionChanged}
              maxRowsVisible={6}
              columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: deletePartnerScheduleRow,
                onSave: onSavePartnerSchedulesList,
                rowSelected: rowPartnerScheduleSelected,
                showAddRowsModal: true,
                modalInitialCount: 1,
                onModalOk: handleModalPartnerSchedulesOk,
              }}
            />
          </>
        }
      />
      <FilePreviewModal
        visible={previewModalVisible}
        onCancel={handleCancelPreview}
        onConfirm={handleConfirmFile}
        fileInfo={currentFileInfo}
      />
    </div>
  );
}

export default PartnersList;
