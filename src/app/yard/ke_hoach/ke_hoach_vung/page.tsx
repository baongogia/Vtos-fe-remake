/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Row, Form, Col, Button } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import "./index.scss";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import { FaRegSave } from "react-icons/fa";
import { CiSearch } from "react-icons/ci";

// Định nghĩa interface RegionalPlan
export interface PriorityList {
  priority: boolean;
  seq: number;
  lineID: string;
  area: string;
  maxteu: string;
  capacity: string;
  remain: string;
}

export interface SettingList {
  shipID: string;
  shipYear: number;
  shipVoy: string;
  oprID: string;
  typeID: string;
  cargoType: string;
  dmgCond: string;
  localSztp: number;
  hcCHK: string;
  pod: string;
  fpod: string;
  fullEmpty: string;
  cntrClass: string;
}

export interface AreaList {
  area: string;
  seq: number;
  maxteu: string;
  capacity: string;
}

const RegionalPlan: React.FC = () => {
  const t = useTranslations("RegionalPlan"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [priorityListData] = useState<PriorityList[]>(
    Array.from({ length: 10 }, (_, index) => ({
      priority: index % 2 === 0, // Ưu tiên là true cho các hàng chẵn
      seq: index + 1, // Thứ tự tăng dần
      lineID: `Line${index + 1}`, // ID của tuyến, ví dụ: Line1, Line2...
      area: `Area${index + 1}`, // Khu vực, ví dụ: Area1, Area2...
      maxteu: `${100 * (index + 1)} TEU`, // Sức chứa tối đa, ví dụ: 100 TEU, 200 TEU...
      capacity: `${50 * (index + 1)} TEU`, // Công suất hiện tại
      remain: `${(50 * (index + 1)) / 2} TEU`, // Số TEU còn lại
    }))
  );

  const [settingListData] = useState<SettingList[]>(
    Array.from({ length: 10 }, (_, index) => ({
      shipID: `ShipID${index + 1}`, // ID tàu
      shipYear: 2023, // Năm cố định là 2023
      shipVoy: `VOY${String(index + 1).padStart(3, "0")}`, // Chuyến tàu, ví dụ: VOY001, VOY002...
      oprID: `OPR${index + 1}`, // ID của OPR
      typeID: `Type${index + 1}`, // Loại tàu
      cargoType: index % 2 === 0 ? "Dry Cargo" : "Reefer Cargo", // Loại hàng hóa (biến đổi)
      dmgCond: index % 3 === 0 ? "Damaged" : "Good", // Trạng thái hư hại
      localSztp: index + 10, // Giá trị cố định + biến đổi
      hcCHK: index % 2 === 0 ? "Checked" : "Unchecked", // Kiểm tra HC
      pod: `POD${index + 1}`, // Port of Discharge
      fpod: `FPOD${index + 1}`, // Final Port of Discharge
      fullEmpty: index % 2 === 0 ? "Full" : "Empty", // Trạng thái đầy/rỗng
      cntrClass: `Class${index + 1}`, // Lớp container
    }))
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const [areaListData] = useState<AreaList[]>(
    Array.from({ length: 10 }, (_, index) => ({
      area: `Area${index + 1}`, // Tên khu vực
      seq: index + 1, // Thứ tự
      maxteu: `${100 * (index + 1)} TEU`, // Sức chứa tối đa
      capacity: `${50 * (index + 1)} TEU`, // Công suất hiện tại
    }))
  );

  const [columnDefsPriorityList] = useState<ColDef[]>([
    { field: "priority", headerName: t("priority"), editable: true },
    { field: "seq", headerName: t("seq"), editable: true },
    { field: "lineID", headerName: t("lineID"), editable: true },
    { field: "area", headerName: t("area"), editable: true },
    { field: "maxteu", headerName: t("maxteu"), editable: true },
    { field: "capacity", headerName: t("capacity"), editable: true },
    { field: "remain", headerName: t("remain"), editable: true },
  ]);

  const [columnDefsSettingList] = useState<ColDef[]>([
    { field: "shipID", headerName: t("shipID"), editable: true },
    { field: "shipYear", headerName: t("shipYear"), editable: true },
    { field: "shipVoy", headerName: t("shipVoy"), editable: true },
    { field: "oprID", headerName: t("oprID"), editable: true },
    { field: "typeID", headerName: t("typeID"), editable: true },
    { field: "cargoType", headerName: t("cargoType"), editable: true },
    { field: "dmgCond", headerName: t("dmgCond"), editable: true },
    { field: "localSztp", headerName: t("size"), editable: true },
    { field: "hcCHK", headerName: t("hcCHK"), editable: true },
    { field: "pod", headerName: t("pod"), editable: true },
    { field: "fpod", headerName: t("fpod"), editable: true },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
    { field: "cntrClass", headerName: t("cntrClass"), editable: true },
  ]);

  const [columnDefsAreaList] = useState<ColDef[]>([
    { field: "area", headerName: t("area"), editable: true },
    { field: "seq", headerName: t("seq"), editable: true },
    { field: "maxteu", headerName: t("maxteu"), editable: true },
    { field: "capacity", headerName: t("capacity"), editable: true },
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="regionalPlan-area">
      <div style={{ width: "40%" }}>
        <LayoutContent
          layoutType={3}
          content1={
            <>
              <Form
                form={form}
                // layout="inline"
              >
                <h4 className="title-t">{t("setting")}</h4>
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
                      <Form.Item name="localSztp">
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
                          placeholder={`${t("pod")}`}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="fpod">
                        <CportFpodSelect
                          style={{ width: "100%", height: "36px" }}
                          placeholder={`${t("fpod")}`}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="type">
                        <Cselect
                          label={t("type")}
                          style={{ height: "36px" }}
                          showSearch
                          options={[
                            { value: "all", label: "*" },
                            { value: "dry", label: t("dry") },
                            { value: "reefer", label: t("reefer") },
                            { value: "openTop", label: t("openTop") },
                            { value: "tank", label: t("tank") },
                            { value: "flatRack", label: t("flatRack") },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="cargoType">
                        <CcargoTypeSelect
                          style={{ width: "100%", height: "36px" }}
                          placeholder={`${t("cargoType")}`}
                        />
                      </Form.Item>
                    </Col>

                    {/* Priority List */}
                    <Col span={24}>
                      <AgGridComponent
                        rowData={priorityListData}
                        columnDefs={columnDefsPriorityList}
                        // onCellValueChanged={onCellValueChanged}
                        gridRef={gridRef}
                        maxRowsVisible={6}
                        // columnFlex={1}
                      />
                    </Col>
                    <div
                      className="btnContainer"
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        width: "100%",
                        marginTop: "12px",
                      }}
                    >
                      <Col>
                        <Form.Item name="block">
                          <Button
                            className="btn-save"
                            htmlType="submit"
                            type="default"
                            style={{
                              // padding: "12px",
                              border: "1px solid #12825F",
                              borderRadius: "4px",
                              fontWeight: "bold",
                              backgroundColor: "white",
                              color: "#12825F",
                              width: "100%",
                              height: "36px",
                              margin: "0px",
                            }}
                            // onClick={() => fetchDataCus(searchTerm)}
                          >
                            <FaRegSave size={20} />
                            {t("save")}
                          </Button>
                        </Form.Item>
                      </Col>
                    </div>
                  </Row>
                </div>
              </Form>
            </>
          }
          content2={
            <>
              <h4 className="title-t">{t("areaList")}</h4>
              <AgGridComponent
                rowData={areaListData}
                columnDefs={columnDefsAreaList}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={6}
                columnFlex={1}
              />
            </>
          }
        />
      </div>

      <div style={{ width: "60%" }}>
        <LayoutContent
          layoutType={1}
          content1={
            <>
              <Form
                form={form}
                // layout="inline"
              >
                <h4 className="title-t">{t("settingList")}</h4>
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
                  <Col span={8}>
                    <Form.Item name="classMode">
                      <CntrClassSelect
                        style={{ width: "100%", height: "36px" }}
                        placeholder={`${t("enterdirection")}`}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="oprCD">
                      <CoperatorSelect
                        style={{ width: "100%", height: "36px" }}
                        placeholder={`${t("operator")}`}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="status">
                      <CFESelect
                        style={{ width: "100%", height: "36px" }}
                        placeholder={`${t("feType")}`}
                      />
                    </Form.Item>
                  </Col>
                  <div className="btnContainer">
                    <Col>
                      <Form.Item name="block">
                        <Button
                          className="btn-query"
                          htmlType="submit"
                          type="default"
                          style={{
                            // padding: "12px",
                            border: "1px solid #5dc9ef",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            color: "#5dc9ef",
                            width: "100%",
                            height: "36px",
                          }}
                          // onClick={() => fetchDataCus(searchTerm)}
                        >
                          <CiSearch size={20} />
                          {t("searchBtn")}
                        </Button>
                      </Form.Item>
                    </Col>
                  </div>
                </Row>
              </Form>

              <AgGridComponent
                rowData={settingListData}
                columnDefs={columnDefsSettingList}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={13}
                // columnFlex={1}
              />
            </>
          }
        />
      </div>
    </div>
  );
};

export default RegionalPlan;
