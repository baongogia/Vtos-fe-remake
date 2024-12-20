/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Col, Row, Button, Form, Steps } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputSearch from "@/components/basicUI/InputSearch";
import CInputLabel from "@/components/basicUI/CInputLabel";
import "./index.scss";
import { FaBackward } from "react-icons/fa";
import { CiSaveDown2 } from "react-icons/ci";
import { toast } from "react-toastify";
import { getConfirmInfo } from "@/services/berth/api";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";

// Định nghĩa interface ConfirmShipInformation
interface FormValues {
  shipCD?: string;
  shipVoy?: string;
}

const ConfirmShipInformation: React.FC = () => {
  const t = useTranslations("ConfirmShipInformation"); // Use translations for ContainerStatus
  // const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoVesselSchedule[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [filterForm] = Form.useForm();
  const [shipScheduleForm] = Form.useForm();

  const [values, setValues] = useState({
    step1: null,
    step2: null,
    step3: null,
  });

  const fetchData = useCallback(
    async (
      shipCD?: string,
      shipVoy?: string
    ) => {
      try {
        const searchFilter: any = [];
        const queryParams: any[] = [searchFilter];
        if (shipCD !== undefined) {
          queryParams.push(shipCD);
        }
        if (shipVoy !== undefined) {
          queryParams.push(shipVoy);
        }
        const res = await getConfirmInfo(
          ...queryParams
        );
        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data);
      }
    }, []
  );

  const onFinish = (values: FormValues) => {
    fetchData(values.shipCD, values.shipVoy);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("vesselSchedule"), editable: false, },
      { field: "shipVoy", headerName: t("voy"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
    ],
    [t]
  );

  const handleDateChange = (key: keyof typeof values, date: moment.Moment | null) => {
    setValues((prev) => ({
      ...prev,
      [key]: date?.format("YYYY-MM-DD HH:mm:ss") || null,
    }));
  };

  const renderDescription = (key: keyof typeof values) => {
    const value = values[key];
    return value ? (
      <span>{value}</span> // Hiển thị giá trị text
    ) : (
      <CdatePicker
        label="ETD"
        showTime
        format="YYYY-MM-DD HH:mm:ss"
        placeholder="..."
        style={{ width: "100%", height: "36px", border: "none" }} // Xóa viền
        onChange={(date: any) => handleDateChange(key, date)}
      />
    );
  };

  const onFilterTextBoxChanged = useCallback(() => {
      gridRef.current!.api.setGridOption(
        "quickFilterText",
        (document.getElementById("filter-text-box") as HTMLInputElement).value
      );
    }, []);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="confirmShipInfor-area">
      <div style={{ display: "flex", gap: "12px" }}>
        <div style={{ width: "60%" }}>
          <LayoutContent
            layoutType={3}
            content1={
              <>
                <div className="">
                  <Form
                    form={filterForm}
                    onFinish={onFinish}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                    layout="inline"
                  >
                    <Row gutter={12} style={{width: "100%"}}>
                      <Col className="gutter-row" style={{ width: "43%" }}>
                        <Form.Item name="shipCD">
                          <CInputLabel label={t("shipID")} />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" style={{ width: "43%" }}>
                        <Form.Item name="shipVoy">
                          <CInputLabel label={t("shipVoy")} />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" style={{ width: "14%" }}>
                        <Button
                          className="btn-query"
                          htmlType="submit"
                          style={{
                            width: "100%",
                            padding: "17px",
                            border: "1px solid #EFB008",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            color: "#EFB008",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                          }}
                        >
                          <AiOutlineLoading3Quarters size={20} /> {t("query")}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </div>
              </>
            }
            content2={
              <>
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "12px",
                    }}
                  >
                    <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
                  </div>
                  <AgGridComponent
                    rowData={rowData}
                    columnDefs={columnDefs}
                    // onCellValueChanged={onCellValueChanged}
                    gridRef={gridRef}
                    maxRowsVisible={11}
                    columnFlex={1}
                  />
                </div>
              </>
            }
          />
        </div>
        <div className="right-form" style={{ width: "40%" }}>
          <Form
            form={shipScheduleForm}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
          >
            <Row gutter={[12, 12]}>
              
              <Col className="gutter-row" span={12}>
              <div className="titleForm">
                <span>{t("shipSchedule")}</span>
              </div>

                <Form.Item name="etb">
                <Steps
                  direction="vertical"
                  current={1}
                  items={[
                    {
                      title: "ETB",
                      description: renderDescription("step1"),
                    },
                    {
                      title: "ETD",
                      description: renderDescription("step2"),
                    },
                    {
                      title: "ATA",
                      description: renderDescription("step3"),
                    },
                    {
                      title: "ATB",
                      description: renderDescription("step3"),
                    },
                    {
                      title: "ATSD",
                      description: renderDescription("step3"),
                    },
                    {
                      title: "ATFD",
                      description: renderDescription("step3"),
                    },
                    {
                      title: "ATSL",
                      description: renderDescription("step3"),
                    },
                    {
                      title: "ATFL",
                      description: renderDescription("step3"),
                    },
                    {
                      title: "ATD",
                      description: renderDescription("step3"),
                    },
                  ]}
                />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12} style={{display: "flex", flexDirection: "column", gap: "12px"}}>
              <Col className="gutter-row">
              <Form.Item name="berthNo">
                  <CInputLabel label={t("berthNo")} disabled />
                </Form.Item>
              </Col>
              <Col className="gutter-row">
                <Form.Item name="">
                  <Cselect
                    // placeholder={t("selectBlock")}
                    style={{ width: "100%" }}
                    options={[
                      {
                        value: "p",
                        label: "P",
                      },
                      {
                        value: "s",
                        label: "S",
                      },
                    ]}
                  />
                </Form.Item>
                </Col>
                {/* <div> */}
                <div className="titleForm">
                <span>{t("alongSide")}</span>
              </div>
              <Col className="gutter-row">
                <Form.Item name="fromPos">
                  <CInputLabel label={t("fromPos")} disabled />
                </Form.Item>
              </Col>
              <Col className="gutter-row">
                <Form.Item name="toPos">
                  <CInputLabel label={t("toPos")} disabled />
                </Form.Item>
              </Col>
                {/* </div> */}
              </Col>
              

              <Col className="gutter-row" span={14}></Col>
              <Col className="gutter-row" span={6}>
                <Form.Item name="backInput">
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      width: "100%",
                      padding: "17px",
                      border: "1px solid #FF0000",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#FF0000",
                      color: "#FFFFFF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    // onClick={handleBackInput}
                  >
                    <FaBackward size={20} />
                    {t("backInput")}
                  </Button>
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="save">
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    style={{
                      width: "100%",
                      padding: "17px",
                      border: "1px solid #12825F",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#12825F",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <CiSaveDown2 size={20} />
                    {t("save")}
                  </Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default ConfirmShipInformation;
