/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import LayoutContent from "@/components/layoutContent";
import { dtoChangeContInEir } from "@/model/cd/container/changeContInEir";
import {
  getChangeContInEir,
  getCheckValidCont,
  getLenhDongHang,
  updateChangeContInEir,
  updateLenhDongHang,
} from "@/services/cd/api";
import { Button, Card, Col, Form, Row, Typography } from "antd";
import TextArea from "antd/es/input/TextArea";
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

const ContainerInternalNote: React.FC = () => {
  const t = useTranslations("ContainerInternalNote");
  const [rowData, setRowData] = useState<dtoChangeContInEir>();
  const [rowValidCont, setRowValidCont] = useState<dtoChangeContInEir>();
  const [editForm, setEditForm] = useState(false);
  const [tmpCont, setTmpCont] = useState("");
  const [form] = Form.useForm();
  const [formValid] = Form.useForm();
  const [selectedOrderType, setSelectedOrderType] = useState<"empty" | "cargo">(
    "empty"
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // API get dựa trên radio
  const fetchCntInEir = useCallback(
    async (cntrNo: string, eirNo: string) => {
      if (!cntrNo) {
        showWarning(t("missingCntrNo"));
        return;
      }
      if (!eirNo) {
        showWarning(t("missingEirNo"));
        return;
      }
      try {
        const res = await getChangeContInEir(cntrNo, eirNo);
        setRowData(res.data);
        if (res.data) {
          setRowData(res.data);
          form.setFieldsValue({
            idEir: res.data?.id,
            idCont: res.data?.cntrDetail?.id,
            oprCD: res.data?.oprCD,
            bookingNumber: res.data?.bookingNo,
            size: res.data?.localSztp,
            iso: res.data?.isoSztp,
            plan: res.data?.cjModeCD,
            status: res.data?.cntrDetail?.status,
            seal: res.data?.sealNo,
            fe: res.data?.eirStatus === "F" ? "Full" : "Empty",
            yardPosition: `${res.data?.cntrDetail?.cBlock}-${res.data?.cntrDetail?.cBay}-${res.data?.cntrDetail?.cRow}-${res.data?.cntrDetail?.cTier}`,
            shellCondition: res.data?.cntrDetail?.contCondition,
            orderExpiration: res.data?.expDate,
            note: res.data?.note,
          });
        }
      } catch (error: any) {
        if (error.response?.data.message === "Eir not found") {
          showError(t("notFound"));
        }
      }
    },
    [form, t]
  );
  const fetchLenhDongHang = useCallback(
    async (cntrNo: string, ssOrderNo: string) => {
      if (!cntrNo) {
        showWarning(t("missingCntrNo"));
        return;
      }
      if (!ssOrderNo) {
        showWarning(t("missingEirNo"));
        return;
      }
      try {
        const res = await getLenhDongHang(cntrNo, ssOrderNo);
        setRowData(res.data);
        if (res.data) {
          setRowData(res.data);
          form.setFieldsValue({
            idSorder: res.data?.id,
            idCont: res.data?.cntrDetail?.id,
            oprCD: res.data?.oprCD,
            bookingNumber: res.data?.bookingNo,
            size: res.data?.localSztp,
            iso: res.data?.isoSztp,
            plan: res.data?.cjModeCD,
            dMethodCD: res.data?.dMethodCD,
            status: res.data?.cntrDetail?.status,
            seal: res.data?.sealNo,
            fe: res.data?.eirStatus === "F" ? "Full" : "Empty",
            yardPosition: `${res.data?.cntrDetail?.cBlock}-${res.data?.cntrDetail?.cBay}-${res.data?.cntrDetail?.cRow}-${res.data?.cntrDetail?.cTier}`,
            shellCondition: res.data?.cntrDetail?.contCondition,
            orderExpiration: res.data?.expDate,
            note: res.data?.note,
          });
        }
      } catch (error) {
        showError(t("error" + error));
      }
    },
    [form, t]
  );

  // check cont hợp lệ
  const fetchValidCont = useCallback(
    async (cntrNo: string, localSztp: string, oprCD: string) => {
      if (!cntrNo) {
        showWarning(t("missingCntrNo"));
        return;
      }
      try {
        const res = await getCheckValidCont(cntrNo, localSztp, oprCD);
        setRowValidCont(res.data);
        setEditForm(true);
        setTmpCont(cntrNo);
        showSuccess(t("validCont"));
        if (res.data) {
          setRowValidCont(res.data);
          formValid.setFieldsValue({
            idCont: res.data?.id,
            validOprCD: res.data?.oprCD,
            validBookingNumber: res.data?.bookingNo,
            validSize: res.data?.localSztp,
            validIso: res.data?.isoSztp,
            validPlan: res.data?.cjModeCD,
            validStatus: res.data?.status === "F" ? "Full" : "Empty",
            validSeal: res.data?.sealNo,
            validYardPosition: `${res.data?.cBlock}-${res.data?.cBay}-${res.data?.cRow}-${res.data?.cTier}`,
            validShellCondition: res.data?.contCondition,
            validNote: res.data?.note,
          });
        }
      } catch (error: any) {
        showError(error.response.data.message);
      }
    },
    [formValid, t]
  );

  // Hàm onFinish cho get 2 cont trong lệnh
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

  // Hàm onFinish cho check cont hợp lệ
  const onFinishValidCont = () => {
    const cntrNo = formValid.getFieldValue("cntrNo");
    const iso = dataSize;
    const opr = dataOpr;
    if (cntrNo !== tmpCont) {
      setEditForm(false);
    }
    if (!editForm) {
      fetchValidCont(cntrNo, iso, opr);
    } else {
      if (selectedOrderType === "empty" && cntrNo === tmpCont) {
        onSaveContInEir();
      } else if (selectedOrderType === "cargo" && cntrNo === tmpCont) {
        onSaveLenhDongHang();
      }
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
  // Lấy iso và opr từ form bên trái
  const dataSize = form.getFieldValue("size");
  const dataOpr = form.getFieldValue("oprCD");

  useEffect(() => {
    if (rowValidCont) {
      formValid.setFieldsValue({
        ...rowValidCont,
      });
    }
  }, [rowValidCont, formValid]);
  const dataValidCont = formValid.getFieldsValue();

  const handleRadioChange = (e: RadioChangeEvent) => {
    const value = e.target.value as "empty" | "cargo";
    setSelectedOrderType(value);
    form.resetFields();
  };

  //update lenh cap rong
  const onSaveContInEir = useCallback(async () => {
    const dataUpdateContInEir = {
      id: form.getFieldValue("idEir"),
      cntrDetailIdOld: form.getFieldValue("idCont"),
      cntrDetailIdNew: formValid.getFieldValue("idCont"),
      cntrNo: formValid.getFieldValue("cntrNo"),
      ssOderNo: form.getFieldValue("eirNo"),
      bookingNo: form.getFieldValue("bookingNumber"),
      cjModeCD: form.getFieldValue("plan"),
      // 1 trường invNo chưa biết
    };
    const { id, ...data } = dataUpdateContInEir;
    try {
      await updateChangeContInEir(id, data);
      showSuccess(t("updateSuccess"));
    } catch (error) {
      console.log("error:" + error);
    }
  }, [form, formValid, t]);

  //update lenh dong hang
  const onSaveLenhDongHang = useCallback(async () => {
    const dataUpdateLenhDongHang = {
      id: form.getFieldValue("idSorder"),
      cntrDetailIdOld: form.getFieldValue("idCont"),
      cntrDetailIdNew: formValid.getFieldValue("idCont"),
      cntrNo: formValid.getFieldValue("cntrNo"),
      ssOderNo: form.getFieldValue("ssOrderNo"),
      bookingNo: form.getFieldValue("bookingNumber"),
      cjModeCD: form.getFieldValue("plan"),
      dMethodCD: form.getFieldValue("dMethodCD"),
      // 1 trường invNo chưa biết
    };
    const { id, ...data } = dataUpdateLenhDongHang;
    try {
      await updateLenhDongHang(id, data);
      showSuccess(t("updateSuccess"));
    } catch (error) {
      console.log("error:" + error);
    }
  }, [form, formValid, t]);

  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: "white" }}>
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
                  onFinish={onFinish}
                  className="from-quey"
                  layout="vertical"
                >
                  <Row
                    gutter={[12, 12]}
                    align="middle"
                    style={{ marginBottom: 20 }}
                  >
                    <Col span={6}>
                      {selectedOrderType === "cargo" ? (
                        <Form.Item name="ssOrderNo" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("ssOrderNo")}
                            style={{ height: 36, borderRadius: 6 }}
                          />
                        </Form.Item>
                      ) : (
                        <Form.Item name="eirNo" style={{ margin: 0 }}>
                          <CInputLabel
                            label={t("orderNumber")}
                            style={{ height: 36, borderRadius: 6 }}
                          />
                        </Form.Item>
                      )}
                    </Col>
                    <Col span={6}>
                      <Form.Item name="cntrNo" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("containerNumber")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          height: 36,
                        }}
                      >
                        <CRadio
                          value="empty"
                          checked={selectedOrderType === "empty"}
                          onChange={handleRadioChange}
                        >
                          {t("emptyOrder")}
                        </CRadio>
                      </div>
                    </Col>
                    <Col span={4}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          height: 36,
                        }}
                      >
                        <CRadio
                          value="cargo"
                          checked={selectedOrderType === "cargo"}
                          onChange={handleRadioChange}
                        >
                          {t("cargoOrder")}
                        </CRadio>
                      </div>
                    </Col>
                    <Col span={4}>
                      <Button
                        htmlType="submit"
                        className="btn-query"
                        type="default"
                        style={{
                          height: 36,
                          border: "1px solid #EFB008",
                          borderRadius: 6,
                          fontWeight: 600,
                          backgroundColor: "white",
                          color: "#EFB008",
                          width: "100%",
                          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                          transition: "all 0.3s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#fef3c7";
                          e.currentTarget.style.borderColor = "#d97706";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "white";
                          e.currentTarget.style.borderColor = "#EFB008";
                        }}
                      >
                        <AiOutlineLoading3Quarters size={16} /> {t("query")}
                      </Button>
                    </Col>
                  </Row>

                  <Row gutter={[12, 12]}>
                    <Col span={12}>
                      <Form.Item name="oprCD" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("inspectionGoods")}
                          defaultValue={data?.oprCD}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="bookingNumber" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("bookingNumber")}
                          defaultValue={data?.bookingNumber}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item name="size" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("size")}
                          defaultValue={data?.size}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item name="iso" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("iso")}
                          defaultValue={data?.iso}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="plan" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("plan")}
                          defaultValue={data?.plan}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="status" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("status")}
                          defaultValue={data?.status}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="seal" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("seal")}
                          defaultValue={data?.seal}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="fe" style={{ margin: 0 }}>
                        <CInputLabel
                          label="F / E"
                          defaultValue={data?.fe}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="yardPosition" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("yardPosition")}
                          defaultValue={data?.yardPosition}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="shellCondition" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("shellCondition")}
                          defaultValue={data?.shellCondition}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="orderExpiration" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("orderExpiration")}
                          defaultValue={data?.orderExpiration}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="note" style={{ margin: 0 }}>
                        <CTextAreaLabel
                          showCount
                          label={t("note")}
                          maxLength={100}
                          style={{
                            height: "120px",
                            borderRadius: 6,
                            border: "1px solid #d9d9d9",
                          }}
                          value={data?.note}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </Card>
            </Col>

            {/* Right Section - Container Information */}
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
                    {t("continfo")}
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
                  onFinish={onFinishValidCont}
                  className="from-quey"
                  layout="vertical"
                >
                  <Row
                    gutter={[12, 12]}
                    align="middle"
                    style={{ marginBottom: 20 }}
                  >
                    <Col span={14}>
                      <Form.Item name="cntrNo" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("newcont")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={5}>
                      <Button
                        htmlType="submit"
                        className="btn-check"
                        type="default"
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
                        disabled={!editForm}
                        htmlType="submit"
                        className="btn-update"
                        type="default"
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
                          opacity: editForm ? 1 : 0.5,
                        }}
                        onMouseEnter={(e) => {
                          if (editForm) {
                            e.currentTarget.style.backgroundColor = "#f0fdf4";
                            e.currentTarget.style.borderColor = "#16a34a";
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "white";
                          e.currentTarget.style.borderColor = "#12825F";
                        }}
                      >
                        {t("update")}
                      </Button>
                    </Col>
                  </Row>
                  <Row gutter={[12, 12]}>
                    <Col span={24}>
                      <Form.Item name="validOprCD" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("newInspectionGoods")}
                          defaultValue={dataValidCont?.validOprCD}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="validSize" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("size")}
                          defaultValue={dataValidCont?.validSize}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="validIso" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("iso")}
                          defaultValue={dataValidCont?.validIso}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="validStatus" style={{ margin: 0 }}>
                        <CInputLabel
                          label={"F/E"}
                          defaultValue={dataValidCont?.validStatus}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="validYardPosition" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("newYardPosition")}
                          defaultValue={dataValidCont?.validYardPosition}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        name="validShellCondition"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("newShellCondition")}
                          defaultValue={dataValidCont?.validShellCondition}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="validPlan" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("newPlan")}
                          defaultValue={dataValidCont?.validPlan}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        name="validBookingNumber"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("newBookingNumber")}
                          defaultValue={dataValidCont?.validBookingNumber}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item name="validNote" style={{ margin: 0 }}>
                        <TextArea
                          showCount
                          placeholder={t("note")}
                          maxLength={100}
                          style={{
                            height: "120px",
                            borderRadius: 6,
                            border: "1px solid #d9d9d9",
                          }}
                          defaultValue={dataValidCont?.validNote}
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
};

export default ContainerInternalNote;
