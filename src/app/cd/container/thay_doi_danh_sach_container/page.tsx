/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import SearchContainer from "@/components/SearchContainer";
import { dtoContainerListChange } from "@/model/cd/container/containerListChange";
import { getCntrSztpMap } from "@/services/ca/api";
import { getContainerList, updateContainerLisstChage } from "@/services/cd/api";
import {
  getAreaTable,
  getBay,
  getBlockBayRowTier,
  getCargoTypeTable,
  getCntrClass,
  getContainerStatus,
  getFPODTable,
  getLocalSZPT,
  getMethodTable,
  getModeTable,
  getOPRMain,
  getPODTable,
  getPORTCDTable,
  getRow,
  getTLHQTable,
  getVesselName,
  getVesselVoy,
  getYearOnShipCD,
} from "@/services/selectTableApi";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Checkbox, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError, showInfo, showSuccess, showWarning } from "@/hooks/useNotification";
interface FormValues {
  shipKeyFromForm?: string;
  contSize?: string[];
  contProperty?: string[];
  port_cd?: string;
  pod?: string;
  fpod?: string;
  cntrNo?: string;
  cntrClass?: string;
  are?: string;
  cargoType?: string;
  hangnoingoai?: string;
  oprCD?: string;
  cntrType?: string;
  cntrNoList?: string[];
  status?: string;
  cBlock?: string;
}
interface ChangedValue {
  id: string; // id là kiểu number
  data: { [key: string]: string }; // data là đối tượng chứa các trường với giá trị string
}
const ContainerListChange: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ContainerListChange");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoContainerListChange[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoContainerListChange[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [shipYear, setShipYear] = useState("");
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); // Mảng lưu giá trị mới
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const options = ["20", "40", "45"];
  const contPropertyOp = [
    { value: "Dry", label: t("characteristics.dry") },
    { value: "Reffer", label: t("characteristics.reffer") },
    { value: "Other", label: t("characteristics.other") },
  ];
  const defaultCntrCheckedValues = ["All", ...options];
  const defaultContPropertyCheckedValues = ["All", ...contPropertyOp.map(item => item.value)];
  // Khai báo kiểu dữ liệu của checkedValues là string[]
  const [contSize, setContSizeCheckedValues] = useState<string[]>(
    defaultCntrCheckedValues
  );
  const [contProperty, setContPropertyCheckedValues] = useState<string[]>(
    defaultContPropertyCheckedValues
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Hàm xử lý khi giá trị thay đổi
  const handleCheckboxChange = (values: string[]) => {
    if (values.includes("All")) {
      setContSizeCheckedValues(["All", ...options]);
    } else {
      setContSizeCheckedValues(values);
    }
  };
  // Hàm xử lý khi giá trị thay đổi
  const handleCheckboxChangeContProperty = (values: string[]) => {
    if (values.includes("All")) {
      setContPropertyCheckedValues(["All", ...contPropertyOp.map(item => item.value)]);
    } else {
      setContPropertyCheckedValues(values);
    }
  };
  const [statusOptions] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: t("domestic") },
    { value: "F", label: t("foreign") },
  ]);
  const [shipCDOptions, setShipCDOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [cntrClassOptions, setCntrClassOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [stateModeOptions, setStateModeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [cBlockOptions, setcBlockOptions] = useState<string[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<string>("");
  const [cBayOptions, setCBayOptions] = useState<string[]>([]);
  const [cRowOptions, setCRowOptions] = useState<string[]>([]);
  const [cTierOptions, setCTierOptions] = useState<string[]>([]);
  const [cAreaOptions, setCAreaOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [modeOptions, setModeOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]); //Phương án giao nhận
  const [cTLHQOptions, setCTLHQOutOptions] = useState<
    { label: string; value: string }[]
  >([]); //TLHQ
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [cntrNoList, setCntrNoList] = useState<string[]>([]);
  const [ownerOptions, setOwnerOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const toggleModal = () => {
    if (isSearchContainerOpen) {
      setIsSearchContainerOpen(true);
      setTimeout(() => {
        setIsSearchContainerOpen(false);
      }, 500);
    } else {
      setIsSearchContainerOpen(true);
    }
  };
  const fetchAllOptions = useCallback(async () => {
    try {
      const response = await getLocalSZPT(); // Gọi API chỉ một lần
      setLocalSztpOptions(response.data.data); // Lưu danh sách vào state
      const oprCd = await getOPRMain("opr");
      const options = oprCd.data.data.map((item: any) => item.cusCD);
      setOprOptions(options);

      const shipCD = await getVesselName();
      const shipCDs = shipCD.data.map((item: any) => ({
        label: item.shipName, // Hiển thị tên
        value: item.shipCD, // Lưu mã
      }));
      setShipCDOptions(shipCDs);
      const ownerOptions = await getOPRMain("owner");
      const ownerOptionss = ownerOptions.data.data.map((item: any) => ({
        label: `${item.cusCD}:${item.cusName}`, // Hiển thị tên
        value: item.cusCD, // Lưu mã
      }));
      setOwnerOptions(ownerOptionss);
      const cntrClass = await getCntrClass();
      setCntrClassOptions(
        cntrClass.data.data.map((item: any) => ({
          label: item.className, // Hiển thị tên
          value: item.classCode, // Lưu mã
        }))
      );
      const cntrStatus = await getContainerStatus();
      setStateModeOptions(
        cntrStatus.data.data.map((item: any) => ({
          label: item.stateName, // Hiển thị tên
          value: item.stateCode, // Lưu mã
        }))
      );
      const cBlock = await getBlockBayRowTier();
      setcBlockOptions(cBlock.data.data.map((item: any) => item.block));
      const cArea = await getAreaTable();
      setCAreaOptions(cArea.data.data.map((item: any) => item.area));
      const portCd = await getPORTCDTable();
      setPortCDOptions(portCd.data.map((item: any) => item.portCD));
      const pod = await getPODTable();
      setPodOptions(pod.data.map((item: any) => item.portCD));
      const fpol = await getFPODTable();
      setFPodOptions(fpol.data.map((item: any) => item.portCD));
      const cargoType = await getCargoTypeTable();
      setCargoOptions(
        cargoType.data.data.map((item: any) => ({
          label: item.description, // Hiển thị tên
          value: item.code, // Lưu mã
        }))
      );
      const mode = await getModeTable();
      setModeOptions(
        mode.data.data.map((item: any) => ({
          label: item.cjModeName, // Hiển thị tên
          value: item.cjModeCD, // Lưu mã
        }))
      );
      const method = await getMethodTable();
      setMethodOptions(
        method.data.data.map((item: any) => ({
          label: item.dMethodName, // Hiển thị tên
          value: item.dMethodCD, // Lưu mã
        }))
      );

      const tlhq = await getTLHQTable();
      setCTLHQOutOptions(
        tlhq.data.data.map((item: any) => ({
          label: item.tlhqName, // Hiển thị tên
          value: item.tlhqCD, // Lưu mã
        }))
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  const fetchBay = useCallback(async (selectedBlock: string) => {
    try {
      if (!selectedBlock) {
        setCBayOptions([]);
        return;
      }

      const cBay = await getBay(selectedBlock, selectedBlock);
      setCBayOptions(cBay.data);
      const searchFilter: any = [];
      if (selectedBlock)
        searchFilter.push({
          key: "block",
          type: FilterOperationType.IContains,
          value: selectedBlock,
        });
      const cRow = await getRow(searchFilter);
      setCRowOptions(cRow.data.data.map((item: any) => item.rno));
      const cTier = await getBlockBayRowTier();
      setCTierOptions(cTier.data.data.map((item: any) => item.mxtier));
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    fetchBay(selectedBlock); // Gọi lại hàm fetchOptions khi selectedBlock thay đổi
  }, [selectedBlock, fetchBay]); // Đặt fetchOptions và selectedBlock làm dependencies

  const fetchData = useCallback(
    async (
      shipKeyFromForm?: string,
      contSize?: string[],
      contProperty?: string[],
      port_cd?: string,
      pod?: string,
      fpod?: string,
      cntrNo?: string,
      cntrClass?: string,
      are?: string,
      cargoType?: string,
      hangnoingoai?: string,
      oprCD?: string,
      cntrType?: string,
      cntrNoList?: string[],
      status?: string,
      cBlock?: string
    ) => {
      if (!shipKeyFromForm) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        // Loại bỏ "All" ra khỏi checkedValues
        const filteredCheckedValues = contSize?.filter(
          (value) => value !== "All"
        );
        // Loại bỏ "All" ra khỏi checkedValues
        const filteredCheckedValuesContProperty = contProperty?.filter(
          (value) => value !== "All"
        );
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (cntrNoList && cntrNoList.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings, // Thay bằng kiểu phù hợp nếu `FilterOperationType` tồn tại
            value: cntrNoList,
          });
        }

        if (port_cd)
          searchFilter.push({
            key: "portCD",
            type: FilterOperationType.IContains,
            value: port_cd,
          });

        if (pod)
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: pod,
          });
        if (fpod)
          searchFilter.push({
            key: "fpol",
            type: FilterOperationType.IContains,
            value: fpod,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (cBlock)
          searchFilter.push({
            key: "cBlock",
            type: FilterOperationType.IContains,
            value: cBlock,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        if (cntrClass)
          searchFilter.push({
            key: "cntrClassCD",
            type: FilterOperationType.IContains,
            value: cntrClass,
          });
        if (are)
          searchFilter.push({
            key: "cArea",
            type: FilterOperationType.IContains,
            value: are,
          });
        if (cargoType)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoType,
          });
        if (hangnoingoai)
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.IContains,
            value: hangnoingoai,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cntrType)
          searchFilter.push({
            key: "cmStatus",
            type: FilterOperationType.IContains,
            value: cntrType, //////
          });

        const queryParams: any[] = [searchFilter]; // Sử dụng map để tạo mảng kết quả

        if (
          filteredCheckedValues !== undefined ||
          filteredCheckedValues !== null
        ) {
          queryParams.push(filteredCheckedValues);
        }
        if (
          filteredCheckedValuesContProperty !== undefined ||
          filteredCheckedValuesContProperty !== null
        ) {
          queryParams.push(filteredCheckedValuesContProperty);
        }
        const res = await getContainerList(...queryParams);
        const allData = res.data.data;
        if (allData.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          if (editedRows.length === 0) {
            showSuccess(mes("successs"));
          }
        }
        setRowData(res.data.data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [editedRows, mes]
  );
  const [shipKey, setShipKey] = useState("");
  const handleSelectShip = (selectedShip: any) => {
    setShipKey(selectedShip.shipKey);
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      shipKeyFromForm,
      contSize,
      contProperty,
      values.port_cd,
      values.pod,
      values.fpod,
      values.cntrNo,
      values.cntrClass,
      values.are,
      values.cargoType,
      values.hangnoingoai,
      values.oprCD,
      values.cntrType,
      cntrNoList,
      values.status,
      values.cBlock
    );
  };

  //check Validate
  const validateRowData = useCallback(
    (data: dtoContainerListChange): boolean => {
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
      if (!validateField(t("size"), data.localSztp, true)) {
        newErrors.push("localSztp");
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
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [yearOptions, setYearOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [voyOptions, setVoyOptions] = useState<Record<number, string[]>>({}); // Lưu các tùy chọn cho từng hàng
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp

  useEffect(() => {
    fetchAllOptions();
  }, []); // Chỉ gọi một lần khi component được mount

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string) => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD) // Lọc theo oprCD
        .map((item) => item.localSztp); // Trả về danh sách localSztp
    },
    [localSztpOptions]
  );
  const fetchFilteredShipYearOptions = useCallback(async (shipCD: string) => {
    if (!shipCD) return [];
    const res = await getYearOnShipCD(shipCD);
    return res.data.data.map((item: any) => item.shipYear); // Trả về danh sách localSztp
  }, []);

  const fetchFilteredShipVoyOptions = useCallback(
    async (shipCD: string, shipYear: string) => {
      if (!shipCD && !shipYear) return [];
      const res = await getVesselVoy(shipCD, shipYear);
      return res.data.data.map((item: any) => item.shipVoy); // Trả về danh sách localSztp
    },
    []
  );

  useEffect(() => {
    const loadRowOptions = () => {
      const newRowOptions: Record<number, string[]> = {}; // Khởi tạo đối tượng chứa các tùy chọn cho từng hàng
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.oprCD) {
          // Lọc cục bộ dựa trên dữ liệu đã tải
          const options = fetchFilteredLocalSZPTOptions(row.oprCD);
          newRowOptions[i] = options; // Lưu các tùy chọn vào newRowOptions
        } else {
          newRowOptions[i] = []; // Nếu không có oprCD, sử dụng mảng rỗng
        }
      }
      setRowOptions(newRowOptions); // Cập nhật trạng thái rowOptions
    };
    const loadYearOptions = async () => {
      const newYearOptions: Record<number, string[]> = {}; // Initialize the record for options
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.shipCD) {
          try {
            // Await the asynchronous function to get year options
            const yearOption = await fetchFilteredShipYearOptions(row.shipCD);
            newYearOptions[i] = yearOption; // Assign fetched options
          } catch (error) {
            console.error(`Error fetching year options for row ${i}:`, error);
            newYearOptions[i] = []; // Assign an empty array in case of an error
          }
        } else {
          newYearOptions[i] = []; // If no shipYear, assign an empty array
        }
      }
      setYearOptions(newYearOptions); // Update the state with the fetched options
    };
    const loadVoyOptions = async () => {
      const newVoyOptions: Record<number, string[]> = {}; // Initialize the record for options
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.shipCD && row.shipYear) {
          try {
            // Await the asynchronous function to get year options
            const voyOption = await fetchFilteredShipVoyOptions(
              row.shipCD,
              row.shipYear
            );
            newVoyOptions[i] = voyOption; // Assign fetched options
          } catch (error) {
            console.error(`Error fetching year options for row ${i}:`, error);
            newVoyOptions[i] = []; // Assign an empty array in case of an error
          }
        } else {
          newVoyOptions[i] = []; // If no shipYear, assign an empty array
        }
      }
      setVoyOptions(newVoyOptions); // Update the state with the fetched options
    };
    if (rowData.length > 0) {
      loadVoyOptions();
      loadRowOptions(); // Chỉ chạy khi có dữ liệu trong `rowData`
      loadYearOptions();
    }
  }, [
    rowData,
    fetchFilteredLocalSZPTOptions,
    fetchFilteredShipYearOptions,
    fetchFilteredShipVoyOptions,
  ]); // Gồm cả rowData và hàm lọc trong dependencies
  console.log(changedValues);

  const columnDefs = useMemo(
    () => [
      {
        field: "shipCD",
        headerName: t("shipKey"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: shipCDOptions,
          onValueChange: () => {
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
        valueFormatter: (params: any) => {
          const found = shipCDOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "shipYear",
        headerName: t("year"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: (params: any) => {
          // Lấy tùy chọn của hàng hiện tại
          const rowIndex = params.node.rowIndex;
          return {
            values: yearOptions[rowIndex] || [], // Nếu chưa có tùy chọn, trả về mảng rỗng
            onValueChange: () => {
              const focusedCell = gridRef.current?.api.getFocusedCell();
              if (focusedCell) {
                gridRef.current?.api.stopEditing();
              }
            },
          };
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("shipYear")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "shipVoy",
        headerName: t("voyage"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: (params: any) => {
          // Lấy tùy chọn của hàng hiện tại
          const rowIndex = params.node.rowIndex;
          return {
            values: voyOptions[rowIndex] || [], // Nếu chưa có tùy chọn, trả về mảng rỗng
            onValueChange: () => {
              const focusedCell = gridRef.current?.api.getFocusedCell();
              if (focusedCell) {
                gridRef.current?.api.stopEditing();
              }
            },
          };
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("shipVoy")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName: t("containerNo"),
        editable: false,
      },
      {
        field: "oprCD",
        headerName: t("operator"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          // allowAddOption: true, // Cho phép thêm option mới
          onValueChange: () => {
            // setSelectedValue(newValue); // Lưu giá trị mới vào state
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      {
        field: "localSztp",
        headerName:
          t("size") + (validationErrors.includes("localSztp") ? " ⚠️" : ""),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: (params: any) => {
          // Lấy tùy chọn của hàng hiện tại
          const rowIndex = params.node.rowIndex;

          return {
            values: rowOptions[rowIndex] || [], // Nếu chưa có tùy chọn, trả về mảng rỗng
            onValueChange: () => {
              // setSelectedValue(newValue); // Lưu giá trị mới vào state
              // Dừng chế độ chỉnh sửa khi giá trị được chọn
              const focusedCell = gridRef.current?.api.getFocusedCell();
              if (focusedCell) {
                gridRef.current?.api.stopEditing();
              }
            },
          };
        },
        cellStyle: (params: any) =>
          params.data.isError && validationErrors.includes("localSztp")
            ? { border: "1px solid orange" }
            : null,
      },
      {
        field: "isoSztp",
        headerName: t("sizeISO"),
        editable: false,
        valueGetter: (params: any) => {
          // Tự động cập nhật isoSztp dựa trên localSztp
          return params.data.localSztp ? params.data.isoSztp : null;
        },
      },
      {
        field: "cntrClassCD",
        headerName: t("class"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cntrClassOptions,
        },
        valueFormatter: (params: any) => {
          const found = cntrClassOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "status",
        headerName: t("fullEmpty"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: statusOptions,
        },
        valueFormatter: (params: any) => {
          const found = statusOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value; // Hiển thị value tương ứng
        },
      },

      {
        field: "cmStatus",
        headerName: t("ctnStatus"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: stateModeOptions,
        },
        valueFormatter: (params: { value: string }) => {
          const found = stateModeOptions.find(
            (stateModee) => stateModee.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cBlock",
        headerName: t("block"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cBlockOptions,
          onValueChange: (newValue: string) => {
            setSelectedBlock(newValue); // Lưu giá trị mới vào state
            // Dừng chế độ chỉnh sửa khi giá trị được chọn
            const focusedCell = gridRef.current?.api.getFocusedCell();
            if (focusedCell) {
              gridRef.current?.api.stopEditing();
            }
          },
        },
      },
      {
        field: "cBay",
        headerName: t("bay"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cBayOptions,
        },
      },
      {
        field: "cRow",
        headerName: t("row"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cRowOptions,
        },
      },
      {
        field: "cTier",
        headerName: t("tier"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cTierOptions,
        },
      },
      {
        field: "cArea",
        headerName: t("region"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cAreaOptions,
        },
      },
      {
        field: "portCD",
        headerName: t("loadingPort"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "fpol",
        headerName: t("destinationPort"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      {
        field: "dateIn",
        headerName: t("enteredYardDate"),
        editable: true,
        cellEditor: DatepickerCellEditor,
        valueFormatter: (params: {
          value: string | number | Date | dayjs.Dayjs | null | undefined;
        }) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
        },
      },
      {
        field: "dateOut",
        headerName: t("exitedYardDate"),
        editable: true,
        cellEditor: DatepickerCellEditor,
        valueFormatter: (params: {
          value: string | number | Date | dayjs.Dayjs | null | undefined;
        }) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
        },
      },
      { field: "cWeight", headerName: t("shellWeight"), editable: true },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      {
        field: "cargoTypeCD",
        headerName: t("cargoType"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cargoOptions,
        },
        valueFormatter: (params: any) => {
          const found = cargoOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "dgCD", headerName: t("hazardCode"), editable: true },
      {
        field: "cusCD",
        headerName: t("cargoOwner"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: ownerOptions,
        },
        valueFormatter: (params: any) => {
          const found = ownerOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "blNo", headerName: t("blNumber"), editable: true },
      { field: "cmdCD", headerName: t("cmdCD"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "sealNo1", headerName: t("sealNo1"), editable: true },
      { field: "sealNo2", headerName: t("sealNo2"), editable: true },
      { field: "eirNo", headerName: t("eirNo"), editable: true }, //số lệnh
      {
        field: "isLocal",
        headerName: t("IsLocal"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: hangNoiNgoaiOptions,
        },
        valueFormatter: (params: any) => {
          const found = hangNoiNgoaiOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      }, //Hàng nội ngoại
      {
        field: "cjModeCD",
        headerName: t("dMode"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
        },
        valueFormatter: (params: any) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      }, //phương án
      {
        field: "dMethodCD",
        headerName: t("dMethod"), ////phương án giao nhận
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: methodOptions,
        },
        valueFormatter: (params: any) => {
          const found = methodOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cjModeOutCD",
        headerName: t("dModeOut"), //phương án xuất
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: modeOptions,
        },
        valueFormatter: (params: any) => {
          const found = modeOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "dMethodOutCD",
        headerName: t("dMethodOut"), //phương án ra
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: methodOptions,
        },
        valueFormatter: (params: any) => {
          const found = methodOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cTLHQ",
        headerName: t("cTLHQ"), //TLHQ
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: cTLHQOptions,
        },
        valueFormatter: (params: { value: string }) => {
          const found = cTLHQOptions.find(
            (tlhq) => tlhq.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "cXBay",
        headerName: t("cXBay"), //Bay tàu
        editable: true,
      },
      {
        field: "cXRow",
        headerName: t("cXRow"), //Row tàu
        editable: true,
      },
      {
        field: "cXTier",
        headerName: t("cXTier"), //Tier tàu
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true }, //ghi chú
    ],
    [
      t,
      voyOptions,
      shipCDOptions,
      yearOptions,
      ownerOptions,
      hangNoiNgoaiOptions,
      validationErrors,
      cAreaOptions,
      cBayOptions,
      cBlockOptions,
      cRowOptions,
      oprOptions,
      stateModeOptions,
      cntrClassOptions,
      statusOptions,
      podOptions,
      fPodOptions,
      portCDOptions,
      modeOptions,
      methodOptions,
      cTLHQOptions,
      cTierOptions,
      cargoOptions,
      rowOptions,
    ]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const { data, newValue, api, node } = event;
      const fieldName: any = event.colDef.field; // Tên trường
      setShipYear(event.data.shipYear);
      // Update function to modify `changedValues` and `editedRows`
      const updateRowChanges = (updatedData: Partial<any>) => {
        // Update rowData
        setRowData((prev) =>
          prev.map((row) =>
            row.cntrNo === event.data.cntrNo ? { ...row, ...updatedData } : row
          )
        );
        // Update changedValues
        setChangedValues((prev: any) => {
          if (!id) {
            return prev;
          }
          const index = prev.findIndex((item: any) => item.id === id);
          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index].data = {
              ...updatedChanges[index].data,
              ...updatedData,
            };
            return updatedChanges;
          } else {
            return [...prev, { id, data: updatedData }];
          }
        });

        // Refresh grid cells to reflect changes
        api.refreshCells({
          rowNodes: [node],
          columns: Object.keys(updatedData),
        });
      };
      if (fieldName === "shipCD") {
        if (!newValue) {
          updateRowChanges({ shipYear: null, shipVoy: null }); // Clear dependent fields
          return;
        }

        const yearOptions = await fetchFilteredShipYearOptions(newValue);
        const rowIndex = event.rowIndex ?? -1;
        if (rowIndex !== -1) {
          setYearOptions((prev) => ({
            ...prev,
            [rowIndex]: yearOptions,
          }));
        }
      }

      if (fieldName === "shipYear") {
        if (!newValue) {
          updateRowChanges({ shipVoy: null }); // Clear dependent fields
          return;
        }

        const voyOptions = await fetchFilteredShipVoyOptions(
          data.shipCD,
          newValue
        );
        const rowIndex = event.rowIndex ?? -1;
        if (rowIndex !== -1) {
          setVoyOptions((prev) => ({
            ...prev,
            [rowIndex]: voyOptions,
          }));
        }
      }
      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          // Lấy danh sách localSztp dựa trên giá trị mới của oprCD
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null; // Take the first localSztp as default

          if (options.length === 0) {
            updateRowChanges({ oprCD: newValue, localSztp });
            // Thêm "localSztp" vào danh sách lỗi
            if (!localSztp) {
              showWarning(
                t("noLocalSztp")
              );
              return;
            }
            setValidationErrors((prev) => {
              if (!prev.includes("localSztp")) {
                return [...prev, "localSztp"];
              }
              return prev;
            });
            showWarning(
              mes("noLocalSztpForOperator")
            );
            return;
          }
          const rowIndex = event.rowIndex ?? -1; // Default to -1 if rowIndex is null
          if (rowIndex !== -1) {
            setRowOptions((prev) => ({
              ...prev,
              [rowIndex]: options,
            }));
          }
          // Xóa lỗi "localSztp" nếu trước đó có lỗi
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
          // showSuccess("Danh sách localSztp đã được cập nhật theo OPR mới");
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
          showError(mes("error.errorSztp"));
        }
      }

      // }
      if (fieldName === "localSztp" && newValue) {
        const searchFilter = [
          {
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: event.data.oprCD,
          },
          {
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: newValue,
          },
        ];

        try {
          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            updateRowChanges({ isoSztp: null });
            setValidationErrors((prev) => [...prev, "localSztp"]);
            showWarning(mes("localSztpNotFound"));
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowChanges({ isoSztp });
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
        } catch (error) {
          console.error("Error validating localSztp:", error);
          showError(mes("errorValidatingLocalSztp"));
        }
      }
      // Cập nhật mảng changedValues
      setChangedValues((prevChangedValues) => {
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

      // Cập nhật mảng editedRows với các thay đổi theo fieldName
      const updatedRow = { ...event.data };
      // Cập nhật mảng editedRows
      setEditedRows((prev) => {
        const existingRow = prev.find((row) => row.id === updatedRow.id);
        if (existingRow) {
          return prev.map((row) =>
            row.id === updatedRow.id ? updatedRow : row
          );
        }
        return [...prev, updatedRow];
      });
    },
    [
      // selectedValue,
      fetchFilteredShipYearOptions,
      fetchFilteredShipVoyOptions,
      fetchFilteredLocalSZPTOptions,
    ]
  );
  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (gridRef.current) {
      gridRef.current.api.stopEditing();
    }
    //Kiểm tra tính hợp lệ của từng dòng trước khi lưu
    const invalidRows = editedRows.filter((row) => !validateRowData(row));
    if (invalidRows.length > 0) {
      // showError(mes("error.invalidData"));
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
    if (editedRows.length === 0) {
      showInfo(mes("noChangesToSave"));
      return;
    }

    try {
      await Promise.all(
        changedValues.map(async (row) => {
          // Giả sử row là đối tượng có thuộc tính 'id' và 'data' có cấu trúc đúng
          const updateData: any = {
            ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
          };
          updateData.shipKey = shipKey || null;
          updateData.shipYear = shipYear || null;
          await updateContainerLisstChage(row.id, updateData);
        })
      );
      setRowData((prevRowData) =>
        prevRowData.map((row) =>
          editedRows.some((editedRow) => editedRow.id === row.id)
            ? { ...row, isError: false, isSaved: true }
            : row
        )
      );
      setEditedRows([]);
      setChangedValues([]);
      fetchData(shipKey);
      showSuccess(t("datasave"));
      // Thông báo thành công và xóa dữ liệu đã chỉnh sửa
      // console.log("id", row.id);
      // console.log("updateData", updateData);
    } catch (error) {
      console.error("Error updating rows: ", error);
      showError(mes("errorUpdate"));
    }
  }, [
    shipYear,
    editedRows,
    fetchData,
    t,
    changedValues,
    shipKey,
    validateRowData,
    mes,
  ]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="containerListChange-container">
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Form
              form={form}
              onFinish={onFinish}
              className="form-container"
              style={{
                display: "flex",
                justifyContent: "space-between", // Giãn đều các phần tử
                gap: "12px", // Khoảng cách giữa các nhóm
              }}
              layout="inline"
            >
              <div style={{ width: "30%" }} className="">
                {/* Choose vessel */}
                <Form.Item name="shipKey">
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>{t("characteristic")}</div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <Checkbox.Group
                        className="checkbox-group"
                        value={contProperty}
                        defaultValue={defaultContPropertyCheckedValues}
                        onChange={handleCheckboxChangeContProperty}
                      >
                        {/* Checkbox "Tất cả" */}
                        <Checkbox value="All">{t("characteristics.all")}</Checkbox>
                        {/* Checkbox các lựa chọn */}
                        {contPropertyOp.map((option) => (
                          <Checkbox
                            key={option.value}
                            style={{ marginRight: "16px" }}
                            value={option.value}
                            disabled={contProperty.includes("All")}
                          >
                            {option.label}
                          </Checkbox>
                        ))}
                      </Checkbox.Group>
                    </div>
                  </div>
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <Checkbox.Group
                      value={contSize}
                      defaultValue={defaultCntrCheckedValues}
                      onChange={handleCheckboxChange}
                    >
                      {/* Checkbox "Tất cả" */}
                      <Checkbox value="All">{t("characteristics.all")}</Checkbox>
                      {/* Checkbox các lựa chọn */}
                      {options.map((option) => (
                        <Checkbox
                          key={option}
                          style={{ marginRight: "16px" }}
                          value={option}
                          disabled={contSize.includes("All")}
                        >
                          {option}
                        </Checkbox>
                      ))}
                    </Checkbox.Group>
                  </div>
                </div>
                <div className="vertical-divider"></div>
              </div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                  width: "20%",
                  height: "100%",
                }}
                className="port-section"
              >
                <div
                  style={{
                    width: "100%",
                  }}
                >
                  <div style={{ fontWeight: "600", marginBottom: "12px" }}>
                    {t("port")}
                  </div>
                  <Form.Item className="filterField" name="port_cd">
                    <CPortSelect label={`${t("loadingPort")}`} />
                  </Form.Item>
                  <Form.Item className="filterField" name="pod">
                    <CPodSelect label={`${t("dischargePort")}`} />
                  </Form.Item>
                  <Form.Item className="filterField" name="fpod">
                    <CportFpodSelect label={`${t("destinationPort")}`} />
                  </Form.Item>
                </div>
                <div className="vertical-divider"></div>
              </div>

              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                  width: "40%",
                  height: "100%",
                }}
                className="info-section"
              >
                <div style={{ fontWeight: "600", width: "100%" }}>
                  {t("ctnInfor")}
                </div>
                <div
                  className="container-info-fields"
                  style={{
                    display: "flex",
                    // gridTemplateColumns: "repeat(3, 1fr)",
                    // gap: "12px",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      marginRight: "12px",
                    }}
                  >
                    <Form.Item className="filterField" name="cntrNo">
                      <CInputLabel label={`${t("ctnNum")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="cntrClass">
                      <CntrClassSelect label={`${t("ctnClass")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="cBlock">
                      <CblockSelect label={`${t("block")}`} />
                    </Form.Item>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      marginRight: "12px",
                    }}
                  >
                    <Form.Item className="filterField" name="oprCD">
                      <CoperatorSelect isOpr label={`${t("operator")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="cntrType">
                      <Cselect
                        label={t("ctnStatus")}
                        style={{ width: "100%", height: "36px" }}
                        allowClear
                        options={[
                          { value: null, label: "*" },
                          { value: "R", label: "Reserved" },
                          { value: "B", label: "Baplie Reserved" },
                          { value: "S", label: "Stacking" },
                          { value: "O", label: "Outgoing" },
                          { value: "I", label: "Incoming" },
                          { value: "D", label: "Delivery" },
                          { value: "Z", label: "Remashalling" },
                        ]}
                      />
                    </Form.Item>
                    <Form.Item className="filterField" name="hangnoingoai">
                      <Cselect
                        label={`${t("domesticOrForeign")}`}
                        options={[
                          { value: null, label: "*" },
                          { value: "L", label: t("domestic") },
                          { value: "F", label: t("foreign") },
                        ]}
                      />
                    </Form.Item>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Form.Item className="filterField" name="status">
                      <CFESelect label={`${t("fullEmpty")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="cargoType">
                      <CcargoTypeSelect label={`${t("cargoType")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="are">
                      <CareaSelect label={`${t("region")}`} />
                    </Form.Item>
                  </div>
                </div>
              </div>
            </Form>

            <div
              style={{
                borderRadius: "4px",
                fontWeight: "bold",
                float: "left",
                // backgroundColor: "white",
              }}
            >
              <Cbutton
                origin={{
                  bgcolor: "#FFF",
                  color: "#5DC9EF",
                  hoverBgColor: "#5DC9EF",
                  hoverColor: "#fff",
                  border: "1px solid #5DC9EF",
                }}
                onClick={toggleModal}
              >
                {t("searchCont")}
              </Cbutton>
              <SearchContainer
                isOpen={shipKey ? isSearchContainerOpen : false}
                onClose={() => setIsSearchContainerOpen(false)}
                onSubmit={(data) => {
                  setCntrNoList(data);
                  setIsSearchContainerOpen(false);
                  form.submit();
                }}
              />
              <span
                style={{
                  paddingLeft: "4px",
                  paddingRight: "12px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  // backgroundColor: "white",
                  // color: "black",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                ({cntrNoList.length} cont)
              </span>
            </div>
            <Button
              className="btn-query"
              onClick={() => {
                form.submit();
              }}
              // type="default"
              style={{
                padding: "12px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                float: "right",
                backgroundColor: "white",
                color: "#EFB008",
                marginRight: "14px",
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("query")}
            </Button>
          </div>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={0}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onSave: onSave,
                hideAdd: true,
                hideDelete: true,
                hideDivider: true,
                // onDelete: deleteRow,
                // onModalOk: handleModalOk,
                // rowSelected,
                showAddRowsModal: false,
                modalInitialCount: 1,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default ContainerListChange;
