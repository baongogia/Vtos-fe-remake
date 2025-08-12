import CInputLabel from "@/components/basicUI/CInputLabel";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import { Card, Col, Form, Row, Checkbox, Button } from "antd";
import { useTranslations } from "next-intl";
import { useState } from "react";
import ActionButtons from "@/components/action-button";
import { IoAddCircleOutline } from "react-icons/io5";
import "./index.scss";
import { FaAddressCard, FaPrint } from "react-icons/fa";

interface FilterProps {
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
}

export default function Filter({ selectedTab, setSelectedTab }: FilterProps) {
  const t = useTranslations("EmptyContReleaseOrder");
  const [form] = Form.useForm();
  const [isSaLan, setIsSaLan] = useState(false);

  const tabOptions = [
    { label: t("containerList"), value: "containerList" },
    { label: t("feeCalc"), value: "feeCalc" },
  ];

  return (
    <div className="">
      <Card
        style={{
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
          borderRadius: 8,
          marginTop: 12,
        }}
        title={t("orderInfo")}
      >
        <Form form={form} layout="vertical" className="order-form">
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="ngayLenh" style={{ marginBottom: 0 }}>
                <CdatePicker
                  label={t("ngayLenh")}
                  style={{ width: "100%", height: 36 }}
                  showTime
                  format="DD/MM/YYYY HH:mm:ss"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="hanLenh" required style={{ marginBottom: 0 }}>
                <CdatePicker
                  label={t("hanLenh")}
                  style={{ width: "100%", height: 36 }}
                  showTime
                  format="DD/MM/YYYY HH:mm:ss"
                />
              </Form.Item>
            </Col>
            <Col
              xs={24}
              sm={12}
              md={6}
              lg={6}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Checkbox
                checked={isSaLan}
                onChange={(e) => setIsSaLan(e.target.checked)}
                style={{ marginRight: 8 }}
              >
                {t("saLan")}
              </Checkbox>
              <Form.Item name="saLanDate" style={{ flex: 1, marginBottom: 0 }}>
                <CInputLabel label={t("maNamChuyen")} disabled={!isSaLan} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="chuyenCang" style={{ marginBottom: 0 }}>
                <Cselect
                  style={{ width: "100%" }}
                  options={[]}
                  placeholder={t("chuyenCang")}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="do" style={{ marginBottom: 0 }}>
                <CInputLabel label={t("do")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="soBooking" required style={{ marginBottom: 0 }}>
                <CInputLabel label={t("soBooking")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="soContainer" style={{ marginBottom: 0 }}>
                <CInputLabel label={t("soContainer")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="chuHang" required style={{ marginBottom: 0 }}>
                <CInputLabel label={t("chuHang")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="tenNguoiDaiDien" style={{ marginBottom: 0 }}>
                <CInputLabel label={t("tenNguoiDaiDien")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="nguoiDaiDien" style={{ marginBottom: 0 }}>
                <CInputLabel label={t("nguoiDaiDien")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="email" style={{ marginBottom: 0 }}>
                <CInputLabel label={t("email")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="ghiChu" style={{ marginBottom: 0 }}>
                <CInputLabel label={t("ghiChu")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="dttt" required style={{ marginBottom: 0 }}>
                <CInputLabel
                  label={t("dttt")}
                  suffix={<FaAddressCard size={20} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={6}>
              <Form.Item name="httt" required style={{ marginBottom: 0 }}>
                <Cselect
                  style={{ width: "100%" }}
                  label={t("httt")}
                  options={[{ value: "THU_NGAY", label: t("httt") }]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>
      {/* Button và Tab Switcher */}
      <Card
        style={{
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
          borderRadius: 8,
          marginTop: 12,
        }}
      >
        <Col span={24}>
          <Row justify="space-between" align="middle">
            <Col>
              <div className="tabSwitcherWrapper">
                <div className="tabSwitcher">
                  {tabOptions.map((tab) => (
                    <button
                      key={tab.value}
                      className={
                        "tabButton" +
                        (selectedTab === tab.value ? " active" : "")
                      }
                      onClick={() => setSelectedTab(tab.value)}
                      type="button"
                    >
                      {tab.label}
                    </button>
                  ))}
                  <div
                    className="tabSlider"
                    style={{
                      transform: `translateX(${
                        tabOptions.findIndex((t) => t.value === selectedTab) *
                        100
                      }%)`,
                    }}
                  />
                </div>
              </div>
            </Col>
            <Col>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <ActionButtons
                  style={{ margin: 0 }}
                  hideAdd
                  hideDivider
                  hideSave
                />
                <Button
                  style={{
                    height: 38,
                    borderColor: "#0a378c",
                    color: "#0a378c",
                    fontWeight: "bold",
                  }}
                  icon={<IoAddCircleOutline size={20} />}
                >
                  {t("taoBooking")}
                </Button>
                <Button icon={<FaPrint size={18} />} className="payButton">
                  {t("pay")}
                </Button>
              </div>
            </Col>
          </Row>
        </Col>
      </Card>
    </div>
  );
}
