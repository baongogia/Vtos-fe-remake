/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CntrTypeSelect from "@/components/basicUI/CapiSelect/ContTypeSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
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
  getOPR,
  getPODTable,
  getPORTCDTable,
  getRow,
  getTLHQTable,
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
import { toast } from "react-toastify";
import "./index.scss";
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
  const contPropertyOp = ["Dry", "Reffer", "Other"];
  const defaultCntrCheckedValues = ["All", ...options];
  const defaultContPropertyCheckedValues = ["All", ...contPropertyOp];
  // Khai báo kiểu dữ liệu của checkedValues là string[]
  const [contSize, setContSizeCheckedValues] = useState<string[]>(
    defaultCntrCheckedValues
  );
  const [contProperty, setContPropertyCheckedValues] = useState<string[]>(
    defaultContPropertyCheckedValues
  );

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
      setContPropertyCheckedValues(["All", ...contPropertyOp]);
    } else {
      setContPropertyCheckedValues(values);
    }
  };
  const [statusOptions] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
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
      const oprCd = await getOPR();
      const options = oprCd.data.data
        .filter((item: any) => item.isOpr === true)
        .map((item: any) => item.cusCD);
      setOprOptions(options);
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
      const fPod = await getFPODTable();
      setFPodOptions(fPod.data.map((item: any) => item.portCD));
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
          label: item.mapaName, // Hiển thị tên
          value: item.mapaCode, // Lưu mã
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
        toast.warning(mes("warning.selectShipFirst"));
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
            key: "fPod",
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
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
        setRowData(res.data.data);
        fetchAllOptions();
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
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

  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]); // Lưu toàn bộ danh sách localSztp

  useEffect(() => {
    const fetchInitialLocalSztp = async () => {
      try {
        const response = await getLocalSZPT(); // Gọi API chỉ một lần
        setLocalSztpOptions(response.data.data); // Lưu danh sách vào state
      } catch (error) {
        console.error("Error fetching initial localSztp data:", error);
      }
    };

    fetchInitialLocalSztp();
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

  const onCellEditingStarted = async (params: any) => {
    try {
      const rowIndex = params.rowIndex; // Xác định hàng hiện tại
      const oprCD = params.data.oprCD; // Lấy giá trị oprCD của hàng hiện tại

      if (!oprCD) {
        setRowOptions((prev) => ({ ...prev, [rowIndex]: [] }));
        return;
      }

      // Gọi hàm fetch với cache
      const options = fetchFilteredLocalSZPTOptions(oprCD);

      // Cập nhật tùy chọn cho hàng hiện tại
      setRowOptions((prev) => {
        const updatedOptions = { ...prev, [rowIndex]: options };

        // Dừng chỉnh sửa ngay sau khi cập nhật
        params.api.refreshCells({
          rowNodes: [params.node],
          columns: ["localSztp"], // Cột có liên quan
        });

        return updatedOptions;
      });
    } catch (error) {
      console.error("Lỗi khi xử lý onCellEditingStarted:", error);
    }
  };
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

    if (rowData.length > 0) {
      loadRowOptions(); // Chỉ chạy khi có dữ liệu trong `rowData`
    }
  }, [rowData, fetchFilteredLocalSZPTOptions]); // Gồm cả rowData và hàm lọc trong dependencies

  const columnDefs = useMemo(
    () => [
      { field: "shipCD", headerName: t("shipKey"), editable: true },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("voyage"), editable: true },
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
        field: "classMode.className",
        headerName: t("class"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cntrClassOptions.map((cntrClass) => cntrClass.label),
        },
        valueFormatter: (params: { value: string }) => {
          const found = cntrClassOptions.find(
            (cntrClass) => cntrClass.value === params.value
          );
          return found ? found.label : params.value;
        },
        valueGetter: (params: {
          data: { classMode: { classCode: string; className: any } };
        }) => {
          const found = cntrClassOptions.find(
            (cntrClass) => cntrClass.value === params.data.classMode?.classCode
          );
          return found ? found.label : params.data.classMode?.className;
        },
        valueSetter: (params: {
          newValue: string;
          data: { classMode: { className: string; classCode: string } };
        }) => {
          const found = cntrClassOptions.find(
            (cntrClass) => cntrClass.label === params.newValue
          );
          if (found) {
            params.data.classMode.className = found.label;
            params.data.classMode.classCode = found.value;
            return true;
          }
          return false;
        },
      },
      {
        field: "status",
        headerName: t("fullEmpty"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: statusOptions.map((item) => item.code),
        },
        valueFormatter: (params: any) => {
          const found = statusOptions.find(
            (item) => item.code === params.value
          );
          return found ? found.value : params.value; // Hiển thị value tương ứng
        },
      },

      {
        field: "stateMode.stateName",
        headerName: t("ctnStatus"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: stateModeOptions.map((stateModee) => stateModee.label),
        },
        valueFormatter: (params: { value: string }) => {
          const found = stateModeOptions.find(
            (stateModee) => stateModee.value === params.value
          );
          return found ? found.label : params.value;
        },
        valueGetter: (params: {
          data: { stateMode: { stateCode: string; stateName: any } };
        }) => {
          const found = stateModeOptions.find(
            (stateModee) =>
              stateModee.value === params.data.stateMode?.stateCode
          );
          return found ? found.label : params.data.stateMode?.stateName;
        },
        valueSetter: (params: {
          newValue: string;
          data: { stateMode: { stateName: string; stateCode: string } };
        }) => {
          const found = stateModeOptions.find(
            (stateModee) => stateModee.label === params.newValue
          );
          if (found) {
            params.data.stateMode.stateName = found.label;
            params.data.stateMode.stateCode = found.value;
            return true;
          }
          return false;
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
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cBayOptions,
        },
      },
      {
        field: "cRow",
        headerName: t("row"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cRowOptions,
        },
      },
      {
        field: "cTier",
        headerName: t("tier"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cTierOptions,
        },
      },
      {
        field: "cArea",
        headerName: t("region"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cAreaOptions,
        },
      },
      {
        field: "portCD",
        headerName: t("loadingPort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "fPod",
        headerName: t("destinationPort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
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
        field: "cargoType.description",
        headerName: t("cargoType"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoOptions.map((cargo) => cargo.label),
        },
        valueFormatter: (params: { value: string }) => {
          const found = cargoOptions.find(
            (cargo) => cargo.value === params.value
          );
          return found ? found.label : params.value;
        },
        valueGetter: (params: {
          data: { cargoType: { value: string; description: any } };
        }) => {
          const found = cargoOptions.find(
            (cargo) => cargo.value === params.data.cargoType?.value
          );
          return found ? found.label : params.data.cargoType?.description;
        },
        valueSetter: (params: {
          newValue: string;
          data: { cargoType: { description: string; value: string } };
        }) => {
          const found = cargoOptions.find(
            (cargo) => cargo.label === params.newValue
          );
          if (found) {
            params.data.cargoType.description = found.label;
            params.data.cargoType.value = found.value;
            return true;
          }
          return false;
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
        field: "customer.cusName",
        headerName: t("cargoOwner"),
        editable: true,
      },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "blNo", headerName: t("blNumber"), editable: true },
      { field: "cmdCD", headerName: t("cmdCD"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "sealNo1", headerName: t("sealNo1"), editable: true },
      { field: "sealNo2", headerName: t("sealNo2"), editable: true },
      { field: "eirNo", headerName: t("eirNo"), editable: true }, //số lệnh
      {
        field: "hangngoaiMode.hangngoaiName",
        headerName: t("IsLocal"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: hangNoiNgoaiOptions.map((mode) => mode.label), // Sử dụng danh sách label
        },
        valueFormatter: (params: { value: string }) => {
          const found = hangNoiNgoaiOptions.find(
            (mode) => mode.value === params.value
          );
          return found ? found.label : params.value; // Hiển thị label dựa trên value
        },
        valueGetter: (params: {
          data: {
            hangngoaiMode: { hangngoaiCode: string; hangngoaiName: any };
          };
        }) => {
          // Lấy `cjModeName` từ `params.data`
          const found = hangNoiNgoaiOptions.find(
            (mode) => mode.value === params.data.hangngoaiMode?.hangngoaiCode
          );
          return found ? found.label : params.data.hangngoaiMode?.hangngoaiName;
        },
        valueSetter: (params: {
          newValue: string;
          data: { dMode: { cjModeName: string; cjModeCD: string } };
        }) => {
          // Khi chỉnh sửa, lưu lại `cjModeName` và `cjModeCD`
          const found = hangNoiNgoaiOptions.find(
            (mode) => mode.label === params.newValue
          );
          if (found) {
            params.data.dMode = {
              cjModeName: found.label,
              cjModeCD: found.value,
            };
            return true;
          }
          return false;
        },
      }, //Hàng nội ngoại
      {
        field: "dMode.cjModeName",
        headerName: t("dMode"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: modeOptions.map((mode) => mode.label), // Sử dụng danh sách label
        },
        valueFormatter: (params: { value: string }) => {
          const found = modeOptions.find((mode) => mode.value === params.value);
          return found ? found.label : params.value; // Hiển thị label dựa trên value
        },
        valueGetter: (params: {
          data: { dMode: { value: string; cjModeName: any } };
        }) => {
          // Lấy `cjModeName` từ `params.data`
          const found = modeOptions.find(
            (mode) => mode.value === params.data.dMode?.value
          );
          return found ? found.label : params.data.dMode?.cjModeName;
        },
        valueSetter: (params: {
          newValue: string;
          data: { dMode: { cjModeName: string; cjModeCD: string } };
        }) => {
          // Khi chỉnh sửa, lưu lại `cjModeName` và `cjModeCD`
          const found = modeOptions.find(
            (mode) => mode.label === params.newValue
          );
          if (found) {
            params.data.dMode = {
              cjModeName: found.label,
              cjModeCD: found.value,
            };
            return true;
          }
          return false;
        },
      }, //phương án
      {
        field: "dMethod.dMethodName",
        headerName: t("dMethod"), ////phương án giao nhận
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: methodOptions.map((method) => method.label),
        },
        valueFormatter: (params: { value: string }) => {
          const found = methodOptions.find(
            (method) => method.value === params.value
          );
          return found ? found.label : params.value; // Hiển thị tên nếu có
        },
        valueGetter: (params: {
          data: { dMethod: { value: string; dMethodName: any } };
        }) => {
          const found = methodOptions.find(
            (method) => method.value === params.data.dMethod?.value
          );
          return found ? found.value : params.data.dMethod?.dMethodName; // Trả về dMethodCD
        },
        valueSetter: (params: {
          newValue: string;
          data: { dMethod: { dMethodName: string; dMethodCD: string } };
        }) => {
          const found = methodOptions.find(
            (method) => method.label === params.newValue
          );
          if (found) {
            params.data.dMethod = {
              dMethodName: found.label,
              dMethodCD: found.value,
            };
            return true;
          }
          return false;
        },
      },
      {
        field: "dModeOut.cjModeName",
        headerName: t("dModeOut"), //phương án xuất
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: modeOptions.map((mode) => mode.label), // Sử dụng danh sách label
        },
        valueFormatter: (params: { value: string }) => {
          const found = modeOptions.find((mode) => mode.value === params.value);
          return found ? found.label : params.value; // Hiển thị label dựa trên value
        },
        valueGetter: (params: {
          data: { dModeOut: { value: string; cjModeName: any } };
        }) => {
          const found = modeOptions.find(
            (mode) => mode.value === params.data.dModeOut?.value
          );
          return found ? found.label : params.data.dModeOut?.cjModeName;
        },
        valueSetter: (params: {
          newValue: string;
          data: { dModeOut: { cjModeName: string; cjModeCD: string } };
        }) => {
          // Khi chỉnh sửa, lưu lại `cjModeName` và `cjModeCD`
          const found = modeOptions.find(
            (mode) => mode.label === params.newValue
          );
          if (found) {
            params.data.dModeOut = {
              cjModeName: found.label,
              cjModeCD: found.value,
            };
            return true;
          }
          return false;
        },
      },
      {
        field: "dMethodOut.dMethodName",
        headerName: t("dMethodOut"), //phương án ra
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: methodOptions.map((method) => method.label),
        },
        valueFormatter: (params: { value: string }) => {
          const found = methodOptions.find(
            (method) => method.value === params.value
          );
          return found ? found.label : params.value; // Hiển thị tên nếu có
        },
        valueGetter: (params: {
          data: { dMethodOut: { dMethodName: string } };
        }) => {
          const found = methodOptions.find(
            (method) => method.label === params.data.dMethodOut?.dMethodName
          );
          return found ? found.value : params.data.dMethodOut?.dMethodName; // Trả về dMethodCD
        },
        valueSetter: (params: {
          newValue: string;
          data: { dMethodOut: { dMethodName: string; dMethodCD: string } };
        }) => {
          const found = methodOptions.find(
            (method) => method.label === params.newValue
          );
          if (found) {
            params.data.dMethodOut = {
              dMethodName: found.label,
              dMethodCD: found.value,
            };
            return true;
          }
          return false;
        },
      },
      {
        field: "cTLHQ",
        headerName: t("cTLHQ"), //TLHQ
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cTLHQOptions.map((tlhq) => tlhq.label),
        },
        valueFormatter: (params: { value: string }) => {
          const found = cTLHQOptions.find(
            (tlhq) => tlhq.value === params.value
          );
          return found ? found.label : params.value;
        },
        valueGetter: (params: { data: { cTLHQ: { value: string } } }) => {
          const found = cTLHQOptions.find(
            (tlhq) => tlhq.value === params.data.cTLHQ?.value
          );
          return found ? found.label : params.data.cTLHQ;
        },
        valueSetter: (params: {
          newValue: string;
          data: { cTLHQ: string };
        }) => {
          const found = cTLHQOptions.find(
            (tlhq) => tlhq.label === params.newValue
          );
          if (found) {
            params.data.cTLHQ = found.label;
            params.data.cTLHQ = found.value;
            return true;
          }
          return false;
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
      const { newValue, api, node } = event;
      const fieldName: any = event.colDef.field; // Tên trường
      setShipYear(event.data.shipYear);
      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          // Lấy danh sách localSztp dựa trên giá trị mới của oprCD
          const options = await fetchFilteredLocalSZPTOptions(newValue);

          if (options.length === 0) {
            // Nếu không có dữ liệu, đặt localSztp về null
            event.data.localSztp = null;

            // Cập nhật `rowData`
            setRowData((prevRowData) =>
              prevRowData.map((row) =>
                row.id === id ? { ...row, localSztp: null } : row
              )
            );

            // Cập nhật `changedValues`
            setChangedValues((prevChangedValues: any) => {
              const existingIndex = prevChangedValues.findIndex(
                (item: any) => item.id === id
              );
              if (existingIndex !== -1) {
                const updatedChangedValues = [...prevChangedValues];
                updatedChangedValues[existingIndex] = {
                  id,
                  data: {
                    ...updatedChangedValues[existingIndex].data,
                    localSztp: null,
                  },
                };
                return updatedChangedValues;
              } else {
                return [
                  ...prevChangedValues,
                  { id, data: { localSztp: null } },
                ];
              }
            });

            // Làm mới ô dữ liệu trong bảng
            api.refreshCells({
              rowNodes: [node],
              columns: ["localSztp"],
            });
            // Hiển thị thông báo
            toast.warning(
              "Không có kích cỡ nội bộ nào phù hợp với OPR được chọn"
            );
          }
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
        }
      }

      // }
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
            event.data.isoSztp = null;
            event.api.refreshCells({
              rowNodes: [event.node],
              columns: ["isoSztp"],
            });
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

      if (fieldName === "classMode.className") {
        const found = cntrClassOptions.find(
          (classMode) => classMode.label === newValue
        );
        if (found) updatedRow.cntrClassCD = found.value;
      }

      if (fieldName === "stateMode.stateName") {
        const found = stateModeOptions.find(
          (stateMode) => stateMode.label === newValue
        );
        if (found) updatedRow.cmStatus = found.value;
      }

      if (fieldName === "cargoType.description") {
        const found = cargoOptions.find((cargo) => cargo.label === newValue);
        if (found) updatedRow.cargoTypeCD = found.value;
      }

      if (fieldName === "hangngoaiMode.hangngoaiName") {
        const found = hangNoiNgoaiOptions.find(
          (cargo) => cargo.value === newValue
        );
        if (found) updatedRow.isLocal = found.value;
      }

      if (fieldName === "dMode.cjModeName") {
        const found = modeOptions.find((mode) => mode.label === newValue);
        if (found) updatedRow.cjModeCD = found.value;
      }

      if (fieldName === "dMethod.dMethodName") {
        const found = methodOptions.find((method) => method.label === newValue);
        if (found) updatedRow.dMethodCD = found.value;
      }

      if (fieldName === "dModeOut.cjModeName") {
        const found = modeOptions.find((modeOut) => modeOut.label === newValue);
        if (found) updatedRow.cjModeOutCD = found.value;
      }

      if (fieldName === "dMethodOut.dMethodName") {
        const found = methodOptions.find(
          (methodOut) => methodOut.label === newValue
        );
        if (found) updatedRow.dMethodOutCD = found.value;
      }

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
      fetchFilteredLocalSZPTOptions,
      validationErrors,
      rowData,
      cntrClassOptions,
      stateModeOptions,
      methodOptions,
      cargoOptions,
      modeOptions,
      hangNoiNgoaiOptions,
    ]
  );
  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    //Kiểm tra tính hợp lệ của từng dòng trước khi lưu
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
    if (editedRows.length === 0) {
      toast.warning(mes("noChangesToSave"));
      return;
    }
    // Định nghĩa các tùy chọn tương ứng với các trường có thể thay đổi
    const fieldOptionsMap: any = {
      "stateMode.stateName": stateModeOptions,
      "classMode.className": cntrClassOptions,
      "cargoType.description": cargoOptions,
      "hangngoaiMode.hangngoaiName": hangNoiNgoaiOptions,
      "dMode.cjModeName": modeOptions,
      "dMethod.dMethodName": methodOptions,
      "dModeOut.cjModeName": modeOptions,
      "dMethodOut.dMethodName": methodOptions,
    };

    try {
      await Promise.all(
        changedValues.map(async (row) => {
          // Giả sử row là đối tượng có thuộc tính 'id' và 'data' có cấu trúc đúng
          const updateData: any = {
            ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
          };
          // Duyệt qua các trường cần xử lý và chuyển đổi
          Object.keys(fieldOptionsMap).forEach((fieldName) => {
            const fieldOptions = fieldOptionsMap[fieldName];

            // Kiểm tra xem trường có trong updateData không và nếu có thì chuyển đổi
            if (updateData[fieldName]) {
              const foundOption = fieldOptions.find(
                (option: any) => option.label === updateData[fieldName]
              );
              if (foundOption) {
                // Chuyển đổi theo các trường yêu cầu
                switch (fieldName) {
                  case "stateMode.stateName":
                    updateData.cmStatus = foundOption.value; // Chuyển thành cmStatus
                    break;
                  case "classMode.className":
                    updateData.cntrClassCD = foundOption.value; // Chuyển thành cntrClassCD
                    break;
                  case "cargoType.description":
                    updateData.cargoTypeCD = foundOption.value; // Chuyển thành cargoTypeCD
                    break;
                  case "dMethod.dMethodName":
                    updateData.dMethodCD = foundOption.value; // Chuyển thành dMethodCD
                    break;
                  case "dMethodOut.dMethodName":
                    updateData.dMethodOutCD = foundOption.value; // Chuyển thành dMethodOutCD
                    break;
                  case "dMode.cjModeName":
                    updateData.cjModeCD = foundOption.value; // Chuyển thành cjModeCD
                    break;
                  case "dModeOut.cjModeName":
                    updateData.cjModeOutCD = foundOption.value; // Chuyển thành cjModeOutCD
                    break;
                  case "hangngoaiMode.hangngoaiName":
                    updateData.isLocal = foundOption.value; // Chuyển thành isLocal
                    break;
                }
                // Xóa trường đã lồng nhau trong đối tượng (nếu cần thiết)
                delete updateData[fieldName];
              }
            }
          });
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
      // Thông báo thành công và xóa dữ liệu đã chỉnh sửa
      toast.success(t("datasave"));
      // console.log("id", row.id);
      // console.log("updateData", updateData);
    } catch (error) {
      console.error("Error updating rows: ", error);
      toast.error(mes("errorUpdate"));
    }
  }, [
    shipYear,
    cargoOptions,
    changedValues,
    cntrClassOptions,
    editedRows.length,
    hangNoiNgoaiOptions,
    methodOptions,
    modeOptions,
    shipKey,
    stateModeOptions,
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
                        value={contProperty}
                        defaultValue={defaultContPropertyCheckedValues}
                        onChange={handleCheckboxChangeContProperty}
                      >
                        {/* Checkbox "Tất cả" */}
                        <Checkbox value="All">Tất cả</Checkbox>
                        {/* Checkbox các lựa chọn */}
                        {contPropertyOp.map((option) => (
                          <Checkbox
                            key={option}
                            style={{ marginRight: "16px" }}
                            value={option}
                            disabled={contProperty.includes("All")}
                          >
                            {option}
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
                      <Checkbox value="All">Tất cả</Checkbox>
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
                className=""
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
                className=""
              >
                <div style={{ fontWeight: "600", width: "100%" }}>
                  {t("ctnInfor")}
                </div>
                <div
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
                      <CntrTypeSelect label={`${t("ctnStatus")}`} />
                    </Form.Item>
                    <Form.Item className="filterField" name="hangnoingoai">
                      <Cselect
                        placeholder={`${t("domesticOrForeign")}`}
                        options={[
                          { value: null, label: "*" },
                          { value: "L", label: "Hàng nội" },
                          { value: "F", label: "Hàng ngoại" },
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
                backgroundColor: "white",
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
                  backgroundColor: "white",
                  color: "black",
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
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons
                onAdd={() => {}}
                onDelete={() => {}}
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              onCellEditingStarted={onCellEditingStarted}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default ContainerListChange;
