/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { ExclamationCircleFilled, SaveOutlined } from "@ant-design/icons";
import { Button, Card, Col, Form, Modal, Row, Typography } from "antd";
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

  // Override Card inline styles for dark mode
  useEffect(() => {
    const checkAndOverride = () => {
      const isDarkMode = document.documentElement.classList.contains("dark");

      if (isDarkMode) {
        const overrideCardStyles = () => {
          const cards = document.querySelectorAll(
            ".containerDataChange-container .ant-card"
          );
          cards.forEach((card) => {
            const cardElement = card as HTMLElement;
            // Override card background - always apply in dark mode
            cardElement.style.background = "#1f1f1f";
            cardElement.style.backgroundImage = "none";
            cardElement.style.backgroundColor = "#1f1f1f";

            // Override card head background
            const cardHead = cardElement.querySelector(
              ".ant-card-head"
            ) as HTMLElement;
            if (cardHead) {
              cardHead.style.background = "#2a2a2a";
              cardHead.style.backgroundImage = "none";
              cardHead.style.backgroundColor = "#2a2a2a";
            }

            // Override card body background
            const cardBody = cardElement.querySelector(
              ".ant-card-body"
            ) as HTMLElement;
            if (cardBody) {
              cardBody.style.background = "#1f1f1f";
              cardBody.style.backgroundImage = "none";
              cardBody.style.backgroundColor = "#1f1f1f";
            }
          });
        };

        // Run immediately
        overrideCardStyles();

        // Watch for DOM changes and style attribute changes
        const observer = new MutationObserver((mutations) => {
          let shouldOverride = false;
          mutations.forEach((mutation) => {
            if (
              mutation.type === "attributes" &&
              mutation.attributeName === "style"
            ) {
              shouldOverride = true;
            }
            if (mutation.type === "childList") {
              shouldOverride = true;
            }
          });
          if (shouldOverride) {
            setTimeout(overrideCardStyles, 0);
          }
        });

        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["style"],
        });

        // Also run periodically to catch any missed updates
        const intervalId = setInterval(overrideCardStyles, 500);

        return () => {
          observer.disconnect();
          clearInterval(intervalId);
        };
      }
    };

    // Initial check
    const cleanup = checkAndOverride();

    // Watch for dark mode class changes
    const darkModeObserver = new MutationObserver(() => {
      checkAndOverride();
    });

    darkModeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      darkModeObserver.disconnect();
      if (cleanup) cleanup();
    };
  }, []);
  const showConfirm = (
    value: ChangeListDataContainer,
    rowData?: ChangeListDataContainer
  ) => {
    // Default confirmation message
    let contentMessage = t("confirmChange");
    const changes = [];
    // Dynamic messages based on different conditions
    if (value.oprCD !== rowData?.oprCD) {
      changes.push(t("changeOprID"));
    }
    if (value.bookingNo !== rowData?.bookingNo) {
      changes.push(t("changeBooking"));
    }
    if (value.isoSztp !== rowData?.isoSztp) {
      changes.push(t("changeSize"));
    }
    if (value.note !== rowData?.note) {
      changes.push(t("changeNote"));
    }
    if (changes.length > 0) {
      contentMessage = contentMessage = `
      ${changes.join("<br />")}
    `;
    }
    confirm({
      title: t("wantToChange"),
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
          <section style={{ marginBottom: "12px" }}>
            {/* <div className="filter-container"> */}
            <Row gutter={[12, 16]}>
              <Form.Item required={false} name="id" hidden>
                <CInputLabel label="*****" />
              </Form.Item>
              <Col span={8}>
                <Form.Item
                  required={false}
                  name="cntrNo"
                  style={{ marginBottom: 12 }}
                >
                  <CInputLabel
                    onPressEnter={(e) => {
                      if (e.key === "Enter") {
                        form.submit();
                        setIsSubmitting(false);
                      }
                    }}
                    label={t("containerNo")}
                  />
                </Form.Item>
                {/* <Pagination defaultCurrent={1} total={2} /> */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Button
                    type="text"
                    icon={
                      <BiSkipNext style={{ transform: "rotate(180deg)" }} />
                    }
                    disabled={currentIndex <= 0}
                    onClick={() => {
                      setCurrentIndex(0);
                      fetchCntr(cntrNo, 0);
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
                      <FaCaretRight style={{ transform: "rotate(180deg)" }} />
                    }
                    disabled={currentIndex <= 0}
                    onClick={() => {
                      if (currentIndex > 0) {
                        setCurrentIndex(currentIndex - 1);
                        fetchCntr(cntrNo, currentIndex - 1);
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
                        fetchCntr(cntrNo, currentIndex + 1);
                      }
                    }}
                    style={{
                      color: currentIndex < maxIndex ? "#1890ff" : "#d9d9d9",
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
                      fetchCntr(cntrNo, maxIndex);
                    }}
                    style={{
                      color: currentIndex < maxIndex ? "#1890ff" : "#d9d9d9",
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
              <Col span={8}>
                <div
                  style={{
                    height: "36px",
                    display: "flex",
                    alignItems: "center",
                    marginBottom: "12px",
                  }}
                >
                  <Form.Item name="changeData" style={{ margin: 0 }}>
                    <div
                      style={{
                        padding: "8px 12px",
                        backgroundColor: "#f8fafc",
                        borderRadius: 8,
                        border: "1px solid #e5e7eb",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                        transition: "all 0.3s ease",
                      }}
                    >
                      <CcheckBox
                        className="checkboxText"
                        checked={isChecked}
                        onChange={handleCheckboxChange}
                      >
                        {t("changeContainerNum")}
                      </CcheckBox>
                    </div>
                  </Form.Item>
                </div>

                <Form.Item
                  required={false}
                  id="containerNo"
                  name="cntrNo"
                  style={{ margin: 0 }}
                >
                  <CInputLabel
                    disabled={!isChecked}
                    label={t("cntrNo")}
                    style={{ height: 36, borderRadius: 6 }}
                  />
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
                  <Form.Item
                    name="hasCompared"
                    valuePropName="checked"
                    style={{ margin: 0 }}
                  >
                    <div
                      style={{
                        padding: "6px 10px",
                        backgroundColor: "#f0f9ff",
                        borderRadius: 6,
                        border: "1px solid #bae6fd",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                        transition: "all 0.3s ease",
                      }}
                    >
                      <CcheckBox className="checkboxText">
                        {t("contrast")}
                      </CcheckBox>
                    </div>
                  </Form.Item>
                  <Form.Item
                    name="stuffCHK"
                    valuePropName="checked"
                    style={{ margin: 0 }}
                  >
                    <div
                      style={{
                        padding: "6px 10px",
                        backgroundColor: "#f0f9ff",
                        borderRadius: 6,
                        border: "1px solid #bae6fd",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                        transition: "all 0.3s ease",
                      }}
                    >
                      <CcheckBox className="checkboxText">
                        {t("stuff")}
                      </CcheckBox>
                    </div>
                  </Form.Item>
                  <Form.Item
                    name="unStuffCHK"
                    valuePropName="checked"
                    style={{ margin: 0 }}
                  >
                    <div
                      style={{
                        padding: "6px 10px",
                        backgroundColor: "#f0f9ff",
                        borderRadius: 6,
                        border: "1px solid #bae6fd",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                        transition: "all 0.3s ease",
                      }}
                    >
                      <CcheckBox className="checkboxText">
                        {t("unStuff")}
                      </CcheckBox>
                    </div>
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
                  <Form.Item
                    name="isCancelLKH"
                    valuePropName="checked"
                    style={{ margin: 0 }}
                  >
                    <div
                      style={{
                        padding: "6px 10px",
                        backgroundColor: "#f0f9ff",
                        borderRadius: 6,
                        border: "1px solid #bae6fd",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                        transition: "all 0.3s ease",
                      }}
                    >
                      <CcheckBox className="checkboxText">
                        {t("back")}
                      </CcheckBox>
                    </div>
                  </Form.Item>
                  <Form.Item
                    name="bTraLai"
                    valuePropName="checked"
                    style={{ margin: 0 }}
                  >
                    <div
                      style={{
                        padding: "6px 10px",
                        backgroundColor: "#f0f9ff",
                        borderRadius: 6,
                        border: "1px solid #bae6fd",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                        transition: "all 0.3s ease",
                      }}
                    >
                      <CcheckBox className="checkboxText">
                        {t("cancel")}
                      </CcheckBox>
                    </div>
                  </Form.Item>

                  <div></div>
                  <div></div>
                </div>
              </Col>
            </Row>
          </section>

          <section>
            <Row gutter={[12, 16]}>
              <Col className="px-3" span={16}>
                <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
                  <Col span={4}>
                    <Form.Item
                      required={false}
                      name="shipCD"
                      style={{ margin: 0 }}
                    >
                      <CInputLabel
                        label={t("shipName")}
                        disabled
                        style={{ height: 36, borderRadius: 6 }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={4}>
                    <Form.Item
                      required={false}
                      name="shipYear"
                      style={{ margin: 0 }}
                    >
                      <CInputLabel
                        label={t("shipYear")}
                        disabled
                        style={{ height: 36, borderRadius: 6 }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={4}>
                    <Form.Item
                      required={false}
                      name="shipVoy"
                      style={{ margin: 0 }}
                    >
                      <CInputLabel
                        label={t("shipVoy")}
                        disabled
                        style={{ height: 36, borderRadius: 6 }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item
                      required={false}
                      name="imVoy"
                      style={{ margin: 0 }}
                    >
                      <CInputLabel
                        label={t("imVoy")}
                        disabled
                        style={{ height: 36, borderRadius: 6 }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item
                      required={false}
                      name="exVoy"
                      style={{ margin: 0 }}
                    >
                      <CInputLabel
                        label={t("exVoy")}
                        disabled
                        style={{ height: 36, borderRadius: 6 }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
            </Row>
          </section>

          <section>
            <Row
              gutter={[12, 16]}
              style={{ flexWrap: "nowrap", overflowX: "auto" }}
            >
              {/* section left 1 */}
              <Col className="px-3" span={8} style={{ minWidth: "400px" }}>
                <Card
                  title={
                    <Typography.Title
                      level={5}
                      style={{
                        margin: 0,
                        color: "#1f2937",
                        fontSize: "16px",
                        fontWeight: 600,
                      }}
                    >
                      Chi tiết Container
                    </Typography.Title>
                  }
                  style={{
                    borderRadius: 8,
                    border: "1px solid #e5e7eb",
                    height: "100%",
                    background:
                      "linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)",
                  }}
                  bodyStyle={{ padding: "12px 16px" }}
                  headStyle={{
                    borderBottom: "1px solid #e5e7eb",
                    background:
                      "linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%)",
                    borderRadius: "16px 16px 0 0",
                  }}
                >
                  <Row gutter={[12, 12]}>
                    {/* First row */}
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item
                        required={false}
                        name="cntrClassCD"
                        style={{ margin: 0 }}
                      >
                        <CntrClassSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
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
                        style={{ margin: 0 }}
                      >
                        <CStateModeSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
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
                        style={{ margin: 0 }}
                      >
                        <CFESelect
                          className="full-empty-select"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("fullEmpty")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="localSztp"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          onChange={(value) => {
                            setlocalSZTPValueChange(value.target.value);
                          }}
                          label={t("size")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="isoSztp"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          disabled
                          label={t("size")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item
                        required={false}
                        name="oprCD"
                        style={{ margin: 0 }}
                      >
                        <CoperatorSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("operator")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        id="weight"
                        name="dMethodCD"
                        style={{ margin: 0 }}
                      >
                        <DeliveryMethodSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("deliveryMethod")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        id="weight"
                        name="cjModeCD"
                        style={{ margin: 0 }}
                      >
                        <CSolutionSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("solution")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="portCD"
                        style={{ margin: 0 }}
                      >
                        <CPortSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("loadingPort")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="pod"
                        style={{ margin: 0 }}
                      >
                        <CPodSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("dischargePort")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="fpol"
                        style={{ margin: 0 }}
                      >
                        <CportFpodSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("destinationPort")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="isLocal"
                        style={{ margin: 0 }}
                      >
                        <Cselect
                          label={t("domesticOrForeign")}
                          style={{ height: 36, borderRadius: 6 }}
                          options={[
                            { value: null, label: "*" },
                            { value: "L", label: t("domestic") },
                            { value: "F", label: t("foreign") },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        //
                        required={false}
                        name="cargoTypeCD"
                        style={{ margin: 0 }}
                      >
                        <CcargoTypeSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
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
                        style={{ margin: 0 }}
                      >
                        <CoperatorSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          isOwner
                          label={t("cargoOwner")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="sealNo"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("seal")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="sealNo1"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("seal1")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="sealNo2"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("seal2")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        //
                        required={false}
                        name="transistCD"
                        style={{ margin: 0 }}
                      >
                        <CTransferPortSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("transitMode")}
                        />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="dateIn"
                        style={{ margin: 0 }}
                      >
                        <CdatePicker
                          format="YYYY-MM-DD HH:mm:ss"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("enteredYardDate")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="dateOut"
                        style={{ margin: 0 }}
                      >
                        <CdatePicker
                          format="YYYY-MM-DD HH:mm:ss"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("exitedYardDate")}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Card>
              </Col>

              <Col className="px-3" span={8} style={{ minWidth: "400px" }}>
                <Card
                  title={
                    <Typography.Title
                      level={5}
                      style={{
                        margin: 0,
                        color: "#1f2937",
                        fontSize: "16px",
                        fontWeight: 600,
                      }}
                    >
                      Vị trí Bãi
                    </Typography.Title>
                  }
                  style={{
                    borderRadius: 8,
                    border: "1px solid #e5e7eb",
                    height: "100%",
                    background:
                      "linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)",
                  }}
                  bodyStyle={{ padding: "12px 16px" }}
                  headStyle={{
                    borderBottom: "1px solid #e5e7eb",
                    background:
                      "linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%)",
                    borderRadius: "16px 16px 0 0",
                  }}
                >
                  <Row gutter={[12, 12]}>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="cBlock"
                        style={{ margin: 0 }}
                      >
                        <CblockSelect
                          onChange={(value) => {
                            console.log(value);
                            setBlockValueChange(value);
                          }}
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label="Block"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="cBay"
                        style={{ margin: 0 }}
                      >
                        <BayWithBlockSelect
                          block={blockValueChange}
                          localSztp={localSZTPValueChange}
                          label="Bay"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="cRow"
                        style={{ margin: 0 }}
                      >
                        <RowByBlockSelect
                          block={blockValueChange}
                          label="Row"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="cTier"
                        style={{ margin: 0 }}
                      >
                        <CBayRowTierSelect
                          blockProp={blockValueChange}
                          type="tier"
                          label="Tier"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        //
                        required={false}
                        name="cArea"
                        style={{ margin: 0 }}
                      >
                        <CareaSelect
                          style={{
                            height: "36px",
                            display: "flex",
                            alignItems: "center",
                            borderRadius: 6,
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
                        style={{ margin: 0 }}
                      >
                        <div
                          style={{
                            padding: "6px 10px",
                            backgroundColor: "#f0f9ff",
                            borderRadius: 6,
                            border: "1px solid #bae6fd",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                            transition: "all 0.3s ease",
                          }}
                        >
                          <CcheckBox className="checkboxText">VGM</CcheckBox>
                        </div>
                      </Form.Item>
                    </Col>

                    <Col span={20}>
                      <Form.Item
                        required={false}
                        name="cmdWeight"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label="GW"
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="class"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("class")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="unno"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("unNo")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="oogTop"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("oogTop")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="oogLeft"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("oogLeft")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="oogRight"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("oogRight")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="oogBack"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("oogBack")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="oogFront"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("oogFront")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="cjModeOutCD"
                        style={{ margin: 0 }}
                      >
                        <CPhuongAnRaSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("outboundSolution")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="dMethodOutCD"
                        style={{ margin: 0 }}
                      >
                        <DeliveryMethodSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("outboundMethod")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="vent"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("ventilation")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="ventUnit"
                        style={{ margin: 0 }}
                      >
                        <Cselect
                          label={t("ventilationUnit")}
                          style={{ height: 36, borderRadius: 6 }}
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
                      <Form.Item
                        required={false}
                        name="issueDate"
                        style={{ margin: 0 }}
                      >
                        <CdatePicker
                          format="YYYY-MM-DD HH:mm:ss"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("orderDate")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="expDate"
                        style={{ margin: 0 }}
                      >
                        <CdatePicker
                          format="YYYY-MM-DD HH:mm:ss"
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("expirationDate")}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Card>
              </Col>

              <Col className="px-3" span={8} style={{ minWidth: "400px" }}>
                <Card
                  title={
                    <Typography.Title
                      level={5}
                      style={{
                        margin: 0,
                        color: "#1f2937",
                        fontSize: "16px",
                        fontWeight: 600,
                      }}
                    >
                      Thông tin Bổ sung
                    </Typography.Title>
                  }
                  style={{
                    borderRadius: 8,
                    border: "1px solid #e5e7eb",
                    height: "100%",
                    background:
                      "linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)",
                  }}
                  bodyStyle={{ padding: "12px 16px" }}
                  headStyle={{
                    borderBottom: "1px solid #e5e7eb",
                    background:
                      "linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%)",
                    borderRadius: "16px 16px 0 0",
                  }}
                >
                  <Row gutter={[12, 12]}>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="ssOderNo"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("deliveryReceivingOrder")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="eirNo"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("serviceOrder")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="cTLHQ"
                        style={{ margin: 0 }}
                      >
                        <TLHQSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("liquidationCustomDutiy")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="temperature"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("temperature")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="bookingNo"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("bookingNumber")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="blNo"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("billOfLading")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="cXBay"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label="Bay"
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="cXRow"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label="Row"
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        required={false}
                        name="cXTier"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label="Tier"
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        name="contCondition"
                        style={{ margin: 0 }}
                      >
                        <LoadConditionSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("shellStatus")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        required={false}
                        id="weight"
                        name="weight"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("manufactureYear")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="terminalCD"
                        style={{ margin: 0 }}
                      >
                        <TeminalCodeSelect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
                          }}
                          label={t("terminalCode")}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="dgCD"
                        style={{ margin: 0 }}
                      >
                        <CInputLabel
                          label={t("dangerousCode")}
                          style={{ height: 36, borderRadius: 6 }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item
                        required={false}
                        name="shipmentMode"
                        style={{ margin: 0 }}
                      >
                        <Cselect
                          style={{
                            width: "100%",
                            height: 36,
                            borderRadius: 6,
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
                      <Form.Item
                        required={false}
                        name="note"
                        style={{ margin: 0 }}
                      >
                        <TextArea placeholder={t("manufactureYear")} />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <div className="antd-form__save">
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "flex-end",
                          }}
                        >
                          <Button
                            type="primary"
                            size="large"
                            icon={<SaveOutlined />}
                            onClick={() => {
                              form
                                .validateFields()
                                .then((values) => {
                                  setCurrentFormValues(values);
                                  setIsConfirmModalVisible(true);
                                })
                                .catch((errorInfo) => {
                                  console.error(
                                    "Validation failed:",
                                    errorInfo
                                  );
                                });
                            }}
                            style={{
                              borderRadius: 8,
                              height: 48,
                              minWidth: 140,
                              fontSize: 16,
                              fontWeight: 600,
                              boxShadow: "0 4px 12px rgba(24, 144, 255, 0.3)",
                              transition: "all 0.3s ease",
                            }}
                          >
                            {t("save")}
                          </Button>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>
          </section>

          <Modal
            open={isConfirmModalVisible}
            title={
              <Typography.Title
                level={4}
                style={{ margin: 0, color: "#1f2937" }}
              >
                {t("confirm")}
              </Typography.Title>
            }
            onCancel={() => setIsConfirmModalVisible(false)}
            onOk={() => {
              form.submit();
              setIsConfirmModalVisible(false);
              setIsSubmitting(true);
              handleSubmit(currentFormValues);
            }}
            okText={t("confirm")}
            cancelText={t("cancel")}
            centered
            okButtonProps={{
              style: {
                borderRadius: 6,
                height: 40,
                fontWeight: 600,
                boxShadow: "0 2px 8px rgba(24, 144, 255, 0.3)",
              },
            }}
            cancelButtonProps={{
              style: {
                borderRadius: 6,
                height: 40,
              },
            }}
            style={{ borderRadius: 12 }}
          >
            <Typography.Text style={{ fontSize: 16, color: "#4b5563" }}>
              {t("confirmSave")}
            </Typography.Text>
          </Modal>
        </Form>
      }
    />
  );
};

export default ContainerDataChange;
