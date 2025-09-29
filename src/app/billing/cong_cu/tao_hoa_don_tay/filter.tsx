/* eslint-disable @typescript-eslint/no-explicit-any */
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputPhone from "@/components/choosePhone";
import InputShip from "@/components/chooseShip";
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  message,
} from "antd";
import Title from "antd/es/typography/Title";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, { useState, useRef, useEffect } from "react";
import { BsPencilSquare } from "react-icons/bs";

function Filter() {
  const [form] = Form.useForm();
  const t = useTranslations("CreateInvoice");
  const [activeTab, setActiveTab] = useState("phieuThu");
  const sliderRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [invoiceTemplate, setInvoiceTemplate] = useState("");
  const [fromNumber, setFromNumber] = useState("");
  const [toNumber, setToNumber] = useState("");
  const [declaredInvoiceName, setDeclaredInvoiceName] = useState("");

  const handleSelectShip = (ship: any) => {
    form.setFieldValue("selectedShip", ship);
  };

  const handleTabClick = (tabValue: string) => {
    setActiveTab(tabValue);
    form.setFieldValue("loaiPhatHanh", tabValue);
  };

  const handleOpenModal = () => {
    // Nếu đã có thông tin, load vào form để sửa
    if (declaredInvoiceName) {
      const match = declaredInvoiceName.match(/^(.+?) \((\d+)-(\d+)\)$/);
      if (match) {
        setInvoiceTemplate(match[1]);
        setFromNumber(match[2]);
        setToNumber(match[3]);
      }
    }
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setInvoiceTemplate("");
    setFromNumber("");
    setToNumber("");
  };

  const handleConfirmModal = () => {
    // Validation
    if (!invoiceTemplate.trim()) {
      message.error("Vui lòng nhập mẫu hóa đơn");
      return;
    }

    if (!fromNumber.trim()) {
      message.error("Vui lòng nhập số từ");
      return;
    }

    if (!toNumber.trim()) {
      message.error("Vui lòng nhập số đến");
      return;
    }

    // Kiểm tra từ số phải nhỏ hơn hoặc bằng đến số
    const fromNum = parseInt(fromNumber);
    const toNum = parseInt(toNumber);

    if (isNaN(fromNum) || isNaN(toNum)) {
      message.error("Số từ và số đến phải là số hợp lệ");
      return;
    }

    if (fromNum > toNum) {
      message.error("Số từ không được lớn hơn số đến");
      return;
    }

    if (fromNum < 1 || toNum < 1) {
      message.error("Số từ và số đến phải lớn hơn 0");
      return;
    }

    // Nếu tất cả validation đều pass
    setDeclaredInvoiceName(`${invoiceTemplate} (${fromNumber}-${toNumber})`);
    setIsModalVisible(false);
    form.setFieldValue(
      "declaredInvoice",
      `${invoiceTemplate} (${fromNumber}-${toNumber})`
    );
    message.success("Khai báo số hóa đơn thành công");
  };

  useEffect(() => {
    if (sliderRef.current && tabsRef.current) {
      const activeIndex = ["phieuThu", "hdGiay", "hdDienTu"].indexOf(activeTab);
      const activeTabElement = tabsRef.current[activeIndex];

      if (activeTabElement) {
        const { offsetLeft, offsetWidth } = activeTabElement;
        sliderRef.current.style.transform = `translateX(${offsetLeft}px)`;
        sliderRef.current.style.width = `${offsetWidth}px`;
      }
    }
  }, [activeTab]);

  // Close modal if switching to electronic invoice tab where next invoice number is hidden
  useEffect(() => {
    if (activeTab === "hdDienTu" && isModalVisible) {
      setIsModalVisible(false);
    }
  }, [activeTab, isModalVisible]);

  // Set initial position on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (sliderRef.current && tabsRef.current[0]) {
        const { offsetLeft, offsetWidth } = tabsRef.current[0];
        sliderRef.current.style.transform = `translateX(${offsetLeft}px)`;
        sliderRef.current.style.width = `${offsetWidth}px`;
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);
  return (
    <Form
      form={form}
      layout="vertical"
      className="order-form"
      disabled={false}
      initialValues={{
        orderDate: dayjs(),
        cutoffTime: dayjs().endOf("day"),
      }}
    >
      <Card
        className="order-info-card"
        title={t("titleDongContEmpty")}
        headStyle={{
          background:
            "linear-gradient(to right, rgb(13, 71, 161), rgb(30, 136, 229))",
          textAlign: "center",
          textTransform: "uppercase",
          fontSize: "16px",
          fontWeight: "bold",
          color: "white", // White text for better contrast
          padding: "12px",
        }}
        bodyStyle={{
          padding: "24px 5px !important",
        }}
      >
        {/* <Title level={5} className="card-title">
          {t("generalInformation")}
        </Title> */}
        <Col span={24}>
          <Divider
            style={{
              color: "orange",
              fontWeight: "bold",
              borderColor: "orange",
            }}
          >
            {t("generalInformation")}
          </Divider>
        </Col>
        <Row gutter={12}>
          <Col span={15}>
            <Form.Item className="order-form-item" name="selectedShip">
              <InputShip onSelectShip={handleSelectShip} />
            </Form.Item>
          </Col>
          <Col span={9}>
            <Form.Item className="order-form-item" name="paymentType">
              <Cselect
                label={`${t("paymentType")}`}
                options={[
                  { value: "C", label: "Thu sau" },
                  { value: "M", label: "Thu ngay" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={15}>
            <Form.Item className="order-form-item" name="idPhone">
              <InputPhone />
            </Form.Item>
          </Col>
          <Col span={9}>
            <Form.Item className="order-form-item" name="method">
              <Cselect className="fullW" label={`${t("method")}`} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item className="order-form-item" name="formOfIncome">
              <Cselect
                label={`${t("formOfIncome")}`}
                options={[
                  { value: "C", label: "Thu khách hàng" },
                  { value: "M", label: "Thu hãng tàu" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item className="order-form-item" name="name">
              <CInputLabel label={`${t("name")}`} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item className="order-form-item" name="address">
              <CInputLabel label={`${t("address")}`} />
            </Form.Item>
          </Col>
          <Col span={9}>
            <Form.Item className="order-form-item" name="orderNo">
              <CInputLabel label={`${t("orderNo")}`} />
            </Form.Item>
          </Col>
          <Col span={15}>
            <Form.Item className="order-form-item" name="emailAddress">
              <CInputLabel label={`${t("emailAddress")}`} />
            </Form.Item>
          </Col>
          <Col span={9}>
            <Form.Item className="order-form-item" name="loaiMauCuoc">
              <Cselect
                label={`${t("loaiMauCuoc")}`}
                options={[
                  { value: "C", label: "Cước VNĐ" },
                  { value: "M", label: "Cước USD" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={15}>
            <Form.Item className="order-form-item" name="mauCuoc">
              <Cselect
                label={`${t("mauCuoc")}`}
                options={[
                  { value: "C", label: "BXSL: Bốc xếp sà lan" },
                  { value: "M", label: "BXT: Bốc xếp tàu" },
                  { value: "C", label: "CAN: Cân container" },
                  { value: "C", label: "CDV: Cân dịch vụ" },
                  { value: "C", label: "CHR: Cân hàng rời" },
                  { value: "C", label: "DD: Dời dọn container" },
                  { value: "C", label: "HH: Hạ container hàng" },
                  { value: "C", label: "HR: Hạ container rỗng" },
                  { value: "C", label: "LB1: Lưu bãi container" },
                  { value: "C", label: "NH: Nâng container hàng" },
                  { value: "C", label: "NR: Nâng container rỗng" },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>
        {/* <Title level={5} className="card-title">
          {t("tongcuocphi")}
        </Title> */}
        <Col span={24}>
          <Divider
            style={{
              color: "orange",
              fontWeight: "bold",
              borderColor: "orange",
            }}
          >
            {t("tongcuocphi")}
          </Divider>
        </Col>
        <div className="total-fee-section">
          <Form.Item
            name="thanhtien"
            className="fee-form-item"
            initialValue={0}
          >
            <div className="fee-row">
              <span className="fee-label">{t("thanhtien")}</span>

              <InputNumber
                className="fee-input"
                min={0}
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value!.replace(/\$\s?|(,*)/g, "") as any}
                addonAfter="VND"
                controls={false}
                placeholder="0"
              />
              <div className="fee-dots"></div>
            </div>
          </Form.Item>

          <Form.Item name="tienthue" className="fee-form-item" initialValue={0}>
            <div className="fee-row">
              <span className="fee-label">{t("tienthue")}</span>
              <div className="fee-dots"></div>
              <InputNumber
                className="fee-input"
                min={0}
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value!.replace(/\$\s?|(,*)/g, "") as any}
                addonAfter="VND"
                controls={false}
                placeholder="0"
              />
            </div>
          </Form.Item>

          <Form.Item
            name="tongtien"
            className="fee-form-item fee-total-item"
            initialValue={0}
          >
            <div className="fee-row">
              <span className="fee-label">{t("tongtien")}</span>
              <div className="fee-dots fee-total-dots"></div>
              <InputNumber
                className="fee-input fee-total-input"
                min={0}
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value!.replace(/\$\s?|(,*)/g, "") as any}
                addonAfter="VND"
                controls={false}
                placeholder="0"
              />
            </div>
          </Form.Item>
        </div>
        {/* <Title style={{ marginTop: "12px" }} level={5} className="card-title">
          {t("loaiphathanh")}
        </Title> */}
        <Col span={24}>
          <Divider
            style={{
              color: "orange",
              fontWeight: "bold",
              borderColor: "orange",
            }}
          >
            {t("loaiphathanh")}
          </Divider>
        </Col>

        <div className="tab-slider-container">
          <div className="tab-slider">
            <div
              ref={(el) => {
                tabsRef.current[0] = el;
              }}
              className={`tab-option ${
                activeTab === "phieuThu" ? "active" : ""
              }`}
              onClick={() => handleTabClick("phieuThu")}
            >
              {t("phieuThu")}
            </div>
            <div
              ref={(el) => {
                tabsRef.current[1] = el;
              }}
              className={`tab-option ${activeTab === "hdGiay" ? "active" : ""}`}
              onClick={() => handleTabClick("hdGiay")}
            >
              {t("hdGiay")}
            </div>
            <div
              ref={(el) => {
                tabsRef.current[2] = el;
              }}
              className={`tab-option ${
                activeTab === "hdDienTu" ? "active" : ""
              }`}
              onClick={() => handleTabClick("hdDienTu")}
            >
              {t("hdDienTu")}
            </div>
            <div ref={sliderRef} className="tab-slider-bg" />
          </div>
        </div>

        <textarea
          name=""
          id=""
          rows={3}
          style={{
            padding: 4,
            textIndent: 4,
            color: "#999",
            fontWeight: 600,
            width: "100%",
            borderRadius: 8,
          }}
          placeholder={t("ghichuhoadon")}
        ></textarea>

        {activeTab !== "phieuThu" && (
          <>
            <Title level={5} className="card-title">
              {t("tuychinhhoadonn")}
            </Title>
            <Row gutter={12}>
              <Col span={8}>
                <Form.Item className="order-form-item" name="loaihoadon">
                  <Cselect
                    label={t("loaihoadon")}
                    options={[
                      {
                        value: "vnd",
                        label: "Hoá đơn VND",
                      },
                      {
                        value: "usd",
                        label: "Hoá đơn USD",
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={16}>
                <Form.Item className="order-form-item" name="tigia">
                  <CInputLabel label={t("tigia")} />
                </Form.Item>
              </Col>
            </Row>
          </>
        )}
        {activeTab === "hdGiay" && (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
                cursor: "pointer",
                borderRadius: "6px",
                transition: "background-color 0.2s ease",
              }}
              onClick={handleOpenModal}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#f0f8ff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <div style={{ fontWeight: "bold", color: "#0050b3" }}>
                {t("sohdketiep")}
              </div>
              <BsPencilSquare size={20} color="#0050b3" />
            </div>
            {declaredInvoiceName && (
              <div
                style={{
                  marginLeft: "auto",
                  padding: "4px 8px",
                  backgroundColor: "#e6f7ff",
                  border: "1px solid #91d5ff",
                  borderRadius: "4px",
                  color: "#0050b3",
                  fontWeight: "500",
                  fontSize: "12px",
                }}
              >
                {declaredInvoiceName}
              </div>
            )}
          </>
        )}
      </Card>

      <Modal
        title={
          declaredInvoiceName
            ? `${t("khaibaosohoadon")} - Sửa`
            : t("khaibaosohoadon")
        }
        open={isModalVisible && activeTab === "hdGiay"}
        onCancel={handleCloseModal}
        centered
        footer={[
          <Button key="cancel" onClick={handleCloseModal}>
            {t("huybo")}
          </Button>,
          <Button key="confirm" type="primary" onClick={handleConfirmModal}>
            {t("xacnhan")}
          </Button>,
        ]}
        width={500}
      >
        <div>
          <label
            style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}
          >
            {t("mauhoadon")}:
          </label>
          <Input
            value={invoiceTemplate}
            onChange={(e) => setInvoiceTemplate(e.target.value)}
            placeholder={t("mauhoadon")}
            style={{ marginBottom: "16px" }}
          />
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label
            style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}
          >
            {t("tusoden")}:
          </label>
          <div style={{ display: "flex", gap: "8px" }}>
            <Input
              value={fromNumber}
              onChange={(e) => setFromNumber(e.target.value)}
              placeholder={t("tuso")}
              style={{ flex: 1 }}
            />
            <Input
              value={toNumber}
              onChange={(e) => setToNumber(e.target.value)}
              placeholder={t("denso")}
              style={{ flex: 1 }}
            />
          </div>
        </div>

        <div
          style={{
            padding: "12px",
            backgroundColor: "#f0f8ff",
            border: "1px solid #d6e4ff",
            borderRadius: "6px",
            color: "#0050b3",
            fontSize: "14px",
          }}
        >
          {t("thongbaosohd")}
        </div>
      </Modal>
    </Form>
  );
}

export default Filter;
