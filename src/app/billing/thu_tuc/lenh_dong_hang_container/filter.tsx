/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import InputPayer from "@/components/choosePayer";
import { showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { getContainerData } from "@/services/billing/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Card, Col, Divider, Form, Modal, Radio, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { IoSearchOutline } from "react-icons/io5";
import { getPayerType } from "../_utils/utils";
import ContainerGrid from "./ContainerInFo";
import { FilterProps, FilterRef } from "./indexProp";
import Cselect from "@/components/basicUI/Cselect";
import { getDeliveryMethod, getModeTable } from "@/services/selectTableApi";
import InputShip from "@/components/chooseShip";

const Filter = forwardRef<FilterRef, FilterProps>(
  (
    {
      setSelectedShipKey,
      disabled = false,
      setContainerListData,
      excludedIds,
      onAddToExcludedIds,
    },
    ref
  ) => {
    const mes = useTranslations("HandleNotion");
    const t = useTranslations("UnloadCont");
    const [form] = Form.useForm();
    const [isExportContainer, setIsExportContainer] = useState(false);
    const [isContainerModalVisible, setIsContainerModalVisible] =
      useState(false);
    const [selectedContainers, setSelectedContainers] = useState<
      ContainerData[]
    >([]);
    const [containerLoading, setContainerLoading] = useState(false);
    const [containerItems, setContainerItems] = useState<ContainerData>();

    const [selectedPayer, setSelectedPayer] = useState<PayerData | null>(null);
    const [paymentType, setPaymentType] = useState<string>("C");
    const [selectDeliveryModeOptions, setSelectDeliveryModeOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const handleSelectShip = (selectedShip: any) => {
      form.setFieldsValue({ shipKey: selectedShip.shipKey });
      setSelectedShipKey(selectedShip.shipKey);
    };

    const [selectDeliveryMethodOptions, setSelectDeliveryMethodOptions] =
      useState<{ label: string; value: string }[]>([]);
    const fetchFiter = async () => {
      try {
        const searchFilter: any = [];
        const deliveryMode = await getModeTable(searchFilter);
        const deliveryMethod = await getDeliveryMethod(searchFilter);
        const deliveryModeOp = deliveryMode.data.data.map((item: any) => ({
          label: `${item.cjModeCD}:${item.cjModeName} `,
          value: item.cjModeCD,
        }));
        const deliveryMethodOp = deliveryMethod.data.data.map((item: any) => ({
          label: item.dMethodName,
          value: item.dMethodCD,
        }));
        setSelectDeliveryModeOptions(deliveryModeOp);
        setSelectDeliveryMethodOptions(deliveryMethodOp);
      } catch (error) {
        console.error("Error fetching filter data:", error);
      }
    };
    useEffect(() => {
      fetchFiter();
    }, []);
    const handleSelectPayer = (payer: PayerData) => {
      form.setFieldsValue({
        paymentObject: payer?.cusCD,
        paymentObjectName: payer?.cusName,
        paymentType: payer?.paymentType === "Thu sau" ? "C" : "M",
        address: payer?.address,
      });
      console.log("Selected payer:", payer);

      setPaymentType(payer?.paymentType === "Thu sau" ? "C" : "M");
      setSelectedPayer(payer);
    };

    const handleSearchContainer = () => {
      setIsContainerModalVisible(true);
    };

    const handleBookingEnter = () => {
      const bookingNumber = form.getFieldValue("bookingNumber");
      if (bookingNumber?.trim()) {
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
    const [refreshKey, setRefreshKey] = useState(0);
    const handleCreateNewOrder = () => {
      setRefreshKey((prev) => prev + 1);
    };
    useImperativeHandle(ref, () => ({
      submitForm: () => {
        form.submit();
      },
      getFormValues: () => {
        const formValues = form.getFieldsValue();
        return {
          ...formValues,
          paymentType: paymentType,
          selectedPayer: selectedPayer,
          payerType: getPayerType(selectedPayer),
          taxCode: selectedPayer?.vatCode || "",
          isExportContainer: isExportContainer,
        };
      },
      resetForm: () => {
        form.resetFields();
        form.setFieldsValue({ bookingNumber: "" });
        setSelectedShipKey("");
        setIsExportContainer(false);
        setSelectedContainers([]);
        setContainerItems(undefined);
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
      handleCreateNewOrder,
      getPayerInfo: () => ({
        payer: selectedPayer,
        paymentType: paymentType,
      }),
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
        if (res.data.data.length === 0) {
          showWarning(
            `Số container [${cntrNo.trim()}] không đủ điều kiện làm lệnh!`
          );
          return;
        }
        if (res.data.data) {
          //kiểm tra nếu tất cả các res.data.data điều có terHoldCHK = 1 thì return
          const allChecked = res.data.data.every(
            (item: any) => item.terHoldCHK === true
          );
          if (allChecked) {
            showWarning(
              `Số container [${cntrNo.trim()}] đang bị giữ tại Cảng!`
            );
            return;
          }
          // Nếu container chưa thanh lý hải quan (cTLHQ != '1') và không phải container nội địa (IsLocal != 'L'):
          const notClearedContainers = res.data.data.filter(
            (item: any) => item.cTLHQ !== "1" && item.isLocal !== "L"
          );
          if (notClearedContainers.length > 0) {
            showWarning(
              `Số container [${cntrNo.trim()}] chưa thanh lý hải quan!`
            );
            //mở modal comfirm
            Modal.confirm({
              title: "Xác nhận",
              content: `Container ${cntrNo.trim()} chưa thanh lý hải quan. Bạn có muốn tiếp tục?`,
              okText: "Tiếp tục",
              cancelText: "Hủy",
              onOk() {
                setContainerItems(res.data.data?.[0]);
                form.setFieldsValue({
                  bookingNumber: res.data.data?.[0].blNo,
                  cargoOwner: res.data.data?.[0].shipperName,
                });
                return Promise.resolve();
              },
              onCancel() {
                form.setFieldsValue({ containerNumber: "" });
              },
            });
          }
        }
        setContainerItems(res.data.data?.[0]);
        form.setFieldsValue({
          bookingNumber: res.data.data?.[0].blNo,
          cargoOwner: res.data.data?.[0].shipperName,
        });
      } catch (error: any) {
        showWarning(error.response?.data?.message || "Lỗi khi tìm container");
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
        // Thêm ID vào excludedIds để không cho chọn lại trong ContainerInFo
        if (
          onAddToExcludedIds &&
          containerItems.id &&
          !excludedIds?.includes(containerItems.id)
        ) {
          onAddToExcludedIds([containerItems.id]);
        }
      }
    }, [containerItems, setContainerListData, onAddToExcludedIds, excludedIds]);

    return (
      <>
        <Form
          form={form}
          layout="vertical"
          className="order-form"
          onFinish={handleFormSubmit}
          disabled={disabled}
          initialValues={{
            orderDate: dayjs(),
            returnDeadline: dayjs(),
            cutoffTime: dayjs().endOf("day"),
            freeTimeForContainer: dayjs().add(3, "day").endOf("day"),
          }}
        >
          <Card
            className="order-info-card"
            title={t("titleDongContEmpty")}
            headStyle={{
              background:
                "linear-gradient(to right, rgb(13, 71, 161), rgb(30, 136, 229))",
              textAlign: "center",
              textTransform: "uppercase",
              fontSize: "16px",
              fontWeight: "bold",
              color: "white", // White text for better contrast
              padding: "12px",
            }}
            bodyStyle={{
              padding: "24px 5px !important",
            }}
          >
            {/* Layout */}
            <Row gutter={16} className="order-form-row">
              {/* Col 1 */}
              <Col span={24}>
                {/* Col 2 */}
                <Row gutter={6}>
                  <Col span={24}>
                    <Form.Item
                      name="shipKey"
                      rules={[
                        {
                          required: true,
                          message: mes("warning.selectShipFirst"),
                        },
                      ]}
                    >
                      <InputShip
                        style={{ width: "100%", height: 36 }}
                        onSelectShip={handleSelectShip}
                        disabled={disabled}
                      />
                    </Form.Item>
                  </Col>

                  <Col span={12}>
                    <Form.Item name="bookingNumber">
                      <CInputLabel
                        onPressEnter={handleBookingEnter}
                        label={
                          <>
                            {t("bookingNumber")}
                            <span style={{ color: "red", marginLeft: "4px" }}>
                              *
                            </span>
                          </>
                        }
                      />
                    </Form.Item>
                  </Col>

                  <Col span={12}>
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
                </Row>
              </Col>
              <Col span={24}>
                <Row gutter={6}>
                  <Col span={12}>
                    <Form.Item name="orderDate">
                      <CdatePicker
                        disabled
                        allowClear
                        label={<>{t("orderDate")}</>}
                        style={{ width: "100%", height: 36 }}
                        showTime
                        format="DD/MM/YYYY HH:mm:ss"
                        disabledDate={(current) =>
                          current && current < dayjs().startOf("day")
                        }
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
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
                        showTime
                        format="DD/MM/YYYY HH:mm:ss"
                        disabledDate={(current) =>
                          current && current < dayjs().startOf("day")
                        }
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              <Col span={24}>
                <Divider
                  style={{
                    color: "orange",
                    fontWeight: "bold",
                    borderColor: "orange",
                  }}
                >
                  Phương án
                </Divider>
              </Col>
              <Col span={12}>
                <Form.Item name="deliveryMode">
                  <Cselect
                    showSearch
                    label={t("deliveryMode")}
                    options={selectDeliveryModeOptions}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="deliveryMethod">
                  <Cselect
                    showSearch
                    label={t("deliveryMethod")}
                    options={selectDeliveryMethodOptions}
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Divider
                  style={{
                    color: "orange",
                    fontWeight: "bold",
                    borderColor: "orange",
                  }}
                >
                  Thông tin chủ hàng
                </Divider>
              </Col>
              <Col span={24}>
                {/* Col 3 */}
                <Row gutter={6}>
                  <Col span={12}>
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
                  <Col span={12}>
                    <Form.Item name="idNumber">
                      <CInputLabel label={t("idNumber")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="representativeName">
                      <CInputLabel label={t("representativeName")} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="email"
                      rules={[{ type: "email", message: t("emailInvalid") }]}
                    >
                      <CInputLabel label={t("email")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="note">
                      <CInputLabel label={t("note")} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              <Col span={24}>
                <Divider
                  style={{
                    color: "orange",
                    fontWeight: "bold",
                    borderColor: "orange",
                  }}
                >
                  Đối tượng thanh toán
                </Divider>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="paymentObject"
                  rules={[
                    {
                      required: true,
                      message: t("paymentObjectRequired"),
                    },
                  ]}
                >
                  <InputPayer
                    onSelectPayer={handleSelectPayer}
                    value={
                      selectedPayer
                        ? (selectedPayer as PayerData).cusCD || ""
                        : ""
                    }
                    disabled={disabled}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="paymentType">
                  <Radio.Group
                    options={[
                      { value: "C", label: "Thu sau" },
                      { value: "M", label: "Thu ngay" },
                    ]}
                    onChange={(e) => {
                      setPaymentType(e.target.value);
                    }}
                    defaultValue="C"
                    value={paymentType}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                {selectedPayer && (
                  <div className="info-grid">
                    {/* <div className="info-item">
                      <span className="label">{t("taxCode")}:</span>
                      <span className="value">{selectedPayer?.vatCode}</span>
                    </div> */}

                    <div className="info-item-full">
                      <span className="label">{t("customer")}:</span>
                      <span className="value">{selectedPayer?.cusName}</span>
                    </div>

                    <div className="info-item-full">
                      <span className="label">{t("address")}:</span>
                      <span className="value">{selectedPayer?.address}</span>
                    </div>
                  </div>
                )}
              </Col>
            </Row>
          </Card>
        </Form>

        <Modal
          title={t("selectContainer")}
          open={isContainerModalVisible}
          onCancel={handleContainerModalClose}
          onOk={handleContainerModalOk}
          width={900}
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
            bookingNumber={form.getFieldValue("bookingNumber")}
            isVisible={isContainerModalVisible}
            onSelectRows={handleContainerSelection}
            onLoadingChange={handleContainerLoadingChange}
            containerItems={containerItems} // truyền containerItems vào
            refreshKey={refreshKey}
          />
        </Modal>
      </>
    );
  }
);

Filter.displayName = "Filter";
export default Filter;
