/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { getCntrQueryInfo } from "@/services/om/api";
import { Checkbox, Col, Divider, Form, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { BiSkipNext } from "react-icons/bi";
import { FaCaretRight } from "react-icons/fa";
import { toast } from "react-toastify";
import "./index.scss";

const ContainerInforQuery = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ContainerInforQuery");
  const [form] = Form.useForm();
  const [maxIndex, setMaxIndex] = useState<number>(-1);
  const [cntrNo, setCntrNo] = useState("");
  const [currentIndex, setCurrentIndex] = useState(-1);
  // const [deviceType, setDeviceType] = useState("");
  // const [portTransferType, setPortTransferType] = useState("");

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  // const mapDeviceType = (value: any) => {
  //   if (value === "T") {
  //     return t("truck");
  //   } else if (value === "B") {
  //     return t("barge");
  //   }
  //   return "";
  // };

  // const getportTransferType = (cd: any, name: any) => {
  //   return `${cd}-${name}`.replace(/-{2,}/g, "-");
  // };

  let count = 0;
  const fetchCntr = useCallback(
    async (cntrNo: string, currentIndexx: number) => {
      // Tạo bộ lọc tìm kiếm dựa trên số container
      const searchFilter: any = cntrNo
        ? [{ key: "cntrNo", type: "ilike", value: cntrNo }]
        : [];
      if (!cntrNo) {
        toast.error(t("errorEnterShipName"));
        return;
      }
      setCntrNo(cntrNo);
      try {
        const res = await getCntrQueryInfo(searchFilter);
        if (res.data.length === 0) {
          if (count === 1) {
            count--;
          }
          setMaxIndex(-1);
          setCurrentIndex(-1);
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
        form.setFieldsValue(data);
        setMaxIndex(maxIndex);
      } catch (error) {
        toast.error(mes("error" + error));
      }
    },
    [count, form, mes, t]
  );

  const onFinish = () => {
    const cntrNoValue = form.getFieldValue("cntrNo");
    fetchCntr(cntrNoValue, currentIndex);
  };

  // useEffect(() => {
  //   const currentDeviceType = form.getFieldValue("isTruckBarge");
  //   setDeviceType(mapDeviceType(currentDeviceType));
  // }, [form.getFieldValue("isTruckBarge")]);

  // useEffect(() => {
  //   const transitCD = form.getFieldValue("transitCD");
  //   const transitName = form.getFieldValue("transitName");
  //   setPortTransferType(getportTransferType(transitCD, transitName));
  // }, [
  //   form,
  //   form.getFieldValue("transitCD"),
  //   form.getFieldValue("transitName"),
  // ]);

  // const handleFormChange = () => {
  //   const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
  //   const isTouched = form.isFieldsTouched(true);
  //   setIsFormValid(!hasErrors && isTouched);
  // };

  const onChange: CheckboxProps["onChange"] = (e) => {
    // const isChecked = e.target.checked;
    // setVGM(isChecked ? "true" : "false");
    console.log(`checked = ${e.target.checked ? true : false}`);
  };

  return (
    <div className="containerQueryInfo-container">
      <LayoutContent
        layoutType={1}
        content1={
          <Form
            form={form}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
            onFinish={onFinish}
          >
            <section className="antd-form__keyShip">
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item required={false} name="cntrNo">
                    <CInputLabel
                      onPressEnter={(e) => {
                        if (e.key === "Enter") {
                          form.submit();
                        }
                      }}
                      label="Số Container"
                    />
                  </Form.Item>
                </Col>
                <Col span={4}>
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
                            fetchCntr(cntrNo, 0);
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
                              fetchCntr(cntrNo, currentIndex - 1); // Fetch data for the previous index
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
                              fetchCntr(cntrNo, currentIndex + 1); // Fetch data for the next index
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
                            fetchCntr(cntrNo, maxIndex);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>
            </section>
            <section>
              <>
                <Row gutter={24}>
                  {/* section left 1 */}
                  <Col className="px-3" span={8}>
                    <Divider
                      style={{ borderColor: "#808080" }}
                      orientation="left"
                      orientationMargin="0"
                    >
                      {t("ctnInformation")}
                    </Divider>
                    <Row gutter={25}>
                      <div style={{ display: "flex" }}>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="localSztp"
                            name="localSztp"
                          >
                            <CInputLabel label={t("internalCode")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="isoSztp"
                            name="isoSztp"
                          >
                            <CInputLabel label={t("size")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="temperature"
                            name="temperature"
                          >
                            <CInputLabel label={t("temperature")} disabled />
                          </Form.Item>
                        </Col>
                      </div>
                      <Col span={19}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cWeight"
                          name="cWeight"
                        >
                          <CInputLabel label={t("weight")} disabled />
                        </Form.Item>
                      </Col>
                      <Col
                        span={3}
                        style={{
                          display: "flex",
                          justifyContent: "center",
                        }}
                      >
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="vgm"
                          name="vgm"
                        >
                          <Checkbox
                            onChange={onChange}
                            disabled
                            // checked={vgm === true}
                          >
                            VGM
                          </Checkbox>
                        </Form.Item>
                      </Col>

                      <div style={{ display: "flex" }}>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="sealNo"
                            name="sealNo"
                          >
                            <CInputLabel label={t("seal")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="sealNo1"
                            name="sealNo1"
                          >
                            <CInputLabel label={t("seal1")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="sealNo2"
                            name="sealNo2"
                          >
                            <CInputLabel label={t("seal2")} disabled />
                          </Form.Item>
                        </Col>
                      </div>

                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cntrClassCD"
                          name="cntrClassCD"
                        >
                          <CInputLabel label={t("ctnClass")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cmStatus"
                          name="cmStatus"
                        >
                          <CInputLabel label={t("ctnStatus")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id={"cBay" + "-" + "cRow" + "-" + "cTier"}
                          name={"cBay" + "-" + "cRow" + "-" + "cTier"}
                        >
                          <CInputLabel label={t("yardPosition")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cargoTypeCD"
                          name="cargoTypeCD"
                        >
                          <CInputLabel label={t("cargoType")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cmdCD"
                          name="cmdCD"
                        >
                          <CInputLabel label={t("cargo")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cjModeCD"
                          name="cjModeCD"
                        >
                          <CInputLabel label={t("inboundPlan")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cjModeOutCD"
                          name="cjModeOutCD"
                        >
                          <CInputLabel label={t("outboundPlan")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id={"ssOderNo" + ":" + "cjModeCD"}
                          name="ssOderNo"
                        >
                          <CInputLabel label={t("service")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="isLocal"
                          name="isLocal"
                        >
                          <CInputLabel
                            label={t("domesticOrForeign")}
                            disabled
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="invNo"
                          name="invNo"
                        >
                          <CInputLabel label={t("declarationNum")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="oprCD"
                          name="oprCD"
                        >
                          <CInputLabel label={t("operator")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="status"
                          name="status"
                        >
                          <CInputLabel label="Full/Empty" disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="unno"
                          name="unno"
                        >
                          <CInputLabel label={t("unno")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="class"
                          name="class"
                        >
                          <CInputLabel label={t("class")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="vent"
                          name="vent"
                        >
                          <CInputLabel label={t("ventilation")} disabled />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="ventUnit"
                          name="ventUnit"
                        >
                          <CInputLabel label={t("ventilationUnit")} disabled />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Col>

                  {/* section right 1 */}

                  <Col className="px-3" span={16}>
                    <div>
                      <Divider
                        style={{ borderColor: "#808080" }}
                        orientation="left"
                        orientationMargin="0"
                      >
                        {t("shipInformation")}
                      </Divider>
                      <Row gutter={25}>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipCD"
                            name="shipCD"
                          >
                            <CInputLabel label={t("ship")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipYear"
                            name="shipYear"
                          >
                            <CInputLabel label={t("year")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipVoy"
                            name="shipVoy"
                          >
                            <CInputLabel label={t("voyage")} disabled />
                          </Form.Item>
                        </Col>

                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="imVoy"
                            name="imVoy"
                          >
                            <CInputLabel label={t("importVoyage")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="exVoy"
                            name="exVoy"
                          >
                            <CInputLabel label={t("exportVoyage")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipKey"
                            name="shipKey"
                          >
                            <CInputLabel label={t("shipName")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id={"cXBay" + "-" + "cXRow" + "-" + "cXTier"}
                            name={"cXBay" + "-" + "cXRow" + "-" + "cXTier"}
                          >
                            <CInputLabel label={t("shipPosition")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="etb"
                            name="etb"
                          >
                            <CInputLabel label="ETB" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="etd"
                            name="etd"
                          >
                            <CInputLabel label="ETD" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="atb"
                            name="atb"
                          >
                            <CInputLabel label="ATB" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="atd"
                            name="atd"
                          >
                            <CInputLabel label="ATD" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="dateIn"
                            name="dateIn"
                          >
                            <CInputLabel
                              label={t("enteredYardDate")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="dateOut"
                            name="dateOut"
                          >
                            <CInputLabel label={t("exitedYardDate")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="isTruckBarge"
                            name="isTruckBarge"
                          >
                            <CInputLabel
                              label={t("receivingDevice")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="isTruckBarge"
                            name="isTruckBarge"
                          >
                            <CInputLabel label={t("deliveryDevice")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="truckNo"
                            name="truckNo"
                          >
                            <CInputLabel
                              label={t("transportVehicle")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="trailerNumber"
                            name="trailerNumber"
                          >
                            <CInputLabel label={t("romoocNum")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="dMethodCD"
                            name="dMethodCD"
                          >
                            <CInputLabel label={t("deliveryMethod")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="bargeCD"
                            name="bargeCD"
                          >
                            <CInputLabel label={t("salan")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="bargeYear"
                            name="bargeYear"
                          >
                            <CInputLabel label={t("year")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="bargeCallSeq"
                            name="bargeCallSeq"
                          >
                            <CInputLabel label={t("voyage")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="note"
                            name="note"
                          >
                            <TextArea
                              rows={4}
                              placeholder={t("note")}
                              disabled
                              style={{ color: "#999", fontSize: "16px" }}
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Divider
                        style={{ borderColor: "#808080" }}
                        orientation="left"
                        orientationMargin="0"
                      >
                        {t("otherRelatedInfor")}
                      </Divider>
                      <Row gutter={25}>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="updatedAt"
                            name="updatedAt"
                          >
                            <CInputLabel label={t("updateTime")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="cusName"
                            name="cusName"
                          >
                            <CInputLabel label={t("updateUser")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="bookingNo"
                            name="bookingNo"
                          >
                            <CInputLabel label={t("bookingNo")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="blNo"
                            name="blNo"
                          >
                            <CInputLabel label={t("billOfLading")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="cTLHQ"
                            name="cTLHQ"
                          >
                            <CInputLabel
                              label={t("liquidationCustomDutiy")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="pod"
                            name="pod"
                          >
                            <CInputLabel label={t("loadingPort")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="portCD"
                            name="portCD"
                          >
                            <CInputLabel label={t("dischargePort")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="fpol"
                            name="fpol"
                          >
                            <CInputLabel
                              label={t("destinationPort")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="eirNo"
                            name="eirNo"
                          >
                            <CInputLabel label={t("receivingOrder")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="eirNo"
                            name="eirNo"
                          >
                            <CInputLabel label={t("deliveryOrder")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="issueDate"
                            name="issueDate"
                          >
                            <CInputLabel label={t("orderDate")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="expDate"
                            name="expDate"
                          >
                            <CInputLabel
                              label={t("expirationOrder")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <div
                          style={{
                            width: "100%",
                            display: "flex",
                            justifyContent: "space-bet",
                          }}
                        >
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogTop"
                              name="oogTop"
                            >
                              <CInputLabel label="OOG Top" disabled />
                            </Form.Item>
                          </Col>
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogLeft"
                              name="oogLeft"
                            >
                              <CInputLabel label="OOG Left" disabled />
                            </Form.Item>
                          </Col>
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogRight"
                              name="oogRight"
                            >
                              <CInputLabel label="OOG Right" disabled />
                            </Form.Item>
                          </Col>
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogBack"
                              name="oogBack"
                            >
                              <CInputLabel label="OOG Back" disabled />
                            </Form.Item>
                          </Col>
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogFront"
                              name="oogFront"
                            >
                              <CInputLabel label="OOG Front" disabled />
                            </Form.Item>
                          </Col>
                        </div>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="status"
                            name="status"
                          >
                            <CInputLabel label={t("orderDate")} disabled />
                          </Form.Item>
                        </Col>
                        <div
                          style={{
                            width: "100%",
                            display: "flex",
                            justifyContent: "space-around",
                            alignItems: "center",
                            marginBottom: "21px",
                          }}
                        >
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="isRepair"
                            name="isRepair"
                          >
                            <Checkbox
                              onChange={onChange}
                              // checked={isRepair === true}
                              disabled
                            >
                              {t("reconcile")}
                            </Checkbox>
                          </Form.Item>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="isCancelLKH"
                            name="isCancelLKH"
                          >
                            <Checkbox
                              onChange={onChange}
                              // checked={isCancelLKH === true}
                              disabled
                            >
                              {t("cancel")}
                            </Checkbox>
                          </Form.Item>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="terHoldCHK"
                            name="terHoldCHK"
                          >
                            <Checkbox
                              onChange={onChange}
                              // checked={terHoldCHK === true}
                              disabled
                            >
                              {t("holdAtPort")}
                            </Checkbox>
                          </Form.Item>
                          {/* <Checkbox onChange={onChange} disabled>{t("reconcile")}</Checkbox>
                              <Checkbox onChange={onChange} disabled>{t("cancel")}</Checkbox>
                              <Checkbox onChange={onChange} disabled>{t("holdAtPort")}</Checkbox> */}
                        </div>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="cusID"
                            name="cusID"
                          >
                            <CInputLabel label={t("cargoOwner")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            name="portTransferType"
                          >
                            <CInputLabel
                              label={t("portTransferType")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="terHoldReason"
                            name="terHoldReason"
                          >
                            <CInputLabel
                              label={t("reasonHoldingCtn")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="ssOderNo"
                            name="ssOderNo"
                          >
                            <CInputLabel
                              label={t("withdrawalOrderNum")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="ageDate"
                            name="ageDate"
                          >
                            <CInputLabel
                              label={t("manufactureYear")}
                              disabled
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="transistCD"
                            name="transistCD"
                          >
                            <CInputLabel label={t("transferPort")} disabled />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="specialWarnMsg"
                            name="specialWarnMsg"
                          >
                            <TextArea
                              rows={4}
                              placeholder={t("internalNote")}
                              disabled
                              style={{ color: "#999", fontSize: "16px" }}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </div>
                  </Col>
                </Row>
              </>
            </section>

            {/* <div className="antd-form__save">
              <Button
                onClick={() => {
                  form.submit();
                }}
                disabled={!isFormValid}
              >
                <span>
                  <SaveOutlined />
                </span>
                Lưu
              </Button>
            </div> */}
          </Form>
        }
      />
    </div>
  );
};

export default ContainerInforQuery;
