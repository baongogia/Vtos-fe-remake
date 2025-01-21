/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, message, Col, Row, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import dayjs from "dayjs";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import { dtoBerthRegister } from "@/model/berth/ke_hoach/berthRegister";
import {
  getBerthCD,
  getBitCD,
  getLane,
  getOPRMain,
  getTeminal,
  getVesseDetail,
  getVesselName,
} from "@/services/selectTableApi";
import { ISelectCellEditorParams } from "ag-grid-community";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { toast } from "react-toastify";
import { addBerthRegister } from "@/services/berth/api";
import "@/app/globals.css";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { validateField } from "@/utils/client/validateTable/validateField ";

const BerthRegister: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("BerthRegister"); // Use translations for ContainerStatus

  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoBerthRegister[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<any[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const [rowSelected, setRowSelected] = useState<number>(0);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [terminalOptions, setTerminalOptions] = useState<string[]>([]);
  const [serviceOptions, setServiceOptions] = useState<string[]>([]);
  const [shipCDOptions, setShipCDOptions] = useState<string[]>([]);
  const [bitCDData, setBitCDData] = useState<any[]>([]);
  const [shipNameOptions, setShipNameOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [berthCDOptions, setBerthCDOptions] = useState<string[]>([]);
  const [bitCDOptions, setBitCDOptions] = useState<string[]>([]);
  const [selectedBitCD, setSelectedBitCDBitCD] = useState<string>(""); // Lưu giá trị bitCD
  const [chooseYear, setChooseYear] = useState<string>(dayjs().format("YYYY")); // Lưu trữ năm được chọn
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);
  const fetchAllOptions = useCallback(async () => {
    try {
      const shipCd = await getVesselName();
      const shipCds = shipCd.data.map((item: any) => item.shipCD);
      // Ensure the special item is always included
      const enhancedShipCd = ["", ...shipCds];
      setShipCDOptions(enhancedShipCd);

      const shipName = await getVesselName();
      const shipNames = shipName.data.map((item: any) => ({
        label: item.shipName, // Hiển thị tên
        value: item.shipCD, // Lưu mã
      }));
      const enhancedShipNames = [{ value: null, lable: "" }, ...shipNames];
      setShipNameOptions(enhancedShipNames);

      const oprCd = await getOPRMain("opr");
      const options = oprCd.data.data.map((item: any) => item.cusCD);
      // Ensure the special item is always included
      const enhancedOptions = ["", ...options];
      setOprOptions(enhancedOptions);

      const berthCD = await getBerthCD();
      const berthCDs = berthCD.data.data.map((item: any) => item.berthCD);
      // Ensure the special item is always included
      const enhancedBerthCDs = ["", ...berthCDs];
      setBerthCDOptions(enhancedBerthCDs);

      const bitCD = await getBitCD(selectedBitCD);
      setBitCDData(bitCD.data.data);
      const bitCDs = bitCD.data.data.map((item: any) => item.bittCD);
      // Ensure the special item is always included
      const enhancedBitCDs = ["", ...bitCDs];
      setBitCDOptions(enhancedBitCDs);

      const service = await getLane();
      const services = service.data.data.map((item: any) => item.laneCD);

      // Ensure the special item is always included
      const enhancedServices = ["", ...services];
      setServiceOptions(enhancedServices);

      const terminal = await getTeminal();
      const terminals = terminal.data.data.map((item: any) => item.gnrlCode);
      // Ensure the special item is always included
      const enhancedTerminal = ["", ...terminals];
      setTerminalOptions(enhancedTerminal);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [selectedBitCD]);

  useEffect(() => {
    fetchAllOptions();
  }, [fetchAllOptions]);

  const validateRowData = useCallback(
    (data: dtoBerthRegister): boolean => {
      const currentStatus = rowStatus.get(data.shipCD || "") || {
        isSaved: false,
        isError: false,
      };

      // Skip validation if the row is already saved
      if (currentStatus.isSaved) {
        return true;
      }

      let isValid = true;
      const newErrors: string[] = [];

      // Apply validation checks
      if (!validateField(t("shipCode"), data.shipCD, true)) {
        newErrors.push("shipCD");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("operator"), data.oprCD, true)) {
        newErrors.push("oprCD");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("dockCode"), data.berthNo, true)) {
        newErrors.push("berthNo");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("serviceIn"), data.laneCD, true)) {
        newErrors.push("laneCD");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("ImVou"), data.imVoy, true)) {
        newErrors.push("imVoy");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField(t("ExVoy"), data.exVoy, true)) {
        newErrors.push("exVoy");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField("ETA", data.eta, true)) {
        newErrors.push("eta");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField("ETB", data.etb, true)) {
        newErrors.push("etb");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField("ETW", data.etw, true)) {
        newErrors.push("etw");
        isValid = false;
      }
      // Apply validation checks
      if (!validateField("ETD", data.etd, true)) {
        newErrors.push("etd");
        isValid = false;
      }

      setValidationErrors(newErrors);

      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.shipCD || "", {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.shipCD === data.shipCD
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "shipCD",
        headerName:
          t("shipCode") + (validationErrors.includes("shipCD") ? " ⚠️" : ""),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: shipCDOptions,
          valueChanged: true,
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        } as ISelectCellEditorParams,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("shipCD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "shipName",
        headerName: t("shipName"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: shipNameOptions,
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        valueFormatter: (params) => {
          const found = shipNameOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("voyage"), editable: true },
      {
        field: "oprCD",
        headerName:
          t("operator") + (validationErrors.includes("oprCD") ? " ⚠️" : ""),
        editable: false,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("oprCD")
            ? { border: "1px solid orange" }
            : null,
      },
      { field: "callNo", headerName: t("callOn"), editable: true },
      {
        field: "berthNo",
        headerName:
          t("dockCode") + (validationErrors.includes("berthNo") ? " ⚠️" : ""),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: berthCDOptions,
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("berthNo")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "bittCD",
        headerName: t("bittCode"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: berthCDOptions ? bitCDOptions : "",
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      {
        field: "alongSide",
        headerName: t("alongSide"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: ["", "P", "S"],
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      { field: "fromPos", headerName: t("fromPOS"), editable: true },
      {
        field: "laneCD",
        headerName:
          t("serviceIn") + (validationErrors.includes("laneCD") ? " ⚠️" : ""),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: serviceOptions,
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        } as ISelectCellEditorParams,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("laneCD")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "outLane",
        headerName: t("serviceOut"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: serviceOptions,
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        } as ISelectCellEditorParams,
      },
      {
        field: "imVoy",
        headerName:
          t("ImVou") + (validationErrors.includes("imVoy") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("imVoy")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "exVoy",
        headerName:
          t("ExVoy") + (validationErrors.includes("exVoy") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("exVoy")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "eta",
        headerName: "ETA" + (validationErrors.includes("eta") ? " ⚠️" : ""),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("eta")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "etb",
        headerName: "ETB" + (validationErrors.includes("etb") ? " ⚠️" : ""),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("etb")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "etw",
        headerName: "ETW" + (validationErrors.includes("etw") ? " ⚠️" : ""),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("etw")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "etd",
        headerName: "ETD" + (validationErrors.includes("etd") ? " ⚠️" : ""),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        cellEditorParams: {
          // Cung cấp các tùy chọn cho cellEditor như định dạng hiển thị
          format: "DD/MM/YYYY HH:mm:ss", // Định dạng ngày và giờ
        },
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("etd")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "terminalCD",
        headerName: t("deliveryPort"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: terminalOptions,
        },
      },
      { field: "remark", headerName: t("note"), editable: true },
    ],
    [
      t,
      serviceOptions,
      terminalOptions,
      oprOptions,
      shipCDOptions,
      shipNameOptions,
      berthCDOptions,
      bitCDOptions,
      validationErrors,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const fieldName: any = event.colDef.field;
      const newValue = event.newValue;
      if (fieldName === "berthNo") {
        try {
          const response = await getBitCD(newValue);
          const bitCDs = response.data.data.map((item: any) => item.bittCD);
          if (!bitCDs.length) {
            event.node.setDataValue("bittCD", "");
          } else {
            setBitCDOptions(bitCDs);
          }
        } catch (error) {
          console.error("Error fetching bitCD:", error);
        }
      }
      if (
        event.colDef.cellEditor === SearchableSelectCellEditor &&
        newValue !== undefined
      ) {
        // Thoát chế độ chỉnh sửa ngay lập tức khi giá trị được chọn
        gridRef.current?.api.stopEditing();
      }
      try {
        if (fieldName === "shipCD") {
          const res = await getVesseDetail(newValue, event.data.shipYear);
          setRowData((prev) =>
            prev.map((row) =>
              row.shipCD === event.data.shipCD
                ? {
                    ...row,
                    shipName: newValue, // Update shipName based on response
                    shipVoy: (Number(res.data.shipVoy) + 1).toString(),
                    oprCD: res.data.oprCD,
                    id: res.data.id,
                  }
                : row
            )
          );
        }

        if (fieldName === "shipName") {
          if (newValue) {
            const res = await getVesseDetail(
              newValue ? newValue : event.data.shipCD,
              chooseYear
            );
            setRowData((prev) =>
              prev.map((row) =>
                row.shipCD === event.data.shipCD
                  ? {
                      ...row,
                      shipCD: res.data.shipCD,
                      shipName: newValue,
                      shipVoy: (Number(res.data.shipVoy) + 1).toString(),
                      oprCD: res.data.oprCD,
                      id: res.data.id,
                    }
                  : row
              )
            );
          }
        }
        // if (fieldName === "oprCD") {
        //   setRowData((prev) =>
        //     prev.map((row) =>
        //       row.shipCD === event.data.shipCD
        //         ? {
        //           ...row,
        //           oprCD: newValue !== "" ? newValue : event.oldValue,
        //         }
        //         : row
        //     )
        //   );
        // }

        if (fieldName === "berthNo") {
          setSelectedBitCDBitCD(newValue); // Store the selected berth code
        }

        if (fieldName === "bittCD") {
          const target = bitCDData.find((item) => item.bittCD === newValue);
          setRowData((prev) =>
            prev.map((row) =>
              row.shipCD === event.data.shipCD
                ? {
                    ...row,
                    fromPos: target ? target.fromPos : "", // Ensure target exists
                  }
                : row
            )
          );
        }

        setEditedRows((prev) => {
          const existingRow = prev.find(
            (row) => row.shipCD === event.data.shipCD
          );
          if (existingRow) {
            return prev.map((row) =>
              row.shipCD === event.data.shipCD ? { ...event.data } : row
            );
          }
          return [...prev, { ...event.data }];
        });
      } catch (error) {
        console.error("Error while fetching vessel details:", error);
        // message.error(mes("error.fetchVesselDetails")); // Error message for API failure
      }
    },
    [chooseYear, bitCDData]
  );

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: any[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipCD: "",
          shipName: "",
          shipYear: chooseYear,
          shipVoy: "",
          oprCD: "",
          callNo: "",
          berthNo: "",
          bittCD: "",
          alongside: "",
          fromPos: "",
          laneCD: "",
          outLane: "",
          imVoy: "",
          exVoy: "",
          eta: "",
          etb: "", // ISO 8601 date o""
          etw: "",
          etd: "",
          terminalCD: "",
          remark: "",
          isNew: true, // Đánh dấu là dòng mới
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ` + mes("success.enterValidRowsCount"));
    } else {
      message.error(mes("error.enterValidRowsCount"));
    }
  }, [newRowsCount, chooseYear, mes]);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    const newRows = rowData.filter((row) => row.isNew); // Lấy các dòng mới

    try {
      const invalidRows = editedRows.filter((row) => !validateRowData(row));

      if (invalidRows.length > 0) {
        // toast.error(mes("error.invalidData"));
        // Đánh dấu lỗi cho các dòng không hợp lệ
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            invalidRows.some((invalidRow) => invalidRow.shipCD === row.shipCD)
              ? { ...row, isError: true, isSaved: false }
              : row
          )
        );
        return; // Dừng lại nếu có lỗi
      }
      if (validationErrors.length > 0) {
        console.log(validationErrors);
        toast.warning(`Sữa lỗi ${validationErrors} trước khi lưu`);
        return;
      }

      if (newRows.length > 0) {
        await Promise.all(
          newRows.map(async (row) => {
            const filteredRow = { ...row }; // Tạo bản sao
            delete filteredRow.isNew; // Xóa thuộc tính isNew
            await addBerthRegister(filteredRow); // API thêm mới
          })
        );
        toast.success(mes("success.addedRows", { count: newRows.length }));
      }

      // Làm mới dữ liệu sau khi lưu
      setRowData((prevRowData) =>
        prevRowData.map((row) => ({
          ...row,
          isNew: false, // Xóa trạng thái isNew sau khi lưu
        }))
      );

      // fetchDataCus(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      toast.error(mes("error.saveChanges", { error: error.message }));
    }
  }, [rowData, mes, form, validateRowData, validationErrors]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(mes("success.rowsDeleted"));
    } else {
      message.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="berthRegister-area">
      <Modal
        title="Thêm dòng mới"
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          onChange={(e: any) => {
            // Cho phép người dùng nhập bất kỳ giá trị nào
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
            <Form form={form} initialValues={{ year: dayjs() }} className="">
              <Row gutter={24}>
                <Col className="gutter-row" span={12}>
                  <Form.Item name="month">
                    <Cselect
                      label={t("monthChoose")}
                      style={{ width: "100%", height: "36px" }}
                      showSearch
                      options={[
                        { value: 1, label: t("month1") },
                        { value: 2, label: t("month2") },
                        { value: 3, label: t("month3") },
                        { value: 4, label: t("month4") },
                        { value: 5, label: t("month5") },
                        { value: 6, label: t("month6") },
                        { value: 7, label: t("month7") },
                        { value: 8, label: t("month8") },
                        { value: 9, label: t("month9") },
                        { value: 10, label: t("month10") },
                        { value: 11, label: t("month11") },
                        { value: 12, label: t("month12") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={12}>
                  <Form.Item name="year">
                    <CdatePicker
                      label={t("yearChoose")}
                      picker="year"
                      placeholder=""
                      style={{ width: "100%", height: "36px" }}
                      onChange={(date) =>
                        setChooseYear(date?.format("YYYY") || "")
                      }
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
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
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={13}
            />
          </>
        }
      />
    </div>
  );
};

export default BerthRegister;
