/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
// import CAccountSelect from "@/components/basicUI/CapiSelect/AccountSelect";
import BookingNoSelect from "@/components/basicUI/CapiSelect/BookingNoSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  addListContainerExport,
  deleteListContainerExport,
  getLkhh,
  getMNF,
  updateListContainerExport,
} from "@/services/om/api";
import {
  getCargoTypeTable,
  getCMD,
  getCntrClass,
  getDeliveryMethod,
  getDMGTable,
  getFPODTable,
  getLocalSZPT,
  getModeTable,
  getOPR,
  getPODTable,
  getPORTCDTable,
  getTransitMode,
} from "@/services/selectTableApi";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "@/app/globals.css";

const ProductManifest: React.FC = () => {
  // Translations
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ProductManifest");
  const gridRef = useRef<AgGridReact>(null);
  // State
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
  const [rowDataCntr, setRowDataCntr] = useState<dtoMnfLd[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoMnfLd[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [checkDuplicate, setCheckDuplicate] = useState<string | null>(null);
  const [selectedShipKey, setSelectedShipKey] = useState<string>("");
  const [selectedValue, setSelectedValue] = useState<string>("");
  const [form] = Form.useForm();
  const [fe] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());

  interface FormValues {
    blNo?: string;
    pol?: string;
  }
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [dmgOptions, setDmgOptions] = useState<
    { label: string; value: string }[]
  >([]); //Cảng giao nhận
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [modeOptions, setModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [cntrClassOptions, setCntrClassOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [transitMode, setTransitModes] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [commodity, setCommodity] = useState<string[]>([]);
  const [localSZPTOptions, setLocalSZPTOptions] = useState<string[]>([]);
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  // load dữ liệu khóa ngoại lên table
  const fetchAllOptions = useCallback(async () => {
    try {
      const oprCd = await getOPR();
      const options = oprCd.data.data
        .filter((item: any) => item.isOpr === true)
        .map((item: any) => item.cusCD);
      // Ensure the special item is always included
      setOprOptions(options);

      const ownerOptions = await getOPR();
      const ownerOptionss = ownerOptions.data.data
        .filter((item: any) => item.isOwner === true)
        .map((item: any) => ({
          label: `${item.cusCD}:${item.cusName}`, // Hiển thị tên
          value: item.cusCD, // Lưu mã
        }));
      setOwnerOptions(ownerOptionss);

      const portCd = await getPORTCDTable();
      const ports = portCd.data.map((item: any) => item.portCD);
      const enhancedPort = ["", ...ports];
      setPortCDOptions(enhancedPort);

      const pod = await getPODTable();
      const pods = pod.data.map((item: any) => item.portCD);
      const enhancedPod = ["", ...pods];
      setPodOptions(enhancedPod);

      const fPod = await getFPODTable();
      const fPods = fPod.data.map((item: any) => item.portCD);
      const enhancedfPod = ["", ...fPods];
      setFPodOptions(enhancedfPod);

      const cargoType = await getCargoTypeTable();
      const cargoTypes = cargoType.data.data.map((item: any) => ({
        label: item.description, // Hiển thị tên
        value: item.code, // Lưu mã
      }));
      const enhancedCargoTypess = [{ value: null, lable: "" }, ...cargoTypes];
      setCargoOptions(enhancedCargoTypess);

      const commodity = await getCMD();
      const commoditys = commodity.data.data.map((item: any) => item.cmdName);
      setCommodity(commoditys);

      const mode = await getModeTable();
      const modes = mode.data.data.map((item: any) => ({
        label: item.cjModeName, // Hiển thị tên
        value: item.cjModeCD, // Lưu mã
      }));
      const enhancedModes = [{ value: null, lable: "" }, ...modes];
      setModeOptions(enhancedModes);

      const method = await getDeliveryMethod();
      const methods = method.data.data.map((item: any) => ({
        label: item.dMethodName, // Hiển thị tên
        value: item.dMethodCD, // Lưu mã
      }));
      const enhancedMethods = [{ value: null, lable: "" }, ...methods];
      setMethodOptions(enhancedMethods);

      const cntrClass = await getCntrClass();
      const cntrClasss = cntrClass.data.data.map((item: any) => ({
        label: item.className, // Hiển thị tên
        value: item.classCode, // Lưu mã
      }));
      const enhancedCntrClasss = [{ value: null, lable: "" }, ...cntrClasss];
      setCntrClassOptions(enhancedCntrClasss);

      const transitMode = await getTransitMode();
      const transitModes = transitMode.data.data.map((item: any) => ({
        label: item.transitName, // Hiển thị tên
        value: item.transitCD, // Lưu mã
      }));
      const enhanceTransitModes = [{ value: null, lable: "" }, ...transitModes];
      setTransitModes(enhanceTransitModes);
      const searchFilter: any = [];
      searchFilter.push({
        key: "gnrlType",
        type: "ilike",
        value: "REP",
      });
      const dmg = await getDMGTable(searchFilter);
      const dmgs = dmg.data.data.map((item: any) => ({
        label: item.gnrlNm, // Hiển thị tên
        value: item.gnrlCode, // Lưu mã
      }));
      const enhancedDmgs = [{ value: null, lable: "" }, ...dmgs];
      setDmgOptions(enhancedDmgs);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  // load dữ liệu kích cỡ nội bộ theo opr
  const fetchOptions = useCallback(
    async (selectedValue: string) => {
      try {
        if (!selectedValue) {
          setLocalSZPTOptions([]);
          return;
        }
        const searchFilter: any = [];
        if (selectedValue)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: selectedValue,
          });
        const localSztp = await getLocalSZPT(searchFilter);
        const localSZPTs = localSztp.data.data.map(
          (item: any) => item.localSztp
        );
        // Ensure the special item is always included
        const enhancedOptions = [...localSZPTs];
        setLocalSZPTOptions(enhancedOptions);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
    [selectedValue]
  );
  useEffect(() => {
    fetchOptions(selectedValue); // Gọi lại hàm fetchOptions khi selectedValue thay đổi
  }, [selectedValue, fetchOptions]); // Đặt fetchOptions và selectedValue làm dependencies

  // Fetch data
  const fetchDataCus = useCallback(
    async (blNo?: string, cCangXD?: string) => {
      if (!selectedShipKey) {
        if (!toast.isActive("selectShipFirst")) {
          toast.warning(mes("warning.selectShipFirst"), {
            toastId: "selectShipFirst",
          });
        }
        return;
      }
      try {
        const searchFilter: any = [];
        if (selectedShipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: selectedShipKey,
          });
        if (blNo)
          searchFilter.push({
            key: "blNo",
            type: FilterOperationType.IContains,
            value: blNo,
          });
        if (cCangXD)
          searchFilter.push({
            key: "fpod",
            type: FilterOperationType.IContains,
            value: cCangXD,
          });
        const resCntr = await getMNF();
        setRowDataCntr(resCntr.data.data);
        const res = await getLkhh(searchFilter);
        const allData = res.data.data;
        // Tính toán quantity dựa trên blNo
        const blNoCounts: Record<string, number> = {};
        allData.forEach((item: dtoMnfLd) => {
          if (item.blNo) {
            blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
          }
        });

        // Map data to include quantity based on blNo counts
        const data = allData.map((item: dtoMnfLd) => ({
          ...item,
          quantity: item.blNo ? blNoCounts[item.blNo] : 0,
        }));

        setrowDataTemp(data);
        setRowData(data);
        fetchAllOptions();
        if (allData.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
      } catch (error: any) {
        toast.error(error.response?.data || "Failed to fetch data");
      }
    },
    [mes, selectedShipKey, fetchAllOptions]
  );

  const onFinish = (values: FormValues) => {
    fetchDataCus(values.blNo, values.pol);
  };

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip.shipKey);
  };

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  const validateRowData = useCallback(
    (data: dtoMnfLd): boolean => {
      const currentStatus = rowStatus.get(data.cntrNo || "") || {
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
      if (!validateField(t("containerNumber"), data.cntrNo, true, "cntrNo")) {
        newErrors.push("cntrNo");
        isValid = false;
      }

      setValidationErrors(newErrors);

      setRowStatus((prevStatus) =>
        new Map(prevStatus).set(data.cntrNo || "", {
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
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới

  // Track value changes
  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const fieldName: any = event.colDef.field; // Tên trường
      const newValue = event.newValue; // Giá trị mới
      // Kiểm tra và cập nhật selectedValue với giá trị `oprCD` hiện tại
      if (event.data.oprCD) {
        setSelectedValue(event.data.oprCD);
      } else {
        setSelectedValue(""); // Nếu không có giá trị thì xóa selectedValue
      }
      if (fieldName === "cntrNo") {
        console.log(newValue);

        const exists = rowDataCntr.some((item) => item.cntrNo === newValue);
        console.log(exists);

        if (exists) {
          setCheckDuplicate(newValue);
        } else {
          setCheckDuplicate(null);
        }
      }
      let isoSztp: any;
      if (fieldName === "localSztp") {
        const searchFilter: any = [];
        if (event.data.oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: event.data.oprCD,
          });
        }

        if (newValue) {
          searchFilter.push({
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: newValue,
          });
        }

        try {
          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            if (!validationErrors.includes("localSztp")) {
              setValidationErrors((prev) => [...prev, "localSztp"]);
            }
            toast.warning("Kích cỡ nội bộ không tồn tại");
            isoSztp = "";
            return;
          } else if (res.data.data.length === 1) {
            // Xóa lỗi "localSztp" nếu kích cỡ nội bộ tồn tại
            setValidationErrors((prev) =>
              prev.filter((error) => error !== "localSztp")
            );
            isoSztp = res.data.data[0].isoSztp || ""; // Cập nhật giá trị isoSztp trực tiếp trên bảng
            const updatedRowData = rowData.map((row) => {
              if (row.id === event.data.id) {
                // Kiểm tra dựa trên ID hoặc một khóa xác định duy nhất
                return {
                  ...row,
                  isoSztp,
                };
              }
              return row;
            });

            // Cập nhật dữ liệu vào bảng
            setRowData(updatedRowData);
            // Cập nhật changedValues
            setChangedValues((prevChangedValues) => {
              if (!id || newValue === null || newValue === "") {
                return prevChangedValues;
              }
              const existingIndex = prevChangedValues.findIndex(
                (item) => item.id === id
              );

              if (existingIndex !== -1) {
                const updatedChangedValues = [...prevChangedValues];
                updatedChangedValues[existingIndex] = {
                  id,
                  data: {
                    ...updatedChangedValues[existingIndex].data,
                    isoSztp,
                  },
                };
                return updatedChangedValues;
              } else {
                return [
                  ...prevChangedValues,
                  {
                    id,
                    data: { isoSztp },
                  },
                ];
              }
            });
          }
        } catch (error) {
          console.error("Error validating localSztp:", error);
        }
      }
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
        if (!id || newValue === null || newValue === "") {
          return prevChangedValues;
        }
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
        const updatedRows = prev.filter((row) => row.id !== event.data.id);
        updatedRows.push(event.data);
        // Detect duplicates by cusID across all rows
        const allCusIDs = rowData.map((row) => row.code);
        const duplicates = allCusIDs
          .filter((id, index) => allCusIDs.indexOf(id) !== index)
          .map(String); // Ensure duplicates are strings

        // Update duplicateCusIDs with only duplicate IDs
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData, rowDataCntr, validationErrors]
  );

  // Column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "quantity",
        headerName: t("quantity"),
        cellStyle: (params) => {
          return duplicateCusIDs.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" }
            : null;
        },
        editable: true,
      },
      {
        field: "blNo",
        headerName: t("blNumber"),
        editable: true,
      },
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName:
          t("containerNumber") +
          (validationErrors.includes("cntrNo") ? " ⚠️" : ""),
        editable: true,
        cellEditorParams: {
          maxLength: 11,
        },
        cellStyle: (params) => {
          if (params.value === checkDuplicate) {
            return {
              color: "red",
              fontWeight: "bold",
              fontSize: "15px",
            };
          }
          return null;
        },
      },
      {
        field: "oprCD",
        // headerClass: "header-with-asterisk",
        headerName: t("operator"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          // allowAddOption: true, // Cho phép thêm option mới
          onValueChange: (newValue: string) => {
            setSelectedValue(newValue); // Lưu giá trị mới vào state
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        filter: true,
      },
      {
        field: "localSztp",
        headerName: t("size"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: localSZPTOptions,
        },
      },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      {
        field: "status",
        headerName: t("feType"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fe.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = fe.find((item) => item.code === params.value);
          return found ? found.value : params.value;
        },
      },
      { field: "cWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "cmdWeight", headerName: t("category"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "sealNo2",
        headerName: t("secondarySealNumber"),
        editable: true,
      },
      {
        field: "pol",
        headerName: t("portOfLoading"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "pod",
        headerName: t("pod"),
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: podOptions,
        },
        editable: true,
      },
      {
        field: "fpod",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fPodOptions,
        },
        headerName: t("fpod"),
        editable: true,
      },
      {
        field: "cjModeCD",
        // headerClass: "header-with-asterisk",
        headerName: t("cjModeCD"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: modeOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "dMethodCD",
        // headerClass: "header-with-asterisk",
        headerName: t("dMethodCD"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: methodOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = methodOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cusCD",
        headerName: t("CusID"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: ownerOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = ownerOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cargoTypeCD",
        // headerClass: "header-with-asterisk",
        headerName: t("cargoTypeCD"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = cargoOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cmdCD",
        // headerClass: "header-with-asterisk",
        headerName: t("cmdCD"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: commodity,
          allowAddOption: true, // Cho phép thêm option mới
          onValueChange: (newValue: string, oldValue: string) => {
            const isValid = commodity.includes(newValue);
            return isValid ? newValue : oldValue; // Nếu không hợp lệ, trả về giá trị cũ
          },
        },
      },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "cntrClass",
        // headerClass: "header-with-asterisk",
        headerName: t("cntrClass"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cntrClassOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = cntrClassOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "isLocal",
        // headerClass: "header-with-asterisk",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: hangNoiNgoaiOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = hangNoiNgoaiOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        headerName: t("isLocal"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "term", headerName: t("term"), editable: true },
      { field: "sttMnf", headerName: t("sttMnf"), editable: true },
      {
        field: "transistCD",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: transitMode.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = transitMode.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        headerName: t("transistCD"),
        editable: true,
      },
      {
        field: "terminalCD",
        // headerClass: "header-with-asterisk",
        headerName: t("terminalCD"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: dmgOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = dmgOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
    ],
    [
      t,
      checkDuplicate,
      ownerOptions,
      hangNoiNgoaiOptions,
      podOptions,
      commodity,
      dmgOptions,
      portCDOptions,
      fPodOptions,
      validationErrors,
      duplicateCusIDs,
      cargoOptions,
      transitMode,
      modeOptions,
      localSZPTOptions,
      methodOptions,
      fe,
      oprOptions,
      cntrClassOptions,
    ]
  );

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const uniqueEditedRows = editedRows.reduce((acc, row) => {
        const exists = acc.some((r) => r.id === row.id);
        if (!exists) acc.push(row);
        return acc;
      }, [] as dtoMnfLd[]);

      const duplicateRows = uniqueEditedRows.filter((row) =>
        rowDataTemp.some(
          (existingRow) =>
            existingRow.cntrNo === row.cntrNo && existingRow !== row
        )
      );
      console.log(duplicateRows);
      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row) => mes("duplicateID", { id: row.id }))
        );
        toast.error(mes("error.duplicateIDs"));
        return;
      }

      // Bước 3: Phân loại các hàng cần thêm mới và các hàng cần cập nhật
      const updatedRowIds = new Set<number>();
      const newRows = editedRows.filter(
        (row) => !rowDataTemp.some((existing) => existing.id === row.id)
      );
      const updatedRows = editedRows.filter((row) => {
        const isUpdated = rowDataTemp.some(
          (existing) => existing.id === row.id
        );
        if (isUpdated && !updatedRowIds.has(row.id || 0)) {
          updatedRowIds.add(row.id || 0);
          return true;
        }
        return false;
      });
      try {
        // Bước 4: Kiểm tra tính hợp lệ của từng dòng trước khi lưu
        const invalidRows = editedRows.filter((row) => !validateRowData(row));

        if (invalidRows.length > 0) {
          // toast.error(mes("error.invalidData"));
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some((invalidRow) => invalidRow.id === row.id)
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }
        if (checkDuplicate !== null) {
          toast.warning("Container trùng");
          return;
        }
        if (newRows.length > 0) {
          // Bước 5: Thực hiện thêm các hàng mới
          const newEntries = await Promise.all(
            newRows.map(async (row) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([, value]) => value !== null)
              ) as dtoMnfLd;
              await addListContainerExport(filteredRow);
            })
          );
          toast.success(
            mes("success.newCustomersAdded", { count: newEntries.length })
          );
        }
        // Bước 6: Thực hiện cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
              };
              await updateListContainerExport(row.id, updateData);
            })
          );
          setChangedValues([]);
          toast.success(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Bước 7: Sau khi lưu thành công, cập nhật trạng thái `rowData`
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.id === row.id)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID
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
  }, [
    editedRows,
    rowDataTemp,
    validateRowData,
    mes,
    fetchDataCus,
    changedValues,
    checkDuplicate,
  ]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoMnfLd[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipKey: selectedShipKey,
          quantity: 0,
          blNo: null,
          cntrNo: "",
          oprCD: null,
          localSztp: null,
          isoSztp: null,
          status: null,
          cWeight: 0,
          vgm: false,
          cmdWeight: 0,
          sealNo: null,
          sealNo2: null,
          pol: null,
          pod: null,
          fpod: null,
          cjModeCD: "",
          dMethodCD: "",
          cusCD: null,
          cargoTypeCD: "",
          cmdCD: null,
          class: null,
          unno: null,
          temperature: null,
          vent: 0,
          ventUnit: null,
          cntrClass: "1",
          isLocal: "",
          note: null,
          oogTop: null,
          oogLeft: null,
          oogRight: null,
          oogBack: null,
          oogFront: null,
          term: null,
          sttMnf: null,
          transistCD: "",
          terminalCD: "",
          hInsCD: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, selectedShipKey]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteListContainerExport(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex((row) => row.id === data.id);
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setRowData(remainingRows);
        toast.success(t("success.rowsDeleted"));
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);
  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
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
          <div className="">
            <Form form={form} onFinish={onFinish}>
              <Row gutter={12}>
                <Col className="gutter-row" span={8}>
                  <InputShip
                    style={{ width: "100%", height: 36 }}
                    onSelectShip={handleSelectShip}
                  />
                </Col>
                <Col className="gutter-row" span={7}>
                  <Form.Item style={{ height: 0 }} name="blNo">
                    <BookingNoSelect
                      style={{ width: "100%", height: 36 }}
                      label={`${t("blNumber")}`}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={7}>
                  <Form.Item style={{ height: 0 }} name="pol">
                    <CportFpodSelect
                      style={{ width: "100%", height: 36 }}
                      label={`${t("portOfLoading")}`}
                    />
                  </Form.Item>
                </Col>
                <Col span={2}>
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    type="default"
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
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
                {/* <Col style={{ marginTop: 12 }} span={8}>
                  <CAccountSelect
                    style={{ width: "100%", height: 36 }}
                    label="Doremon"
                    showSearch
                  />
                </Col> */}
              </Row>
            </Form>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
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
              onSelectionChanged={onSelectionChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
            />
          </>
        }
      />
    </div>
  );
};

export default ProductManifest;
