/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CwGroupSelect from "@/components/basicUI/CapiSelect/WgroupSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoVesselOperation } from "@/model/cd/thay_doi/vesselOperation";
import { ChangedValue } from "@/model/dtoUpdate";
import {
  getCargoType,
  getCntrSztpMap,
  getDeliveryMethod,
  getMethodDelivery,
  getWGroup,
} from "@/services/ca/api";
import { getVesselOperation, updateVesselOperation } from "@/services/cd/api";
import {
  getEquipment,
  getFPODTable,
  getLocalSZPT,
  getOPR,
  getPODTable,
  getPORTCDTable,
} from "@/services/selectTableApi";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { SearchableSelectCellEditor } from "@/utils/client/selectTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Row } from "antd";
import dayjs, { Dayjs } from "dayjs";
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
interface FormValues {
  shipKeyFromForm?: string;
  date?: any;
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  yardJob?: string;
  oprCD?: string;
  status?: string;
  isoSztp?: string;
  jobStatus?: string;
  groupCD?: string;
  cntrNo?: string;
}

const GateOperationChange: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoVesselOperation[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoVesselOperation[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("GateOperationChange");
  const [selectedValue, setSelectedValue] = useState<string>("");
  const [localSZPTOptions, setLocalSZPTOptions] = useState<string[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [workStatusOptions] = useState([
    { label: "A", value: "A" },
    { label: "B", value: "B" },
    { label: "C", value: "C" },
  ]);
  const [statusOptions] = useState([
    { code: "F", value: "Full" },
    { code: "E", value: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: "Hàng nội" },
    { value: "F", label: "Hàng ngoại" },
  ]);
  const [equipmentOptions, setEquipmentOptions] = useState<string[]>([]);
  const [equipmentOptions1, setEquipmentOptions1] = useState<string[]>([]);
  const [equipmentOptions2, setEquipmentOptions2] = useState<string[]>([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [methodOptions, setMethodOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [modeOptions, setModeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [groupOptions, setGroupOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);

  const [form] = Form.useForm();
  const fetchAllOptions = useCallback(async () => {
    try {
      const oprCd = await getOPR();
      const options = oprCd.data.data
        .filter((item: any) => item.isOpr === true)
        .map((item: any) => item.cusCD);
      // Ensure the special item is always included
      const enhancedOptions = ["", ...options];
      setOprOptions(enhancedOptions);
      const deliRes = await getDeliveryMethod();
      setMethodOptions(
        deliRes.data.data.map((item: any) => ({
          label: item.dMethodName, // Hiển thị tên
          value: item.dMethodCD, // Lưu mã
        }))
      );
      const equNo = await getEquipment();
      const equNoOptions = equNo.data.data;
      const gcOptions = equNoOptions
        .filter((item: any) => item.equType1 === "GC")
        .map((item: any) => item.equNo);
      const ytOptions = equNoOptions
        .filter((item: any) => item.equType1 === "YT")
        .map((item: any) => item.equNo);
      const rsOptions = equNoOptions
        .filter((item: any) => item.equType1 === "RS")
        .map((item: any) => item.equNo);
      setEquipmentOptions(["", ...gcOptions]);
      setEquipmentOptions1(["", ...ytOptions]);
      setEquipmentOptions2(["", ...rsOptions]);

      const cargoRes = await getCargoType();
      setCargoOptions(
        cargoRes.data.data.map((item: any) => ({
          label: item.description, // Hiển thị tên
          value: item.code, // Lưu mã
        }))
      );
      const methodRes = await getMethodDelivery();
      setModeOptions(
        methodRes.data.data.map((item: any) => ({
          label: item.cjModeName, // Hiển thị tên
          value: item.cjModeCD, // Lưu mã
        }))
      );
      const groupRes = await getWGroup();
      setGroupOptions(
        groupRes.data.data.map((item: any) => ({
          label: item.wGroupName,
          value: item.wGroupCD,
        }))
      );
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
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const fetchVesselOperation = useCallback(
    async (
      shipKeyFromForm?: string,
      fromDate?: string,
      toDate?: string,
      yardJob?: string,
      oprCD?: string,
      status?: string,
      isoSztp?: string,
      jobStatus?: string,
      groupCD?: string,
      cntrNo?: string
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (isoSztp)
          searchFilter.push({
            key: "isoSztp",
            type: FilterOperationType.IContains,
            value: isoSztp,
          });
        if (jobStatus)
          searchFilter.push({
            key: "jobStatus",
            type: FilterOperationType.IContains,
            value: jobStatus,
          });
        if (groupCD)
          searchFilter.push({
            key: "groupCD",
            type: FilterOperationType.IContains,
            value: groupCD,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        const res = await getVesselOperation(
          searchFilter,
          fromDate,
          toDate,
          yardJob
        );
        const data = res.data.data;
        if (data.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
        setRowData(data);
        fetchAllOptions();
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const fetchOptions = useCallback(async (selectedValue: string) => {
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
      const localSZPTs = localSztp.data.data.map((item: any) => item.localSztp);
      // Ensure the special item is always included
      const enhancedOptions = ["", ...localSZPTs];
      setLocalSZPTOptions(enhancedOptions);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);
  useEffect(() => {
    fetchOptions(selectedValue); // Gọi lại hàm fetchOptions khi selectedValue thay đổi
  }, [selectedValue, fetchOptions]); // Đặt fetchOptions và selectedValue làm dependencies

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchVesselOperation(
      shipKeyFromForm,
      fromDate,
      toDate,
      values.yardJob,
      values.oprCD,
      values.status,
      values.isoSztp,
      values.jobStatus,
      values.groupCD,
      values.cntrNo
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      {
        field: "oprCD",
        headerName: t("operator"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
          onValueChange: (newValue: string) => {
            setSelectedValue(newValue); // Lưu giá trị mới vào state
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
        headerName: t("localSztp"),
        editable: true,
        cellEditor: SearchableSelectCellEditor,
        cellEditorParams: {
          values: localSZPTOptions,
        },
      },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      {
        field: "status",
        headerName: t("feType"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: statusOptions.map((item) => item.code),
        },
        valueFormatter: (params) => {
          const found = statusOptions.find(
            (item) => item.code === params.value
          );
          return found ? found.value : params.value; // Hiển thị value tương ứng
        },
      },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: false,
      },
      {
        field: "cargoType.description",
        headerName: t("cargoType"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: cargoOptions.map((cargo) => cargo.label),
        },
        valueFormatter: (params) => {
          const found = cargoOptions.find(
            (cargo) => cargo.value === params.value
          );
          return found ? found.label : params.value;
        },
        valueGetter: (params) => {
          const found = cargoOptions.find(
            (cargo) => cargo.value === params.data.cargoType?.value
          );
          return found ? found.label : params.data.cargoType?.description;
        },
        valueSetter: (params) => {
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
      {
        field: "isLocal",
        headerName: t("domesticOrForeign"),
        editable: true,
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
      },
      {
        field: "allJobType.nameQuay",
        headerName: t("jobType"),
        editable: false,
      },
      {
        field: "wGroup.wGroupName",
        headerName: t("team"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: groupOptions.map((group) => group.label),
        },
        valueFormatter: (params) => {
          const found = groupOptions.find(
            (group) => group.value === params.value
          );
          return found ? found.label : params.value;
        },
        valueGetter: (params) => {
          const found = groupOptions.find(
            (group) => group.value === params.data.wGroup?.value
          );
          return found ? found.label : params.data.wGroup?.wGroupName;
        },
        valueSetter: (params) => {
          const found = groupOptions.find(
            (group) => group.label === params.newValue
          );
          if (found) {
            params.data.wGroup = {
              wGroupName: found.label,
              groupCD: found.value,
            };
            return true;
          }
          return false;
        },
      },
      {
        field: "startDate",
        headerName: t("startDate"),
        editable: true,
        width: 220,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "fdate",
        headerName: t("endDate"),
        editable: true,
        width: 220,
        cellEditor: DatepickerCellEditor,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : "";
        },
      },
      {
        field: "cMaLoaiPT1",
        headerName: t("equipment"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: equipmentOptions,
        },
      },
      {
        field: "cMaLoaiPT2",
        headerName: t("tractor"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: equipmentOptions1,
        },
      },
      {
        field: "rs",
        headerName: t("forklift"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: equipmentOptions2,
        },
      },
      { field: "remark", headerName: t("notes"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      { field: "sealNo1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNo2", headerName: t("sealNumber2"), editable: true },
      {
        field: "position",
        headerName: t("position"),
        editable: true,
        valueGetter: (params: any) => {
          const { cVBay, cVRow, cVTier } = params.data;
          return [cVBay, cVRow, cVTier].filter(Boolean).join("-");
        },
        valueSetter: (params: any) => {
          const value = params.newValue;
          const [cVBay, cVRow, cVTier] = value.split("-");
          params.data.cVBay = cVBay;
          params.data.cVRow = cVRow;
          params.data.cVTier = cVTier;
          return true;
        },
      },
      {
        field: "jobStatus",
        headerName: t("jobStatus"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: workStatusOptions.map((status) => status.value),
        },
        valueFormatter: (params) => {
          const found = workStatusOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.value : params.value;
        },
      },
      {
        field: "poLoading",
        headerName: t("loadingPort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "poDischarge",
        headerName: t("dischargePort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "fpoDischarge",
        headerName: t("destinationPort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      {
        field: "deliveryMode.cjModeName",
        headerName: t("plan"),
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
          data: { deliveryMode: { value: string; cjModeName: any } };
        }) => {
          // Lấy `cjModeName` từ `params.data`
          const found = modeOptions.find(
            (mode) => mode.value === params.data.deliveryMode?.value
          );
          return found ? found.label : params.data.deliveryMode?.cjModeName;
        },
        valueSetter: (params: {
          newValue: string;
          data: { deliveryMode: { cjModeName: string; cjModeCD: string } };
        }) => {
          // Khi chỉnh sửa, lưu lại `cjModeName` và `cjModeCD`
          const found = modeOptions.find(
            (mode) => mode.label === params.newValue
          );
          if (found) {
            params.data.deliveryMode = {
              cjModeName: found.label,
              cjModeCD: found.value,
            };
            return true;
          }
          return false;
        },
      },
      {
        field: "deliveryMethod.dMethodName",
        headerName: t("deliveryMethod"),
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
          data: { deliveryMethod: { value: string; dMethodName: any } };
        }) => {
          const found = methodOptions.find(
            (method) => method.value === params.data.deliveryMethod?.value
          );
          return found ? found.value : params.data.deliveryMethod?.dMethodName; // Trả về dMethodCD
        },
        valueSetter: (params: {
          newValue: string;
          data: { deliveryMethod: { dMethodName: string; dMethodCD: string } };
        }) => {
          const found = methodOptions.find(
            (method) => method.label === params.newValue
          );
          if (found) {
            params.data.deliveryMethod = {
              dMethodName: found.label,
              dMethodCD: found.value,
            };
            return true;
          }
          return false;
        },
      },
      {
        field: "deliveryModeOut.cjModeName",
        headerName: t("exitPlan"),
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
          data: { deliveryModeOut: { value: string; cjModeName: any } };
        }) => {
          const found = modeOptions.find(
            (mode) => mode.value === params.data.deliveryModeOut?.value
          );
          return found ? found.label : params.data.deliveryModeOut?.cjModeName;
        },
        valueSetter: (params: {
          newValue: string;
          data: { deliveryModeOut: { cjModeName: string; cjModeCD: string } };
        }) => {
          // Khi chỉnh sửa, lưu lại `cjModeName` và `cjModeCD`
          const found = modeOptions.find(
            (mode) => mode.label === params.newValue
          );
          if (found) {
            params.data.deliveryModeOut = {
              cjModeName: found.label,
              cjModeCD: found.value,
            };
            return true;
          }
          return false;
        },
      },
      {
        field: "deliveryMethodOut.dMethodName",
        headerName: t("exitMethod"),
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
          data: { deliveryMethodOut: { value: string; dMethodName: string } };
        }) => {
          const found = methodOptions.find(
            (method) => method.value === params.data.deliveryMethodOut?.value
          );
          return found
            ? found.value
            : params.data.deliveryMethodOut?.dMethodName; // Trả về dMethodCD
        },
        valueSetter: (params: {
          newValue: string;
          data: {
            deliveryMethodOut: { dMethodName: string; dMethodCD: string };
          };
        }) => {
          const found = methodOptions.find(
            (method) => method.label === params.newValue
          );
          if (found) {
            params.data.deliveryMethodOut = {
              dMethodName: found.label,
              dMethodCD: found.value,
            };
            return true;
          }
          return false;
        },
      },
      {
        field: "workerCD",
        headerName: t("workerTeam"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: groupOptions.map((item) => item.value),
        },
        valueFormatter: (params) => {
          const found = hangNoiNgoaiOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.value : params.value;
        },
      },
      {
        field: "updatedBy",
        headerName: t("employee"),
        editable: true,
      },
    ],
    [
      t,
      statusOptions,
      modeOptions,
      methodOptions,
      cargoOptions,
      groupOptions,
      workStatusOptions,
      portCDOptions,
      podOptions,
      fPodOptions,
      hangNoiNgoaiOptions,
      oprOptions,
      localSZPTOptions,
      equipmentOptions,
      equipmentOptions1,
      equipmentOptions2,
    ] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  // const onCellValueChanged = useCallback(
  //   (event: CellValueChangedEvent) => {
  //     const updatedRow = { ...event.data };

  //     // Nếu thay đổi `deliveryMethod.dMethodName`, cập nhật `dMethodCD`
  //     if (event.colDef.field === "deliveryMethod.dMethodName") {
  //       const found = methodOptions.find(
  //         (method) => method.label === event.newValue
  //       );
  //       if (found) {
  //         updatedRow.dMethodCD = found.value; // Lưu `dMethodCD` thay vì `dMethodName`
  //       }
  //     }
  //     if (event.colDef.field === "deliveryMethodOut.dMethodName") {
  //       const found = methodOptions.find(
  //         (methodOut) => methodOut.label === event.newValue
  //       );
  //       if (found) {
  //         updatedRow.dMethodOutCD = found.value; // Lưu `dMethodCD` thay vì `dMethodName`
  //       }
  //     }
  //     if (event.colDef.field === "cargoType.description") {
  //       const found = cargoOptions.find(
  //         (cargo) => cargo.label === event.newValue
  //       );
  //       if (found) {
  //         updatedRow.cargoTypeCD = found.value;
  //       }
  //     }
  //     if (event.colDef.field === "deliveryMode.cjModeName") {
  //       const found = modeOptions.find((mode) => mode.label === event.newValue);
  //       if (found) {
  //         updatedRow.cjModeCD = found.value;
  //       }
  //     }
  //     if (event.colDef.field === "deliveryModeOut.cjModeName") {
  //       const found = modeOptions.find(
  //         (modeOut) => modeOut.label === event.newValue
  //       );
  //       if (found) {
  //         updatedRow.cjModeOutCD = found.value;
  //       }
  //     }
  //     if (event.colDef.field === "wGroup.wGroupName") {
  //       const found = groupOptions.find(
  //         (group) => group.label === event.newValue
  //       );
  //       if (found) {
  //         updatedRow.groupCD = found.value;
  //       }
  //     }

  //     setEditedRows((prev) => {
  //       const existingRow = prev.find((row) => row.id === updatedRow.id);
  //       if (existingRow) {
  //         return prev.map((row) =>
  //           row.id === updatedRow.id ? updatedRow : row
  //         );
  //       }
  //       return [...prev, updatedRow];
  //     });
  //   },
  //   [methodOptions, cargoOptions, modeOptions, groupOptions]
  // );

  // Lưu các dòng đã chỉnh sửa

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const fieldName: any = event.colDef.field; // Tên trường
      const newValue = event.newValue; // Giá trị mới
      if (event.data.oprCD) {
        setSelectedValue(event.data.oprCD);
      } else {
        setSelectedValue(""); // Nếu không có giá trị thì xóa selectedValue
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
            return;
          } else {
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

      if (fieldName === "deliveryMethod.dMethodName") {
        const found = methodOptions.find((method) => method.label === newValue);
        if (found) {
          updatedRow.dMethodCD = found.value; // Lưu `dMethodCD` thay vì `dMethodName`
        }
      }
      if (fieldName === "deliveryMethodOut.dMethodName") {
        const found = methodOptions.find(
          (methodOut) => methodOut.label === newValue
        );
        if (found) {
          updatedRow.dMethodOutCD = found.value; // Lưu `dMethodCD` thay vì `dMethodName`
        }
      }
      if (fieldName === "cargoType.description") {
        const found = cargoOptions.find((cargo) => cargo.label === newValue);
        if (found) {
          updatedRow.cargoTypeCD = found.value;
        }
      }
      if (fieldName === "deliveryMode.cjModeName") {
        const found = modeOptions.find((mode) => mode.label === newValue);
        if (found) {
          updatedRow.cjModeCD = found.value;
        }
      }
      if (fieldName === "deliveryModeOut.cjModeName") {
        const found = modeOptions.find((modeOut) => modeOut.label === newValue);
        if (found) {
          updatedRow.cjModeOutCD = found.value;
        }
      }
      if (fieldName === "wGroup.wGroupName") {
        const found = groupOptions.find((group) => group.label === newValue);
        if (found) {
          updatedRow.groupCD = found.value;
        }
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
    [methodOptions, cargoOptions, modeOptions, hangNoiNgoaiOptions, rowData]
  );

  // const onSave = useCallback(async () => {
  //   if (editedRows.length === 0) {
  //     toast.warning(t("noChangesToSave"));
  //     return;
  //   }

  //   try {
  //     // Lặp qua các dòng đã chỉnh sửa
  //     for (const row of editedRows) {
  //       const {
  //         id,
  //         deliveryMethod,
  //         cargoType,
  //         deliveryMode,
  //         wGroup,
  //         deliveryMethodOut,
  //         deliveryModeOut,
  //         updatedBy,
  //         ...data
  //       } = row;
  //       if (!id) {
  //         console.error("Row ID is missing or invalid:", row);
  //         continue;
  //       }
  //       data.myUser = updatedBy;
  //       // Nếu có thay đổi về deliveryMethod, đảm bảo cập nhật dMethodCD
  //       if (deliveryMethod) {
  //         const foundMethodOut = methodOptions.find(
  //           (method) => method.label === deliveryMethod.dMethodName
  //         );
  //         if (foundMethodOut) {
  //           data.dMethodCD = foundMethodOut.value; // Cập nhật dMethodCD
  //         }
  //       }
  //       if (deliveryMethodOut) {
  //         const foundMethod = methodOptions.find(
  //           (method) => method.label === deliveryMethodOut.dMethodName
  //         );
  //         if (foundMethod) {
  //           data.dMethodOutCD = foundMethod.value;
  //         }
  //       }
  //       if (cargoType) {
  //         const foundCargo = cargoOptions.find(
  //           (cargo) => cargo.label === cargoType.description
  //         );
  //         if (foundCargo) {
  //           data.cargoTypeCD = foundCargo.value; // Cập nhật dMethodCD
  //         }
  //       }
  //       if (deliveryMode) {
  //         const foundMode = modeOptions.find(
  //           (mode) => mode.label === deliveryMode.cjModeName
  //         );
  //         if (foundMode) {
  //           data.cjModeCD = foundMode.value; // Cập nhật dMethodCD
  //         }
  //       }
  //       if (deliveryModeOut) {
  //         const foundMode = modeOptions.find(
  //           (modeOut) => modeOut.label === deliveryModeOut.cjModeName
  //         );
  //         if (foundMode) {
  //           data.cjModeOutCD = foundMode.value; // Cập nhật dMethodCD
  //         }
  //       }
  //       if (wGroup) {
  //         const foundGroup = groupOptions.find(
  //           (mode) => mode.label === wGroup.wGroupName
  //         );
  //         if (foundGroup) {
  //           data.groupCD = foundGroup.value; // Cập nhật dMethodCD
  //         }
  //       }

  //       // Thực hiện cập nhật dòng
  //       await updateVesselOperation(id, data);
  //     }

  //     // Thông báo thành công và xóa dữ liệu đã chỉnh sửa
  //     toast.success(t("datasave"));
  //     setEditedRows([]);
  //   } catch (error) {
  //     console.error("Error updating rows: ", error);
  //     toast.error(t("errorUpdate"));
  //   }
  // }, [editedRows, methodOptions, cargoOptions, modeOptions, groupOptions, t]);

  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      toast.warning(t("noChangesToSave"));
      return;
    }
    // Định nghĩa các tùy chọn tương ứng với các trường có thể thay đổi
    const fieldOptionsMap: any = {
      "deliveryMethod.dMethodName": methodOptions,
      "deliveryMethodOut.dMethodName": methodOptions,
      "cargoType.description": cargoOptions,
      "deliveryMode.cjModeName": modeOptions,
      "deliveryModeOut.cjModeName": modeOptions,
      "wGroup.wGroupName": groupOptions,
    };

    try {
      await Promise.all(
        changedValues.map(async (row) => {
          // Giả sử row là đối tượng có thuộc tính 'id' và 'data' có cấu trúc đúng
          const updateData: any = {
            ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
          };
          updateData.myUser = row.data.updatedBy; // Thêm trường myUser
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
                  case "deliveryMethod.dMethodName":
                    updateData.dMethodCD = foundOption.value;
                    break;
                  case "deliveryMethodOut.dMethodName":
                    updateData.dMethodOutCD = foundOption.value;
                    break;
                  case "cargoType.description":
                    updateData.cargoTypeCD = foundOption.value;
                    break;
                  case "deliveryMode.cjModeName":
                    updateData.cjModeCD = foundOption.value;
                    break;
                  case "deliveryModeOut.cjModeName":
                    updateData.cjModeOutCD = foundOption.value;
                    break;
                  case "wGroup.wGroupName":
                    updateData.groupCD = foundOption.value;
                    break;
                }
                // Xóa trường đã lồng nhau trong đối tượng (nếu cần thiết)
                delete updateData[fieldName];
              }
            }
          });
          await updateVesselOperation(row.id, updateData);
          setEditedRows([]);
          setChangedValues([]);
          // Thông báo thành công và xóa dữ liệu đã chỉnh sửa
          toast.success(t("datasave"));
        })
      );
    } catch (error) {
      console.error("Error updating rows: ", error);
      toast.error(t("errorUpdate"));
    }
  }, [
    cargoOptions,
    changedValues,
    groupOptions,
    editedRows.length,
    hangNoiNgoaiOptions,
    methodOptions,
    modeOptions,
    t,
  ]);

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
      {/* Content */}
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              <Row
                gutter={12}
                style={{
                  marginBottom: "12px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Col className="gutter-row" span={5}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="date" style={{ margin: 0 }}>
                    <CRangePicker
                      style={{ width: "100%", height: "36px" }}
                      onChange={(dates) => {
                        if (dates && dates[0] && dates[1]) {
                          // Lấy giá trị fromDate và toDate dưới dạng ISO string
                          const fromDate = dates[0].toISOString();
                          const toDate = dates[1].toISOString();
                          form.setFieldsValue({
                            fromDate,
                            toDate,
                          });
                        } else {
                          form.setFieldsValue({
                            fromDate: undefined,
                            toDate: undefined,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="yardJob" style={{ margin: 0 }}>
                    <CjobTypeSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("job")}`}
                      isNameQuay
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="oprCD" style={{ margin: 0 }}>
                    <CoperatorSelect
                      isOpr
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("operator")}`}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Form.Item name="status" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={"F/E"}
                      options={[
                        { label: "F", value: "F" },
                        { label: "E", value: "E" },
                      ]}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={12} style={{ marginBottom: "12px" }}>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="isoSztp" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("size")}`}
                      options={[
                        { label: "*", value: "" },
                        { label: "20", value: "20" },
                        { label: "40", value: "40" },
                        { label: "45", value: "45" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="jobStatus" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      label={t("jobStatus")}
                      options={[
                        { label: "A", value: "A" },
                        { label: "B", value: "B" },
                        { label: "C", value: "C" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="groupCD" style={{ margin: 0 }}>
                    <CwGroupSelect
                      style={{ width: "100%", height: "36px" }}
                      label={t("group")}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("contnumber")} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "17px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      textAlign: "center",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
              </Row>
            </Form>
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons onSave={onSave} />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={7}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default GateOperationChange;
