/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CInputNumberLabel from "@/components/basicUI/CInputNumberLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputBarge from "@/components/chooseBarge";
import InputPayer from "@/components/choosePayer";
import { showWarning } from "@/hooks/useNotification";
import {
  ContainerData,
  dtoBookingNotAssign,
} from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { getContainerDataBooking } from "@/services/billing/api";
import { getTransshipment } from "@/services/selectTableApi";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Card, Col, Divider, Form, Modal, Radio, Row } from "antd";
import { CheckboxChangeEvent } from "antd/lib";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { IoSearchOutline } from "react-icons/io5";
import { getPayerType } from "../_utils/utils";
import ContainerGrid from "./ContainerInFo";
import { FilterProps } from "./indexProp";

// Add ref type
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  handleCreateNewOrder: () => void;
  getPayerInfo: () => { payer: PayerData | null; paymentType: string };
}

const Filter = forwardRef<FilterRef, FilterProps>(
  (
    {
      disabled = false,
      setContainerListData,
      excludedIds,
      onClearExcludedIds,
      containerListData = [],
    },
    ref
  ) => {
    const t = useTranslations("UnloadCont");
    const [form] = Form.useForm();
    const [stackingMap, setStackingMap] = useState<{ [key: string]: number }>(
      {}
    );

    const [showBargeInput, setShowBargeInput] = useState(false);
    const [isContainerModalVisible, setIsContainerModalVisible] =
      useState(false);
    const [selectedContainers, setSelectedContainers] = useState<
      ContainerData[]
    >([]);
    const [containerLoading, setContainerLoading] = useState(false);
    const [selectTransitOptions, setSelectTransitOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const [containerServices, setContainerServices] = useState<ContainerData[]>(
      []
    );
    const [isAssignCntr, setIsAssignCntr] = useState(true);
    const [maxBookAmount, setMaxBookAmount] = useState<number>(0);
    const [selectLocalSztpOptions, setSelectLocalSztpOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const [dataBookingNotAssign, setDataBookingNotAssign] = useState<
      dtoBookingNotAssign[]
    >([]);

    // Added state for payer functionality
    const [selectedPayer, setSelectedPayer] = useState<PayerData | null>(null);
    const [paymentType, setPaymentType] = useState<string>("C");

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

      // if (onPayerSelected) {
      //   onPayerSelected(payer);
      //   onPaymentTypeChanged?.(payer?.paymentType === "Thu sau" ? "C" : "M");
      // }

      // showSuccess(t("paymentObjectSelected"));
    };

    // Add a function to handle reopening the payer selection
    // const handleReopenPayerSelection = () => {
    //   setSelectedPayer(null);
    //   form.resetFields(["paymentObject", "paymentObjectName", "address"]);
    // };

    const handleSelectBarge = (barge: any) => {
      form.setFieldsValue({
        bargeInfo: barge?.shipName
          ? `${barge?.shipName}/${barge?.shipYear}/${barge?.shipVoy}`
          : "",
        bargeCd: barge?.shipCD,
        bargeYear: barge?.shipYear,
        bargeTrip: barge?.shipVoy,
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

    useEffect(() => {
      setContainerListData([]);
      // Clear excludedIds khi chuyển đổi isAssignCntr
      onClearExcludedIds?.();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAssignCntr]); // setContainerListData and onClearExcludedIds come from props

    const handleBargeCheckboxChange = (e: CheckboxChangeEvent) => {
      const checked = e.target.checked;
      setShowBargeInput(checked);
      if (!checked) {
        // Reset barge data when uncheck
        form.setFieldsValue({
          bargeInfo: "",
          bargeCd: "",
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
      const bookingNumber = form.getFieldValue("bookingNumber");
      if (!bookingNumber?.trim()) {
        return;
      }
      fetchDataBooking(bookingNumber, "booking");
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

    // Hàm xử lý khi bookAmount thay đổi
    const handleBookAmountChange = (value: string | number | null) => {
      if (value === null || value === undefined) return;

      const currentBookAmount =
        typeof value === "string" ? parseInt(value) : value;
      if (isNaN(currentBookAmount)) return;

      if (
        !isAssignCntr &&
        dataBookingNotAssign &&
        dataBookingNotAssign.length > 0
      ) {
        const selectedLocalSztp = form.getFieldValue("localSztp");

        // Lọc container theo localSztp đã chọn
        const availableContainers = dataBookingNotAssign.filter(
          (item: any) =>
            !selectedLocalSztp || item.localSztp === selectedLocalSztp
        );

        if (availableContainers.length > 0) {
          const dataAddList = {
            //tạo ngẩu nhiên id để tránh trùng lặp
            id: `${availableContainers[0]?.bookingNo}_${
              availableContainers[0]?.localSztp
            }_${Date.now()}`,
            cntrNo: "*",
            bookingNo: availableContainers[0]?.bookingNo || "",
            cntrClass: "2",
            oprCd: availableContainers[0]?.oprCd || "",
            localSztp: availableContainers[0]?.localSztp || "",
            isoSztp: availableContainers[0]?.isoSztp || "",
            status: "E",
            sealNo: "",
            isLocal: "L",
            cmdWeight: availableContainers[0]?.localSztp.startsWith("2")
              ? "2.3"
              : "4",
            cargoTypeCD: "MT",
            note: "",
            cTlhq: "0",
          };

          setContainerListData((prev) => {
            // Lọc ra các container hiện tại không phải là dataAddList (có cntrNo khác "*")
            const existingContainers = prev.filter(
              (item) => item.cntrNo !== "*"
            );

            // Tạo danh sách dataAddList mới
            const newDataAddList = [];
            for (let i = 0; i < currentBookAmount; i++) {
              newDataAddList.push({
                ...dataAddList,
                unitKey: `${dataAddList.bookingNo}_${
                  dataAddList.localSztp
                }_${Date.now()}_${i}`,
              });
            }

            // Kết hợp container hiện tại với dataAddList mới
            return [...existingContainers, ...newDataAddList];
          });
        }
      }
    };

    // Hàm xử lý khi localSztp thay đổi
    const handleLocalSztpChange = (value: string) => {
      // Reset book amount và container list khi thay đổi localSztp
      form.setFieldsValue({ bookAmount: 0 });
      setContainerListData([]);

      // Lọc dataBookingNotAssign theo localSztp và set maxBookAmount
      if (dataBookingNotAssign) {
        const filteredContainers = dataBookingNotAssign.filter(
          (item: any) => item.localSztp === value
        );
        const maxAmount =
          filteredContainers[0].bookAmount -
          filteredContainers[0].stackingAmount;
        setMaxBookAmount(maxAmount);

        const containerIdsToRemove = dataBookingNotAssign.map(
          (item: any) => item.id
        );
        setContainerListData((prev) =>
          prev.filter((item) => !containerIdsToRemove.includes(item.id))
        );
      }
    };

    // Expose form methods through ref
    useImperativeHandle(ref, () => ({
      submitForm: () => {
        form.submit();
      },
      getFormValues: () => {
        const formValues = form.getFieldsValue();
        return {
          ...formValues,
          stackingMap,
          paymentType: paymentType,
          selectedPayer: selectedPayer,
          // Add additional payer information for easier access
          payerType: getPayerType(selectedPayer),
          taxCode: selectedPayer?.vatCode || "",
        };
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
        setIsAssignCntr(true);
        setMaxBookAmount(0);
        setSelectLocalSztpOptions([]);
        setDataBookingNotAssign([]);
        setContainerListData([]); // Clear container list khi reset
        onClearExcludedIds?.(); // Clear excludedIds khi reset
        // Reset payer selection state
        setSelectedPayer(null);
        setPaymentType("");
      },
      handleCreateNewOrder,
      getPayerInfo: () => ({
        payer: selectedPayer,
        paymentType: paymentType,
      }),
    }));
    const fetchDataBooking = async (bookingOrContNO: string, type: string) => {
      // Validate input parameter
      if (!bookingOrContNO || typeof bookingOrContNO !== "string") {
        console.error(
          "Invalid input parameter for fetchDataBooking:",
          bookingOrContNO
        );
        return;
      }

      // Fetch container data using the new function
      try {
        const searchFilter: any = [];
        if (type === "booking") {
          searchFilter.push({
            key: "bookingNo",
            type: FilterOperationType.EqString,
            value: bookingOrContNO.trim(),
          });
        }
        if (type === "container") {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.Eq,
            value: bookingOrContNO.trim(),
          });
        }
        const res = await getContainerDataBooking(searchFilter);
        const dataMain = res.data.data[0];
        const dataBookingNotAssign = res.data.data;
        const stackingMap: { [key: string]: number } = {};
        dataBookingNotAssign.forEach((item: any) => {
          stackingMap[item.localSztp] = item.stackingAmount || 0;
        });
        console.log("stackingMap", stackingMap);

        setStackingMap(stackingMap);

        if (!dataMain) {
          showWarning("Không tìm thấy thông tin, vui lòng kiểm tra lại!");
          return;
        }

        // Kiểm tra terHoldCHK
        if (dataMain.bookAmount - dataMain.stackingAmount == 0) {
          setContainerServices([]);
          showWarning(`Booking này đã hết số lượng đặt chỗ!`);
          return;
        }
        const now = new Date().toISOString();

        const checkData = dataMain.expDate < now ? false : true;
        if (!checkData) {
          showWarning("Số booking đã hết hạn, vui lòng kiểm tra lại!");
          setContainerServices([]);
          return;
        }

        if (dataMain.bookStatus === "C") {
          showWarning("Booking đã bị hủy, vui lòng kiểm tra lại!");
          setContainerServices([]);
          return;
        }
        console.log("dataMain", dataMain);

        if (
          type === "container" &&
          dataMain.cntrDetail &&
          Array.isArray(dataMain.cntrDetail)
        ) {
          setContainerListData((prev) => {
            const containerToAdd = dataMain.cntrDetail[0];
            console.log("containerToAdd", containerToAdd);
            console.log("prev", prev);

            // Kiểm tra nếu container đã tồn tại trong danh sách (dùng cntrDetailId)
            if (
              prev.some(
                (item: any) => item.cntrDetailId === containerToAdd.cntrDetailId
              )
            ) {
              return prev;
            }

            console.log("containerToAdd after checks OKIKOK");

            // Thêm vào đầu danh sách để dễ thấy, trạng thái check sẽ được xử lý ở useEffect dưới
            return [{ ...containerToAdd, checked: true }, ...prev];
          });
        }
        // Lấy item đầu tiên để check isAssignCntr
        const isAssignCntr = dataMain.isAssignCntr;
        if (isAssignCntr) {
          setIsAssignCntr(true);
          if (type !== "container") {
            setIsContainerModalVisible(true);
          }
        } else {
          setIsAssignCntr(false);
          setDataBookingNotAssign(dataBookingNotAssign);
          form.setFieldsValue({ localSztp: [], bookAmount: 0, oprCd: "" });
          // Khi !isAssignCntr, lấy thông tin từ item đầu tiên
          if (dataBookingNotAssign) {
            // Set oprCd vào form
            form.setFieldsValue({ oprCd: dataMain.oprCd });
            // Tạo mảng selectLocalSztpOptions từ cntrDetail
            if (dataBookingNotAssign && Array.isArray(dataBookingNotAssign)) {
              const uniqueLocalSztp = Array.from(
                new Set(dataBookingNotAssign.map((item: any) => item.localSztp))
              ).map((localSztp) => ({
                label: localSztp as string,
                value: localSztp as string,
              }));
              setSelectLocalSztpOptions(uniqueLocalSztp);
            }
          }
          return;
        }

        // Nếu có nhiều hơn 1 booking trong response, cộng dồn mảng cntrDetail
        if (res.data.data.length > 1) {
          const allCntrDetail = res.data.data.reduce(
            (acc: any[], curr: any) => {
              if (curr.cntrDetail && Array.isArray(curr.cntrDetail)) {
                return [...acc, ...curr.cntrDetail];
              }
              return acc;
            },
            []
          );
          setContainerServices(allCntrDetail);
        } else if (dataMain.cntrDetail) {
          if (dataMain.cntrDetail.length === 0) {
            showWarning("Không tìm thấy thông tin container trong booking!");
            setContainerServices([]);
            return;
          }
          setContainerServices(dataMain.cntrDetail);
        }
      } catch (error: any) {
        showWarning(`${error.response?.data?.message || error.message}`);
        console.error("Error fetching container data:", error);
      }
    };

    const handleAddContainer = async () => {
      const cntrNo = form.getFieldValue("containerNumber");
      if (!cntrNo?.trim()) {
        return;
      }
      await fetchDataBooking(cntrNo, "container");
    };

    const handleBookingEnter = async () => {
      const bookingNumber = form.getFieldValue("bookingNumber");
      if (!bookingNumber?.trim()) {
        return;
      }
      await fetchDataBooking(bookingNumber, "booking");
    };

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
            cutoffTime: dayjs().endOf("day"),
            freeTimeForContainer: dayjs().add(3, "day").endOf("day"),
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
                  {isAssignCntr && (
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
                  )}
                  {!isAssignCntr && (
                    <>
                      <Col span={12}>
                        <Form.Item name="oprCd">
                          <CInputLabel label="OPR/SzType" disabled />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item name="localSztp">
                          <Cselect
                            showSearch
                            label="Kích cỡ nội bộ"
                            options={selectLocalSztpOptions}
                            onChange={handleLocalSztpChange}
                          />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          name="bookAmount"
                          rules={[
                            {
                              required: true,
                              message: "Số lượng container là bắt buộc",
                            },
                            {
                              type: "number",
                              min: 0,
                              max: maxBookAmount,
                              message: `Số lượng container phải từ 0 đến ${maxBookAmount}`,
                            },
                          ]}
                        >
                          <CInputNumberLabel
                            label={
                              <>
                                {"Số lượng đăng ký"}
                                <span
                                  style={{ color: "red", marginLeft: "4px" }}
                                >
                                  *
                                </span>
                              </>
                            }
                            defaultValue={0}
                            disabled={maxBookAmount === 0 || disabled}
                            min={0}
                            max={maxBookAmount}
                            onChange={handleBookAmountChange}
                          />
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#666",
                              marginTop: "4px",
                              fontStyle: "italic",
                            }}
                          >
                            Số lượng tối đa: {maxBookAmount}
                          </div>
                        </Form.Item>
                      </Col>
                    </>
                  )}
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
                        disabled
                        format="DD/MM/YYYY HH:mm:ss"
                        disabledDate={(current) =>
                          current && current < dayjs().endOf("day")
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
                  <Col span={24}>
                    <Form.Item name="transshipment">
                      <Cselect
                        showSearch
                        label={t("transshipment")}
                        options={selectTransitOptions}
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
              <Col span={12}>
                <Form.Item name="bargeCd" style={{ display: "none" }}>
                  <input type="hidden" />
                </Form.Item>
                <Form.Item name="bargeYear" style={{ display: "none" }}>
                  <input type="hidden" />
                </Form.Item>
                <Form.Item name="bargeTrip" style={{ display: "none" }}>
                  <input type="hidden" />
                </Form.Item>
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
            services={containerServices}
            currentContainerList={containerListData}
          />
        </Modal>
      </>
    );
  }
);

Filter.displayName = "Filter";
export default Filter;
