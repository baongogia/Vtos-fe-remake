/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  CreateRefeerOnOff,
  dtoRfOnOffCommand,
  DataRefeerOnOff,
} from "@/model/om/container_lanh/rfOnOffCommand";
import {
  addRFOO,
  getRefeerOnOff,
  getRefeerOnOffDetail,
  updateRFOO,
} from "@/services/om/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Radio, RadioChangeEvent, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import CRangePicker from "@/components/basicUI/CrangePicker";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { useSelector } from "react-redux";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { validateField } from "@/utils/client/validateTable/validateField ";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { store } from "@/lib/store";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
interface FormValues {
  shipKey: string;
  tinhTrang: string;
  store: boolean;
  fromDate?: string;
  toDate?: string;
  cntrNo?: string;
  cntrClass?: string;
}

interface ChangedValue {
  id: string; // id là kiểu number
  data: Record<string, any>;
}

function PlugUnPlugReeferContainer() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("PlugUnPlugReeferContainer");
  const [isChecked, setIsChecked] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const isActionRef = useRef("");
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const onChange: CheckboxProps["onChange"] = (e) => {
    setIsChecked(e.target.checked);
  };
  const [value, setValue] = useState<string>("all"); // default là all
  const onChangeRadio = (e: RadioChangeEvent) => {
    const selectedValue = e.target.value;
    setValue(selectedValue); // 👈 giữ nguyên string (gồm cả 'all')
  };
  const [rowData, setRowData] = useState<any[]>([]);
  const [shipKeySave, setShipKeySave] = useState("");
  const [shipCode, setShipCode] = useState("");
  const [shipYearSave, setShipYearSave] = useState("");
  const [shipVoySave, setShipVoySave] = useState("");
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const [cntrDetail, setCntrDetail] = useState("");
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  // Use the imported helper functions for item-specific validation
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        return {
          ...row,
          errorMessages: errorMessages,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  const [huongCamOptions] = useState([
    { value: "Gate In", label: "Gate In" },
    { value: "Discharging", label: "Discharging" },
    { value: "Shift Plug In", label: "Shift Plug In" },
    { value: "Stuffing Plug In", label: "Stuffing Plug In" },
    { value: "PTI Plugin", label: "PTI Plugin" },
  ]);

  const [huongRutOptions] = useState([
    { value: "Gate Out", label: "Gate Out" },
    { value: "Loading", label: "Loading" },
    { value: "Shift Plug Out", label: "Shift Plug Out" },
    { value: "Stuffing Plug Out", label: "Stuffing Plug Out" },
    { value: "PTI Plugout", label: "PTI Plugout" },
  ]);

  const fetchData = useCallback(
    async (
      shipKey: string,
      store: boolean,
      tinhTrang?: string,
      fromDate?: string,
      toDate?: string,
      cntrNo?: string,
      cntrClass?: string
    ) => {
      if (!shipKey) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const fromDateISO = fromDate
          ? dayjs(fromDate).toISOString()
          : undefined;
        const toDateISO = toDate ? dayjs(toDate).toISOString() : undefined;
        const res = await getRefeerOnOff(
          shipKey,
          store,
          tinhTrang,
          fromDateISO,
          toDateISO,
          cntrNo,
          cntrClass
        );
        const allData = res.data.data;
        setRowData(allData);
        setShipKeySave(shipKey);

        if (isActionRef.current !== "action") {
          if (allData.length <= 0) {
            showWarning(mes("nofind")); // Không tìm thấy
          } else {
            showSuccess(mes("successs")); // Tải dữ liệu thành công
          }
        }
      } catch (error: any) {
        showError(error.response.data);
      }
    },
    [mes]
  );

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const fieldName: any = event.colDef.field;
      const newValue = event.newValue;
      const itemId = getItemId(event.data);
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );

      setChangedValues((prevChangedValues) => {
        const existingIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );
        if (existingIndex !== -1) {
          const updated = [...prevChangedValues];
          updated[existingIndex] = {
            ...updated[existingIndex],
            data: {
              ...updated[existingIndex].data,
              [fieldName]: newValue,
            },
          };
          return updated;
        }
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      });

      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        let updated = { ...event.data, [fieldName]: newValue };
        // const changedFields: Record<string, any> = { [fieldName]: newValue };

        // Ràng buộc logic cho cắm/rút
        if (fieldName === "cCam") {
          const isCam = newValue === true;
          // 1) Tính các field phụ thuộc
          const change: Record<string, any> = {
            cCam: isCam,
            datePlugIn: isCam ? new Date().toISOString() : null,
            inTemp: isCam ? event.data.temperature : "",
            // clear toàn bộ phụ thuộc khi uncheck
            // chuongCam: isCam ? (updated.chuongCam ?? null) : null,
            // vắt luôn cRut về false nếu cam = true, và clear out–fields
            // cRut:    isCam ? false : updated.cRut,
            // datePlugOut: isCam ? null : null,
            // outTemp:     isCam ? ""   : ""
          };

          // 2) Cập nhật updated cho grid
          updated = { ...change };

          // 3) Đẩy đúng những field đã thay đổi vào changedValues
          setChangedValues((prev) => {
            const idx = prev.findIndex((item) => item.id === id);
            const entry =
              idx >= 0
                ? { id, data: { ...prev[idx].data, ...change } }
                : { id, data: change };

            const copy = [...prev];
            if (idx >= 0) copy[idx] = entry;
            else copy.push(entry);
            return copy;
          });
        }

        if (fieldName === "cRut") {
          const isRut = newValue === true;
          const newDatePlugOut = isRut ? new Date().toISOString() : null;
          const newOutTemp = isRut ? event.data.temperature : "";

          // 1) Cập nhật row trong grid
          updated = {
            ...updated,
            cRut: isRut,
            datePlugOut: newDatePlugOut,
            outTemp: newOutTemp,
            // cCam: false,
            chuongRut: isRut ? updated.chuongRut ?? null : null,
          };

          // 2) Đẩy luôn cả outTemp và datePlugOut vào changedValues
          setChangedValues((prev) => {
            const idx = prev.findIndex((item) => item.id === id);
            const change = {
              cRut: isRut,
              datePlugOut: newDatePlugOut,
              outTemp: newOutTemp,
            };
            if (idx !== -1) {
              const copy = [...prev];
              copy[idx] = {
                id,
                data: { ...copy[idx].data, ...change },
              };
              return copy;
            } else {
              return [...prev, { id, data: change }];
            }
          });
        }

        // Update grid data immediately
        event.node.setData(updated);
        gridRef.current?.api.refreshCells({
          force: true,
          rowNodes: [event.node],
        });

        // Kiểm tra ngày cắm < ngày rút < hạn điện
        if (
          updated.cCam &&
          updated.cRut &&
          updated.datePlugIn &&
          updated.datePlugOut &&
          new Date(updated.datePlugIn) >= new Date(updated.datePlugOut)
        ) {
          showError(t("inLessOut"));
          updated.datePlugOut = null;
          updated.cRut = false;
        }

        if (
          updated.cRut &&
          updated.datePlugOut &&
          updated.expPluginDate &&
          new Date(updated.datePlugOut) >= new Date(updated.expPluginDate)
        ) {
          showError(t("outLessExp"));
          updated.datePlugOut = null;
          updated.cRut = false;
        }

        // Kiểm tra isoSztp
        if (updated.isoSztp?.[2] !== "R") {
          updated.statusSave = "Kiểm tra loại container.";
          updated._statusWarning = true; // Đổi màu cảnh báo
        } else {
          updated.statusSave = "";
          updated._statusWarning = false;
        }

        // Kiểm tra cargoType
        if (!["DR", "RF", "RO"].includes(updated.cargoTypeCD)) {
          updated.statusSave = "Kiểm tra loại hàng.";
          updated._statusWarning = true; // Đổi màu cảnh báo
        } else if (!updated._statusWarning) {
          updated.statusSave = "";
        }

        updatedRows.push(updated);

        if (gridRef.current?.api && event.node) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }

        if (fieldName === "datePlugIn" || fieldName === "datePlugOut") {
          if (newValue instanceof Date) {
            updated[fieldName] = newValue.toISOString(); // Chuyển đổi sang chuỗi ISO
          } else {
            updated[fieldName] = newValue; // Giữ nguyên nếu đã là chuỗi
          }
        }

        return updatedRows;
      });

      // Hỏi lại nếu nhiệt độ cắm/rút hoặc Ventilation/Ventilation Unit trống
      if (
        (fieldName === "cCam" || fieldName === "cRut") &&
        (event.data.temperature == null ||
          event.data.vent == null ||
          event.data.ventUnit == null)
      ) {
        const confirm = window.confirm(t("confirmEmpty"));
        if (!confirm) {
          setEditedRows((prev) =>
            prev.filter((row) => getItemId(row) !== itemId)
          );
          return;
        }
      }

      // Fetch container detail when cntrNo is changed
      if (fieldName === "cntrNo" && newValue) {
        try {
          const res = await getRefeerOnOffDetail(shipKeySave, newValue);
          const detailData = res.data;

          if (detailData) {
            setRowData((prevData) =>
              prevData.map((row) =>
                row.id === id ? { ...row, ...detailData } : row
              )
            );
            setCntrDetail(detailData.code);
            setShipCode(detailData.shipCD);
            setShipYearSave(detailData.shipYear);
            setShipVoySave(detailData.shipVoy);
          } else {
            showWarning(t("noDataCont"));
          }
        } catch (error: any) {
          showError(t("errorGetDetailCont"), error);
        }
      }
    },
    [shipKeySave]
  );

  // Validate row data
  const validateRowData = useCallback(
    (data: dtoRfOnOffCommand): boolean => {
      let isValid = true;
      const itemId = getItemId(data); // Hoặc một hàm getItemId(data) nếu bạn có sẵn
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof dtoRfOnOffCommand;
        label: string;
      }> = [
        { field: "shipCD", label: t("shipNo") },
        { field: "shipYear", label: t("year") },
        { field: "shipVoy", label: t("trip") },
        { field: "cntrClass", label: t("direction") },
        { field: "cntrNo", label: t("containerNo") },
        { field: "dateIn", label: t("yardDate") },
        // { field: "chuongCam", label: t("plugDirection") },
        // { field: "inTemp", label: t("plugTem") },
        // { field: "datePlugIn", label: t("plugDate") },
        // { field: "dateOut", label: t("yardOutDate") },
        // { field: "datePlugOut", label: t("plugOutDate") },
      ];

      requiredFields.forEach(({ field, label }) => {
        if (
          !validateField(label, data[field], true, field, "string", itemId, mes)
        ) {
          isValid = false;
        }
      });

      // Kiểm tra logic ngày
      if (
        data.cCam &&
        data.cRut &&
        data.datePlugIn &&
        data.datePlugOut &&
        new Date(data.datePlugIn) >= new Date(data.datePlugOut)
      ) {
        isValid = false;
        errorMessages.push(t("inLessOut"));
      }

      if (
        data.cRut &&
        data.datePlugOut &&
        data.expPluginDate &&
        new Date(data.datePlugOut) >= new Date(data.expPluginDate)
      ) {
        isValid = false;
        errorMessages.push(t("outLessExp"));
      }

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          getItemId(row) === itemId
            ? {
                ...row,
                isError: !isValid,
                isSaved: isValid,
                errorMessages: errorMessages.join("\n"),
              }
            : row
        )
      );
      return isValid;
    },
    [t]
  );

  // Sử dụng hook để hỗ trợ dán dữ liệu
  usePasteHandler(
    () => rowData,
    (newData) => {
      setRowData(newData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        newData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => getItemId(editedItem) === getItemId(newItem)
          );

          if (existingIndex !== -1) {
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            updatedEditedRows.push(newItem);
          }
        });

        return updatedEditedRows;
      });
    },
    gridRef,
    (changes) => {
      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        changes.forEach((newChange) => {
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
  );

  useEffect(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [itemErrorsFromRedux]);

  useEffect(() => {
    store.dispatch(clearAllItemErrors());
    if (rowData.length > 0) {
      rowData.forEach((row) => {
        validateRowData(row);
      });
    }
  }, [t, mes]);

  // Effect to initialize client-side rendering
  useEffect(() => setIsClient(true), []);

  // Handle ship selection and update shipKey
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  // Handle form submission
  const onFinish = (values: FormValues) => {
    const shipKey = form.getFieldValue("shipKey");
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");

    fetchData(
      shipKey,
      isChecked,
      value === "all" ? undefined : value,
      fromDate,
      toDate,
      values.cntrNo,
      values.cntrClass
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "shipCD",
        headerName: t("shipNo"),
        editable: false,
        headerClass: "header-with-asterisk",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "shipCD", params);
        },
      },
      {
        field: "shipYear",
        headerName: t("year"),
        editable: false,
        headerClass: "header-with-asterisk",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "shipYear", params);
        },
      },
      {
        field: "shipVoy",
        headerName: t("trip"),
        editable: false,
        headerClass: "header-with-asterisk",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "shipVoy", params);
        },
      },
      {
        field: "cntrClass",
        headerName: t("direction"),
        editable: false,
        headerClass: "header-with-asterisk",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrClass", params);
        },
      },
      {
        field: "cntrNo",
        headerName: t("containerNo"),
        editable: true,
        cellEditorParams: { maxLength: 11 },
        headerClass: "header-with-asterisk",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrNo", params);
        },
      },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "localSztp", headerName: t("size"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      {
        field: "status",
        headerName: t("status"),
        editable: false,
        valueGetter: (params) => {
          console.log(params); // Kiểm tra giá trị của params
          const status = params.data.status;
          if (status === "F") return "FULL";
          if (status === "E") return "EMPTY";
          return status || ""; // Trả về giá trị mặc định nếu không phải "F" hoặc "E"
        },
      },
      { field: "yardLocation", headerName: t("yardPosition"), editable: false },
      { field: "shipLocation", headerName: t("shipPosition"), editable: false },
      { field: "temperature", headerName: t("setUpTem"), editable: false },
      { field: "vent", headerName: t("param"), editable: false },
      { field: "ventUnit", headerName: t("unit"), editable: false },
      {
        field: "dateIn",
        headerName: t("yardDate"),
        editable: false,
        headerClass: "header-with-asterisk",
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "dateIn", params);
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "cCam",
        headerName: t("plug"),
        editable: true,
        // editable: (params) => !params.data?.cRut, // Disable nếu đã chọn cRut
        cellEditor: "agCheckboxCellEditor",
        cellRenderer: "agCheckboxCellRenderer",
      },
      {
        field: "chuongCam",
        headerName: t("plugDirection"),
        editable: true,
        // headerClass: "header-with-asterisk",
        // cellStyle: (params) => {
        //   const itemId = params.data ? getItemId(params.data) : "";
        //   return itemErrorCellStyle(itemId, "chuongCam", params);
        // },
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: huongCamOptions,
        },
        valueFormatter: (params) => {
          const found = huongCamOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "inTemp",
        headerName: t("plugTem"),
        editable: true,
        // headerClass: "header-with-asterisk",
        // cellStyle: (params) => {
        //   const itemId = params.data ? getItemId(params.data) : "";
        //   return itemErrorCellStyle(itemId, "inTemp", params);
        // },
      },
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: true,
        // headerClass: "header-with-asterisk",
        // cellStyle: (params) => {
        //   const itemId = params.data ? getItemId(params.data) : "";
        //   return itemErrorCellStyle(itemId, "datePlugIn", params);
        // },
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss",
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "dateOut",
        headerName: t("yardOutDate"),
        editable: true,
        // headerClass: "header-with-asterisk",
        // cellStyle: (params) => {
        //   const itemId = params.data ? getItemId(params.data) : "";
        //   return itemErrorCellStyle(itemId, "dateOut", params);
        // },
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss",
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "cRut",
        headerName: t("plugOut"),
        editable: true,
        // editable: (params) => !params.data?.cCam, // Disable nếu đã chọn cCam
        cellEditor: "agCheckboxCellEditor",
        cellRenderer: "agCheckboxCellRenderer",
      },
      {
        field: "chuongRut",
        headerName: t("plugOutDirection"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: huongRutOptions,
        },
        valueFormatter: (params) => {
          const found = huongRutOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "outTemp",
        headerName: t("plugOutTem"),
        editable: true,
      },
      {
        field: "datePlugOut",
        headerName: t("plugOutDate"),
        editable: true,
        // headerClass: "header-with-asterisk",
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "expPluginDate",
        headerName: t("usageDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      { field: "note", headerName: t("note"), editable: true },
      { field: "cusCD", headerName: t("customer"), editable: false },
      {
        field: "paymentType",
        headerName: t("paymentMethod"),
        editable: true,
      },
      { field: "paymentChk", headerName: t("payment"), editable: false },
      { field: "draftInvNo", headerName: t("fareNote"), editable: false },
      { field: "statusSave", headerName: t("statusSave"), editable: false },
    ],
    [t, itemErrorCellStyle, huongCamOptions, huongRutOptions]
  );

  // Trạng thái lưu trữ các dòng đã thay đổi
  const onSave = async () => {
    if (editedRows.length === 0) {
      showInfo(mes("info.noChanges"));
      return;
    }

    const newRows = editedRows.filter((row) => row.isNew);
    const updatedRows = editedRows.filter((row) => row.id);

    const invalidRows = [...newRows, ...updatedRows].filter(
      (row) => !validateRowData(row)
    );
    if (invalidRows.length > 0) {
      setRowData((prev) =>
        prev.map((row) =>
          invalidRows.some((inv) => getItemId(inv) === getItemId(row))
            ? { ...row, isError: true, isSaved: false }
            : row
        )
      );
      const firstErrorIndex = rowData.findIndex(
        (row) => getItemId(row) === getItemId(invalidRows[0])
      );
      gridRef.current?.api.ensureIndexVisible(firstErrorIndex, "middle");
      return;
    }

    try {
      // Lưu dòng mới
      if (newRows.length > 0) {
        const payload: CreateRefeerOnOff = {
          shipKey: shipKeySave,
          shipCD: shipCode,
          shipYear: shipYearSave,
          shipVoy: shipVoySave,
          data: newRows.map((row) => ({
            unitKey: row.unitKey,
            cntrClass: row.cntrClass,
            cntrNo: row.cntrNo,
            oprCode: row.oprCD,
            localSztp: row.localSztp,
            isoSztp: row.isoSztp,
            status: row.status,
            yardLocation: row.yardLocation,
            shipLocation: row.shipLocation,
            temperature: row.temperature,
            vent: row.vent,
            ventUnit: row.ventUnit,
            dateIn: row.dateIn,
            cCam: row.cCam,
            chuongCam: row.chuongCam,
            inTemp: row.inTemp,
            datePlugIn: row.datePlugIn,
            dateOut: row.dateOut,
            cRut: row.cRut,
            chuongRut: row.chuongRut,
            outTemp: row.outTemp,
            datePlugOut: row.datePlugOut,
            cntrDetailCD: cntrDetail,
            note: row.cntrClass,
            paymentType: row.paymentType,
            paymentChk: row.paymentChk,
            fDate: row.cntrClass,
          })),
        };
        await addRFOO(payload);
        showSuccess(mes("success.rowsAdded", { count: newRows.length }));
      }

      // Lưu dòng đã cập nhật
      if (updatedRows.length > 0) {
        const formattedPayload = {
          data: changedValues.map((row: any) => ({
            rfOnOffId: row.id,
            dateOut: row.data.dateOut ?? null,
            datePlugOut: row.data.datePlugOut ?? null,
            ...row.data, // Spread other fields
          })),
        };
        await updateRFOO(formattedPayload); // Giờ truyền payload dạng object có "data"
        showSuccess(
          mes("success.customersUpdated", { count: changedValues.length })
        );
      }

      // Làm mới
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
      setChangedValues([]);
      fetchData(shipKeySave, isChecked, value === "all" ? undefined : value);
      store.dispatch(clearAllItemErrors());
    } catch (error: any) {
      showError(error);
    }
  };

  // Handle modal
  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const now = Date.now();

        const newRows: DataRefeerOnOff[] = [];

        for (let i = 0; i < count; i++) {
          const unitKey = `${now}_${i}`;

          const newRow: DataRefeerOnOff = {
            isNew: true,
            unitKey,
            id: null,
            cntrClass: "",
            cntrNo: "",
            oprCode: null,
            localSztp: null,
            isoSztp: null,
            status: null,
            yardLocation: "",
            shipLocation: "",
            temperature: null,
            vent: null,
            ventUnit: null,
            dateIn: new Date(),
            cCam: false,
            chuongCam: "",
            inTemp: "",
            datePlugIn: new Date(),
            dateOut: new Date(),
            cRut: false,
            chuongRut: "",
            outTemp: "",
            datePlugOut: new Date(),
            cntrDetailCD: cntrDetail,
            note: null,
            paymentType: null,
            paymentChk: false,
            fDate: null,
          };

          newRows.push(newRow);
        }

        // setRowData((prev) => [...newRows, ...prev]);
        setRowData((prev) => {
          const updatedData = [...newRows, ...prev];
          console.log("Updated Row Data:", updatedData);
          return updatedData;
        });
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, cntrDetail]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current?.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="plug-container__main">
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
            initialValues={{
              store: isChecked,
              tinhTrang: "all",
            }}
          >
            <div className="plug-container">
              <div className="plug-container__section1">
                <section className="first-left">
                  <Row className="row-gap-left">
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="shipKey">
                        <InputShip onSelectShip={handleSelectShip} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-gap" span={24}>
                      <Form.Item name="cntrClass">
                        <Cselect
                          label={t("cntrClass")}
                          style={{ width: "100%", height: "36px" }}
                          defaultValue={null}
                          options={[
                            { value: "*", label: "*" },
                            { value: 1, label: t("import") },
                            { value: 3, label: t("export") },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </section>
                <section className="first-right">
                  <Row className="row-gap-right">
                    <Col className="gutter-row" span={24}>
                      <Form.Item
                        name="filterDateRange"
                        style={{ width: "100%", height: "36px" }}
                      >
                        <CRangePicker
                          label={[t("fromDate"), t("toDate")]}
                          placeholder={["", ""]}
                          className="input-field"
                          disabled={isChecked ? true : false}
                          onChange={(dates) => {
                            if (dates && dates[0] && dates[1]) {
                              // Lấy giá trị fromDate và toDate dưới dạng ISO string
                              const fromDate = dates[0].toISOString();
                              const toDate = dates[1].toISOString();
                              // Cập nhật lại giá trị form với ngày đã chuyển đổi
                              form.setFieldsValue({
                                fromDate,
                                toDate,
                              });
                            }
                          }}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-gap" span={24}>
                      <Form.Item name="cntrNo">
                        <CInputLabel
                          label={t("containerNo")}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </section>
              </div>
              <div className="plug-container__section2">
                <div
                  style={{
                    display: "flex",
                    gap: "20px",
                    alignItems: "center",
                    border: "1px solid #d9d9d9",
                    paddingLeft: "12px",
                    borderRadius: "6px",
                  }}
                >
                  <h4 style={{ width: "20%" }}>{t("plugStatus")}</h4>
                  <Row gutter={12} style={{ width: "80%" }}>
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="tinhTrang">
                        <Radio.Group
                          onChange={onChangeRadio}
                          value={value}
                          className="rows-gap"
                        >
                          <CRadio value="all">{t("all")}</CRadio>
                          <CRadio value="not_plugin">{t("unPlugged")}</CRadio>
                          <CRadio value="not_completed">
                            {t("notUnplugged")}
                          </CRadio>
                          <CRadio value="completed">{t("notPluggedIn")}</CRadio>
                        </Radio.Group>
                      </Form.Item>
                    </Col>
                  </Row>
                </div>

                <Row
                  gutter={12}
                  style={{
                    marginTop: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Col className="gutter-row" span={17}>
                    <Form.Item name="store" valuePropName="checked">
                      <CcheckBox onChange={onChange}>{t("getList")}</CcheckBox>
                    </Form.Item>
                  </Col>
                  <Col
                    className="gutter-row"
                    span={5}
                    style={{ height: "36px" }}
                  >
                    <Button
                      htmlType="submit"
                      className="query-button"
                      icon={<AiOutlineLoading3Quarters />}
                      style={{
                        width: "100%",
                        padding: "17px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        height: "36px",
                      }}
                    >
                      {t("query")}
                    </Button>
                  </Col>
                </Row>
              </div>
            </div>
          </Form>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onSave: onSave,
                onDelete: () => {},
                showAddRowsModal: true,
                modalInitialCount: 1,
                // buttonProps: buttonProps,
                onModalOk: handleModalOk,
              }}
            />
          </>
        }
      />
    </div>
  );
}

export default PlugUnPlugReeferContainer;
