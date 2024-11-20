/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import {
  getCargoType,
  getDeliveryMethod,
  getMethodDelivery,
  getTransit,
} from "@/services/ca/api";
import {
  addListContainerExport,
  deleteListContainerExport,
  getListContainerExport2,
  getListContainerExportParams,
  updateListContainerExport,
} from "@/services/om/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, InputNumber, Modal, Radio, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { toast } from "react-toastify";

interface TemporaryLoadListProps {
  shipKey: string;
  activeTabKey: string;
}
const TemporaryLoadList: React.FC<TemporaryLoadListProps> = ({
  shipKey,
  activeTabKey,
}) => {
  console.log(activeTabKey);
  const t = useTranslations("TemporaryLoadList");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoMnfLd[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [data] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [totalContainers, setTotalContainers] = useState(0);
  const [totalWeight, setTotalWeight] = useState(0);
  const [methodOptions, setMethodOptions] = useState<string[]>([]);
  const [contCount, setContCount] = useState({
    "20E": 0,
    "20F": 0,
    "40E": 0,
    "40F": 0,
    "45E": 0,
    "45F": 0,
  });
  const [cargoType, setCargoType] = useState<string[]>([]);
  const [transitOptions, setTransitOptions] = useState<string[]>([]);
  const [modeOptions, setModeOptions] = useState<string[]>([]);

  const fetchAllOptions = useCallback(async () => {
    try {
      const deliRes = await getDeliveryMethod();
      setMethodOptions(deliRes.data.data.map((item: any) => item.dMethodCD));
      const cargoRes = await getCargoType();
      setCargoType(cargoRes.data.data.map((item: any) => item.code));
      const methodRes = await getMethodDelivery();
      setModeOptions(methodRes.data.data.map((item: any) => item.cjModeCD));
      const transitRes = await getTransit();
      setTransitOptions(
        transitRes.data.data.map((item: any) => item.transitCD)
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  // Search function
  const fetchDataCus = useCallback(
    async (searchText = "") => {
      try {
        const res = await getListContainerExport2();
        const allData = res.data.data; // Retrieve all data
        const filteredByShipKey = shipKey
          ? allData.filter((item: dtoMnfLd) => item.shipKey === shipKey)
          : [];
        const filteredData = searchText
          ? filteredByShipKey.filter(
              (item: dtoMnfLd) =>
                item?.cntrNo &&
                item.cntrNo.toLowerCase().includes(searchText.toLowerCase())
            )
          : filteredByShipKey;
        setrowDataTemp(allData);
        setRowData(filteredData);
        fetchAllOptions();
      } catch (error: any) {
        toast.error(error.response.data);
      }
    },
    [shipKey, fetchAllOptions]
  );

  const handleQuery = async () => {
    try {
      // Validate the form fields to get user input
      const values = await form.validateFields();
      const contType = values.contType;
      const contSize = values.contSize;
      const statusSelected = values.statusSelected;
      const cjMode = values.cjMode;
      const searchFilter = Object.keys(values)
        .filter(
          (key) =>
            values[key] !== undefined &&
            values[key] !== null &&
            values[key] !== "" &&
            key !== "statusSelected" &&
            key !== "contSize" &&
            key !== "cjMode"
        )
        .map((key) => ({
          key,
          type: FilterOperationType.IContains,
          value: values[key],
        }));
      const res = await getListContainerExportParams(
        searchFilter,
        contType,
        contSize,
        statusSelected,
        cjMode
      );
      const fetchedData = res.data.data;
      setTotalContainers(fetchedData.length);
      const totalWeightSum = fetchedData.reduce(
        (sum: number, item: any) => sum + (parseFloat(item.cmdWeight) || 0),
        0
      );
      setTotalWeight(totalWeightSum);
      if (fetchedData.some((item: dtoMnfLd) => item.shipKey === shipKey)) {
        const filteredData = fetchedData.filter(
          (item: dtoMnfLd) => item.shipKey === shipKey
        );
        setrowDataTemp(filteredData);
        setRowData(filteredData);
        const newCount = {
          "20E": 0,
          "20F": 0,
          "40E": 0,
          "40F": 0,
          "45E": 0,
          "45F": 0,
        };

        filteredData.forEach((item: any) => {
          const isoSizeType = item.isoSZTP;
          const status = item.status;
          if (isoSizeType === "20" && status === "F") {
            newCount["20F"] += 1;
          } else if (isoSizeType === "20" && status === "E") {
            newCount["20E"] += 1;
          } else if (isoSizeType === "40" && status === "F") {
            newCount["40F"] += 1;
          } else if (isoSizeType === "40" && status === "E") {
            newCount["40E"] += 1;
          } else if (isoSizeType.startsWith("45") && status === "F") {
            newCount["45F"] += 1;
          } else if (isoSizeType.startsWith("45") && status === "E") {
            newCount["45E"] += 1;
          }
        });
        setContCount(newCount);
      } else {
        console.log("No data matches the current shipKey in localStorage.");
        setRowData([]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  useEffect(() => {
    fetchDataCus(searchTerm);
  }, [searchTerm]);

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      // Retrieve or set default status
      const currentStatus = rowStatus.get(data.cntrNo) || {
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
      if (!validateField(t("containerNumber"), data.cntrNo, true)) {
        newErrors.push("cntrNo");
        isValid = false;
      }
      if (!validateField(t("deliveryMethod"), data.dMethodCD, true)) {
        newErrors.push("dMethodCD");
        isValid = false;
      }
      if (!validateField(t("solution"), data.cjModeCD, true)) {
        newErrors.push("cjModeCD");
        isValid = false;
      }
      if (!validateField(t("domesticForeign"), data.isLocal, true)) {
        newErrors.push("isLocal");
        isValid = false;
      }
      if (!validateField(t("deliveryPort"), data.terminalCD, true)) {
        newErrors.push("terminalCD");
        isValid = false;
      }
      if (!validateField(t("transshipmentPort"), data.transistCD, true)) {
        newErrors.push("transistCD");
        isValid = false;
      }

      setValidationErrors(newErrors);

      // Update rowStatus with the current validation outcome
      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Update rowData with validation result
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          row.cntrNo === data.cntrNo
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

  //track value changes
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedRows((prev) => {
        const updatedRows = prev.filter(
          (row) => row.cntrNo !== event.data.cntrNo
        );
        updatedRows.push(event.data);

        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.cntrNo);
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData]
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "cntrNo",
      },
      {
        headerName:
          t("operator") + (validationErrors.includes("oprCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "oprCD",
      },
      {
        headerName:
          t("bookingNumber") +
          (validationErrors.includes("bookNo") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "bookNo",
      },
      {
        headerName:
          t("size") + (validationErrors.includes("localSZPT") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "localSZPT",
      },
      {
        headerName:
          t("isoSize") + (validationErrors.includes("isoSZTP") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "isoSZTP",
      },
      {
        headerName:
          t("feType") + (validationErrors.includes("status") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "status",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: data.map((item) => item.code), // Sử dụng code để lưu trữ
        },
        valueFormatter: (params) => {
          const found = data.find((item) => item.code === params.value);
          return found ? found.value : params.value; // Hiển thị value tương ứng
        },
      },
      {
        headerName:
          t("loadingPort") +
          (validationErrors.includes("cCangXD") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "cCangXD",
      },
      {
        headerName:
          t("dischargePort") + (validationErrors.includes("pod") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "pod",
      },
      {
        headerName:
          t("destinationPort") +
          (validationErrors.includes("fpod") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "fpod",
      },
      {
        headerName:
          t("cargoWeight") +
          (validationErrors.includes("cmdWeight") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "cmdWeight",
      },
      {
        headerName: t("vgm") + (validationErrors.includes("vgm") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "vgm",
      },
      {
        headerName:
          t("temperature") +
          (validationErrors.includes("temperature") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "temperature",
      },
      {
        headerName:
          t("vent") + (validationErrors.includes("vent") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "vent",
      },
      {
        headerName:
          t("ventUnit") + (validationErrors.includes("ventUnit") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "ventUnit",
      },
      {
        headerName:
          t("sealNumber") + (validationErrors.includes("sealNo") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "sealNo",
      },
      {
        headerName:
          t("sealNumber2") +
          (validationErrors.includes("sealNo2") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "sealNo2",
      },
      {
        headerName:
          t("solution") + (validationErrors.includes("cjModeCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "cjModeCD",
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: modeOptions,
        },
      },
      {
        headerName:
          t("deliveryMethod") +
          (validationErrors.includes("dMethodCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "dMethodCD",
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: methodOptions,
        },
      },
      {
        headerName:
          t("shipper") + (validationErrors.includes("cusCD") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "cusCD",
      },
      {
        headerName:
          t("cargoType") +
          (validationErrors.includes("cargoTypeCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoType,
        },
      },
      { headerName: t("cargoClass"), field: "class" },
      {
        headerName:
          t("unno") + (validationErrors.includes("unno") ? " ⚠️" : ""),
        // editable: (params) => !params.data.cjModeCD,
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "unno",
      },
      {
        headerName: t("goodsDescription"),
        field: "dgCD",
        editable: true,
      },
      {
        headerName:
          t("containerClass") +
          (validationErrors.includes("cntrClass") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "classMode.className",
        headerClass: "header-with-asterisk",
      },
      {
        headerName:
          t("domesticForeign") +
          (validationErrors.includes("cntrClass") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "isLocal",
        headerClass: "header-with-asterisk",
      },
      { headerName: t("notes"), field: "note", editable: true },
      { headerName: t("oogTop"), field: "oogTop", editable: true },
      { headerName: t("oogLeft"), field: "oogLeft", editable: true },
      { headerName: t("oogRight"), field: "oogRight", editable: true },
      { headerName: t("oogBack"), field: "oogBack", editable: true },
      { headerName: t("oogFront"), field: "oogFront", editable: true },
      {
        headerName: t("handlingInstructions"),
        field: "hInsCD",
        editable: true,
      },
      { headerName: t("team"), field: "staffCD", editable: true },
      {
        headerName:
          t("transshipmentPort") +
          (validationErrors.includes("transistCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        field: "transistCD",
        headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: transitOptions,
        },
      },
      {
        headerName:
          t("deliveryPort") +
          (validationErrors.includes("terminalCD") ? " ⚠️" : ""),
        editable: true,
        cellStyle: (params) => {
          // Check if the current cusID is in the duplicateCusIDs array and apply red border if so
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        field: "terminalCD",
        headerClass: "header-with-asterisk",
      },
    ],
    [
      t,
      duplicateCusIDs,
      validationErrors,
      methodOptions,
      modeOptions,
      transitOptions,
      cargoType,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  //handle Save
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      // Remove duplicates by cusID within editedRows (keep the latest entry)
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.cntrNo === row.cntrNo);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoMnfLd[]);

      // Check if there are any duplicate cusID entries compared to rowDataTemp
      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cntrNo === row.cntrNo && existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.cntrNo }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }
      const updatedRowIds = new Set<string>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.cntrNo === row.cntrNo)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.cntrNo === row.cntrNo
        );
        if (isUpdated && !updatedRowIds.has(row.cntrNo)) {
          updatedRowIds.add(row.cntrNo);
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
          toast.error(mes("error.invalidData"));

          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some((invalidRow) => invalidRow.cntrNo === row.cntrNo)
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }

        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row) => {
              // Filter out empty or undefined values from the row
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(
                  ([, value]) => value !== undefined && value !== ""
                )
              ) as dtoMnfLd;

              await addListContainerExport(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newRows.length })
          );
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            updatedRows.map(async (row: any) => {
              // Define `row` with the required fields for update
              const updatedRow: dtoMnfLd = {
                ...row,
                code: row.code,
                shipKey: row.shipKey,
                cntrNo: row.cntrNo,
                oprCD: row.oprCD || null,
                bookNo: row.bookNo || null,
                localSZPT: row.localSZPT || null,
                isoSZTP: row.isoSZTP || null,
                status: row.status || null,
                cCangXD: row.cCangXD || null,
                pod: row.pod || null,
                fpod: row.fpod || null,
                cmdWeight: row.cmdWeight || null,
                vgm: row.vgm || null,
                temperature: row.temperature || null,
                vent: row.vent || null,
                ventUnit: row.ventUnit || null,
                sealNo: row.sealNo || null,
                sealNo2: row.sealNo2 || null,
                cjModeCD: row.cjModeCD || null,
                dMethodCD: row.dMethodCD || null,
                cusCD: row.cusCD || null,
                cargoTypeCD: row.cargoTypeCD || null,
                class: row.class || null,
                unno: row.unno || null,
                cntrClass: 1 || null,
                hInsCD: row.hInsCD || null,
                isLocal: row.isLocal || null,
                note: row.note || null,
                oogTop: row.oogTop || null,
                oogLeft: row.oogLeft || null,
                oogRight: row.oogRight || null,
                oogBack: row.oogBack || null,
                oogFront: row.oogFront || null,
                staffCD: row.staffCD || null,
                transistCD: row.transistCD || null,
                terminalCD: row.terminalCD || null,
              };
              await updateListContainerExport(row.id, updatedRow);
            })
          );
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Sau khi lưu thành công, đặt lại cờ cho các dòng
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.cntrNo === row.cntrNo)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedRows([]);
        setDuplicateCusIDs([]);
        fetchDataCus();
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        toast.error(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      toast.info(mes("info.noChanges"));
    }
  }, [editedRows, rowDataTemp, validateRowData, mes, fetchDataCus]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const existingCodes = new Set(rowData.map((row) => row.code));
      const newRows: dtoMnfLd[] = [];
      let currentCode = 9;
      for (let i = 0; i < newRowsCount; i++) {
        while (existingCodes.has(currentCode)) {
          currentCode++;
        }
        newRows.push({
          code: currentCode,
          shipKey: shipKey,
          quantity: 0,
          blNo: "",
          cntrNo: "",
          oprCD: "",
          localSZPT: "",
          isoSZTP: "",
          status: "",
          cWeight: 0,
          vgm: false,
          cmdWeight: 0,
          sealNo: "",
          sealNo2: "",
          cCangXD: "",
          pod: "",
          fpod: "",
          cjModeCD: "",
          dMethodCD: "",
          cusCD: "",
          cargoTypeCD: "",
          cmdCD: "",
          class: "",
          unno: "",
          temperature: "",
          vent: 0,
          ventUnit: "",
          cntrClass: "",
          isLocal: "",
          note: "",
          oogTop: "",
          oogLeft: "",
          oogRight: "",
          oogBack: "",
          oogFront: "",
          term: "",
          sttMnf: "",
          transistCD: "",
          terminalCD: "",
          hInsCD: "",
        });
      }
      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, rowData]);

  // Xử lý khi nhấn Cancel trên Modal

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        for (const data of selectedData) {
          await deleteListContainerExport(data.id); // Xóa từng khách hàng dựa trên cusID
        }
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.cntrNo === row.cntrNo)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchDataCus();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes, fetchDataCus]);

  if (!isClient) {
    return null;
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
      <LayoutContent
        layoutType={4}
        content1={
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-30px",
              }}
              className=""
            >
              {/* Select */}
              <Form form={form}>
                <div style={{ marginBottom: "-12px" }} className="">
                  {/* Select */}
                  <Row
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      height: "65px",
                    }}
                    gutter={12}
                  >
                    <Col className="gutter-row" span={5}>
                      <Form.Item
                        name="statusSelected"
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <Cselect
                          label={t("status")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          options={[
                            { value: "1", label: t("all") },
                            { value: "2", label: t("inYard") },
                            { value: "3", label: t("notReturn") },
                            { value: "4", label: t("notRegister") },
                            { value: "5", label: t("exported") },
                          ]}
                        />
                      </Form.Item>
                    </Col>

                    <Col
                      style={{
                        width: "100%",
                        height: "36px",
                        marginTop: "16.5px",
                      }}
                      className="gutter-row"
                      span={5}
                    >
                      <Form.Item name="cntrNo">
                        <CInputLabel
                          label={t("containernumber")}
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                        />
                      </Form.Item>
                    </Col>

                    <Col className="gutter-row" span={5}>
                      <Form.Item
                        name="pod"
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <CPodSelect
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          label={t("dischargePort")}
                        />
                      </Form.Item>
                    </Col>

                    <Col className="gutter-row" span={4}>
                      <Form.Item
                        name="cargoTypeCD"
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <CcargoTypeSelect
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          label={t("protype")}
                        />
                      </Form.Item>
                    </Col>

                    <Col className="gutter-row" span={5}>
                      <Form.Item
                        name="oprCD"
                        style={{
                          marginTop: "16.5px",
                        }}
                      >
                        <CoperatorSelect
                          isOpr
                          style={{
                            width: "100%",
                            height: "36px",
                          }}
                          label={t("operator")}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  {/* Radio checkbox */}
                  <Row
                    // style={{
                    //   display: "flex",
                    //   justifyContent: "space-between",
                    // }}
                    gutter={12}
                  >
                    {[
                      {
                        span: 5,
                        title: t("size"),
                        name: "contSize",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "20", label: "20" },
                          { value: "40", label: "40" },
                          { value: "45", label: "45" },
                        ],
                      },
                      {
                        span: 6,
                        title: t("method"),
                        name: "cjMode",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "XTAU", label: t("exportport") },
                          {
                            value: "XGTH",
                            label: t("exportstraight"),
                          },
                        ],
                      },
                      {
                        span: 5,
                        title: t("domesticForeign"),
                        name: "isLocal",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "L", label: t("domestic") },
                          { value: "F", label: t("foreign") },
                        ],
                      },
                      {
                        span: 5,
                        title: t("full/empty"),
                        name: "status",
                        options: [
                          { defaultValue: null, label: "*" },
                          { value: "F", label: "F" },
                          { value: "E", label: "E" },
                        ],
                      },
                      // {
                      //   span: 5,
                      //   title: t("direction"),
                      //   name: "classMode.className",
                      //   options: [
                      //     { defaultValue: "all", label: "*" },
                      //     { value: "NHẬP", label: t("import") },
                      //     { value: "XUẤT", label: t("export") },
                      //   ],
                      // },
                    ].map((item, index) => (
                      <Col key={index} className="gutter-row" span={item.span}>
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "10px",
                            height: "70%",
                            borderRadius: "4px",
                          }}
                        >
                          <h4>{item.title}</h4>
                          <Form.Item name={item.name}>
                            <Radio.Group
                              style={{ display: "flex", gap: "12px" }}
                            >
                              {item.options.map((option, idx) => (
                                <Radio key={idx} value={option.value}>
                                  {option.label}
                                </Radio>
                              ))}
                            </Radio.Group>
                          </Form.Item>
                        </div>
                      </Col>
                    ))}
                    <Col className="gutter-row" span={3}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          marginBottom: "12px",
                          marginTop: "35px",
                        }}
                        className=""
                      >
                        <Button
                          className="btn-query"
                          type="default"
                          style={{
                            padding: "18px",
                            border: "1px solid #EFB008",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            color: "#EFB008",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                          }}
                          onClick={handleQuery}
                        >
                          <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                        </Button>
                      </div>
                    </Col>
                  </Row>
                </div>
                {/* Query */}
              </Form>

              {/* Button */}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch placeholder={t("search")} onSearch={onSearch} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                  className=""
                >
                  <Button
                    className="btn-add"
                    type="primary"
                    style={{
                      padding: "18px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      backgroundColor: "white",
                      color: "#5DC9EF",
                    }}
                    onMouseEnter={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "white";
                    }}
                    onMouseLeave={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "#EFB008";
                    }}
                  >
                    <AiOutlineExport color="#EFB008" size={20} />{" "}
                    {t("exportExcel")}
                  </Button>

                  <Button
                    className="btn-add"
                    type="primary"
                    style={{
                      padding: "18px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      backgroundColor: "white",
                      color: "#5DC9EF",
                    }}
                    onMouseEnter={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "white";
                    }}
                    onMouseLeave={(e) => {
                      const icon = e.currentTarget.querySelector("svg");
                      if (icon) icon.style.color = "#39BF2D";
                    }}
                  >
                    <AiOutlineImport color="#39BF2D" size={20} />{" "}
                    {t("importExcel")}
                  </Button>
                  <div
                    style={{ height: "37px" }}
                    className="vertical-divider"
                  ></div>

                  <ActionButtons
                    onAdd={addRow}
                    onDelete={deleteRow}
                    onSave={onSave}
                  />
                </div>
              </div>

              {/* Table */}
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={12}
                columnFlex={0}
              />
            </div>
          </>
        }
        content2={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            className=""
          >
            <div
              className=""
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>20F: </b>
                  {contCount["20F"]}
                </span>
                <span>
                  <b>20E: </b>
                  {contCount["20E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>40F: </b>
                  {contCount["40F"]}
                </span>
                <span>
                  <b>40E: </b>
                  {contCount["40E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <span>
                  <b>45F: </b>
                  {contCount["45F"]}
                </span>
                <span>
                  <b>45E: </b>
                  {contCount["45E"]}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  gap: "16px",
                }}
              >
                <span>
                  <b>{t("totalcont")}: </b>
                  {totalContainers}
                </span>
                <span
                  style={{
                    textAlign: "left",
                  }}
                >
                  <b>{t("totalteu")}: </b>0.0000
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "2px",
              }}
              className=""
            >
              <b> {t("totalweight")}: </b>
              {totalWeight}
            </div>
          </div>
        }
      />
    </div>
  );
};

export default TemporaryLoadList;
