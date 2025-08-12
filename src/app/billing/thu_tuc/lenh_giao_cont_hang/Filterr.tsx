/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AttachedServicesGrid from "@/components/AttachedServicesGrid";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputBarge from "@/components/chooseBarge";
import InputPayer, { Payer } from "@/components/choosePayer";
import { ContainerData } from "@/model/billing/containerData";
import { getContainerData } from "@/services/billing/apti";
import { FileTextOutlined, HomeOutlined } from "@ant-design/icons";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Card, Col, Form, Modal, Row } from "antd";
import { CheckboxChangeEvent } from "antd/lib";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { IoSearchOutline } from "react-icons/io5";
import ContainerGrid from "./ContainerInFo";
import { FilterProps } from "./indexProp";
import {
  getEmptyReturnLocation,
  getTransshipment,
} from "@/services/selectTableApi";

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
}

const Filter = forwardRef<FilterRef, FilterProps>(
  ({ setContainerListData, excludedIds, onPaymentTypeChange }, ref) => {
    const t = useTranslations("UnloadCont");
    const [form] = Form.useForm();
    const [showBargeInput, setShowBargeInput] = useState(false);
    const [showEmptyReturnFields, setShowEmptyReturnFields] = useState(false);
    const [isExportContainer, setIsExportContainer] = useState(false);
    const [hasAttachedService, setHasAttachedService] = useState(false);
    const [payerName, setPayerName] = useState<string>("");
    const [payerAddress, setPayerAddress] = useState("");
    const [isContainerModalVisible, setIsContainerModalVisible] =
      useState(false);
    const [selectedContainers, setSelectedContainers] = useState<
      ContainerData[]
    >([]);
    const [containerLoading, setContainerLoading] = useState(false);
    const [containerItems, setContainerItems] = useState<ContainerData>();
    const [selectTransitOptions, setSelectTransitOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const [selectRelocationOptions, setSelectRelocationOptions] = useState<
      { label: string; value: string }[]
    >([]);

    const paymentMethodOptions = [
      {
        value: "THU_NGAY",
        label: t("paymentMethodOptions.collectImmediately"),
      },
      { value: "THU_SAU", label: t("paymentMethodOptions.payLater") },
    ];
    const fetchFiter = async () => {
      try {
        const searchFilter: any = [];
        const resRelocation = await getEmptyReturnLocation(searchFilter);
        setSelectRelocationOptions(resRelocation.data.data);
        const resTRransit = await getTransshipment(searchFilter);
        setSelectTransitOptions(resTRransit.data.data);
      } catch (error) {
        console.error("Error fetching filter data:", error);
      }
    };
    useEffect(() => {
      fetchFiter();
    }, []);

    const handleSelectPayer = (payer: Payer) => {
      form.setFieldsValue({
        paymentObject: payer?.cusCD,
        paymentObjectName: payer?.cusName,
        address: payer?.address,
      });
      setPayerName(payer?.cusName || "");
      setPayerAddress(payer?.address || "");
    };
    const handleSelectBarge = (barge: any) => {
      form.setFieldsValue({
        bargeInfo: barge?.name
          ? `${barge?.name}/${barge?.year}/${barge?.trip}`
          : "",
        bargeCode: barge?.code,
        bargeName: barge?.name,
        bargeYear: barge?.year,
        bargeTrip: barge?.trip,
      });
    };

    const handleBargeCheckboxChange = (e: CheckboxChangeEvent) => {
      const checked = e.target.checked;
      setShowBargeInput(checked);
      if (!checked) {
        // Reset barge data when uncheck
        form.setFieldsValue({
          bargeInfo: "",
          bargeCode: "",
          bargeName: "",
          bargeYear: "",
          bargeTrip: "",
        });
      }
    };

    const handleEmptyReturnCheckboxChange = (e: CheckboxChangeEvent) => {
      const checked = e.target.checked;
      setShowEmptyReturnFields(checked);
      if (!checked) {
        // Reset empty return fields when uncheck
        form.setFieldsValue({
          emptyReturnLocation: "",
          returnDeadline: "",
          emptyReturnNote: "",
        });
      }
    };

    const handleExportContainerChange = (e: CheckboxChangeEvent) => {
      const checked = e.target.checked;
      setIsExportContainer(checked);
      // Clear the opposite field when switching
      if (checked) {
        form.setFieldsValue({ billOfLading: "" });
      } else {
        form.setFieldsValue({ bookingNumber: "" });
      }
    };

    const handleAttachedServiceChange = (e: CheckboxChangeEvent) => {
      const checked = e.target.checked;
      setHasAttachedService(checked);
    };
    const displayPayerName = payerName
      ? payerName
      : `${t("paymentObjectName")}`;
    const displayPayerAddress = payerAddress?.trim()
      ? payerAddress
      : `${t("address")}`;

    const handleSearchContainer = () => {
      setIsContainerModalVisible(true);
    };

    const handleBillOfLadingEnter = () => {
      const billOfLading = form.getFieldValue("billOfLading");
      if (billOfLading?.trim()) {
        setIsContainerModalVisible(true);
      }
    };

    const handleContainerModalClose = () => {
      setIsContainerModalVisible(false);
      setSelectedContainers([]); // Reset selected containers when closing
      setContainerLoading(false); // Reset loading state when closing modal
    };

    const handleContainerModalOk = () => {
      console.log("Selected containers:", selectedContainers);
      setContainerListData(selectedContainers);
      setIsContainerModalVisible(false);
      setContainerLoading(false); // Reset loading state when closing modal
    };

    const handleContainerSelection = (containers: ContainerData[]) => {
      setSelectedContainers(containers);
      if (containers && containers.length > 0) {
        const lastItem = containers[containers.length - 1];
        if (lastItem && lastItem.shipperName) {
          form.setFieldsValue({ cargoOwner: lastItem.shipperName });
        }
      }
    };

    const handleContainerLoadingChange = (loading: boolean) => {
      setContainerLoading(loading);
    };

    // Expose form methods through ref
    useImperativeHandle(ref, () => ({
      submitForm: () => {
        form.submit();
      },
      getFormValues: () => {
        return form.getFieldsValue();
      },
      validateForm: async () => {
        try {
          await form.validateFields();
          return true;
        } catch (error: any) {
          console.log("Form validation error:", error);

          return false;
        }
      },
    }));

    // Add form submit handler
    const handleFormSubmit = (values: any) => {
      console.log("Form submitted with values:", values);
      // Handle form submission logic here
    };

    const handleAddContainer = async () => {
      try {
        const cntrNo = form.getFieldValue("containerNumber");
        if (!cntrNo?.trim()) {
          return;
        }
        const searchFilter: any = [];
        searchFilter.push({
          key: "cntrNo",
          type: FilterOperationType.Eq,
          value: cntrNo.trim(),
        });
        const res = await getContainerData(searchFilter);
        setContainerItems(res.data.data?.[0]);
        form.setFieldsValue({ billOfLading: res.data.data?.[0].blNo });
      } catch (error) {
        console.error("Error fetching container data:", error);
      }
    };

    // Khi containerItems thay đổi, tự động thêm vào selectedContainers, ContainerList và check dòng
    useEffect(() => {
      if (containerItems) {
        setSelectedContainers((prev) => {
          // Nếu đã có thì không thêm lại
          if (prev.some((item) => item.id === containerItems.id)) return prev;
          return [...prev, containerItems];
        });
        // Thêm vào ContainerList (danh sách ngoài modal) nếu chưa có
        setContainerListData((prev) => {
          if (prev.some((item) => item.id === containerItems.id)) return prev;
          return [...prev, containerItems];
        });
      }
    }, [containerItems, setContainerListData]);

    // Add handler for payment method change
    const handlePaymentMethodChange = (value: string) => {
      if (onPaymentTypeChange) {
        onPaymentTypeChange(value);
      }
    };

    return (
      <>
        <Form
          form={form}
          layout="vertical"
          className="order-form"
          onFinish={handleFormSubmit}
        >
          <Card className="order-info-card">
            {/* Layout */}
            <Row gutter={16} className="order-form-row">
              <Col span={24}>
                <Row gutter={16}>
                  <Col span={8}>
                    <Form.Item name="orderDate">
                      <CdatePicker
                        label={t("orderDate")}
                        style={{ width: "100%", height: 36 }}
                        defaultValue={dayjs("2025-08-01 11:29:12")}
                        showTime
                        format="DD/MM/YYYY HH:mm:ss"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="isExportContainer" valuePropName="checked">
                      <CcheckBox onChange={handleExportContainerChange}>
                        {t("exportContainer")}
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item
                      name="hasAttachedService"
                      valuePropName="checked"
                    >
                      <CcheckBox onChange={handleAttachedServiceChange}>
                        {t("attachedService")}
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              {/* Col 1 */}
              <Col span={8}>
                <Row>
                  <Col span={24}>
                    <Form.Item
                      name="cutoffTime"
                      rules={[
                        { required: true, message: t("cutoffTimeRequired") },
                      ]}
                    >
                      <CdatePicker
                        allowClear
                        label={
                          <>
                            {t("cutoffTime")}
                            <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span>
                          </>
                        }
                        style={{ width: "100%", height: 36 }}
                        defaultValue={dayjs("2025-08-01 11:29:12")}
                        showTime
                        format="DD/MM/YYYY HH:mm:ss"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      name="freeTimeForContainer"
                      rules={[
                        { required: true, message: t("freeTimeRequired") },
                      ]}
                    >
                      <CdatePicker
                        allowClear
                        label={
                          <>
                            {t("freeTimeForContainer")}
                            <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span>
                          </>
                        }
                        style={{ width: "100%", height: 36 }}
                        defaultValue={dayjs("2025-08-01 11:29:12")}
                        showTime
                        format="DD/MM/YYYY HH:mm:ss"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item name="isEmptyReturn" valuePropName="checked">
                      <CcheckBox onChange={handleEmptyReturnCheckboxChange}>
                        <span style={{ color: "orange", fontWeight: "bold" }}>
                          {t("emptyReturnOrder")}
                        </span>
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                  <Col span={18}>
                    <Form.Item name="emptyReturnLocation">
                      <Cselect
                        showSearch
                        label={t("emptyReturnLocation")}
                        options={selectRelocationOptions}
                      />
                    </Form.Item>
                  </Col>
                  {showEmptyReturnFields && (
                    <Col span={24}>
                      <Form.Item
                        name="returnDeadline"
                        rules={[
                          {
                            required: true,
                            message: t("returnDeadlineRequired"),
                          },
                        ]}
                      >
                        <CdatePicker
                          allowClear
                          label={
                            <>
                              {t("returnDeadline")}
                              <span style={{ color: "red", marginLeft: "4px" }}>
                                *
                              </span>
                            </>
                          }
                          style={{ width: "100%", height: 36 }}
                          defaultValue={dayjs("2025-08-01 11:29:12")}
                          showTime
                          format="DD/MM/YYYY HH:mm:ss"
                        />
                      </Form.Item>
                    </Col>
                  )}
                </Row>
              </Col>
              <Col span={8}>
                {/* Col 2 */}
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item name="deliveryOrder">
                      <CInputLabel label={t("deliveryOrder")} />
                    </Form.Item>
                  </Col>
                  {!isExportContainer && (
                    <Col span={24}>
                      <Form.Item name="billOfLading">
                        <CInputLabel
                          label={t("billOfLading")}
                          onPressEnter={handleBillOfLadingEnter}
                        />
                      </Form.Item>
                    </Col>
                  )}
                  {isExportContainer && (
                    <Col span={24}>
                      <Form.Item name="bookingNumber">
                        <CInputLabel label={t("bookingNumber")} />
                      </Form.Item>
                    </Col>
                  )}
                  <Col span={24}>
                    <Form.Item name="containerNumber">
                      <CInputLabel
                        label={t("containerNumber")}
                        placeholder={t("containerNumberPlaceholder")}
                        allowClear
                        onPressEnter={handleAddContainer}
                        suffix={
                          <IoSearchOutline
                            size={20}
                            style={{ color: "#EFB008", cursor: "pointer" }}
                            onClick={handleSearchContainer}
                          />
                        }
                      />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item name="barge" valuePropName="checked">
                      <CcheckBox onChange={handleBargeCheckboxChange}>
                        {t("barge")}
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                  <Col span={18}>
                    <Form.Item name="bargeInfo">
                      <InputBarge
                        onSelectBarge={handleSelectBarge}
                        disabled={!showBargeInput}
                      />
                    </Form.Item>
                  </Col>
                  {showEmptyReturnFields && (
                    <Col span={24}>
                      <Form.Item name="emptyReturnNote">
                        <CInputLabel label={t("emptyReturnNote")} />
                      </Form.Item>
                    </Col>
                  )}
                </Row>
              </Col>

              <Col span={8}>
                {/* Col 3 */}
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item
                      name="cargoOwner"
                      rules={[
                        { required: true, message: t("cargoOwnerRequired") },
                      ]}
                    >
                      <CInputLabel
                        label={
                          <>
                            {t("cargoOwner")}
                            <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span>
                          </>
                        }
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="idNumber">
                      <CInputLabel label={t("idNumber")} />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="representativeName">
                      <CInputLabel label={t("representativeName")} />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="email">
                      <CInputLabel label={t("email")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="note">
                      <CInputLabel label={t("note")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="transshipment">
                      <Cselect
                        showSearch
                        label={t("transshipment")}
                        options={selectTransitOptions}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="port">
                      <Cselect
                        showSearch
                        label={t("port")}
                        options={selectRelocationOptions}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              {hasAttachedService && (
                <Col span={24}>
                  <AttachedServicesGrid isVisible={hasAttachedService} />
                </Col>
              )}
            </Row>
          </Card>
          <Card
            style={{
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
              borderRadius: 8,
              marginTop: 12,
            }}
          >
            <Col span={24}>
              <Row gutter={16} className="order-form-row">
                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item
                    name="paymentObject"
                    rules={[
                      { required: true, message: t("paymentObjectRequired") },
                    ]}
                  >
                    <InputPayer
                      onSelectPayer={handleSelectPayer}
                      value={payerName}
                    />
                  </Form.Item>
                  <Form.Item name="paymentMethod" required>
                    <Cselect
                      showSearch
                      label={t("paymentMethod")}
                      options={paymentMethodOptions}
                      defaultValue="THU_NGAY"
                      onChange={handlePaymentMethodChange}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12}>
                  <Form.Item>
                    <div
                      className="info-text-container"
                      style={{
                        minHeight: 36,
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <FileTextOutlined style={{ color: "#1890ff" }} />
                      <span>{displayPayerName}</span>
                    </div>
                  </Form.Item>
                  <Form.Item>
                    <div
                      className="info-text-container"
                      style={{
                        minHeight: 36,
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <HomeOutlined style={{ color: "#1890ff" }} />
                      <span>{displayPayerAddress}</span>
                    </div>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
          </Card>
        </Form>

        <Modal
          title={t("selectContainer")}
          open={isContainerModalVisible}
          onCancel={handleContainerModalClose}
          onOk={handleContainerModalOk}
          width={1200}
          style={{ top: 20 }}
          footer={[
            <>
              <Button key="cancel" onClick={handleContainerModalClose}>
                {t("cancel")}
              </Button>
              <Button
                key="ok"
                type="primary"
                onClick={handleContainerModalOk}
                loading={containerLoading}
                disabled={containerLoading || selectedContainers.length === 0}
              >
                {t("ok")} ({selectedContainers.length} {t("containerSelected")})
              </Button>
            </>,
          ]}
        >
          <ContainerGrid
            excludedIds={excludedIds}
            soVanDon={form.getFieldValue("billOfLading")}
            isVisible={isContainerModalVisible}
            onSelectRows={handleContainerSelection}
            onLoadingChange={handleContainerLoadingChange}
            containerItems={containerItems} // truyền containerItems vào
          />
        </Modal>
      </>
    );
  }
);

Filter.displayName = "Filter";
export default Filter;
