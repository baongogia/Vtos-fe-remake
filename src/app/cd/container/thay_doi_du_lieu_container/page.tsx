/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { SaveOutlined } from "@ant-design/icons";
import { Button, Col, Form, Row } from "antd";
// import { CheckboxProps } from "antd/lib";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { BiSkipNext } from "react-icons/bi";
import { FaCaretRight } from "react-icons/fa";
import "./index.scss";
const ContainerDataChange = () => {
  const t = useTranslations("ContainerDataChange");
  const [form] = Form.useForm();
  const [isFormValid, setIsFormValid] = useState(false);
  const [isChecked, setIsChecked] = useState(false); // State to track checkbox status
  const handleCheckboxChange = () => {
    setIsChecked(!isChecked); // Toggle checkbox state
  };
  // const [checkState, setCheckState] = useState({
  //   reconcile: false,
  //   loadCargo: false,
  //   unloadCargo: false,
  //   return: false,
  //   cancel: false,
  // });

  // const handleCheck = (field: string, checked: boolean) => {
  //   const newCheckState = { ...checkState, [field]: checked };
  //   newCheckState.reconcile &&
  //     newCheckState.loadCargo &&
  //     newCheckState.unloadCargo &&
  //     newCheckState.return &&
  //     newCheckState.cancel;
  //   setCheckState(newCheckState);
  // };

  const handleFormChange = () => {
    const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
    const isTouched = form.isFieldsTouched(true);
    setIsFormValid(!hasErrors && isTouched);
  };

  // const onChange: CheckboxProps['onChange'] = (e) => {
  //     console.log(`checked = ${e.target.checked}`);
  // };

  return (
    <div className="containerDataChange-container">
      <LayoutContent
        layoutType={1}
        content1={
          <Form
            form={form}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
            onValuesChange={handleFormChange}
          >
            <section style={{ marginBottom: "24px" }}>
              {/* <div className="filter-container"> */}
              <Row gutter={24}>
                <Col span={8}>
                  <Form.Item
                    className="antd-form__item"
                    required={false}
                    id="containerNo"
                    // label="Tên tàu"
                    name="containerNo"
                  >
                    <CInputLabel label="Số Container" />
                  </Form.Item>
                  {/* <Pagination defaultCurrent={1} total={2} /> */}
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <div style={{ display: "flex" }}>
                      <div className="changeBtn">
                        <BiSkipNext
                          size="25"
                          style={{ transform: "rotate(180deg)" }}
                        />
                      </div>
                      <div className="changeBtn">
                        <FaCaretRight
                          size="20"
                          style={{ transform: "rotate(180deg)" }}
                        />
                      </div>
                    </div>
                    <div style={{ display: "flex" }}>
                      <div className="changeBtn">
                        <FaCaretRight size="20" />
                      </div>
                      <div className="changeBtn">
                        <BiSkipNext size="25" />
                      </div>
                    </div>
                  </div>
                </Col>
                <Col span={8}>
                  <div
                    style={{
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "12px",
                    }}
                  >
                    <Form.Item name="changeData">
                      <CcheckBox
                        checked={isChecked}
                        onChange={handleCheckboxChange}
                      >
                        {t("changeContainerNum")}
                      </CcheckBox>
                    </Form.Item>
                  </div>

                  <Form.Item
                    className="antd-form__item"
                    required={false}
                    id="containerNo"
                    // label="Tên tàu"
                    name="containerNo"
                  >
                    <CInputLabel disabled={!isChecked} label="Số Container" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <div
                    style={{
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                      marginBottom: "12px",
                      justifyContent: "space-between",
                    }}
                  >
                    <CcheckBox className="checkboxField">
                      {t("contrast")}
                    </CcheckBox>
                    <CcheckBox className="checkboxField">
                      {t("stuff")}
                    </CcheckBox>
                    <CcheckBox className="checkboxField">
                      {t("unStuff")}
                    </CcheckBox>
                  </div>
                  <div
                    style={{
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                      justifyContent: "space-between",
                    }}
                  >
                    <CcheckBox className="checkboxField">{t("back")}</CcheckBox>
                    <CcheckBox className="checkboxField">
                      {t("cancel")}
                    </CcheckBox>
                    <div></div>
                    <div></div>
                  </div>
                </Col>
              </Row>

              {/* </div> */}
            </section>
            <section
            // style={{display: "flex", justifyContent: "space-between", width: "100%"}}
            >
              <Row gutter={24}>
                <Col className="px-3" span={16}>
                  <Row gutter={25}>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="shipCD"
                      >
                        <CInputLabel label="Tên tàu" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="shipYear"
                      >
                        <CInputLabel label="Năm" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="shipVoy"
                      >
                        <CInputLabel label="Chuyến" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="imVoy"
                      >
                        <CInputLabel label="Chuyến nhận" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="exVoy"
                      >
                        <CInputLabel label="Chuyến xuất" disabled />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </section>

            <section>
              <Row gutter={24}>
                {/* section left 1 */}
                <Col className="px-3" span={8}>
                  <Row gutter={25}>
                    {/* First row */}
                    <Col span={8}>
                      <Form.Item
                        // className="antd-form__item"
                        required={false}
                        name="cntrClass"
                      >
                        <CntrClassSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 8,
                          }}
                          label={t("ctnClass")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        // className="antd-form__item"
                        required={false}
                        name="contStatus"
                      >
                        <CStateModeSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 8,
                          }}
                          label={t("status")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        // className="antd-form__item"
                        required={false}
                        name="status"
                      >
                        <CFESelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 8,
                          }}
                          label={t("fullEmpty")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="localSZPT"
                      >
                        <CInputLabel label={t("size")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="isoSZTP"
                      >
                        <CInputLabel disabled label={t("size")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        // className="antd-form__item"
                        required={false}
                        name="oprCD"
                      >
                        <CoperatorSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("operator")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="dMethod"
                      >
                        <CInputLabel label={t("deliveryMethod")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="cjMode"
                      >
                        <CSolutionSelect label={t("solution")} />
                      </Form.Item>
                    </Col>

                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="portCD"
                      >
                        <CPortSelect label={t("loadingPort")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="pod"
                      >
                        <CPodSelect label={t("dischargePort")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        name="fPod"
                      >
                        <CportFpodSelect label={t("destinationPort")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("domesticOrForeign")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("cargo")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("cargoOwner")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("seal")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("seal1")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("seal2")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("transitMode")} />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("enteredYardDate")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("exitedYardDate")} />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                <Col className="px-3" span={8}>
                  <Row gutter={25}>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label="Bay" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label="Row" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label="Tier" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("region")} />
                      </Form.Item>
                    </Col>
                    <Col
                      span={4}
                      style={{
                        height: "36px",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <CcheckBox>VGM</CcheckBox>
                    </Col>
                    <Col span={20}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label="GW" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("class")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("unNo")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("oogTop")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("oogLeft")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("oogRight")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("oogBack")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("oogFront")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("outboundSolution")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("outboundMethod")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("ventilation")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("ventilationUnit")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel
                          label={t("ctnCargoNo")}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("orderDate")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("expirationDate")} />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                <Col className="px-3" span={8}>
                  <Row gutter={25}>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("deliveryReceivingOrder")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("serviceOrder")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("liquidationCustomDutiy")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("temperature")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("bookingNumber")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("billOfLading")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("shipOnPosition")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("shipOnPosition")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("shipOnPosition")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("shellStatus")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("manufactureYear")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("terminalCode")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("dangerousCode")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <CInputLabel label={t("shipmentMode")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        className="antd-form__item"
                        required={false}
                        id="weight"
                        name="weight"
                      >
                        <TextArea placeholder={t("manufactureYear")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      {" "}
                      <div className="antd-form__save">
                        <Button
                          // className="!border-none !w-[103px] !h[40px] !text-white !font-semibold !text-lg"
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
                      </div>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </section>
          </Form>
        }
      />
    </div>
  );
};

export default ContainerDataChange;
