/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import LayoutContent from "@/components/layoutContent";
import { dtoChangeContInEir } from "@/model/cd/container/changeContInEir";
import { getChangeContInEir, getLenhDongHang } from "@/services/cd/api";
import { Button, Col, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

const ContainerInternalNote: React.FC = () => {
  const t = useTranslations("ContainerInternalNote");
  const [rowData, setRowData] = useState<dtoChangeContInEir>();
  const [form] = Form.useForm();
  const [selectedOrderType, setSelectedOrderType] = useState<"empty" | "cargo">(
    "empty"
  );
  const fetchCntInEir = useCallback(
    async (cntrNo: string, eirNo: string) => {
      if (!cntrNo) {
        toast.warning(t("missingCntrNo"));
        return;
      }
      if (!eirNo) {
        toast.warning(t("missingEirNo"));
        return;
      }
      try {
        const res = await getChangeContInEir(cntrNo, eirNo);
        console.log(res);

        setRowData(res.data);
        if (res.data) {
          setRowData(res.data);
          form.setFieldsValue({
            oprCD: res.data?.oprCD,
            bookingNumber: res.data?.bookingNo,
            size: res.data?.localSZPT,
            iso: res.data?.isoSZPT,
            plan: res.data?.cjModeCD,
            status: res.data?.eirStatus,
            seal: res.data?.sealNo,
            fe: res.data?.eirStatus === "F" ? "Full" : "Empty",
            yardPosition: `${res.data?.cntrDetail?.cBlock}-${res.data?.cntrDetail?.cBay}-${res.data?.cntrDetail?.cRow}`,
            shellCondition: res.data?.cntrDetail?.contCondition,
            orderExpiration: res.data?.expDate,
            note: res.data?.note,
          });
        }
      } catch (error) {
        toast.error(t("error" + error));
      }
    },
    [form]
  );
  const fetchLenhDongHang = useCallback(
    async (cntrNo: string, ssOrderNo: string) => {
      if (!cntrNo) {
        toast.warning(t("missingCntrNo"));
        return;
      }
      if (!ssOrderNo) {
        toast.warning(t("missingEirNo"));
        return;
      }
      try {
        const res = await getLenhDongHang(cntrNo, ssOrderNo);
        setRowData(res.data);
        if (res.data) {
          setRowData(res.data);
          form.setFieldsValue({
            oprCD: res.data?.oprCD,
            bookingNumber: res.data?.bookingNo,
            size: res.data?.localSZPT,
            iso: res.data?.isoSZPT,
            plan: res.data?.cjModeCD,
            status: res.data?.eirStatus,
            seal: res.data?.sealNo,
            fe: res.data?.eirStatus === "F" ? "Full" : "Empty",
            yardPosition: `${res.data?.cntrDetail?.cBlock}-${res.data?.cntrDetail?.cBay}-${res.data?.cntrDetail?.cRow}`,
            shellCondition: res.data?.cntrDetail?.contCondition,
            orderExpiration: res.data?.expDate,
            note: res.data?.note,
          });
        }
      } catch (error) {
        toast.error(t("error" + error));
      }
    },
    [form]
  );

  const onFinish = () => {
    const cntrNo = form.getFieldValue("cntrNo");
    const eirNo = form.getFieldValue("eirNo");
    const ssOrderNo = form.getFieldValue("ssOrderNo");

    if (selectedOrderType === "empty") {
      fetchCntInEir(cntrNo, eirNo);
    } else if (selectedOrderType === "cargo") {
      fetchLenhDongHang(cntrNo, ssOrderNo);
    }
  };

  useEffect(() => {
    if (rowData) {
      form.setFieldsValue({
        ...rowData,
      });
    }
  }, [rowData, form]);
  const data = form.getFieldsValue();

  const handleRadioChange = (e: RadioChangeEvent) => {
    const value = e.target.value as "empty" | "cargo";
    setSelectedOrderType(value);
    form.resetFields();
  };

  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: "white" }}>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
              className=""
            >
              {/* Form 1 */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  width: "65%",
                  marginLeft: "12px",
                }}
                className=""
              >
                {/* Checkbox */}
                <Form
                  form={form}
                  onFinish={onFinish}
                  className="from-quey"
                  layout="vertical"
                >
                  <Row gutter={12} align="middle">
                    <Col className="gutter-row" span={6}>
                      {selectedOrderType === "cargo" ? (
                        <Form.Item name="ssOrderNo" style={{ margin: 0 }}>
                          <CInputLabel label={t("ssOrderNo")} />
                        </Form.Item>
                      ) : (
                        <Form.Item name="eirNo" style={{ margin: 0 }}>
                          <CInputLabel label={t("orderNumber")} />
                        </Form.Item>
                      )}
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="cntrNo" style={{ margin: 0 }}>
                        <CInputLabel label={t("containerNumber")} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <CRadio
                        value="empty"
                        checked={selectedOrderType === "empty"}
                        onChange={handleRadioChange}
                      >
                        {t("emptyOrder")}
                      </CRadio>
                    </Col>
                    <Col className="gutter-row" span={4}>
                      <CRadio
                        value="cargo"
                        checked={selectedOrderType === "cargo"}
                        onChange={handleRadioChange}
                      >
                        {t("cargoOrder")}
                      </CRadio>
                    </Col>

                    <Col className="gutter-row" span={4}>
                      <Button
                        htmlType="submit"
                        className="btn-query"
                        type="default"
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
                        }}
                      >
                        <AiOutlineLoading3Quarters size={20} /> {t("query")}
                      </Button>
                    </Col>
                  </Row>

                  {/* Title */}
                  <Row gutter={12}>
                    <Col className="gutter-row">
                      <p
                        style={{
                          marginTop: "12px",
                          fontWeight: "500",
                          fontSize: "30px",
                        }}
                      >
                        {t("orderInfo")}
                      </p>
                    </Col>
                  </Row>

                  {/* Select */}
                  <div
                    style={{
                      padding: "20px",
                      marginLeft: "-20px",
                      marginTop: "-16px",
                    }}
                  >
                    <Row gutter={[16, 16]}>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="oprCD" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("inspectionGoods")}
                            defaultValue={data?.oprCD}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="bookingNumber" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("bookingNumber")}
                            defaultValue={data?.bookingNumber}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={6}>
                        <Form.Item name="size" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("size")}
                            defaultValue={data?.size}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={6}>
                        <Form.Item name="iso" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("iso")}
                            defaultValue={data?.iso}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="plan" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("plan")}
                            defaultValue={data?.plan}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="status" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("status")}
                            defaultValue={data?.status}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="seal" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("seal")}
                            defaultValue={data?.seal}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="fe" style={{ margin: 0 }}>
                          <CInputLabel label="F / E" defaultValue={data?.fe} />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="yardPosition" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("yardPosition")}
                            defaultValue={data?.yardPosition}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="shellCondition" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("shellCondition")}
                            defaultValue={data?.shellCondition}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item name="orderExpiration" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("orderExpiration")}
                            defaultValue={data?.orderExpiration}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Row
                      gutter={12}
                      style={{ marginTop: "12px" }}
                      align="middle"
                    >
                      <Col className="gutter-row" span={24}>
                        <Form.Item name="note" style={{ margin: 0 }}>
                          <CTextAreaLabel
                            showCount
                            label={t("note")}
                            maxLength={100}
                            style={{ height: "15vh" }}
                            value={data?.note}
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  </div>
                </Form>
              </div>
              {/* Form 2 */}
              <div
                style={{
                  width: "30%",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
                className=""
              >
                <Row gutter={12} align="middle">
                  <Col className="gutter-row" span={14}>
                    <CInputLabel label={t("newcont")} />
                  </Col>
                  <Col className="gutter-row" span={5}>
                    <Button
                      htmlType="submit"
                      className="btn-check"
                      type="default"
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
                      htmlType="submit"
                      className="btn-update"
                      type="default"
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
                      {t("update")}
                    </Button>
                  </Col>
                </Row>
                <Row gutter={12}>
                  <Col className="gutter-row">
                    <p
                      style={{
                        fontWeight: "500",
                        fontSize: "30px",
                      }}
                    >
                      {t("continfo")}
                    </p>
                  </Col>
                </Row>
                <Row gutter={[12, 12]}>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newInspectionGoods")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("size")} />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CInputLabel label={t("iso")} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={"F/E"} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newYardPosition")} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newShellCondition")} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newPlan")} />
                  </Col>
                  <Col className="gutter-row" span={24}>
                    <CInputLabel label={t("newBookingNumber")} />
                  </Col>
                </Row>
                <Row>
                  <Col className="gutter-row" span={24}>
                    <TextArea
                      showCount
                      placeholder={t("note")}
                      maxLength={100}
                      style={{ height: "11vh" }}
                    />
                  </Col>
                </Row>
              </div>
            </div>
          </>
        }
      />
    </div>
  );
};

export default ContainerInternalNote;
