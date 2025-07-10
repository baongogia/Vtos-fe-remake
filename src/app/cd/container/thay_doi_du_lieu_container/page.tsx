/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { ExclamationCircleFilled, SaveOutlined } from "@ant-design/icons";
import { Button, Col, Form, Modal, Row } from "antd";
// import { CheckboxProps } from "antd/lib";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CBayRowTierSelect from "@/components/basicUI/CapiSelect/TierByBlockSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import DeliveryMethodSelect from "@/components/basicUI/CapiSelect/DeliveryMethod";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPhuongAnRaSelect from "@/components/basicUI/CapiSelect/PhuongAnGiaoNhan";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CSolutionSelect from "@/components/basicUI/CapiSelect/SolutionSelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import CTransferPortSelect from "@/components/basicUI/CapiSelect/TransferPortSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import { ChangeListDataContainer } from "@/model/cd/container/changeDataCntr";
import { getChangeDataCntr, updateChangeDataCntr } from "@/services/cd/api";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { BiSkipNext } from "react-icons/bi";
import { FaCaretRight } from "react-icons/fa";
import "./index.scss";
import TLHQSelect from "@/components/basicUI/CapiSelect/TLHQSELECT";
import LoadConditionSelect from "@/components/basicUI/CapiSelect/LoadConditionSelect";
import TeminalCodeSelect from "@/components/basicUI/CapiSelect/TeminalCode";
import BayWithBlockSelect from "@/components/basicUI/CapiSelect/BayWithBlockSelect";
import RowByBlockSelect from "@/components/basicUI/CapiSelect/RowbyBlockSelect";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
const ContainerDataChange = () => {
  const t = useTranslations("ContainerDataChange");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [rowData, setRowData] = useState<ChangeListDataContainer>();
  const [blockValueChange, setBlockValueChange] = useState("");
  const [localSZTPValueChange, setlocalSZTPValueChange] = useState<string>("");
  const [maxIndex, setMaxIndex] = useState<number>(-1);
  const [cntrNo, setCntrNo] = useState("");
  const [currentIndex, setCurrentIndex] = useState(-1); // Trạng thái để lưu index hiện tại
  const [isChecked, setIsChecked] = useState(false); // State to track checkbox status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmModalVisible, setIsConfirmModalVisible] = useState(false);
  const [currentFormValues, setCurrentFormValues] = useState<any>(null);
  const handleCheckboxChange = () => {
    setIsChecked(!isChecked); // Toggle checkbox state
  };
  const { confirm } = Modal;
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const showConfirm = (
    value: ChangeListDataContainer,
    rowData?: ChangeListDataContainer
  ) => {
    // Default confirmation message
    let contentMessage = "Bạn có chắc chắn muốn thực hiện thay đổi này?";
    const changes = [];
    // Dynamic messages based on different conditions
    if (value.oprCD !== rowData?.oprCD) {
      changes.push(
        "- OprID cho công việc Cổng, công việc Bãi, công việc Cầu tàu, lệnh giao nhận Container, lệnh dịch vụ, Manifest - Loading List, Dữ liệu container lạnh"
      );
    }
    if (value.bookingNo !== rowData?.bookingNo) {
      changes.push(
        "- Booking cho công việc Cổng, công việc Bãi, công việc Cầu tàu, lệnh giao nhận Container, lệnh dịch vụ, Manifest - Loading List"
      );
    }
    if (value.isoSztp !== rowData?.isoSztp) {
      changes.push(
        "- Kích cỡ cho công việc Cổng, công việc Bãi, công việc Cầu tàu, lệnh giao nhận Container, lệnh dịch vụ, Manifest - Loading List"
      );
    }
    if (value.note !== rowData?.note) {
      changes.push("- Ghi chú cho công việc Cầu tàu");
    }
    if (changes.length > 0) {
      contentMessage = contentMessage = `
      ${changes.join("<br />")}
    `;
    }
    confirm({
      title: "Bạn có muốn thay đổi?",
      centered: true,
      icon: <ExclamationCircleFilled />,
      content: <div dangerouslySetInnerHTML={{ __html: contentMessage }} />,
      onOk() {
        handleUpdate(value);
      },
      onCancel() {
        console.log("Cancel");
      },
    });
  };

  let count = 0;
  // API get dựa trên radio
  const fetchCntr = useCallback(
    async (cntrNo: string, currentIndexx: number) => {
      if (!cntrNo) {
        showWarning(t("missingCntrNo"));
        return;
      }
      setCntrNo(cntrNo);
      try {
        const res = await getChangeDataCntr(cntrNo);
        console.log(res.data.data.length === 0);
        if (res.data.data.length === 0) {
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
        setRowData(data);
        form.setFieldsValue(data);
        setMaxIndex(maxIndex);
      } catch (error) {
        showError(t("error" + error));
      }
    },
    [form, t, count]
  );
  // Hàm onFinish cho get 2 cont trong lệnh
  const onFinish = (value: any) => {
    if (isSubmitting) {
      handleSubmit(value);
    } else {
      fetchCntr(value.cntrNo, currentIndex);
    }
  };
  const handleSubmit = (value: ChangeListDataContainer) => {
    if (value.cBlock === null) {
      showWarning(t("notEmptyBlock"));
      return;
    }
    if (value.cmStatus === "B" || value.cmStatus === "R") {
      if (value.dateIn !== null) {
        showWarning(t("deleteBerthInDate"));
        return;
      }
      if (value.dateOut !== null) {
        showWarning(t("deleteBerthOutDate"));
        return;
      }
    }

    if (
      value.cmStatus === "S" ||
      value.cmStatus === "I" ||
      value.cmStatus === "O"
    ) {
      if (value.dateIn === null) {
        showWarning(t("chooseBerthInDate"));
        return;
      }
      if (value.dateOut !== null) {
        showWarning(t("deleteBerthOutDate"));
        return;
      }
      if (value.cmStatus === "S" && currentIndex !== maxIndex) {
        showWarning(t("notStackingOldLife"));
        return;
      }
    }

    if (value.cmStatus === "D") {
      if (value.dateIn === null) {
        showWarning(t("chooseBerthInDate"));
        return;
      }
      if (value.dateOut === null) {
        showWarning(t("chooseBerthOutDate"));
        return;
      }
    }
    // Trigger confirmation dialog if there are changes
    if (
      value.oprCD !== rowData?.oprCD ||
      value.bookingNo !== rowData?.bookingNo ||
      value.isoSztp !== rowData?.isoSztp ||
      value.note !== rowData?.note
    ) {
      showConfirm(value, rowData);
    } else {
      // If no changes, directly update
      handleUpdate(value);
    }
  };
  const handleUpdate = async (value: ChangeListDataContainer) => {
    try {
      const { id, ...rest } = value;
      await updateChangeDataCntr(id, rest);
      showSuccess(mes("successUpdate"));
    } catch (error: any) {
      if (error.response.data.message === "GateMonitor not found") {
        showError(t("error"));
      }
    }
  };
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
            onFinish={onFinish}
          >
            <section style={{ marginBottom: "24px" }}>
              {/* <div className="filter-container"> */}
              <Row gutter={24}>
                <Form.Item required={false} name="id" hidden>
                  <CInputLabel label="*****" />
                </Form.Item>
                <Col span={8}>
                  <Form.Item required={false} name="cntrNo">
                    <CInputLabel
                      onPressEnter={(e) => {
                        if (e.key === "Enter") {
                          form.submit();
                          setIsSubmitting(false);
                        }
                      }}
                      label="Số Container"
                    />
                  </Form.Item>
                  {/* <Pagination defaultCurrent={1} total={2} /> */}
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
                    required={false}
                    id="containerNo"
                    // label="Tên tàu"
                    name="cntrNo"
                  >
                    <CInputLabel disabled={!isChecked} label="Số Container" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <div
                    className="checkfive"
                    style={{
                      height: "36px",
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                      marginBottom: "12px",
                      justifyContent: "space-between",
                    }}
                  >
                    <Form.Item name="hasCompared" valuePropName="checked">
                      <CcheckBox className="checkboxField">
                        {t("contrast")}
                      </CcheckBox>
                    </Form.Item>
                    <Form.Item name="stuffCHK" valuePropName="checked">
                      <CcheckBox className="checkboxField">
                        {t("stuff")}
                      </CcheckBox>
                    </Form.Item>
                    <Form.Item name="unStuffCHK" valuePropName="checked">
                      <CcheckBox className="checkboxField">
                        {t("unStuff")}
                      </CcheckBox>
                    </Form.Item>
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
                    <Form.Item name="isCancelLKH" valuePropName="checked">
                      <CcheckBox className="checkboxField">
                        {t("back")}
                      </CcheckBox>
                    </Form.Item>
                    <Form.Item name="bTraLai" valuePropName="checked">
                      <CcheckBox className="checkboxField">
                        {t("cancel")}
                      </CcheckBox>
                    </Form.Item>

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
                      <Form.Item required={false} name="shipCD">
                        <CInputLabel label="Tên tàu" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item required={false} name="shipYear">
                        <CInputLabel label="Năm" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item required={false} name="shipVoy">
                        <CInputLabel label="Chuyến" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item required={false} name="imVoy">
                        <CInputLabel label="Chuyến nhận" disabled />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item required={false} name="exVoy">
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
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item
                        //
                        required={false}
                        name="cntrClassCD"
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
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item
                        //
                        required={false}
                        name="cmStatus"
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
                        //
                        required={false}
                        name="status"
                      >
                        <CFESelect
                          className="full-empty-select"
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
                      <Form.Item required={false} name="localSztp">
                        <CInputLabel
                          onChange={(value) => {
                            setlocalSZTPValueChange(value.target.value);
                          }}
                          label={t("size")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="isoSztp">
                        <CInputLabel disabled label={t("size")} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item
                        //
                        required={false}
                        name="oprCD"
                      >
                        <CoperatorSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 8,
                          }}
                          label={t("operator")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        //
                        required={false}
                        id="weight"
                        name="dMethodCD"
                      >
                        <DeliveryMethodSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("deliveryMethod")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        //
                        required={false}
                        id="weight"
                        name="cjModeCD"
                      >
                        <CSolutionSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("solution")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={24}>
                      <Form.Item required={false} name="portCD">
                        <CPortSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 8,
                          }}
                          label={t("loadingPort")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="pod">
                        <CPodSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 8,
                          }}
                          label={t("dischargePort")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="fpol">
                        <CportFpodSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 8,
                          }}
                          label={t("destinationPort")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="isLocal">
                        <Cselect
                          label={t("domesticOrForeign")}
                          options={[
                            { value: null, label: "*" },
                            { value: "L", label: "Hàng nội" },
                            { value: "F", label: "Hàng ngoại" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        //
                        required={false}
                        name="cargoTypeCD"
                      >
                        <CcargoTypeSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("cargo")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        //
                        required={false}
                        name="cusCD"
                      >
                        <CoperatorSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          isOwner
                          label={t("cargoOwner")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="sealNo">
                        <CInputLabel label={t("seal")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="sealNo1">
                        <CInputLabel label={t("seal1")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="sealNo2">
                        <CInputLabel label={t("seal2")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        //
                        required={false}
                        name="transistCD"
                      >
                        <CTransferPortSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("transitMode")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item required={false} name="dateIn">
                        <CdatePicker
                          format="YYYY-MM-DD HH:mm:ss"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("enteredYardDate")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="dateOut">
                        <CdatePicker
                          format="YYYY-MM-DD HH:mm:ss"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("exitedYardDate")}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                <Col className="px-3" span={8}>
                  <Row gutter={25}>
                    <Col span={12}>
                      <Form.Item required={false} name="cBlock">
                        <CblockSelect
                          onChange={(value) => {
                            console.log(value);
                            setBlockValueChange(value);
                          }}
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label="Block"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        //
                        required={false}
                        name="cBay"
                      >
                        <BayWithBlockSelect
                          block={blockValueChange}
                          localSztp={localSZTPValueChange}
                          label="Bay"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        //
                        required={false}
                        name="cRow"
                      >
                        <RowByBlockSelect
                          block={blockValueChange}
                          label="Row"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="cTier">
                        <CBayRowTierSelect
                          blockProp={blockValueChange}
                          type="tier"
                          label="Tier"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        //
                        required={false}
                        name="cArea"
                      >
                        <CareaSelect
                          style={{
                            height: "36px",
                            display: "flex",
                            alignItems: "center",
                          }}
                          label={t("region")}
                        />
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
                      <Form.Item
                        className="VGM"
                        name="vgm"
                        valuePropName="checked"
                      >
                        <CcheckBox>VGM</CcheckBox>
                      </Form.Item>
                    </Col>

                    <Col span={20}>
                      <Form.Item required={false} name="cmdWeight">
                        <CInputLabel label="GW" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="class">
                        <CInputLabel label={t("class")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="unno">
                        <CInputLabel label={t("unNo")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="oogTop">
                        <CInputLabel label={t("oogTop")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="oogLeft">
                        <CInputLabel label={t("oogLeft")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="oogRight">
                        <CInputLabel label={t("oogRight")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="oogBack">
                        <CInputLabel label={t("oogBack")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="oogFront">
                        <CInputLabel label={t("oogFront")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="cjModeOutCD">
                        <CPhuongAnRaSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("outboundSolution")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="dMethodOutCD">
                        <DeliveryMethodSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("outboundMethod")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="vent">
                        <CInputLabel label={t("ventilation")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="ventUnit">
                        <Cselect
                          label={t("ventilationUnit")}
                          options={[
                            { value: null, label: "*" },
                            { value: "M3/H", label: "M3/H" },
                            { value: "%", label: "%" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    {/* <Col span={24}>
                      <Form.Item

                        required={false}
                        name="cargoCntrNo"
                      >
                        <CInputLabel
                          label={t("ctnCargoNo")}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                    </Col> */}
                    <Col span={12}>
                      <Form.Item required={false} name="issueDate">
                        <CdatePicker
                          format="YYYY-MM-DD HH:mm:ss"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("orderDate")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="expDate">
                        <CdatePicker
                          format="YYYY-MM-DD HH:mm:ss"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("expirationDate")}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                <Col className="px-3" span={8}>
                  <Row gutter={25}>
                    <Col span={24}>
                      <Form.Item required={false} name="ssOderNo">
                        <CInputLabel label={t("deliveryReceivingOrder")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="eirNo">
                        <CInputLabel label={t("serviceOrder")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="cTLHQ">
                        <TLHQSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("liquidationCustomDutiy")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="temperature">
                        <CInputLabel label={t("temperature")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="bookingNo">
                        <CInputLabel label={t("bookingNumber")} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="blNo">
                        <CInputLabel label={t("billOfLading")} />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="cXBay">
                        <CInputLabel label="Bay" />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="cXRow">
                        <CInputLabel label="Row" />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item required={false} name="cXTier">
                        <CInputLabel label="Tier" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} name="contCondition">
                        <LoadConditionSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("shellStatus")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item required={false} id="weight" name="weight">
                        <CInputLabel label={t("manufactureYear")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="terminalCD">
                        <TeminalCodeSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("terminalCode")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="dgCD">
                        <CInputLabel label={t("dangerousCode")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="shipmentMode">
                        <Cselect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 12,
                          }}
                          label={t("shipmentMode")}
                          options={[
                            { value: null, label: "*" },
                            { value: "LCL", label: "LCL" },
                            { value: "FCL", label: "FCL" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item required={false} name="note">
                        <TextArea placeholder={t("manufactureYear")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      {" "}
                      <div className="antd-form__save">
                        {/* <Button
                          // className="!border-none !w-[103px] !h[40px] !text-white !font-semibold !text-lg"
                          onClick={() => {
                            form.submit();
                            setIsSubmitting(true);
                          }}
                          // disabled={}
                        >
                          <span>
                            <SaveOutlined />
                          </span>
                          Lưu
                        </Button> */}
                        <Button
                          onClick={() => {
                            form
                              .validateFields()
                              .then((values) => {
                                setCurrentFormValues(values); // Lưu giá trị form tạm thời
                                setIsConfirmModalVisible(true); // Hiển thị modal xác nhận
                              })
                              .catch((errorInfo) => {
                                console.error("Validation failed:", errorInfo);
                              });
                          }}
                        >
                          <span>
                            <SaveOutlined />
                          </span>
                          {t("save")}
                        </Button>
                      </div>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </section>
            <Modal
              visible={isConfirmModalVisible}
              title={t("confirm")}
              onCancel={() => setIsConfirmModalVisible(false)}
              onOk={() => {
                // Gọi hàm xử lý lưu
                form.submit();
                setIsConfirmModalVisible(false);
                setIsSubmitting(true);
                handleSubmit(currentFormValues);
              }}
              okText={t("confirm")}
              cancelText={t("cancel")}
            >
              <p>{t("confirmSave")}</p>
            </Modal>
          </Form>
        }
      />
    </div>
  );
};

export default ContainerDataChange;
