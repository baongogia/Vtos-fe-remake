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
  const t = useTranslations("ContainerInforQuery");
  const [form] = Form.useForm();
  const [maxIndex, setMaxIndex] = useState<number>(-1);
  const [cntrNo, setCntrNo] = useState("");
  const [currentIndex, setCurrentIndex] = useState(-1);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  let count = 0;
  const fetchCntr = useCallback(
    async (cntrNo: string, currentIndexx: number) => {
      // Tạo bộ lọc tìm kiếm dựa trên số container
      if (!cntrNo) {
        toast.error(t("errorEnterShipName"));
        return;
      }
      setCntrNo(cntrNo);
      try {
        const res = await getCntrQueryInfo(cntrNo);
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
        toast.success(`Load dữ liệu thành công cho container: ${cntrNo}`);
      } catch (error: any) {
        console.log(error?.response?.message);
        toast.error(`Không tìm thấy dữ liệu cho container: ${cntrNo}`);
      }
    },
    [count, form, t]
  );

  const onFinish = () => {
    const cntrNoValue = form.getFieldValue("cntrNo");
    fetchCntr(cntrNoValue, currentIndex);
  };

  const onChange: CheckboxProps["onChange"] = (e) => {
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
                            name="localSzpt"
                          >
                            <CInputLabel label={t("internalCode")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="isoSzpt"
                            name="isoSzpt"
                          >
                            <CInputLabel label={t("size")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="temperature"
                            name="temperature"
                          >
                            <CInputLabel label={t("temperature")} readOnly />
                          </Form.Item>
                        </Col>
                      </div>
                      <Col span={19}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cmdWeight"
                          name="cmdWeight"
                        >
                          <CInputLabel label={t("weight")} readOnly />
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
                          id="ckVgm"
                          name="ckVgm"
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
                            <CInputLabel label={t("seal")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="sealNo1"
                            name="sealNo1"
                          >
                            <CInputLabel label={t("seal1")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="sealNo2"
                            name="sealNo2"
                          >
                            <CInputLabel label={t("seal2")} readOnly />
                          </Form.Item>
                        </Col>
                      </div>

                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cntrClass"
                          name="cntrClass"
                        >
                          <CInputLabel label={t("ctnClass")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cmStatus"
                          name="cmStatus"
                        >
                          <CInputLabel label={t("ctnStatus")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="viTriBai"
                          name="viTriBai"
                        >
                          <CInputLabel label={t("yardPosition")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cargoType"
                          name="cargoType"
                        >
                          <CInputLabel label={t("cargoType")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cmdCD"
                          name="cmdCD"
                        >
                          <CInputLabel label={t("cargo")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cjModeCd"
                          name="cjModeCd"
                        >
                          <CInputLabel label={t("inboundPlan")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="cjModeCdOut"
                          name="cjModeCdOut"
                        >
                          <CInputLabel label={t("outboundPlan")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="maPaDv"
                          name="maPaDv"
                        >
                          <CInputLabel label={t("service")} readOnly />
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
                            readOnly
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="soTk"
                          name="soTk"
                        >
                          <CInputLabel label={t("declarationNum")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="oprCd"
                          name="oprCd"
                        >
                          <CInputLabel label={t("operator")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="status"
                          name="status"
                        >
                          <CInputLabel label="Full/Empty" readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="unno"
                          name="unno"
                        >
                          <CInputLabel label={t("unno")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="class"
                          name="class"
                        >
                          <CInputLabel label={t("class")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="vent"
                          name="vent"
                        >
                          <CInputLabel label={t("ventilation")} readOnly />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item
                          className="antd-form__item"
                          required={false}
                          id="ventUnit"
                          name="ventUnit"
                        >
                          <CInputLabel label={t("ventilationUnit")} readOnly />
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
                            id="shipCd"
                            name="shipCd"
                          >
                            <CInputLabel label={t("ship")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipYear"
                            name="shipYear"
                          >
                            <CInputLabel label={t("year")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipVoy"
                            name="shipVoy"
                          >
                            <CInputLabel label={t("voyage")} readOnly />
                          </Form.Item>
                        </Col>

                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="shipName"
                            name="shipName"
                          >
                            <CInputLabel label={t("shipName")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="imExVoy"
                            name="imExVoy"
                          >
                            <CInputLabel label={t("importVoyage")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="imExVoy"
                            name="imExVoy"
                          >
                            <CInputLabel label={t("exportVoyage")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="vPos"
                            name="vPos"
                          >
                            <CInputLabel label={t("shipPosition")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="etb"
                            name="etb"
                          >
                            <CInputLabel label="ETB" readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="etd"
                            name="etd"
                          >
                            <CInputLabel label="ETD" readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="atb"
                            name="atb"
                          >
                            <CInputLabel label="ATB" readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="atd"
                            name="atd"
                          >
                            <CInputLabel label="ATD" readOnly />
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
                              readOnly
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
                            <CInputLabel label={t("exitedYardDate")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="phuongTien"
                            name="phuongTien"
                          >
                            <CInputLabel
                              label={t("receivingDevice")}
                              readOnly
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="phuongTienOut"
                            name="phuongTienOut"
                          >
                            <CInputLabel label={t("deliveryDevice")} readOnly />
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
                              readOnly
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="romoocNo"
                            name="romoocNo"
                          >
                            <CInputLabel label={t("romoocNum")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="dMethodCd"
                            name="dMethodCd"
                          >
                            <CInputLabel label={t("deliveryMethod")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="salan"
                            name="salan"
                          >
                            <CInputLabel label={t("salan")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="salanNam"
                            name="salanNam"
                          >
                            <CInputLabel label={t("year")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="salanChuyen"
                            name="salanChuyen"
                          >
                            <CInputLabel label={t("voyage")} readOnly />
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
                              readOnly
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
                            id="updateTime"
                            name="updateTime"
                          >
                            <CInputLabel label={t("updateTime")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="updateBy"
                            name="updateBy"
                          >
                            <CInputLabel label={t("updateUser")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="bookingNo"
                            name="bookingNo"
                          >
                            <CInputLabel label={t("bookingNo")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="blNo"
                            name="blNo"
                          >
                            <CInputLabel label={t("billOfLading")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="tlhq"
                            name="tlhq"
                          >
                            <CInputLabel
                              label={t("liquidationCustomDutiy")}
                              readOnly
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="portCD"
                            name="portCD"
                          >
                            <CInputLabel label={t("loadingPort")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="pod"
                            name="pod"
                          >
                            <CInputLabel label={t("dischargePort")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="fpod"
                            name="fpod"
                          >
                            <CInputLabel
                              label={t("destinationPort")}
                              readOnly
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
                            <CInputLabel label={t("receivingOrder")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="eirNoOut"
                            name="eirNoOut"
                          >
                            <CInputLabel label={t("deliveryOrder")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="issueDate"
                            name="issueDate"
                          >
                            <CInputLabel label={t("orderDate")} readOnly />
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
                              readOnly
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
                              <CInputLabel label="OOG Top" readOnly />
                            </Form.Item>
                          </Col>
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogLeft"
                              name="oogLeft"
                            >
                              <CInputLabel label="OOG Left" readOnly />
                            </Form.Item>
                          </Col>
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogRight"
                              name="oogRight"
                            >
                              <CInputLabel label="OOG Right" readOnly />
                            </Form.Item>
                          </Col>
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogBack"
                              name="oogBack"
                            >
                              <CInputLabel label="OOG Back" readOnly />
                            </Form.Item>
                          </Col>
                          <Col>
                            <Form.Item
                              className="antd-form__item"
                              required={false}
                              id="oogFront"
                              name="oogFront"
                            >
                              <CInputLabel label="OOG Front" readOnly />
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
                            <CInputLabel label={t("orderDate")} readOnly />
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
                            id="hasCompared"
                            name="hasCompared"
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
                            id="terHoldChk"
                            name="terHoldChk"
                          >
                            <Checkbox
                              onChange={onChange}
                              // checked={terHoldCHK === true}
                              disabled
                            >
                              {t("holdAtPort")}
                            </Checkbox>
                          </Form.Item>
                          {/* <Checkbox onChange={onChange} readOnly>{t("reconcile")}</Checkbox>
                              <Checkbox onChange={onChange} readOnly>{t("cancel")}</Checkbox>
                              <Checkbox onChange={onChange} readOnly>{t("holdAtPort")}</Checkbox> */}
                        </div>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="chuHang"
                            name="chuHang"
                          >
                            <CInputLabel label={t("cargoOwner")} readOnly />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="transistCd"
                            name="transistCd"
                          >
                            <CInputLabel
                              label={t("portTransferType")}
                              readOnly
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
                              readOnly
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="ssOrderNo"
                            name="ssOrderNo"
                          >
                            <CInputLabel
                              label={t("withdrawalOrderNum")}
                              readOnly
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="namSx"
                            name="namSx"
                          >
                            <CInputLabel
                              label={t("manufactureYear")}
                              readOnly
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            className="antd-form__item"
                            required={false}
                            id="terminalCd"
                            name="terminalCd"
                          >
                            <CInputLabel label={t("transferPort")} readOnly />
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
                              readOnly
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
