/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, Col, Row, Button, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { Dayjs } from "dayjs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputSearch from "@/components/basicUI/InputSearch";
import CInputLabel from "@/components/basicUI/CInputLabel";
import "./index.scss";
import { FaBackward } from "react-icons/fa";
import { CiSaveDown2 } from "react-icons/ci";
import { toast } from "react-toastify";
import { getConfirmInfo } from "@/services/berth/api";

// Định nghĩa interface ConfirmShipInformation
export interface ConfirmShipInformation {
  vesselSchedule: string;
  voy: string;
  status: string;
}

const ConfirmShipInformation: React.FC = () => {
  const t = useTranslations("ConfirmShipInformation"); // Use translations for ContainerStatus
  // const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<ConfirmShipInformation[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [valueATA, setValueATA] = useState<Dayjs | null>(null);
  const [valueATB, setValueATB] = useState<Dayjs | null>(null); // Giá trị mặc định là null
  const [valueATSD, setValueATSD] = useState<Dayjs | null>(null); // Giá trị mặc định là null
  const [valueATFD, setValueATFD] = useState<Dayjs | null>(null); // Giá trị mặc định là null
  const [valueATSL, setValueATSL] = useState<Dayjs | null>(null); // Giá trị mặc định là null
  const [valueATFL, setValueATFL] = useState<Dayjs | null>(null); // Giá trị mặc định là null
  const [valueATD, setValueATD] = useState<Dayjs | null>(null); // Giá trị mặc định là null
  const [editableField, setEditableField] = useState("ata");

  const fetchData = async () => {
    try {
      const res = await getConfirmInfo();
      setRowData(res.data.data);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const [columnDefs] = useState<ColDef[]>([
    {
      field: "shipCD",
      headerName: t("vesselSchedule"),
      editable: true,
    },
    { field: "voy", headerName: t("voy"), editable: true },
    { field: "status", headerName: t("status"), editable: true },
  ]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const handleFieldChange = (field: any, value: any) => {
    if (field === "ata") {
      setValueATA(value);
      setEditableField("atb");
    } else if (field === "atb") {
      setValueATB(value);
      setEditableField("atsd");
    } else if (field === "atsd") {
      setValueATSD(value);
      setEditableField("atfd");
    } else if (field === "atfd") {
      setValueATFD(value);
      setEditableField("atsl");
    } else if (field === "atsl") {
      setValueATSL(value);
      setEditableField("atfl");
    } else if (field === "atfl") {
      setValueATFL(value);
      setEditableField("atd");
    } else if (field === "atd") {
      setValueATD(value);
      // setEditableField(null);
    }
  };

  const handleBackInput = () => {
    if (valueATD) {
      setValueATD(null);
      setEditableField("atd");
    } else if (valueATFL) {
      setValueATFL(null);
      setEditableField("atfl");
    } else if (valueATSL) {
      setValueATSL(null);
      setEditableField("atsl");
    } else if (valueATFD) {
      setValueATFD(null);
      setEditableField("atfd");
    } else if (valueATSD) {
      setValueATSD(null);
      setEditableField("atsd");
    } else if (valueATB) {
      setValueATB(null);
      setEditableField("atb");
    } else if (valueATA) {
      setValueATA(null);
      setEditableField("ata");
    }
  };

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="confirmShipInfor-area">
      <Modal title="Add Rows">
        <label htmlFor="newRowsCount">{t("enterRowsCount")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <div style={{ display: "flex", gap: "12px" }}>
        <div style={{ width: "60%" }}>
          <LayoutContent
            layoutType={3}
            content1={
              <>
                <div className="">
                  <Form>
                    <Row gutter={12}>
                      <Col className="gutter-row" style={{ width: "43%" }}>
                        <Form.Item name="month">
                          <CInputLabel label={t("shipID")} />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" style={{ width: "43%" }}>
                        <Form.Item name="year">
                          <CInputLabel label={t("shipVoy")} />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" style={{ width: "14%" }}>
                        <Button
                          className="btn-query"
                          type="default"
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
                    <InputSearch placeholder={t("search")} />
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
            form={form}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
          >
            <Row gutter={[12, 12]}>
              <div className="titleForm">
                <span>{t("shipSchedule")}</span>
              </div>
              <Col className="gutter-row" span={12}>
                <Form.Item name="etb">
                  <CdatePicker
                    label="ETB"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="etd">
                  <CdatePicker
                    label="ETD"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    disabled
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="ata">
                  <CdatePicker
                    label="Arrive - ATA"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    value={valueATA} // Truyền giá trị vào đây
                    onChange={(val) => handleFieldChange("ata", val)} // Gán giá trị mới khi người dùng chọn
                    disabled={editableField !== "ata"} // Chỉ được chỉnh sửa nếu trường này là editableField
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="atb">
                  <CdatePicker
                    label="Berth - ATB"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    value={valueATB} // Truyền giá trị vào đây
                    onChange={(val) => handleFieldChange("atb", val)} // Gán giá trị mới khi người dùng chọn
                    disabled={editableField !== "atb"} // Chỉ được chỉnh sửa nếu trường này là editableField
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="atsd">
                  <CdatePicker
                    label="Start Discharging - ATSD"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    value={valueATSD} // Truyền giá trị vào đây
                    onChange={(val) => handleFieldChange("atsd", val)} // Gán giá trị mới khi người dùng chọn
                    disabled={editableField !== "atsd"} // Chỉ được chỉnh sửa nếu trường này là editableField
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="atfd">
                  <CdatePicker
                    label="Finish Discharging - ATFD"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    value={valueATFD} // Truyền giá trị vào đây
                    onChange={(val) => handleFieldChange("atfd", val)} // Gán giá trị mới khi người dùng chọn
                    disabled={editableField !== "atfd"} // Chỉ được chỉnh sửa nếu trường này là editableField
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="atsl">
                  <CdatePicker
                    label="Start Loading - ATSL"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    value={valueATSL} // Truyền giá trị vào đây
                    onChange={(val) => handleFieldChange("atsl", val)} // Gán giá trị mới khi người dùng chọn
                    disabled={editableField !== "atsl"} // Chỉ được chỉnh sửa nếu trường này là editableField
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="atfl">
                  <CdatePicker
                    label="Finish Loading - ATFL"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    value={valueATFL} // Truyền giá trị vào đây
                    onChange={(val) => handleFieldChange("atfl", val)} // Gán giá trị mới khi người dùng chọn
                    disabled={editableField !== "atfl"} // Chỉ được chỉnh sửa nếu trường này là editableField
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={24}>
                <Form.Item name="atd">
                  <CdatePicker
                    label="Depart - ATD"
                    showTime
                    format="YYYY-MM-DD HH:mm:ss"
                    placeholder="..."
                    style={{ width: "100%", height: "36px" }}
                    value={valueATD} // Truyền giá trị vào đây
                    onChange={(val) => handleFieldChange("atd", val)} // Gán giá trị mới khi người dùng chọn
                    disabled={editableField !== "atd"} // Chỉ được chỉnh sửa nếu trường này là editableField
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="berthNo">
                  <CInputLabel label={t("berthNo")} disabled />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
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
              <div className="titleForm">
                <span>{t("alongSide")}</span>
              </div>
              <Col className="gutter-row" span={12}>
                <Form.Item name="fromPos">
                  <CInputLabel label={t("fromPos")} disabled />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={12}>
                <Form.Item name="toPos">
                  <CInputLabel label={t("toPos")} disabled />
                </Form.Item>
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
                    onClick={handleBackInput}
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
