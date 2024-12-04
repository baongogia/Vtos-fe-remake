/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import SearchContainer from "@/components/SearchContainer";
import { dtoYardOperation } from "@/model/cd/thay_doi/yardOperation";
import { getYardOperation, updateYardOperation } from "@/services/cd/api";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";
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
  searchTerm: string;
  shipKeyFromForm?: string;
  date?: any;
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  yardJob?: string;
}

const YardOperationChange: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoYardOperation[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoYardOperation[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm();
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("YardOperationChange");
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

  const fetchYardOperation = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      fromDate?: string,
      toDate?: string,
      cntrNo?: string[],
      yardJob?: string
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
        setRowData(res.data.data);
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
    fetchYardOperation(
      searchTerm,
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
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "isoSZTP", headerName: t("isoSize"), editable: false },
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
      { field: "cJobStatus", headerName: t("jobStatus"), editable: true },
      {
        field: "fdate",
        headerName: t("completionDate"),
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
      { field: "equ", headerName: t("terminal"), editable: true },
      { field: "equPre", headerName: t("yard"), editable: true },
      { field: "ctractor", headerName: t("yardTruck"), editable: true },
      { field: "ordNo", headerName: t("orderNumber"), editable: false },
      { field: "cPOL", headerName: t("loadingPort"), editable: true },
      {
        field: "cPOD",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "cFPOD",
        headerName: t("destinationPort"),
        editable: true,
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
      },
      { field: "billChk", headerName: t("billCheck"), editable: true },
      { field: "payerType", headerName: t("customerType"), editable: true },
      { field: "payer", headerName: t("orderCode"), editable: false },
      { field: "cBlock", headerName: t("block"), editable: false },
      { field: "cBay", headerName: t("bay"), editable: false },
      { field: "cRow", headerName: t("row"), editable: false },
      { field: "cTier", headerName: t("tier"), editable: false },
      { field: "cArea", headerName: t("area"), editable: false },
      {
        field: "equDriver",
        headerName: t("forkliftDriver"),
        editable: true,
      },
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

      const updatedFields: Partial<dtoYardOperation> = {};
      (Object.keys(event.data) as Array<keyof dtoYardOperation>).forEach(
        (key) => {
          // Nếu giá trị `fdate` thay đổi, chuyển đổi thành ISOString
          if (key === "fdate" && event.data[key] !== event.oldValue[key]) {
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
        const { id, ...data } = row; // Tách id truyền API
        if (!id) {
          console.error("Row ID is missing or invalid:", row);
          continue;
        }
        await updateYardOperation(id, data);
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
              <Row gutter={12} align="middle">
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
                <Col className="gutter-row" span={5}>
                  <Form.Item name="yardJob" style={{ margin: 0 }}>
                    <CjobTypeSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("job")}`}
                      isNameYard
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("contnumber")} />
                  </Form.Item>
                </Col>
                <Col
                  className="gutter-row"
                  span={4}
                  style={{ display: "flex" }}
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
                      backgroundColor: "white",
                      color: "black",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    ({cntrNo.length} cont)
                  </span>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "17px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      marginLeft: "8px",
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
              maxRowsVisible={7}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default YardOperationChange;
