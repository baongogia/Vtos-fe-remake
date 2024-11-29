/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Row, Form, Col, Radio, Button } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import "./index.scss";
import CRadio from "@/components/basicUI/Cradio";
import { RadioChangeEvent } from "antd/lib";
import { TiCancel } from "react-icons/ti";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";

// Định nghĩa interface RegionalPlan
export interface RegionalPlan {
  ship: string;
  block: string;
  import: string;
  export: string;
}

const RegionalPlan: React.FC = () => {
  const t = useTranslations("RegionalPlan"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [value, setValue] = useState<string | undefined>();
  const [rowData] = useState<RegionalPlan[]>(
    Array.from({ length: 10 }, (_, index) => ({
      ship: `DH/2023/${String(index + 1).padStart(4, "0")}`, // Mã tàu với định dạng DH/2023/000X
      block: `B${index + 1}`, // Block định dạng B1, B2...
      import: `0/0/0/0/0/0`, // Giá trị mặc định
      export: `${index % 3}/${index % 2}/2/0/0/0`, // Giá trị biến đổi theo index
    }))
  );

  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };


  const [columnDefs] = useState<ColDef[]>([
    { field: "ship", headerName: t("ship"), editable: true },
    { field: "block", headerName: t("block"), editable: true },
    { field: "import", headerName: t("import"), editable: true },
    { field: "export", headerName: t("export"), editable: true },
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);


  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="regionalPlan-area">
      <div style={{width: "40%"}}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <Form
              form={form}
              // layout="inline"
            >
                                  <h4>{t("setting")}</h4>
                                  <div className="vessel-schedule">

              <Row gutter={12} className="filter-area">
                    <Col span={8}>
                    <Form.Item name="shipCode">
                    <Cselect
                          label={t("shipCode")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          options={[
                            { value: "*", label: "*" },
                            { value: "LINH", label: t("LINH") },
                            { value: "DH", label: t("DH") },
                            { value: "DYTR", label: t("DYTR") },
                            { value: "EXPT", label: t("EXPT") },
                          ]}
                        />
                    </Form.Item>
                    </Col>
                    <Col span={8}>
                    <Form.Item name="shipYear">
                    <Cselect
                          label={t("shipYear")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          options={[
                            { value: "*", label: "*" },
                            { value: "2023", label: t("2023") },
                            { value: "2024", label: t("2024") },
                            { value: "2025", label: t("2025") },
                          ]}
                        />
                    </Form.Item>
                    </Col>
                    <Col span={8}>
                    <Form.Item name="shipVoy">
                    <Cselect
                          label={t("shipVoy")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          options={[
                            { value: "*", label: "*" },
                            { value: "0003", label: t("0003") },
                            { value: "0002", label: t("0002") },
                            { value: "0001", label: t("0001") },
                          ]}
                        />
                    </Form.Item>
                    </Col>
                    <Col span={12}>
                    <Form.Item name="classMode">
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("enterdirection")}`}
                    />
                    </Form.Item>
                    </Col>
                    <Col span={12}>
                    <Form.Item name="oprCD">
                    <CoperatorSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("operator")}`}
                    />
                    </Form.Item>
                    </Col>
                    <Col span={12}>
                    <Form.Item name="status">
                    <CFESelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("feType")}`}
                    />
                    </Form.Item>
                    </Col>
                    <Col span={12}>
                    <Form.Item name="localSZPT">
                    <Cselect
                          label={t("size")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          options={[
                            { value: "*", label: "*" },
                            { value: "20", label: t("20") },
                            { value: "20HC", label: t("20HC") },
                            { value: "40", label: t("40") },
                            { value: "40HC", label: t("40HC") },
                            { value: "45", label: t("45") },
                          ]}
                        />
                    </Form.Item>
                    </Col>
                    <Col span={12}>
                    <Form.Item name="pod">
                    <CPodSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("loadingPort")}`}
                    />
                    </Form.Item>
                    </Col>
                    <Col span={12}>
                    <Form.Item name="pod">
                    <CPodSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("loadingPort")}`}
                    />
                    </Form.Item>
                    </Col>


                    <Col style={{ width: "19%" }}>
                      <Form.Item name="block">
                        <Button
                          className="btn-query"
                          htmlType="submit"
                          type="default"
                          style={{
                            // padding: "12px",
                            border: "1px solid #D83232",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            color: "#D83232",
                            width: "100%",
                            height: "36px",
                          }}
                        // onClick={() => fetchDataCus(searchTerm)}
                        >
                          <TiCancel size={20} />
                          {t("RegionalPlan")}
                        </Button>
                      </Form.Item>
                    </Col>
                    </Row>
                  </div>
            </Form>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={13}
              columnFlex={1}
            />
          </>
        }
      />
      </div>
      
<div style={{width: "60%"}}>
<LayoutContent
        layoutType={1}
        content1={
          <>
            <Form
              form={form}
              // layout="inline"
            >
              <Row gutter={12} className="filter-area" style={{ width: "100%", display: "flex", gap: "12px" }}>
                <Col className="gutter-row" style={{ width: "21%" }}>
                  <div className="vessel-schedule">
                    <h4>{t("vesselSchedule")}</h4>
                    <Form.Item name="vesselSchedule">
                      <Radio.Group onChange={onChangeRadio} value={value} className="radioGroup" defaultValue="beforeExit">
                        <CRadio className="radioFirst" value={"beforeExit"}>{t("beforeExit")}</CRadio>
                        <CRadio value={"afterExit"}>{t("afterExit")}</CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </div>
                </Col>
                <div className="stack-infor" style={{ display: "flex", flexDirection: "column", gap: "12px", width: "78%" }}>
                  <h4>{t("cancelCondition")}</h4>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <Col className="select-field">
                      <Form.Item name="vslVoy">
                        <Cselect
                          label={t("vslVoy")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          options={[
                            { value: "*", label: "*/*/*" },
                            { value: 1, label: "DH/2023/0001" },
                            { value: 2, label: "DH/2023/0002" },
                            { value: 3, label: "DH/2023/0003" },
                            { value: 4, label: "DH/2023/0004" },
                            { value: 5, label: "DH/2023/0005" },
                            { value: 6, label: "DH/2023/0006" },
                            { value: 7, label: "DH/2023/0007" },
                            { value: 8, label: "DH/2023/0008" },
                            { value: 9, label: "DH/2023/0009" },
                            { value: 10, label: "DH/2023/0010" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="select-field">
                      <Form.Item name="mode">
                        <Cselect
                          label={t("mode")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          options={[
                            { value: "*", label: "*" },
                            { value: "i", label: t("import") },
                            { value: "e", label: t("export") },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="select-field">
                      <Form.Item name="block">
                        <Cselect
                          label={t("block")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          options={[
                            { value: "*", label: "*" },
                            { value: "a1", label: "A1" },
                            { value: "a2", label: "A2" },
                            { value: "b1", label: "B1" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col style={{ width: "19%" }}>
                      <Form.Item name="block">
                        <Button
                          className="btn-query"
                          htmlType="submit"
                          type="default"
                          style={{
                            // padding: "12px",
                            border: "1px solid #D83232",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            color: "#D83232",
                            width: "100%",
                            height: "36px",
                          }}
                        // onClick={() => fetchDataCus(searchTerm)}
                        >
                          <TiCancel size={20} />
                          {t("RegionalPlan")}
                        </Button>
                      </Form.Item>
                    </Col>
                  </div>
                </div>
              </Row>
            </Form>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={13}
              columnFlex={1}
            />
          </>
        }
      />
</div>

    </div>
  );
};

export default RegionalPlan;
