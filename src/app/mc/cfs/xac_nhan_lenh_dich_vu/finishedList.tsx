/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { getConfirmService, getDetailConfirmService } from "@/services/mc/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, DatePicker, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface serviceList {
  commandNo: string;
  pincodeNo: string;
  plan: string;
  orderDate: Date;
  expireDate: Date;
  paymentMethod: string;
}

interface detailedContainer {
  print: boolean;
  containerNo: string;
  shipKey: string;
  operator: string;
  internalSize: string;
  isoSize: string;
  fe: string;
  productType: string;
  product: string;
  weight: string;
  owner: string;
  sealNumber: string;
  sealNumber1: string;
  sealNumber2: string;
  finishContainerDate: Date;
  note: string;
}

function FinishedCommandList() {
  const [form] = Form.useForm();
  const { RangePicker } = DatePicker;
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const emptyContainerGridRef = useRef<AgGridReact>(null);
  const detailContainerGridRef = useRef<AgGridReact>(null);
  const t = useTranslations("FinishedCommandList");

  // Table 1
  const [rowData1, setRowData1] = useState<serviceList[]>([]);
  const columnDefsContainer: ColDef[] = useMemo(
    () => [
      { field: "ssOderNo", headerName: t("commandNo"), editable: true },
      { field: "pinCode", headerName: t("pinCodeNo"), editable: true },
      {
        field: "deliveryMode.cjModeName",
        headerName: t("plan"),
        editable: true,
      },
      {
        field: "issueDate",
        headerName: t("orderDate"),
        editable: true,
      },
      { field: "expDate", headerName: t("expireDate"), editable: true },
      {
        field: "paymentMethod",
        headerName: t("paymentMethod"),
        editable: true,
      },
    ],
    [t]
  );
  const fetchData = async (fromDate: string, toDate: string) => {
    const encodedFromDate = encodeURIComponent(fromDate);
    const encodedToDate = encodeURIComponent(toDate);
    try {
      const res = await getConfirmService(encodedFromDate, encodedToDate);
      const allData = res.data.data;
      setRowData1(allData);
      if (allData.length <= 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.response.message);
    }
  };

  // Table 2
   const [rowData2, setRowData2] = useState<detailedContainer[]>([]);  
  const columnDefsDetail: ColDef[] = useMemo(
    () => [
      { field: "print", headerName: t("checkPrint"), editable: true, value: false,  },
      { field: "cntrNo", headerName: t("containerNo"), editable: true, cellEditorParams: { maxLength: 11 } },
      { field: "shipKey", headerName: t("shipKey"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "localSztp", headerName: t("internalSize"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("fe"), editable: true },
      { field: "cargoType.description", headerName: t("productType"), editable: true },
      { field: "cmdCD", headerName: t("product"), editable: true },
      { field: "cmdWeight", headerName: t("weight"), editable: true },
      { field: "cusCD", headerName: t("owner"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      { field: "sealNo1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNo2", headerName: t("sealNumber2"), editable: true },
      {
        field: "finishContainerDate",
        headerName: t("containerFinishDate"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
    ],
    [t]
  );

  // Handle submit form
  const onFinish = (values: any) => {
    if (values.dateRange && values.dateRange.length === 2) {
      const startDate = values.dateRange[0].toISOString();
      const endDate = values.dateRange[1].toISOString();
      fetchData(startDate, endDate);
    } else {
      showWarning(mes("warning.selectDate"));
    }
  };

    const onRowSelect = async () => {
      const selectedRows = emptyContainerGridRef.current?.api.getSelectedRows();
      if (!selectedRows || selectedRows.length === 0) {
        showWarning(mes("warning.noRowsSelect"));
        return;
      }
    
      const rowData = selectedRows[0];
      const ssOrderNo = rowData.ssOderNo;
    
      if (ssOrderNo) {
        try {
          const responseShipSchedule = await getDetailConfirmService(ssOrderNo);
          const detailData = Array.isArray(responseShipSchedule.data.data) ? responseShipSchedule.data.data : [];
          setRowData2(detailData);
        } catch (error: any) {
          console.error("Error fetching ship schedule:", error);
          showError(t("fetchingData"));
        }
      }
    };

  // Check if the component is mounted
  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }
  return (
    <div className="cargo-container" style={{ width: "100%", height: "100%" }}>
      <div style={{ marginBottom: "12px" }}>
        <Form form={form} onFinish={onFinish}>
          <Row gutter={12}>
            <Col
              style={{ borderRight: "1px solid #CBD4E1" }}
              className="gutter-row"
              span={10}
            >
              <Form.Item name="dateRange" style={{ margin: 0 }}>
                <RangePicker
                 placeholder={[t("startDate"), t("endDate")]}
                  showTime={{ format: "HH:mm" }}
                  format="YYYY-MM-DD HH:mm"
                  style={{ width: "100%", height: "36px" }}
                />
              </Form.Item>
            </Col>
            <Col className="gutter-row" span={6}>
              <Form.Item name="cmdNo" style={{ margin: 0 }}>
                <CInputLabel label={t("commandNo")} />
              </Form.Item>
            </Col>
            <Col className="gutter-row" span={6}>
              <Form.Item name="pinCodeNo" style={{ margin: 0 }}>
                <CInputLabel label={t("pinCodeNo")} />
              </Form.Item>
            </Col>
            <Col className="gutter-row" span={2}>
              <Button
                className="query-button"
                htmlType="submit"
                icon={<AiOutlineLoading3Quarters />}
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                  height: "36px"
                }}
              >
                {t("query")}
              </Button>
            </Col>
          </Row>
        </Form>
      </div>
      <div>
        <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
          {t("serviceList")}
        </h3>
        <AgGridComponent
          rowData={rowData1}
          columnDefs={columnDefsContainer}
          gridRef={emptyContainerGridRef}
          maxRowsVisible={5}
          columnFlex={1}
          onSelectionChanged={onRowSelect} // Gọi hàm khi thay đổi dòng được chọn
        />
      </div>
      <div style={{ marginTop: "12px" }}>
        <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
          {t("detailedContainer")}
        </h3>
        <AgGridComponent
          rowData={rowData2}
          columnDefs={columnDefsDetail}
          gridRef={detailContainerGridRef}
          maxRowsVisible={5}
        />
      </div>
    </div>
  );
}

export default FinishedCommandList;
