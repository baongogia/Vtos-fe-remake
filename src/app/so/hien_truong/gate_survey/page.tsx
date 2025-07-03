/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useRef, useState } from "react";
import CradioGroup from "@/components/basicUI/CradioGroup";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { useTranslations } from "next-intl";
import { Button, Modal, Form, Divider, Row, Col, Tooltip } from "antd";
import {} from "react-icons/ai";
import "./index.scss";
import { FaCloudDownloadAlt, FaList } from "react-icons/fa";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import { FaFileExcel } from "react-icons/fa6";
import InputSearch from "@/components/basicUI/InputSearch";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import { GiConfirmed } from "react-icons/gi";

export default function GateSurvey() {
  const t = useTranslations("GateSurvey");
  const [selectedValue, setSelectedValue] = useState<string>("IN");
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [isTooltipVisible, setIsTooltipVisible] = useState(true);
  const gridRef = useRef<AgGridReact>(null);

  const [form] = Form.useForm();

  const rowData: any[] = [];

  const columnDefs: ColDef[] = [
    {
      field: "Cntr",
      headerName: "Container",
      editable: false,
      width: 250,
    },
    {
      field: "pinCode",
      headerName: "Pin Code",
      editable: false,
      width: 190,
    },
    {
      field: "orderNo",
      headerName: t("orderNo"),
      editable: false,
      width: 190,
    },
    {
      field: "shippingLine",
      headerName: t("shippingLine"),
      editable: false,
      width: 200,
    },
    {
      field: "size",
      headerName: t("size"),
      editable: false,
      width: 190,
    },
    {
      field: "plan",
      headerName: t("plan"),
      editable: false,
      width: 190,
    },
    {
      field: "executor",
      headerName: t("executor"),
      editable: false,
      width: 200,
    },
    {
      field: "inspectionDate",
      headerName: t("inspectionDate"),
      editable: false,
      width: 200,
    },
    {
      field: "shellCondition",
      headerName: t("shellCondition"),
      editable: false,
      width: 200,
    },
    {
      field: "containerCondition",
      headerName: t("containerCondition"),
      editable: false,
      width: 230,
    },
  ];

  const showModal = () => {
    setIsListModalOpen(true);
  };

  const handleOk = () => {
    setIsListModalOpen(false);
  };

  const handleCancel = () => {
    setIsListModalOpen(false);
  };

  const handleRadioChange = (e: any) => {
    setSelectedValue(e.target.value);
  };

  const handleSubmit = (values: any) => {
    console.log("Form Submitted:", values);
  };

  return (
    <LayoutContent
      layoutType={14}
      content1={
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Form
            form={form}
            layout="inline"
            onFinish={handleSubmit}
            style={{ display: "flex", alignItems: "center" }}
          >
            <Form.Item name="direction" initialValue={selectedValue}>
              <CradioGroup
                options={[
                  { label: "IN", value: "IN" },
                  { label: "OUT", value: "OUT" },
                ]}
                value={selectedValue}
                onChange={handleRadioChange}
              />
            </Form.Item>

            <Form.Item name="pinCode">
              <div style={{ width: "200px" }}>
                <CInputLabel label="Pin Code" />
              </div>
            </Form.Item>

            <Form.Item name="containerNo">
              <div style={{ width: "200px" }}>
                <CInputLabel label={t("containerNo")} />
              </div>
            </Form.Item>

            <Form.Item>
              <Button
                htmlType="submit"
                className="btn-query"
                style={{
                  padding: "17px",
                  border: "1px solid #1770cc",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "#1770cc",
                  textAlign: "center",
                  color: "#ffff",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  width: "150px",
                }}
              >
                <FaCloudDownloadAlt size={20} /> {t("query")}
              </Button>
            </Form.Item>
          </Form>

          <Tooltip
            placement="leftTop"
            color="#02b8fa"
            title={t("list")}
            visible={isTooltipVisible}
            overlayInnerStyle={{
              fontSize: "12px",
              padding: "10px",
            }}
          >
            <Button
              style={{
                borderRadius: "50%",
                width: "45px",
                height: "45px",
                backgroundColor: "#1b7edb",
                color: "#ffff",
              }}
              onClick={showModal}
              onMouseEnter={() => setIsTooltipVisible(false)}
            >
              <FaList size={20} />
            </Button>
          </Tooltip>

          <Modal
            title={t("list")}
            className="modal-list"
            open={isListModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            width={1300}
            maskClosable={false}
            keyboard={false}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Form
                form={form}
                layout="inline"
                style={{ display: "flex", alignItems: "center" }}
              >
                <Form.Item name="fromDate">
                  <CdatePicker label={t("fromDate")} placeholder="date" />
                </Form.Item>

                <Form.Item name="toDate">
                  <CdatePicker label={t("toDate")} placeholder="date" />
                </Form.Item>

                <Form.Item name="containerNo">
                  <CInputLabel label={t("containerNo")} />
                </Form.Item>

                <Form.Item name="plan" style={{ width: "200px" }}>
                  <Cselect
                    label={t("plan")}
                    defaultValue={"*"}
                    options={[
                      { value: "*", label: "*" },
                      { value: "haBai", label: "Hạ bãi" },
                      { value: "layNguyen", label: "Lấy nguyên" },
                      { value: "capRong", label: "Cấp rỗng" },
                      { value: "traRong", label: "Trả rỗng" },
                    ]}
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    style={{
                      padding: "17px",
                      border: "1px solid #1770cc",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "#1770cc",
                      textAlign: "center",
                      color: "#ffff",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      width: "150px",
                    }}
                  >
                    <FaCloudDownloadAlt size={20} /> {t("query")}
                  </Button>
                </Form.Item>
              </Form>
              <Button
                style={{
                  padding: "17px",
                  border: "1px solid #00B050",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "#00B050",
                  textAlign: "center",
                  color: "#ffff",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  width: "150px",
                }}
              >
                <FaFileExcel size={20} /> {t("exportExcel")}
              </Button>
            </div>

            <Divider style={{ margin: "12px 0" }} />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <div style={{ display: "flex", gap: "12px" }}>
                <Button>Chọn tất cả</Button>
                <Button disabled>Bỏ chọn</Button>
              </div>
              <InputSearch placeholder={t("search")} />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              // onSelectionChanged={onSelectionChanged}
              maxRowsVisible={12}
              columnFlex={0}
            />
          </Modal>
        </div>
      }
      content2={
        <div>
          <div className="header-title">
            <h2>{t("containerInfo")}</h2>
          </div>

          <Form layout="vertical" style={{ marginTop: "12px" }} form={form}>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item name="shippingLine">
                  <CInputLabel label={t("shippingLine")} />
                </Form.Item>
              </Col>

              <Col span={6}>
                <Form.Item name="size">
                  <CInputLabel label={t("size")} />
                </Form.Item>
              </Col>

              <Col span={6}>
                <Form.Item name="iso">
                  <CInputLabel label={t("iso")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="f/e">
                  <CInputLabel label={t("fe")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="weight">
                  <CInputLabel label={t("weight")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="cargoType">
                  <CInputLabel label={t("cargoType")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="yardLocation">
                  <CInputLabel label={t("yardLocation")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="seal">
                  <CInputLabel label={t("seal")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="seal1">
                  <CInputLabel label={t("seal1")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="temperature">
                  <CInputLabel label={t("temperature")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="vent">
                  <CInputLabel label={t("vent")} />
                </Form.Item>
              </Col>

              <Col span={6}>
                <Form.Item name="class">
                  <CInputLabel label={t("class")} />
                </Form.Item>
              </Col>

              <Col span={6}>
                <Form.Item name="unno">
                  <CInputLabel label={t("unno")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="oog">
                  <CInputLabel label={t("oog")} />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      }
      content3={
        <div>
          <div className="header-title">
            <h2>{t("orderInfo")}</h2>
          </div>

          <Form layout="vertical" style={{ marginTop: "12px" }} form={form}>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item name="plan">
                  <CInputLabel label={t("plan")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="orderDeadline">
                  <CInputLabel label={t("orderDeadline")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="bkBl">
                  <CInputLabel label={t("bkBl")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="electricityDeadline">
                  <CInputLabel label={t("electricityDeadline")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="truckNo">
                  <CInputLabel label={t("truckNo")} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="remoocNo">
                  <CInputLabel label={t("remoocNo")} />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item name="vesselVoyage">
                  <CInputLabel label={t("vesselVoyage")} />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item name="note">
                  <CInputLabel label={t("note")} />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      }
      content4={
        <div>
          <div className="header-title">
            <h2>{t("checkInfo")}</h2>
          </div>

          <Form layout="vertical" style={{ marginTop: "12px" }} form={form}>
            <Row gutter={24}>
              <Col span={24}>
                <Form.Item name="shellCondition">
                  <Cselect
                    label={t("shellCondition")}
                    defaultValue={"contCondition"}
                    options={[
                      { value: "contCondition", label: "Cont Condition" },
                      { value: "gradeA", label: "Grade A" },
                      { value: "gradeB", label: "Grade B" },
                      { value: "gradeC", label: "Grade C" },
                      { value: "gradeD", label: "Grade D" },
                    ]}
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item name="containerCondition">
                  <CTextAreaLabel
                    label={t("containerCondition")}
                    style={{
                      height: "200px",
                      resize: "none",
                      overflow: "auto",
                    }}
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item
                  name="containerCondition"
                  style={{ display: "flex", justifyContent: "end" }}
                >
                  <Button
                    style={{
                      padding: "20px",
                      fontSize: "1.2rem",
                      backgroundColor: "#1770cc",
                      color: "#ffff",
                    }}
                  >
                    <GiConfirmed size={24} /> {t("confirm")}
                  </Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      }
    />
  );
}
