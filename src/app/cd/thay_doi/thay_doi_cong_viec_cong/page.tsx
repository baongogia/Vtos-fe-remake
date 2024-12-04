/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoGateOperation } from "@/model/cd/thay_doi/gateOperation";
import { getGateOperation, updateGateOperation } from "@/services/cd/api";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Divider, Form, Row } from "antd";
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
  searchTerm: string;
  shipKeyFromForm?: string;
  date?: any;
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  cntrNo?: string;
  gateJob?: string;
}

const VesselOperationChange: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoGateOperation[]>([]); // Track các dòng đã được chỉnh sửa
  const mes = useTranslations("HandleNotion");
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm();
  const fetchGateOperation = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      fromDate?: string,
      toDate?: string,
      cntrNo?: string,
      gateJob?: string
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "cntrNo", type: "ilike", value: searchTerm }]
          : [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        const res = await getGateOperation(
          searchFilter,
          fromDate,
          toDate,
          cntrNo,
          gateJob
        );
        setRowData(res.data.data);
        // setrowDataTemp(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchGateOperation(
      searchTerm,
      shipKeyFromForm,
      fromDate,
      toDate,
      values.cntrNo,
      values.gateJob
    );
  };
  const [rowData, setRowData] = useState<dtoGateOperation[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("VesselOperationChange");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "eirNo", headerName: t("orderNumber"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "isoSzpt", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: false,
      },
      {
        field: "methodMode.mapaName",
        headerName: t("solution"),
        editable: false,
      },
      {
        field: "allJobType.nameGate",
        headerName: t("workType"),
        editable: false,
      },
      { field: "gateInName", headerName: t("gateIn"), editable: true },
      { field: "gateOutName", headerName: t("gateOut"), editable: true },
      {
        field: "timeIn",
        headerName: t("timeIn"),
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
      },
      {
        field: "timeOut",
        headerName: t("timeOut"),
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
      },
      { field: "isTruckBarge", headerName: t("isTruckBarge"), editable: true },
      { field: "truckNo", headerName: t("vehicleNo"), editable: true },
      { field: "trailersNumber", headerName: t("remoocNo"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "sealNo1", headerName: t("sealNo1"), editable: true },
      { field: "sealNo2", headerName: t("sealNo2"), editable: true },
      { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      { field: "transist", headerName: t("transist"), editable: true },
      { field: "terminalCD", headerName: t("terminalCD"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.id === event.data.id);
      const updatedFields: Partial<dtoGateOperation> = {};
      (Object.keys(event.data) as Array<keyof dtoGateOperation>).forEach(
        (key) => {
          // Nếu giá trị `fdate` thay đổi, chuyển đổi thành ISOString
          if (
            key === "timeIn" ||
            (key === "timeOut" && event.data[key] !== event.oldValue[key])
          ) {
            updatedFields[key] = event.data[key]
              ? new Date(event.data[key]).toISOString()
              : null;
          } else if (event.data[key] !== event.oldValue[key]) {
            updatedFields[key] = event.data[key];
          }
        }
      );
      if (Object.keys(updatedFields).length > 0) {
        if (existingRow) {
          return prev.map((row) =>
            row.id === event.data.id ? { ...row, ...updatedFields } : row
          );
        } else {
          return [...prev, { id: event.data.id, ...updatedFields }];
        }
      }
      return prev;
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      toast.warning(t("noChangesToSave"));
      return;
    }
    try {
      for (const row of editedRows) {
        const { id, ...data } = row;
        if (!id) {
          console.error("Row ID is missing or invalid:", row);
          continue;
        }
        await updateGateOperation(id, data);
      }
      toast.success(t("datasave"));
      setEditedRows([]);
    } catch (error) {
      console.error("Error updating rows: ", error);
      toast.error(t("errorUpdate"));
    }
  }, [editedRows, t]);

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
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            className=""
          >
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              {/* Input */}
              <Row gutter={12} align="middle" style={{ height: "50px" }}>
                <Col className="gutter-row" span={1.2}>
                  <div
                    className=""
                    style={{
                      marginBottom: "20px",
                    }}
                  >
                    {t("filterData")}
                  </div>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={0.4}>
                  <Divider
                    type="vertical"
                    style={{
                      marginBottom: "20px",
                      height: "30px",
                    }}
                  />
                </Col>
                <Col className="gutter-row" span={12}>
                  <Form.Item name="date">
                    <CRangePicker
                      style={{ width: "100%", height: "36px" }}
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
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={0.4}>
                  <Divider
                    type="vertical"
                    style={{
                      marginBottom: "20px",
                      height: "36px",
                    }}
                  />
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={t("contnumber")} />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={12} style={{ display: "flex", height: "50px" }}>
                <Col className="gutter-row" span={1}>
                  <div
                    style={{
                      marginTop: "7px",
                    }}
                  >
                    {t("job")}
                  </div>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="gateJob">
                    <CjobTypeSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("job")}`}
                      isNameGate
                    />
                  </Form.Item>
                </Col>
                <Col
                  className="gutter-row"
                  span={2}
                  style={{ display: "flex", justifyContent: " flex-end" }}
                >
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
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
              <ActionButtons
                isHideDivider={false}
                isAddDelete
                isDeleteDelete
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default VesselOperationChange;
