"use client";
import React, { useState, useRef } from "react";
import LayoutContent from "@/components/layoutContent";
import { Form, Row, Col, Card, Button } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import {
  ImportOutlined,
  DownloadOutlined,
  SearchOutlined,
  FileTextOutlined,
  HomeOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import "./style.scss";
import ActionButtons from "@/components/action-button";

interface ContainerData {
  key: string;
  stt: number;
  containerNo: string;
  bookingNo: string;
  operatingCarrier: string;
  internalSize: string;
  isoSize: string;
  fullEmpty: string;
  portOfDischarge: string;
  portOfDestination: string;
  cargoType: string;
  goods: string;
  position: string;
}

export default function UnloadCont() {
  const t = useTranslations("UnloadCont");
  const [form] = Form.useForm();
  const [selectedView, setSelectedView] = useState<string>("containerList");
  const gridRef = useRef<AgGridReact>(null);

  // Mock data for table
  const tableData: ContainerData[] = [];

  const columnDefs = [
    {
      field: "stt",
      headerName: t("stt"),
      width: 120,
      sortable: true,
    },
    {
      field: "containerNo",
      headerName: t("containerNo"),
      sortable: true,
    },
    {
      field: "bookingNo",
      headerName: t("bookingNo"),
      sortable: true,
    },
    {
      field: "operatingCarrier",
      headerName: t("operatingCarrier"),
      sortable: true,
    },
    {
      field: "internalSize",
      headerName: t("internalSize"),
      sortable: true,
    },
    {
      field: "isoSize",
      headerName: t("isoSize"),
      sortable: true,
    },
    {
      field: "fullEmpty",
      headerName: t("fullEmpty"),
      sortable: true,
    },
    {
      field: "portOfDischarge",
      headerName: t("portOfDischarge"),
      sortable: true,
    },
    {
      field: "portOfDestination",
      headerName: t("portOfDestination"),
      sortable: true,
    },
    {
      field: "cargoType",
      headerName: t("cargoType"),
      sortable: true,
    },
    {
      field: "goods",
      headerName: t("goods"),
      sortable: true,
    },
    {
      field: "position",
      headerName: t("position"),
      sortable: true,
    },
  ];

  const paymentMethodOptions = [
    { value: "THU_NGAY", label: t("paymentMethodOptions.collectImmediately") },
    { value: "TRA_SAU", label: t("paymentMethodOptions.payLater") },
    { value: "CHUYEN_KHOAN", label: t("paymentMethodOptions.bankTransfer") },
  ];

  const methodOptions = [
    { value: "HA_BAI_XUAT_TAU", label: t("methodOptions.unloadYard") },
    { value: "HA_TRUC_TIEP", label: t("methodOptions.directUnload") },
    { value: "HA_BAI_KHAC", label: t("methodOptions.otherYard") },
  ];

  const handleAddRow = () => {
    console.log("Thêm dòng mới");
  };

  const handleDelete = () => {
    console.log("Xóa các dòng đã chọn:");
  };

  const handleImport = () => {
    console.log("Import file");
  };

  const handleDownloadTemplate = () => {
    console.log("Tải tệp mẫu");
  };

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div className="unload-cont-page">
          {/* Order Information Section */}
          <Card className="order-info-card" title={t("orderInfo")}>
            <Form form={form} layout="vertical" className="order-form">
              {/* Row 1 */}
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="orderDate">
                    <CdatePicker
                      label={t("orderDate")}
                      style={{ width: "100%", height: 36 }}
                      defaultValue={dayjs("2025-08-01 11:29:12")}
                      showTime
                      format="DD/MM/YYYY HH:mm:ss"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="vesselVoyage" required>
                    <div style={{ position: "relative" }}>
                      <CInputLabel label={t("vesselVoyage")} />
                      <SearchOutlined
                        style={{
                          position: "absolute",
                          right: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          color: "#999",
                          cursor: "pointer",
                        }}
                      />
                    </div>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="attachService" valuePropName="checked">
                    <CcheckBox>{t("attachService")}</CcheckBox>
                  </Form.Item>
                </Col>
              </Row>

              {/* Row 2 */}
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="method">
                    <Cselect
                      options={methodOptions}
                      label={t("method")}
                      defaultValue="HA_BAI_XUAT_TAU"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="shipper" required>
                    <CInputLabel label={t("shipper")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={12}>
                  <div className="representative-section">
                    <Row gutter={[8, 8]}>
                      <Col xs={24} sm={8} md={8} lg={8}>
                        <Form.Item name="idPhone">
                          <CInputLabel label={t("idPhone")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={8} md={8} lg={8}>
                        <Form.Item name="representativeName">
                          <CInputLabel label={t("representativeName")} />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={8} md={8} lg={8}>
                        <Form.Item name="email">
                          <CInputLabel label={t("email")} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>

              {/* Row 3 */}
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item name="note">
                    <CInputLabel label={t("note")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={12}>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12} md={6} lg={6}>
                      <Form.Item name="barge" valuePropName="checked">
                        <CcheckBox>{t("barge")}</CcheckBox>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={18} lg={18}>
                      <Form.Item name="codeYearVoyage">
                        <CInputLabel
                          suffix={<SearchOutlined />}
                          label={t("codeYearVoyage")}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>

              {/* Row 4 */}
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="paymentObject">
                    <div style={{ position: "relative" }}>
                      <CInputLabel label={t("paymentObject")} />
                      <SearchOutlined
                        style={{
                          position: "absolute",
                          right: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          color: "#999",
                          cursor: "pointer",
                        }}
                      />
                    </div>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <div className="info-text-container">
                    <FileTextOutlined style={{ color: "#1890ff" }} />
                    <span>{t("paymentObjectName")}</span>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <Form.Item name="paymentMethod" required>
                    <Cselect
                      options={paymentMethodOptions}
                      defaultValue="THU_NGAY"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6} lg={6}>
                  <div className="info-text-container">
                    <HomeOutlined style={{ color: "#1890ff" }} />
                    <span>{t("address")}</span>
                  </div>
                </Col>
              </Row>
            </Form>
          </Card>

          {/* Table Section */}
          <Card className="table-card">
            <div className="action-buttons-card">
              <div className="action-buttons-container">
                <div className="left-buttons">
                  <ActionButtons
                    onAdd={handleAddRow}
                    onDelete={handleDelete}
                    style={{ marginBottom: "0" }}
                    hideSave
                  />

                  <Cbutton
                    onClick={handleImport}
                    icon={<ImportOutlined />}
                    style={{ color: "#fa8c16", border: "1px solid #fa8c16" }}
                    origin={{ bgcolor: "transparent", hoverBgColor: "#fff7e6" }}
                  >
                    {t("importFile")}
                  </Cbutton>

                  <Button
                    type="link"
                    icon={<DownloadOutlined />}
                    onClick={handleDownloadTemplate}
                    style={{ color: "#1890ff" }}
                  >
                    {t("downloadTemplate")}
                  </Button>
                </div>

                <div className="right-options">
                  <div className="view-options">
                    <Button
                      type={
                        selectedView === "containerList" ? "primary" : "default"
                      }
                      onClick={() => setSelectedView("containerList")}
                      className="view-button"
                    >
                      {t("containerList")}
                    </Button>
                    <Button
                      type={
                        selectedView === "calculateFee" ? "primary" : "default"
                      }
                      onClick={() => setSelectedView("calculateFee")}
                      className="view-button"
                    >
                      {t("calculateFee")}
                    </Button>
                    <Button
                      type={selectedView === "payment" ? "primary" : "default"}
                      onClick={() => setSelectedView("payment")}
                      className="view-button payment-option"
                      icon={<ShoppingCartOutlined />}
                    >
                      {t("payment")}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <AgGridComponent
              rowData={tableData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={0}
              rowSelection="multiple"
              headerHeight={40}
              defaultColDef={{
                resizable: true,
                sortable: true,
                filter: true,
                flex: 1,
                minWidth: 100,
              }}
            />
          </Card>
        </div>
      }
    />
  );
}
