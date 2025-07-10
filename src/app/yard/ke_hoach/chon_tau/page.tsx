/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Button, Col, Form, Row } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
import "./index.scss";
import { getSelectVessel } from "@/services/yard/api";
import { useDispatch } from "react-redux";
import { updateShipData } from "@/lib/store/slices/shipDataSlice";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

// Định nghĩa interface SelectVessel
export interface SelectVessel {
  shipCode: string;
  shipYear: string;
  shipVoy: string;
  serviceIn: string;
  shippingLine: string;
  atb: string;
  atd: string;
}

const SelectVessel: React.FC = () => {
  const t = useTranslations("SelectVessel"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const isInitialized = useRef(false); 
  const [rowData, setRowData] = useState<SelectVessel[]>([]);
  
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  
  
  const fetchDataCus = useCallback(async () => {
    // ✅ Tránh gọi API nhiều lần
    if (isInitialized.current) {
      return;
    }
    isInitialized.current = true;
    
    try {
      const res = await getSelectVessel();
      const allData = res.data.data;
      setRowData(allData);
      
      if (allData.length <= 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.response.data);
    }
  }, []);

  useEffect(() => {
    fetchDataCus();
  }, []); 
  const columnDefs = useMemo<ColDef[]>(() => [
    { field: "shipCD", headerName: t("shipCode") },
    { field: "shipYear", headerName: t("shipYear") },
    { field: "shipVoy", headerName: t("shipVoy") },
    { field: "laneCD", headerName: t("serviceIn") },
    { field: "oprCD", headerName: t("shippingLine") },
    { field: "berthDate", headerName: "ATB" },
    { field: "atd", headerName: "ATD" },
  ], [t]);

  const dispatch = useDispatch();

  const handleClick = () => {
    const selectedNode = gridRef.current?.api.getSelectedNodes()?.[0];
    const selectedData = selectedNode?.data;
    if (selectedNode) {
      form.setFieldsValue({ shipCode: selectedData.shipCD });
      dispatch(updateShipData(selectedNode.data));
      localStorage.setItem("selectedData", JSON.stringify(selectedNode.data));
    }
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="select-vessel">
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <Form
              form={form}
              name="validateOnly"
              layout="vertical"
              className="antd-form"
            >
              <Row gutter={[12, 12]}>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="shipCode">
                    <CInputLabel label={t("shipCode")} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={2}>
                  <Form.Item name="">
                    <Button
                      className="btn-query"
                      htmlType="submit"
                      style={{
                        width: "100%",
                        padding: "17px",
                        border: "1px solid #5DC9EF",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#5DC9EF",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                      onClick={handleClick}
                    >
                      {t("chooseShip")}
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </Form>

            {/* </div> */}
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              rowSelection="single"
              maxRowsVisible={6}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default SelectVessel;
