/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { getCheckValidContEmpty, getEmptyContainer } from "@/services/cd/api";
import { Button, Col, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { BiSkipNext } from "react-icons/bi";
import { FaCaretRight } from "react-icons/fa";
import "./index.scss";
import CdatePicker from "@/components/basicUI/CdatePicker";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

function EmptyContainerReleaseChange() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("EmptyContainerReleaseChange");
  const [currentIndex, setCurrentIndex] = useState(-1); // Trạng thái để lưu index hiện tại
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
        form.setFieldsValue(data);
        setMaxIndex(maxIndex);
      } catch (error) {
        showError(t("error"));
        console.log(error);
      }
    },
    [form, t, count]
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
    [formValid, t]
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
  }, [formValid, t]);

  return (
    <div className="containerDataChange-container">
      <LayoutContent
        layoutType={1}
        content1={
          <Row gutter={24}>
            {/* section left */}
            <Col span={16}>
              <Form
                form={form}
                name="validateOnly"
                layout="vertical"
                className="empty-container"
                onFinish={onFinish}
              >
                <Row gutter={12}>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="soLenh" style={{ margin: 0 }}>
                      <CInputLabel label={t("commandNo")} />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="cntrNo" style={{ margin: 0 }}>
                      <CInputLabel label={t("containerNo")} />
                    </Form.Item>
                  </Col>
                </Row>
                <h3
                  style={{
                    fontSize: "25px",
                    marginTop: "12px",
                    marginBottom: "12px",
                  }}
                >
                  {t("orderInfo")}
                </h3>
                <Row gutter={12}>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("inspectionCompany")} />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="bookingNo" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("bookingNo")} />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row rows-gap" span={6}>
                    <Form.Item name="localSztp" style={{ margin: 0 }}>
                      <CInputLabel
                        readOnly
                        label={t("size")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={6}>
                    <Form.Item name="isoSztp" style={{ margin: 0 }}>
                      <CInputLabel
                        readOnly
                        label={t("iso")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="cjModeCD" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("plan")} />
                    </Form.Item>
                  </Col>

                  {/* Thiếu cmStatus */}
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="cmStatus" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("status")} />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={12}>
                    <Form.Item name="sealNo" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("seal")} />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="status" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("fE")} />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={12}>
                    <Form.Item name="truckNo" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("truckNo")} />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="viTriBai" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("yardLocation")} />
                    </Form.Item>
                  </Col>

                  {/* Thiếu trường số remooc */}
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="trailersNumber" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("remoocNo")} />
                    </Form.Item>
                  </Col>

                  {/* Thiếu trường trạng thái cont  */}
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="contCondition" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("containerCondition")} />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={12}>
                    <Form.Item name="expDate" style={{ margin: 0 }}>
                      <CdatePicker
                        style={{ width: "100%" }}
                        disabled
                        format={"YYYY-MM-DD HH:mm:ss"}
                        label={t("orderExpiry")}
                      />
                    </Form.Item>
                  </Col>

                  {/* Thiếu trường ngày vào + ngày ra */}
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="timeIn" style={{ margin: 0 }}>
                      <CdatePicker
                        style={{ width: "100%" }}
                        disabled
                        format={"YYYY-MM-DD HH:mm:ss"}
                        label={t("entryDate")}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={12}>
                    <Form.Item name="timeOut" style={{ margin: 0 }}>
                      <CdatePicker
                        style={{ width: "100%" }}
                        disabled
                        format={"YYYY-MM-DD HH:mm:ss"}
                        label={t("exitDate")}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row rows-gap" span={24}>
                    <Form.Item name="note" style={{ margin: 0 }}>
                      <TextArea
                        showCount
                        maxLength={100}
                        placeholder={t("notes")}
                        style={{ height: 120, resize: "none" }}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row rows-gap" span={24}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <div style={{ display: "flex" }}>
                        <div className="changeBtn">
                          <BiSkipNext
                            color={currentIndex > 0 ? "black" : "gray"}
                            size="25"
                            onClick={() => {
                              setCurrentIndex(0);
                              fetchCntr(cntrNo, soLenh, 0);
                            }}
                            style={{ transform: "rotate(180deg)" }}
                          />
                        </div>
                        <div className="changeBtn">
                          <FaCaretRight
                            color={currentIndex > 0 ? "black" : "gray"}
                            onClick={() => {
                              if (currentIndex > 0) {
                                setCurrentIndex(currentIndex - 1); // Move to the previous index
                                fetchCntr(cntrNo, soLenh, currentIndex - 1); // Fetch data for the previous index
                              }
                            }}
                            size="20"
                            style={{ transform: "rotate(180deg)" }}
                          />
                        </div>
                      </div>
                      <div
                        style={{
                          marginRight: "12px",
                          fontSize: "20px ",
                          fontWeight: "bold",
                          color: "red",
                        }}
                      >
                        {currentIndex + 1}/{maxIndex + 1}
                      </div>
                      <div style={{ display: "flex" }}>
                        <div className="changeBtn">
                          <FaCaretRight
                            size="20"
                            color={currentIndex < maxIndex ? "black" : "gray"}
                            onClick={() => {
                              if (currentIndex < maxIndex) {
                                setCurrentIndex(currentIndex + 1); // Move to the next index
                                fetchCntr(cntrNo, soLenh, currentIndex + 1); // Fetch data for the next index
                              }
                            }}
                          />
                        </div>
                        <div className="changeBtn">
                          <BiSkipNext
                            size="25"
                            color={currentIndex < maxIndex ? "black" : "gray"}
                            onClick={() => {
                              setCurrentIndex(maxIndex);
                              fetchCntr(cntrNo, soLenh, maxIndex);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </Col>
                  <Form.Item style={{ display: "none" }}>
                    <Button type="primary" htmlType="submit">
                      submit
                    </Button>
                  </Form.Item>
                </Row>
              </Form>
            </Col>

            {/* section right  */}
            <Col span={8}>
              <Form
                form={formValid}
                layout="vertical"
                className="empty-container"
              >
                <Row gutter={12}>
                  <Col className="gutter-row" span={14}>
                    <Form.Item name="cntrNo" style={{ margin: 0 }}>
                      <CInputLabel
                        label={t("newContainer")}
                        onPressEnter={(e) => {
                          if (e.key === "Enter") {
                            const target = e.target as HTMLInputElement;
                            fetchListCntr(target.value);
                          }
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={5}>
                    <Button
                      className="btn-check"
                      type="default"
                      onClick={checkValidCont}
                      style={{
                        padding: "17px",
                        border: "1px solid #D83232",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        textAlign: "center",
                        color: "#D83232",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        width: "100%",
                      }}
                    >
                      {t("check")}
                    </Button>
                  </Col>
                  <Col className="gutter-row" span={5}>
                    <Button
                      className="save-btn"
                      disabled={!isValid}
                      style={{
                        padding: "17px",
                        border: "1px solid #12825F",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        textAlign: "center",
                        color: "#12825F",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        width: "100%",
                      }}
                    >
                      {t("saveChanges")}
                    </Button>
                  </Col>
                </Row>
                <h3
                  style={{
                    fontSize: "25px",
                    marginTop: "12px",
                    marginBottom: "12px",
                  }}
                >
                  {t("newContainerInfo")}
                </h3>
                <Row gutter={12}>
                  <Col className="gutter-row rows-gap" span={24}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("inspectionCompany")} />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="localSztp" style={{ margin: 0 }}>
                      <CInputLabel
                        readOnly
                        label={t("size")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  {/* Thiếu trường ISO */}
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="isoSztp" style={{ margin: 0 }}>
                      <CInputLabel
                        readOnly
                        label={t("iso")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  {/* Thiếu trường trạng thái */}
                  <Col className="gutter-row rows-gap" span={24}>
                    <CInputLabel readOnly label={t("status")} />
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <Form.Item name="status" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("fE")} />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <Form.Item name="viTriBai" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("yardLocation")} />
                    </Form.Item>
                  </Col>
                  {/* Thiếu trường tình trạng vỏ cont */}
                  <Col className="gutter-row rows-gap" span={24}>
                    <Form.Item name="contCondition" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("containerCondition")} />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <Form.Item name="cjModeCD" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("plan")} />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row rows-gap" span={24}>
                    <Form.Item name="invNo" style={{ margin: 0 }}>
                      <CInputLabel readOnly label={t("bookingNo")} />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Col>
          </Row>
        }
      />
    </div>
  );
}

export default EmptyContainerReleaseChange;
