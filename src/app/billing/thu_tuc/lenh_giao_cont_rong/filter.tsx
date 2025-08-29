/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputBarge from "@/components/chooseBarge";
import { showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { getContainerDataBooking } from "@/services/billing/apti";
import { getTransshipment } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Card, Col, Divider, Form, Modal, Row } from "antd";
import { CheckboxChangeEvent } from "antd/lib";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { IoSearchOutline } from "react-icons/io5";
import ContainerGrid from "./ContainerInFo";
import { FilterProps } from "./indexProp";

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  handleCreateNewOrder: () => void;
}

const Filter = forwardRef<FilterRef, FilterProps>(
  ({ disabled = false, setContainerListData, excludedIds }, ref) => {
    const [refreshKey, setRefreshKey] = useState(0);
    const t = useTranslations("UnloadCont");
    const [form] = Form.useForm();
    const [showBargeInput, setShowBargeInput] = useState(false);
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
    const fetchFiter = async () => {
      try {
        const searchFilter: any = [];
        const resTRransit = await getTransshipment(searchFilter);
        setSelectTransitOptions(resTRransit.data.data);
      } catch (error) {
        console.error("Error fetching filter data:", error);
      }
    };
    useEffect(() => {
      fetchFiter();
    }, []);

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

    const handleSearchContainer = () => {
      setIsContainerModalVisible(true);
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

    // Hàm này gọi khi tạo lệnh mới, hãy gọi setRefreshKey(prev => prev + 1)
    const handleCreateNewOrder = () => {
      setRefreshKey((prev) => prev + 1);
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
      resetForm: () => {
        form.resetFields();
        setShowBargeInput(false);
        setSelectedContainers([]);
        setContainerItems(undefined);
      },
      handleCreateNewOrder,
    }));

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
        const res = await getContainerDataBooking(searchFilter);
        const dataMain = res.data.data[0];
        console.log("dataMain.cntrDetail", dataMain);

        if (!dataMain) {
          showWarning(
            `Số container [${cntrNo.trim()}] không đủ điều kiện làm lệnh!`
          );
          return;
        }
        if (dataMain && Array.isArray(dataMain.cntrDetail)) {
          // kiểm tra nếu tất cả các dataMain điều có terHoldCHK = 1 thì return
          const allChecked =
            dataMain.cntrDetail.length > 0 &&
            dataMain.cntrDetail.every((item: any) => item.terHoldCHK === true);
          if (allChecked) {
            showWarning(
              `Số container [${cntrNo.trim()}] đang bị giữ tại Cảng!`
            );
            return;
          }
          if (dataMain.bookAmount - dataMain.stackingAmount == 0) {
            showWarning(`Booking này đã hết số lượng đặt chỗ!`);
            return;
          }
        }
        if (
          dataMain &&
          Array.isArray(dataMain.cntrDetail) &&
          dataMain.cntrDetail.length > 0
        ) {
          setContainerItems(dataMain.cntrDetail[0]);
        } else {
          showWarning(`Không tìm thấy thông tin container phù hợp!`);
        }
      } catch (error: any) {
        showWarning(`${error.response?.data?.message || error.message}`);
        console.error("Error fetching container data:", error);
      }
    };
    const handleBookingEnter = () => {
      const bookingNumber = form.getFieldValue("bookingNumber");
      if (bookingNumber?.trim()) {
        setIsContainerModalVisible(true);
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

    return (
      <>
        <Form
          form={form}
          layout="vertical"
          className="order-form"
          disabled={disabled}
          initialValues={{
            orderDate: dayjs(),
            returnDeadline: dayjs(),
            cutoffTime: dayjs().startOf("day"),
            freeTimeForContainer: dayjs().add(3, "day").startOf("day"),
          }}
        >
          <Card
            className="order-info-card"
            title={t("titleGIAOContEmpty")}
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
                    <Form.Item name="deliveryOrder">
                      <CInputLabel label={t("deliveryOrder")} />
                    </Form.Item>
                  </Col>
                  <>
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
                  </>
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
                    <Form.Item name="email">
                      <CInputLabel label={t("email")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="note">
                      <CInputLabel label={t("note")} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item name="transshipment">
                      <Cselect
                        showSearch
                        label={t("transshipment")}
                        options={selectTransitOptions}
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
                      Phương thức vận chuyển
                    </Divider>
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
                </Row>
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
