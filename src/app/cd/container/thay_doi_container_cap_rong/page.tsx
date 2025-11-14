/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { getCheckValidContEmpty, getEmptyContainer } from "@/services/cd/api";
import { Button, Card, Col, Form, Row, Typography } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { BiSkipNext } from "react-icons/bi";
import { FaCaretRight } from "react-icons/fa";
import "./index.scss";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import dayjs from "dayjs";

function EmptyContainerReleaseChange() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("EmptyContainerReleaseChange");
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [maxIndex, setMaxIndex] = useState<number>(-1);
  const [cntrNo, setCntrNo] = useState("");
  const [soLenh, setSoLenh] = useState("");
  // const [rowData, setRowData] = useState<dtoEmptyContainer>();
  const [form] = Form.useForm();
  const [formValid] = Form.useForm();
  const [isValid, setIsValid] = useState(false);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  let count = 0;
  // API get số cont + số lệnh
  const fetchCntr = useCallback(
    async (cntrNo: string, soLenh: string, currentIndexx: number) => {
      if (!cntrNo) {
        showWarning(t("missingCntrNo"));
        return;
      }
      if (!soLenh) {
        showWarning(t("missingCommandNo"));
        return;
      }
      setCntrNo(cntrNo);
      setSoLenh(soLenh);
      try {
        const res = await getEmptyContainer(cntrNo, soLenh);
        if (res.data.data.length === 0) {
          setMaxIndex(-1);
          setCurrentIndex(-1);
          if (count === 1) {
            count--;
          }
          return;
        }
        const maxIndex = res.data.data.length - 1;
        let data;
        if (count === 0) {
          data = res.data.data[maxIndex];
          count++;
          setCurrentIndex(maxIndex);
        } else {
          data = res.data.data[currentIndexx];
        }
        if (res.data.data.length <= 0) {
          showWarning(mes("nofind"));
          form.resetFields();
        } else {
          showSuccess(mes("successs"));
        }
        // Convert date fields to dayjs objects
        const formData = {
          ...data,
          expDate: data.expDate ? dayjs(data.expDate) : null,
          timeIn: data.timeIn ? dayjs(data.timeIn) : null,
          timeOut: data.timeOut ? dayjs(data.timeOut) : null,
        };
        form.setFieldsValue(formData);
        setMaxIndex(maxIndex);
      } catch (error) {
        showError(t("error"));
        console.log(error);
      }
    },
    [form, t, mes, count]
  );

  // API get list cont
  const fetchListCntr = useCallback(
    async (cntrNo: string) => {
      try {
        const res = await getEmptyContainer(cntrNo, "");
        const data = res.data.data[0]; // Lấy bản ghi đầu tiên (hoặc logic phù hợp)
        if (res.data.data.length <= 0) {
          const currentCntrNo = formValid.getFieldValue("cntrNo");
          showWarning(mes("nofind"));
          formValid.resetFields();
          formValid.setFieldsValue({ cntrNo: currentCntrNo });
        } else {
          showSuccess(mes("successs"));
        }
        formValid.setFieldsValue(data); // Điền thông tin vào form
      } catch (error) {
        console.log(t("error" + error));
      }
    },
    [formValid, t, mes]
  );

  const onFinish = (value: any) => {
    fetchCntr(value.cntrNo, value.soLenh, currentIndex);
  };

  const checkValidCont = useCallback(async () => {
    const cntrNo = formValid.getFieldValue("cntrNo");
    const oprCD = form.getFieldValue("oprCD");
    const localSztp = form.getFieldValue("localSztp");
    if (!cntrNo) {
      showWarning(t("missingCntrNo"));
      return;
    }
    try {
      await getCheckValidContEmpty(cntrNo, oprCD, localSztp);
    } catch (error: any) {
      const errorMessage = error.response?.data.message || t("error");
      showError(errorMessage);
      setIsValid(false);
    }
  }, [formValid, form, t]);

  return (
    <div className="containerDataChange-container">
      <LayoutContent
        layoutType={1}
        content1={
          <Row gutter={[16, 16]}>
            {/* Left Section - Order Information */}
            <Col span={16}>
              <Card
                title={
                  <Typography.Title
                    level={4}
                    style={{
                      margin: 0,
                      color: "#1f2937",
                      fontSize: "18px",
                      fontWeight: 600,
                    }}
                  >
                    {t("orderInfo")}
                  </Typography.Title>
                }
                style={{
                  borderRadius: 12,
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
                  border: "1px solid #e5e7eb",
                  height: "100%",
                  background:
                    "linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)",
                }}
                bodyStyle={{ padding: "20px 24px" }}
                headStyle={{
                  borderBottom: "1px solid #e5e7eb",
                  background:
                    "linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%)",
                  borderRadius: "12px 12px 0 0",
                }}
              >
                <Form
                  form={form}
                  name="validateOnly"
                  layout="vertical"
                  className="empty-container"
                  onFinish={onFinish}
                >
                  <Row gutter={[12, 12]}>
                    <Col span={12}>
                      <Form.Item name="soLenh" style={{ marginBottom: 12 }}>
                        <CInputLabel
                          label={t("commandNo")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="cntrNo" style={{ marginBottom: 12 }}>
                        <CInputLabel
                          label={t("containerNo")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={[12, 12]}>
                    <Col span={12}>
                      <Form.Item name="oprCD" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("inspectionCompany")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="bookingNo" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("bookingNo")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={6}>
                      <Form.Item name="localSztp" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("size")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item name="isoSztp" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("iso")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="cjModeCD" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("plan")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="cmStatus" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("status")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="sealNo" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("seal")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="status" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("fE")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="truckNo" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("truckNo")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="viTriBai" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("yardLocation")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="trailersNumber" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("remoocNo")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="contCondition" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("containerCondition")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="expDate" style={{ margin: 0 }}>
                        <CdatePicker
                          style={{ width: "100%", height: 36, borderRadius: 6 }}
                          disabled
                          format={"YYYY-MM-DD HH:mm:ss"}
                          label={t("orderExpiry")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="timeIn" style={{ margin: 0 }}>
                        <CdatePicker
                          style={{ width: "100%", height: 36, borderRadius: 6 }}
                          disabled
                          format={"YYYY-MM-DD HH:mm:ss"}
                          label={t("entryDate")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item name="timeOut" style={{ margin: 0 }}>
                        <CdatePicker
                          style={{ width: "100%", height: 36, borderRadius: 6 }}
                          disabled
                          format={"YYYY-MM-DD HH:mm:ss"}
                          label={t("exitDate")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={24}>
                      <Form.Item name="note" style={{ margin: 0 }}>
                        <TextArea
                          showCount
                          maxLength={100}
                          placeholder={t("notes")}
                          style={{
                            height: 120,
                            resize: "none",
                            borderRadius: 6,
                            border: "1px solid #d9d9d9",
                          }}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={24}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          gap: "12px",
                          marginTop: "16px",
                        }}
                      >
                        <Button
                          type="text"
                          icon={
                            <BiSkipNext
                              style={{ transform: "rotate(180deg)" }}
                            />
                          }
                          disabled={currentIndex <= 0}
                          onClick={() => {
                            setCurrentIndex(0);
                            fetchCntr(cntrNo, soLenh, 0);
                          }}
                          style={{
                            color: currentIndex > 0 ? "#1890ff" : "#d9d9d9",
                            fontSize: 20,
                            width: 40,
                            height: 40,
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            backgroundColor: "#ffffff",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) => {
                            if (currentIndex > 0) {
                              e.currentTarget.style.backgroundColor = "#f0f9ff";
                              e.currentTarget.style.borderColor = "#1890ff";
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#ffffff";
                            e.currentTarget.style.borderColor = "#e5e7eb";
                          }}
                        />
                        <Button
                          type="text"
                          icon={
                            <FaCaretRight
                              style={{ transform: "rotate(180deg)" }}
                            />
                          }
                          disabled={currentIndex <= 0}
                          onClick={() => {
                            if (currentIndex > 0) {
                              setCurrentIndex(currentIndex - 1);
                              fetchCntr(cntrNo, soLenh, currentIndex - 1);
                            }
                          }}
                          style={{
                            color: currentIndex > 0 ? "#1890ff" : "#d9d9d9",
                            fontSize: 16,
                            width: 40,
                            height: 40,
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            backgroundColor: "#ffffff",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) => {
                            if (currentIndex > 0) {
                              e.currentTarget.style.backgroundColor = "#f0f9ff";
                              e.currentTarget.style.borderColor = "#1890ff";
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#ffffff";
                            e.currentTarget.style.borderColor = "#e5e7eb";
                          }}
                        />

                        <div
                          style={{
                            minWidth: 80,
                            textAlign: "center",
                            padding: "8px 16px",
                            backgroundColor: "#f8fafc",
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                          }}
                        >
                          <Typography.Text
                            strong
                            style={{ fontSize: 16, color: "#1890ff" }}
                          >
                            {currentIndex + 1}/{maxIndex + 1}
                          </Typography.Text>
                        </div>

                        <Button
                          type="text"
                          icon={<FaCaretRight />}
                          disabled={currentIndex >= maxIndex}
                          onClick={() => {
                            if (currentIndex < maxIndex) {
                              setCurrentIndex(currentIndex + 1);
                              fetchCntr(cntrNo, soLenh, currentIndex + 1);
                            }
                          }}
                          style={{
                            color:
                              currentIndex < maxIndex ? "#1890ff" : "#d9d9d9",
                            fontSize: 16,
                            width: 40,
                            height: 40,
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            backgroundColor: "#ffffff",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) => {
                            if (currentIndex < maxIndex) {
                              e.currentTarget.style.backgroundColor = "#f0f9ff";
                              e.currentTarget.style.borderColor = "#1890ff";
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#ffffff";
                            e.currentTarget.style.borderColor = "#e5e7eb";
                          }}
                        />
                        <Button
                          type="text"
                          icon={<BiSkipNext />}
                          disabled={currentIndex >= maxIndex}
                          onClick={() => {
                            setCurrentIndex(maxIndex);
                            fetchCntr(cntrNo, soLenh, maxIndex);
                          }}
                          style={{
                            color:
                              currentIndex < maxIndex ? "#1890ff" : "#d9d9d9",
                            fontSize: 20,
                            width: 40,
                            height: 40,
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            backgroundColor: "#ffffff",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) => {
                            if (currentIndex < maxIndex) {
                              e.currentTarget.style.backgroundColor = "#f0f9ff";
                              e.currentTarget.style.borderColor = "#1890ff";
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#ffffff";
                            e.currentTarget.style.borderColor = "#e5e7eb";
                          }}
                        />
                      </div>
                    </Col>
                    <Form.Item style={{ display: "none" }}>
                      <Button type="primary" htmlType="submit">
                        submit
                      </Button>
                    </Form.Item>
                  </Row>
                </Form>
              </Card>
            </Col>

            {/* Right Section - New Container Information */}
            <Col span={8}>
              <Card
                title={
                  <Typography.Title
                    level={4}
                    style={{
                      margin: 0,
                      color: "#1f2937",
                      fontSize: "18px",
                      fontWeight: 600,
                    }}
                  >
                    {t("newContainerInfo")}
                  </Typography.Title>
                }
                style={{
                  borderRadius: 12,
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
                  border: "1px solid #e5e7eb",
                  height: "100%",
                  background:
                    "linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)",
                }}
                bodyStyle={{ padding: "20px 24px" }}
                headStyle={{
                  borderBottom: "1px solid #e5e7eb",
                  background:
                    "linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%)",
                  borderRadius: "12px 12px 0 0",
                }}
              >
                <Form
                  form={formValid}
                  layout="vertical"
                  className="empty-container"
                >
                  <Row gutter={[12, 12]}>
                    <Col span={14}>
                      <Form.Item name="cntrNo" style={{ marginBottom: 12 }}>
                        <CInputLabel
                          label={t("newContainer")}
                          style={{ height: 36, borderRadius: 6 }}
                          onPressEnter={(e) => {
                            if (e.key === "Enter") {
                              const target = e.target as HTMLInputElement;
                              fetchListCntr(target.value);
                            }
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={5}>
                      <Button
                        className="btn-check"
                        type="default"
                        onClick={checkValidCont}
                        style={{
                          height: 36,
                          border: "1px solid #D83232",
                          borderRadius: 6,
                          fontWeight: 600,
                          backgroundColor: "white",
                          color: "#D83232",
                          width: "100%",
                          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                          transition: "all 0.3s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#fef2f2";
                          e.currentTarget.style.borderColor = "#dc2626";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "white";
                          e.currentTarget.style.borderColor = "#D83232";
                        }}
                      >
                        {t("check")}
                      </Button>
                    </Col>
                    <Col span={5}>
                      <Button
                        className="save-btn"
                        disabled={!isValid}
                        style={{
                          height: 36,
                          border: "1px solid #12825F",
                          borderRadius: 6,
                          fontWeight: 600,
                          backgroundColor: "white",
                          color: "#12825F",
                          width: "100%",
                          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                          transition: "all 0.3s ease",
                        }}
                        onMouseEnter={(e) => {
                          if (!isValid) return;
                          e.currentTarget.style.backgroundColor = "#f0fdf4";
                          e.currentTarget.style.borderColor = "#16a34a";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "white";
                          e.currentTarget.style.borderColor = "#12825F";
                        }}
                      >
                        {t("saveChanges")}
                      </Button>
                    </Col>
                  </Row>
                  <Row gutter={[12, 12]}>
                    <Col span={24}>
                      <Form.Item name="oprCD" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("inspectionCompany")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="localSztp" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("size")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="isoSztp" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("iso")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <CInputLabel
                        readOnly
                        label={t("status")}
                        style={{ height: 36, borderRadius: 6 }}
                      />
                    </Col>
                    <Col span={24}>
                      <Form.Item name="status" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("fE")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="viTriBai" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("yardLocation")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="contCondition" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("containerCondition")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="cjModeCD" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("plan")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="invNo" style={{ margin: 0 }}>
                        <CInputLabel
                          readOnly
                          label={t("bookingNo")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </Card>
            </Col>
          </Row>
        }
      />
    </div>
  );
}

export default EmptyContainerReleaseChange;
