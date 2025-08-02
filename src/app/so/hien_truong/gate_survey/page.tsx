/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useRef, useState } from "react";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { useTranslations } from "next-intl";
import { Button, Modal, Form, Divider, Row, Col, Card, Typography } from "antd";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { FaList } from "react-icons/fa";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import { FaFileExcel } from "react-icons/fa6";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import { GiConfirmed } from "react-icons/gi";
import {
  MdOutlineCabin,
  MdOutlineAssignment,
  MdOutlineCheckCircle,
} from "react-icons/md";

const { Title } = Typography;

export default function GateSurvey() {
  const t = useTranslations("GateSurvey");
  const [selectedValue, setSelectedValue] = useState<string>("IN");
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  const [form] = Form.useForm();

  const rowData: any[] = [];

  const columnDefs: ColDef[] = [
    {
      field: "Cntr",
      headerName: t("container"),
      editable: false,
      width: 250,
      minWidth: 120,
      flex: 1,
    },
    {
      field: "pinCode",
      headerName: t("pinCode"),
      editable: false,
      width: 190,
      minWidth: 100,
      flex: 1,
    },
    {
      field: "orderNo",
      headerName: t("orderNo"),
      editable: false,
      width: 190,
      minWidth: 100,
      flex: 1,
    },
    {
      field: "shippingLine",
      headerName: t("shippingLine"),
      editable: false,
      width: 200,
      minWidth: 120,
      flex: 1,
    },
    {
      field: "size",
      headerName: t("size"),
      editable: false,
      width: 190,
      minWidth: 80,
      flex: 1,
    },
    {
      field: "plan",
      headerName: t("plan"),
      editable: false,
      width: 190,
      minWidth: 100,
      flex: 1,
    },
    {
      field: "executor",
      headerName: t("executor"),
      editable: false,
      width: 200,
      minWidth: 120,
      flex: 1,
    },
    {
      field: "inspectionDate",
      headerName: t("inspectionDate"),
      editable: false,
      width: 200,
      minWidth: 120,
      flex: 1,
    },
    {
      field: "shellCondition",
      headerName: t("shellCondition"),
      editable: false,
      width: 200,
      minWidth: 120,
      flex: 1,
    },
    {
      field: "containerCondition",
      headerName: t("containerCondition"),
      editable: false,
      width: 230,
      minWidth: 150,
      flex: 1,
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

  const handleSubmit = (values: any) => {
    console.log("Form Submitted:", values);
  };

  const SwitchWithSlide = ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (val: string) => void;
  }) => {
    return (
      <div className="gate-survey-switch">
        <div className={`switch-bg${value === "IN" ? " left" : " right"}`} />
        <button
          className={`switch-btn${value === "IN" ? " active" : ""}`}
          onClick={() => onChange("IN")}
          type="button"
        >
          {t("in")}
        </button>
        <button
          className={`switch-btn${value === "OUT" ? " active" : ""}`}
          onClick={() => onChange("OUT")}
          type="button"
        >
          {t("out")}
        </button>
      </div>
    );
  };

  return (
    <>
      <LayoutContent
        layoutType={14}
        content1={
          <div className="gate-survey-content1">
            <Form
              form={form}
              layout="inline"
              onFinish={handleSubmit}
              className="gate-survey-form-responsive"
            >
              <Row gutter={[0, 12]} className="gate-survey-form-row">
                <Col xs={24} sm={12} md={4} lg={4}>
                  <Form.Item
                    name="direction"
                    initialValue={selectedValue}
                    className="gate-survey-form-item"
                    style={{ marginBottom: 0 }}
                  >
                    <SwitchWithSlide
                      value={selectedValue}
                      onChange={(val) => setSelectedValue(val)}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={4} lg={4}>
                  <Form.Item
                    name="pinCode"
                    className="gate-survey-form-item"
                    style={{ marginBottom: 0 }}
                  >
                    <div className="gate-survey-input-wrapper">
                      <CInputLabel label={t("pinCode")} />
                    </div>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={4} lg={4}>
                  <Form.Item
                    name="containerNo"
                    className="gate-survey-form-item"
                    style={{ marginBottom: 0 }}
                  >
                    <div className="gate-survey-input-wrapper">
                      <CInputLabel label={t("containerNo")} />
                    </div>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={4} lg={4}>
                  <Form.Item
                    className="gate-survey-form-item"
                    style={{ marginBottom: 0 }}
                  >
                    <Button
                      className="btn-query gate-survey-query-btn"
                      htmlType="submit"
                      style={{
                        padding: "17px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        textAlign: "center",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        width: "100%",
                      }}
                    >
                      <AiOutlineLoading3Quarters size={20} />
                      <span className="query-text">{t("truyvan")}</span>
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
            <Button
              style={{
                height: 36,
                borderRadius: 4,
                backgroundColor: "#1770cc",
                color: "white",
              }}
              onClick={showModal}
            >
              <FaList size={16} />
              <span className="btn-text">{t("containerInspectionList")}</span>
            </Button>
          </div>
        }
        content2={
          <Card className="gate-survey-section-card">
            <div className="gate-survey-section-header">
              <div className="section-icon">
                <MdOutlineCabin size={24} />
              </div>
              <Title level={4} className="section-title">
                Thông tin Container
              </Title>
            </div>

            <Form
              layout="vertical"
              className="gate-survey-form-vertical"
              form={form}
            >
              <Row gutter={[16, 12]}>
                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="shippingLine">
                    <CInputLabel label={t("shippingLine")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="size">
                    <CInputLabel label={t("size")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="iso">
                    <CInputLabel label={t("iso")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="f/e">
                    <CInputLabel label={t("fe")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="weight">
                    <CInputLabel label={t("weight")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="cargoType">
                    <CInputLabel label={t("cargoType")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="yardLocation">
                    <CInputLabel label={t("yardLocation")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="seal">
                    <CInputLabel label={t("seal")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="seal1">
                    <CInputLabel label={t("seal1")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="temperature">
                    <CInputLabel label={t("temperature")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="vent">
                    <CInputLabel label={t("vent")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="class">
                    <CInputLabel label={t("class")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="unno">
                    <CInputLabel label={t("unno")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="oog">
                    <CInputLabel label={t("oog")} />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>
        }
        content3={
          <Card className="gate-survey-section-card">
            <div className="gate-survey-section-header">
              <div className="section-icon">
                <MdOutlineAssignment size={24} />
              </div>
              <Title level={4} className="section-title">
                Thông tin Đơn hàng
              </Title>
            </div>

            <Form
              layout="vertical"
              className="gate-survey-form-vertical"
              form={form}
            >
              <Row gutter={[16, 12]}>
                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="plan">
                    <CInputLabel label={t("plan")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="orderDeadline">
                    <CInputLabel label={t("orderDeadline")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="bkBl">
                    <CInputLabel label={t("bkBl")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="electricityDeadline">
                    <CInputLabel label={t("electricityDeadline")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="truckNo">
                    <CInputLabel label={t("truckNo")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="remoocNo">
                    <CInputLabel label={t("remoocNo")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={24} md={24} lg={24}>
                  <Form.Item name="vesselVoyage">
                    <CInputLabel label={t("vesselVoyage")} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={24} md={24} lg={24}>
                  <Form.Item name="note">
                    <CInputLabel label={t("note")} />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>
        }
        content4={
          <Card className="gate-survey-section-card">
            <div className="gate-survey-section-header">
              <div className="section-icon">
                <MdOutlineCheckCircle size={24} />
              </div>
              <Title level={4} className="section-title">
                Thông tin Kiểm tra
              </Title>
            </div>

            <Form
              layout="vertical"
              className="gate-survey-form-vertical"
              form={form}
            >
              <Row gutter={[16, 12]}>
                <Col xs={24} sm={24} md={24} lg={24}>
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

                <Col xs={24} sm={24} md={24} lg={24}>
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

                <Col xs={24} sm={24} md={24} lg={24}>
                  <Form.Item
                    name="containerCondition"
                    className="gate-survey-confirm-container"
                  >
                    <Button className="gate-survey-btn-confirm">
                      <GiConfirmed size={20} /> {t("confirm")}
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>
        }
      />

      <Modal
        title={
          <div className="gate-survey-modal-title">
            <FaList className="modal-icon" />
            <span>{t("list")}</span>
          </div>
        }
        className="gate-survey-modal-list"
        open={isListModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={null}
        width="95%"
        style={{ maxWidth: 1300 }}
        maskClosable={false}
        keyboard={false}
      >
        <div>
          <Form form={form}>
            <Row gutter={[12, 12]}>
              <Col xs={24} sm={12} md={6} lg={4}>
                <Form.Item name="fromDate" className="gate-survey-form-item">
                  <CdatePicker
                    className="col-full"
                    label={t("fromDate")}
                    placeholder="date"
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={6} lg={4}>
                <Form.Item name="toDate" className="gate-survey-form-item">
                  <CdatePicker
                    className="col-full"
                    label={t("toDate")}
                    placeholder="date"
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={6} lg={5}>
                <Form.Item name="containerNo" className="gate-survey-form-item">
                  <CInputLabel className="col-full" label={t("containerNo")} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={4} lg={5}>
                <Form.Item
                  name="plan"
                  className="gate-survey-form-item gate-survey-form-item-plan"
                >
                  <Cselect
                    label={t("plan")}
                    defaultValue={"*"}
                    className="col-full"
                    options={[
                      { value: "*", label: "*" },
                      { value: "haBai", label: t("haBai") },
                      { value: "layNguyen", label: t("layNguyen") },
                      { value: "capRong", label: t("capRong") },
                      { value: "traRong", label: t("traRong") },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={24} md={2} lg={6}>
                <div className="gate-survey-modal-buttons">
                  <Form.Item
                    className="gate-survey-form-item"
                    style={{ marginBottom: 0 }}
                  >
                    <Button
                      className="btn-query"
                      htmlType="submit"
                      style={{
                        padding: "17px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        textAlign: "center",
                        color: "#EFB008",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        width: "100%",
                      }}
                    >
                      <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                    </Button>
                  </Form.Item>
                  <Form.Item
                    className="gate-survey-form-item"
                    style={{ marginBottom: 0 }}
                  >
                    <Button
                      className="gate-survey-btn-excel"
                      icon={<FaFileExcel size={16} />}
                    >
                      <span className="excel-text">{t("exportExcel")}</span>
                    </Button>
                  </Form.Item>
                </div>
              </Col>
            </Row>
          </Form>
        </div>

        <Divider style={{ margin: "16px 0" }} />

        <div className="gate-survey-modal-toolbar">
          <div className="gate-survey-modal-toolbar-left">
            <Button className="gate-survey-btn-select-all">
              {t("selectAll")}
            </Button>
            <Button disabled className="gate-survey-btn-deselect">
              {t("deselect")}
            </Button>
          </div>
        </div>
        <div className="gate-survey-grid-container">
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={12}
            columnFlex={0}
            showSearch={true}
          />
        </div>
      </Modal>
    </>
  );
}
