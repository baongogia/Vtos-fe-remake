/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import SearchContainer from "@/components/SearchContainer";
import { dtoYardOperation } from "@/model/cd/thay_doi/yardOperation";
import { ChangedValue } from "@/model/dtoUpdate";
import { getYardOperation, updateYardOperation } from "@/services/cd/api";
import "./index.scss";
import {
  getEquipment,
  getFPODTable,
  getPODTable,
  getPORTCDTable,
} from "@/services/selectTableApi";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form } from "antd";
import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
dayjs.extend(utc);

interface FormValues {
  shipKeyFromForm?: string;
  date?: any;
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  yardJob?: string;
}

const YardOperationChange: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("YardOperationChange");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoYardOperation[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoYardOperation[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [workStatusOptions] = useState([
    { label: "A", value: "A" },
    { label: "C", value: "C" },
  ]);
  const [paymentMethod] = useState([
    { label: t("payNow"), value: "C" },
    { label: t("payThen"), value: "M" },
  ]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [equipmentOptions, setEquipmentOptions] = useState<string[]>([]);
  const [equipmentOptions1, setEquipmentOptions1] = useState<string[]>([]);
  const [equipmentOptions2, setEquipmentOptions2] = useState<string[]>([]);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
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
      const portCd = await getPORTCDTable();
      const ports = portCd.data.map((item: any) => item.portCD);
      const enhancedPort = ["", ...ports];
      setPortCDOptions(enhancedPort);

      const pod = await getPODTable();
      const pods = pod.data.map((item: any) => item.portCD);
      const enhancedPod = ["", ...pods];
      setPodOptions(enhancedPod);

      const fpol = await getFPODTable();
      const fPods = fpol.data.map((item: any) => item.portCD);
      const enhancedfPod = ["", ...fPods];
      setFPodOptions(enhancedfPod);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  const fetchYardOperation = useCallback(
    async (
      shipKeyFromForm?: string,
      fromDate?: string,
      toDate?: string,
      cntrNo?: string[],
      yardJob?: string
    ) => {
      if (!shipKeyFromForm) {
        showWarning(mes("warning.selectShipFirst"));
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
        if (cntrNo && cntrNo.length > 0) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.InStrings,
            value: cntrNo,
          });
        }
        const res = await getYardOperation(
          searchFilter,
          fromDate,
          toDate,
          yardJob
        );
        const data = res.data.data;
        if (data.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setRowData(data);
        fetchAllOptions();
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchYardOperation(
      shipKeyFromForm,
      fromDate,
      toDate,
      cntrNo,
      values.yardJob
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "vesselSchedule",
        headerName: t("vesselYearVoyage"),
        editable: false,
        valueGetter: (params) => {
          const { shipCD, shipYear, shipVoy } =
            params.data?.vesselSchedule || {};
          return `${shipCD || ""}/${shipYear || ""}/${shipVoy || ""}`;
        },
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      // { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "localSztp", headerName: t("localSztp"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "cFE", headerName: t("feType"), editable: false },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: false,
      },
      {
        field: "allJobType.nameYard",
        headerName: t("jobType"),
        editable: false,
      },
      {
        field: "cJobStatus",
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
        field: "fdate",
        headerName: t("completionDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor", // Sử dụng editor mặc định của AG-Grid
        valueFormatter: (params) => {
          const date = dayjs(params.value).utc();
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
      },
      {
        field: "equ",
        headerName: t("terminal"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: equipmentOptions,
        },
      },
      {
        field: "equPre",
        headerName: t("yard"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: equipmentOptions2,
        },
      },
      {
        field: "ctractor",
        headerName: t("yardTruck"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: equipmentOptions1,
        },
      },
      { field: "ordNo", headerName: t("orderNumber"), editable: false },
      {
        field: "cPOL",
        headerName: t("loadingPort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: portCDOptions,
        },
      },
      {
        field: "cPOD",
        headerName: t("dischargePort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: podOptions,
        },
      },
      {
        field: "cFPOD",
        headerName: t("destinationPort"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: fPodOptions,
        },
      },
      {
        field: "deliveryMode.cjModeName",
        headerName: t("solution"),
        editable: false,
      },
      {
        field: "deliveryMethod.dMethodName",
        headerName: t("deliveryMethod"),
        editable: false,
      },
      {
        field: "paymentType",
        headerName: t("paymentMethod"),
        editable: true,
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: paymentMethod.map((status) => status.value),
        },
        valueFormatter: (params) => {
          const found = paymentMethod.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
      { field: "billChk", headerName: t("billCheck"), editable: true },
      { field: "payerType", headerName: t("customerType"), editable: true },
      { field: "payer", headerName: t("orderCode"), editable: false },
      { field: "cBlock", headerName: t("block"), editable: false },
      { field: "cBay", headerName: t("bay"), editable: false },
      { field: "cRow", headerName: t("row"), editable: false },
      { field: "cTier", headerName: "Tier", editable: false },
      { field: "cArea", headerName: "Area", editable: false },
      {
        field: "equDriver",
        headerName: t("forkliftDriver"),
        editable: true,
      },
    ],
    [
      t,
      workStatusOptions,
      paymentMethod,
      equipmentOptions,
      equipmentOptions1,
      equipmentOptions2,
      portCDOptions,
      podOptions,
      fPodOptions,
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

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
    const id = event.data.id; // Lấy id của dòng
    const fieldName: any = event.colDef.field; // Tên trường
    const newValue = event.newValue; // Giá trị mới
    setChangedValues((prevChangedValues) => {
      // Kiểm tra xem id đã có trong mảng chưa
      const existingItemIndex = prevChangedValues.findIndex(
        (item) => item.id === id
      );

      if (existingItemIndex !== -1) {
        // Nếu đã có, cập nhật giá trị của trường tương ứng trong phần data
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
        // Nếu chưa có, thêm một đối tượng mới vào mảng
        return [...prevChangedValues, { id, data: { [fieldName]: newValue } }];
      }
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showWarning(t("noChangesToSave"));
      return;
    }
    if (changedValues.length > 0) {
      try {
        await Promise.all(
          changedValues.map(async (row) => {
            await updateYardOperation(row.id, row.data);
          })
        );
        const shipKey = form.getFieldValue("shipKey");
        showSuccess(t("datasave"));
        fetchYardOperation(shipKey);
        setEditedRows([]);
      } catch (error: any) {
        const errorMessage = error.response?.data.message || t("errorUpdate");
        showError(errorMessage);
        console.log(error);
      }
    } else {
      console.log("Error when updated.");
    }
  }, [editedRows, t, changedValues]);

  const [outGateDate, setOutGateDate] = useState({
    createdAt: false,
  });

  const handleDateChange = (key: keyof typeof outGateDate) => {
    if (key === "createdAt") {
      const allSelected = !outGateDate.createdAt;
      setOutGateDate({
        createdAt: allSelected,
      });
    }
  };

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
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              {/* Input */}
              <div style={{ width: "100%", display: "flex", gap: "12px" }}>
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>

                <Col className="gutter-row" style={{ width: "11%" }}>
                  <Form.Item name="roiCauRaPhao" valuePropName="checked">
                    <CcheckBox
                      checked={outGateDate.createdAt}
                      onChange={() => handleDateChange("createdAt")}
                    >
                      {t("outGateDate")}
                    </CcheckBox>
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <Form.Item
                    name="date"
                    style={{ margin: 0 }}
                    initialValue={[
                      dayjs().startOf("day"), // Giá trị mặc định: 00:00 ngày hiện tại
                      dayjs().endOf("day"), // Giá trị mặc định: 23:59 ngày hiện tại
                    ]}
                  >
                    <CRangePicker
                      // label={t("fromDate")}
                      label={[t("fromDate"), t("toDate")]}
                      placeholder={["", ""]}
                      style={{ width: "100%", height: "36px" }}
                      disabled={!outGateDate.createdAt} // Disable nếu không check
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
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("contnumber")} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <Form.Item name="gateJob" style={{ margin: 0 }}>
                    <CjobTypeSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("job")}`}
                      isNameGate
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "8%" }}>
                  <Button
                    htmlType="submit"
                    className="btn-query"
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
                      width: "100%",
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
                <Col
                  className="gutter-row"
                  span={4}
                  style={{ display: "flex", height: "36px" }}
                >
                  <Cbutton
                    origin={{
                      bgcolor: "#FFF",
                      color: "#5DC9EF",
                      hoverBgColor: "#5DC9EF",
                      hoverColor: "#fff",
                      border: "1px solid gray",
                    }}
                    onClick={toggleModal}
                  >
                    {t("searchCont")}
                  </Cbutton>
                  <SearchContainer
                    isOpen={isSearchContainerOpen}
                    onClose={() => setIsSearchContainerOpen(false)}
                    onSubmit={(data) => {
                      setCntrNo(data);
                      setIsSearchContainerOpen(false);
                      form.submit();
                    }}
                  />
                  <span
                    style={{
                      paddingTop: "7px",
                      paddingLeft: "4px",
                      paddingRight: "12px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    ({cntrNo.length} cont)
                  </span>
                </Col>
              </div>
            </Form>
          </div>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={7}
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
                showAddRowsModal: true,
                modalInitialCount: 1,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default YardOperationChange;
