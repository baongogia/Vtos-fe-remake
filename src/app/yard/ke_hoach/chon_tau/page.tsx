/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Button, Col, Form, Row } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
import "./index.scss";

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
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<SelectVessel[]>(
    Array.from({ length: 10 }, (_, index) => ({
      shipCode: `ShipCode ${index + 1}`,
      shipYear: `${2020 + index}`,
      shipVoy: `Voy ${index + 1}`,
      serviceIn: `ServiceIn ${index + 1}`,
      shippingLine: `ShippingLine ${index + 1}`,
      atb: `ATB ${index + 1}`,
      atd: `ATD ${index + 1}`,
    }))
  );

  const [columnDefs] = useState<ColDef[]>([
    { field: "shipCode", headerName: t("shipCode"), editable: true },
    { field: "shipYear", headerName: t("shipYear"), editable: true },
    { field: "shipVoy", headerName: t("shipVoy"), editable: true },
    { field: "serviceIn", headerName: t("serviceIn"), editable: true },
    { field: "shippingLine", headerName: t("shippingLine"), editable: true },
    { field: "atb", headerName: "ATB", editable: true },
    { field: "atd", headerName: "ATD", editable: true },
  ]);


  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);



  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="select-vessel">
      <LayoutContent
        layoutType={1}
        content1={
          <>
            {/* <div style={{ display: "flex", gap: "12px", width: "100%" }}> */}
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
                      >
                        {/* <AiOutlineLoading3Quarters size={20} />  */}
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
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={14}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default SelectVessel;