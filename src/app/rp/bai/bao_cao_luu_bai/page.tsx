/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Form,
  GetProp,
  message,
  Radio,
  Row,
} from "antd";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { GetProps } from "react-redux";

interface rpSaveYard {
  id?: string;
  cntrNo: string;
  shipKey: string;
  shipName: string;
  shipYear: string;
  trip: string;
  atb: Date;
  imVoy: string;
  exVoy: string;
  owner: string;
  oprCD: string;
  isoSZTP: string;
  status: string;
  cargoType: string;
  cargo: string;
  startDate: Date;
  cntrInYard: Date;
  cntrOutYard: Date;
  endDate: Date;
  notSaveDate: Date;
  totalStacking: number;
  freeDays: number;
  stackingDays: number;
  overDays: number;
  method: string;
  bookingNo: string;
  class: string;
}

function YardStorageReport() {
  const [isClient, setIsClient] = useState(false);
  const [editedRows] = useState<rpSaveYard[]>([]); // Track các dòng đã được chỉnh sửa
  const gridRef = useRef<AgGridReact>(null);
  type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;
  const { RangePicker } = DatePicker;
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const t = useTranslations("YardStorageReport");
  const [rowData, setRowData] = useState<rpSaveYard[]>([
    {
      cntrNo: "CNTR001",
      shipKey: "SHIP001",
      shipName: "Ocean Explorer",
      shipYear: "2021",
      trip: "TRIP001",
      atb: new Date("2023-12-01T08:00:00"),
      imVoy: "IM001",
      exVoy: "EX001",
      owner: "Owner A",
      oprCD: "OPR001",
      isoSZTP: "20GP",
      status: "Active",
      cargoType: "General",
      cargo: "Furniture",
      startDate: new Date("2023-12-01T10:00:00"),
      cntrInYard: new Date("2023-12-01T12:00:00"),
      cntrOutYard: new Date("2023-12-05T15:00:00"),
      endDate: new Date("2023-12-05T18:00:00"),
      notSaveDate: new Date("2023-12-06T09:00:00"),
      totalStacking: 4,
      freeDays: 2,
      stackingDays: 2,
      overDays: 0,
      method: "Truck",
      bookingNo: "BK001",
      class: "IMPORT",
    },
    {
      cntrNo: "CNTR002",
      shipKey: "SHIP002",
      shipName: "Sea Voyager",
      shipYear: "2020",
      trip: "TRIP002",
      atb: new Date("2023-12-02T09:00:00"),
      imVoy: "IM002",
      exVoy: "EX002",
      owner: "Owner B",
      oprCD: "OPR002",
      isoSZTP: "40HQ",
      status: "Pending",
      cargoType: "Electronics",
      cargo: "TVs",
      startDate: new Date("2023-12-02T11:00:00"),
      cntrInYard: new Date("2023-12-02T14:00:00"),
      cntrOutYard: new Date("2023-12-06T16:00:00"),
      endDate: new Date("2023-12-06T19:00:00"),
      notSaveDate: new Date("2023-12-07T10:00:00"),
      totalStacking: 4,
      freeDays: 3,
      stackingDays: 1,
      overDays: 0,
      method: "Rail",
      bookingNo: "BK002",
      class: "IMPORT",
    },
    {
      cntrNo: "CNTR003",
      shipKey: "SHIP003",
      shipName: "Global Carrier",
      shipYear: "2019",
      trip: "TRIP003",
      atb: new Date("2023-12-03T07:30:00"),
      imVoy: "IM003",
      exVoy: "EX003",
      owner: "Owner C",
      oprCD: "OPR003",
      isoSZTP: "20GP",
      status: "Active",
      cargoType: "Food",
      cargo: "Grains",
      startDate: new Date("2023-12-03T09:00:00"),
      cntrInYard: new Date("2023-12-03T13:00:00"),
      cntrOutYard: new Date("2023-12-07T17:00:00"),
      endDate: new Date("2023-12-07T20:00:00"),
      notSaveDate: new Date("2023-12-08T10:00:00"),
      totalStacking: 4,
      freeDays: 1,
      stackingDays: 3,
      overDays: 0,
      method: "Truck",
      bookingNo: "BK003",
      class: "IMPORT",
    },
    {
      cntrNo: "CNTR004",
      shipKey: "SHIP004",
      shipName: "Blue Horizon",
      shipYear: "2018",
      trip: "TRIP004",
      atb: new Date("2023-12-04T06:45:00"),
      imVoy: "IM004",
      exVoy: "EX004",
      owner: "Owner D",
      oprCD: "OPR004",
      isoSZTP: "40GP",
      status: "Completed",
      cargoType: "Machinery",
      cargo: "Engines",
      startDate: new Date("2023-12-04T08:30:00"),
      cntrInYard: new Date("2023-12-04T10:30:00"),
      cntrOutYard: new Date("2023-12-08T18:00:00"),
      endDate: new Date("2023-12-08T20:30:00"),
      notSaveDate: new Date("2023-12-09T11:00:00"),
      totalStacking: 4,
      freeDays: 2,
      stackingDays: 2,
      overDays: 0,
      method: "Rail",
      bookingNo: "BK004",
      class: "IMPORT",
    },
    {
      cntrNo: "CNTR005",
      shipKey: "SHIP005",
      shipName: "Star Navigator",
      shipYear: "2022",
      trip: "TRIP005",
      atb: new Date("2023-12-05T10:15:00"),
      imVoy: "IM005",
      exVoy: "EX005",
      owner: "Owner E",
      oprCD: "OPR005",
      isoSZTP: "20GP",
      status: "Pending",
      cargoType: "Chemicals",
      cargo: "Paint",
      startDate: new Date("2023-12-05T12:00:00"),
      cntrInYard: new Date("2023-12-05T14:30:00"),
      cntrOutYard: new Date("2023-12-09T16:00:00"),
      endDate: new Date("2023-12-09T18:00:00"),
      notSaveDate: new Date("2023-12-10T12:00:00"),
      totalStacking: 4,
      freeDays: 3,
      stackingDays: 1,
      overDays: 0,
      method: "Truck",
      bookingNo: "BK005",
      class: "IMPORT",
    },
  ]);
  const onChange: GetProp<typeof Checkbox.Group, "onChange"> = (
    checkedValues
  ) => {
    console.log("checked = ", checkedValues);
  };

  const options = [
    { label: "Stacking", value: "1" },
    { label: "Delivery", value: "2" },
  ];

  const optionSelect = [
    { label: t("return"), value: "1" },
    { label: t("saveYard"), value: "2" },
  ];
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("cntrNo"), editable: true },
      { field: "shipKey", headerName: t("shipKey"), editable: true },
      { field: "shipName", headerName: t("shipName"), editable: true },
      { field: "shipYear", headerName: t("shipYear"), editable: true },
      { field: "trip", headerName: t("trip"), editable: true },
      { field: "atb", headerName: t("atb"), editable: true, type: "date" },
      { field: "imVoy", headerName: t("imVoy"), editable: true },
      { field: "exVoy", headerName: t("exVoy"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "oprCD", headerName: t("oprCD"), editable: true },
      { field: "isoSZTP", headerName: t("isoSZTP"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "cargo", headerName: t("cargo"), editable: true },
      {
        field: "startDate",
        headerName: t("startDate"),
        editable: true,
        type: "date",
      },
      {
        field: "cntrInYard",
        headerName: t("cntrInYard"),
        editable: true,
        type: "date",
      },
      {
        field: "cntrOutYard",
        headerName: t("cntrOutYard"),
        editable: true,
        type: "date",
      },
      {
        field: "endDate",
        headerName: t("endDate"),
        editable: true,
        type: "date",
      },
      {
        field: "notSaveDate",
        headerName: t("notSaveDate"),
        editable: true,
        type: "date",
      },
      {
        field: "totalStacking",
        headerName: t("totalStacking"),
        editable: true,
        type: "number",
      },
      {
        field: "freeDays",
        headerName: t("freeDays"),
        editable: true,
        type: "number",
      },
      {
        field: "stackingDays",
        headerName: t("stackingDays"),
        editable: true,
        type: "number",
      },
      {
        field: "overDays",
        headerName: t("overDays"),
        editable: true,
        type: "number",
      },
      { field: "method", headerName: t("method"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
    ],
    [t]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("datasave"));
  }, [editedRows, t]);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("selectrowdel"));
    } else {
      message.warning(t("norowdel"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <>
          <Form>
            <Row gutter={12} style={{ display: "flex" }}>
              <Col className="gutter-row" span={4}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item>
                  <RangePicker
                    showTime={{ format: "HH:mm" }}
                    format="YYYY-MM-DD HH:mm"
                    onChange={(dateString) => {
                      console.log("Formatted Selected Time: ", dateString);
                    }}
                    onOk={onOk}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
            </Row>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "-10px",
              }}
            >
              <Row
                gutter={12}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  height: "48px",
                }}
              >
                <Col className="gutter-row" span={4}>
                  <Form.Item>
                    <CoperatorSelect
                      isOpr
                      label={t("oprCD")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Form.Item>
                    <Cselect
                      label={t("isoSZTP")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Form.Item>
                    <Cselect
                      label={t("cangChuyen")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Form.Item>
                    <Cselect
                      label={t("cargoType")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Form.Item>
                    <Cselect
                      label={t("transport")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Form.Item>
                    <Cselect
                      label={t("deliveryPod")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row
                gutter={12}
                style={{
                  display: "flex",
                  height: "75px",
                }}
              >
                <Col
                  style={{
                    border: "1px solid #d9d9d9",
                    padding: "6px 0px 0px 6px",
                    borderRadius: "4px",
                    marginLeft: "7px",
                  }}
                  className="gutter-row col-special"
                  span={4}
                >
                  <h4>{t("statusInYard")}</h4>
                  <Form.Item>
                    <Checkbox.Group
                      options={options}
                      defaultValue={["1", "2"]}
                      onChange={onChange}
                    />
                  </Form.Item>
                </Col>
                <Col
                  style={{
                    border: "1px solid #d9d9d9",
                    padding: "6px 0px 0px 6px",
                    borderRadius: "4px",
                    marginLeft: "13px",
                  }}
                  className="gutter-row col-special2"
                  span={4}
                >
                  <h4>{t("statusInYard")}</h4>
                  <Form.Item>
                    <Checkbox.Group
                      options={optionSelect}
                      defaultValue={["2"]}
                      onChange={onChange}
                    />
                  </Form.Item>
                </Col>
                {[
                  {
                    span: 4,
                    title: t("isLocal"),
                    name: "isLocal",
                    options: [
                      { defaultValue: "all", label: "*" },
                      { value: "L", label: t("domestic") },
                      { value: "F", label: t("foreign") },
                    ],
                  },
                  {
                    span: 4,
                    title: t("status"),
                    name: "status",
                    options: [
                      { defaultValue: null, label: "*" },
                      { value: "F", label: "F" },
                      { value: "E", label: "E" },
                    ],
                  },
                ].map((item, index) => (
                  <Col key={index} className="gutter-row" span={item.span}>
                    <div
                      style={{
                        border: "1px solid #d9d9d9",
                        padding: "10px",
                        height: "70%",
                        borderRadius: "4px",
                        width: "100%",
                        marginLeft: "5px",
                      }}
                    >
                      <h4>{item.title}</h4>
                      <Form.Item name={item.name}>
                        <Radio.Group
                          style={{
                            display: "flex",
                            gap: "12px",
                            width: "100%",
                          }}
                        >
                          {item.options.map((option, idx) => (
                            <Radio key={idx} value={option.value}>
                              {option.label}
                            </Radio>
                          ))}
                        </Radio.Group>
                      </Form.Item>
                    </div>
                  </Col>
                ))}
                <Col
                  className="gutter-row"
                  span={4}
                  style={{ marginLeft: "8px" }}
                >
                  <Form.Item>
                    <CoperatorSelect
                      isOpr
                      label={t("method")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={2}>
                  <Form.Item>
                    <Button
                      className="btn-query"
                      type="default"
                      style={{
                        padding: "18px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Form>
        </>
      }
      content2={
        <>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <InputSearch placeholder={t("search")} />
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
              }}
            >
              <ActionButtons isAddDelete onDelete={deleteRow} onSave={onSave} />
            </div>
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={gridRef}
          />
        </>
      }
      content3={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 F: 0</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 F: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalcont")}: 4</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 E: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 E: 1</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 E: 1</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalteu")}: 4</p>
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "center",
            }}
            span={24}
          >
            <p style={{ fontWeight: 600 }}>{t("totalweight")}: 4</p>
          </Col>
        </Row>
      }
    />
  );
}

export default YardStorageReport;
