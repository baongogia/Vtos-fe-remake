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
import { Button, Col, Form, Row } from "antd";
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
    [form]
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
    [form]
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
    [formValid]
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
  const onSaveContInEir = useCallback(async () => {
    const { id, ...data } = dataUpdateContInEir;
    try {
      await updateChangeContInEir(id, data);
      showSuccess(t("updateSuccess"));
    } catch (error) {
      console.log("error:" + error);
    }
  }, [dataUpdateContInEir]);

  //update lenh dong hang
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
  const onSaveLenhDongHang = useCallback(async () => {
    const { id, ...data } = dataUpdateLenhDongHang;
    try {
      await updateLenhDongHang(id, data);
      showSuccess(t("updateSuccess"));
    } catch (error) {
      console.log("error:" + error);
    }
  }, [dataUpdateLenhDongHang]);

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
                <Form
                  form={formValid}
                  onFinish={onFinishValidCont}
                  className="from-quey"
                  layout="vertical"
                >
                  <Row gutter={12} align="middle">
                    <Col className="gutter-row" span={14}>
                      <Form.Item name="cntrNo" style={{ margin: 0 }}>
                        <CInputLabel label={t("newcont")} />
                      </Form.Item>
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
                        disabled={editForm ? false : true}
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
                          opacity: editForm ? 1 : 0.5,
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
                      <Form.Item name="validOprCD" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("newInspectionGoods")}
                          defaultValue={dataValidCont?.validOprCD}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="validSize" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("size")}
                          defaultValue={dataValidCont?.validSize}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={12}>
                      <Form.Item name="validIso" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("iso")}
                          defaultValue={dataValidCont?.validIso}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="validStatus" style={{ margin: 0 }}>
                        <CInputLabel
                          label={"F/E"}
                          defaultValue={dataValidCont?.validStatus}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="validYardPosition" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("newYardPosition")}
                          defaultValue={dataValidCont?.validYardPosition}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={24}>
                      <Form.Item
                        name="validShellCondition"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("newShellCondition")}
                          defaultValue={dataValidCont?.validShellCondition}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="validPlan" style={{ margin: 0 }}>
                        <CInputLabel
                          label={t("newPlan")}
                          defaultValue={dataValidCont?.validPlan}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={24}>
                      <Form.Item
                        name="validBookingNumber"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("newBookingNumber")}
                          defaultValue={dataValidCont?.validBookingNumber}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="validNote" style={{ margin: 0 }}>
                        <TextArea
                          showCount
                          placeholder={t("note")}
                          maxLength={100}
                          style={{ height: "11vh" }}
                          defaultValue={dataValidCont?.validNote}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </div>
            </div>
          </>
        }
      />
    </div>
  );
};

export default ContainerInternalNote;
