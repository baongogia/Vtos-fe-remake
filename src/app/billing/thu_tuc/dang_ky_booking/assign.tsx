/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useState } from "react";
import "./index.scss";
import { useTranslations } from "next-intl";
import { Col, Form, Row, Button, Typography, Segmented, Modal } from "antd";
import { PlusOutlined, MinusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  getCargoTypeTableNew,
  getLocalSZPT,
  getOperatorDropdown,
  getSizeDropdown,
} from "@/services/selectTableApi";
import Cselect from "@/components/basicUI/Cselect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CdatePicker from "@/components/basicUI/CdatePicker";
import InputCont from "@/components/chooseContainerBooking";
import CInputNumberLabel from "@/components/basicUI/CInputNumberLabel";
import InputShip from "@/components/chooseShip";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import Cbutton from "@/components/basicUI/Cbutton";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { createAssignBooking } from "@/services/billing/apti";
import type {
  CreateAssignBooking,
  ContainerItem,
} from "@/model/billing/booking";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

interface AssignBookingProps {
  onSuccess?: () => void;
}

export default function AssignBooking({ onSuccess }: AssignBookingProps) {
  // Hàm confirm sử dụng Antd Modal.confirm, trả về Promise<boolean>
  const showAntdConfirm = (message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      Modal.confirm({
        title: "Xác nhận lưu booking",
        content: message,
        okText: "Tiếp tục lưu",
        cancelText: "Hủy",
        centered: true,
        onOk: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });
  };
  const t = useTranslations("BookingRegistration");
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [selectOperatorOptions, setSelectOperatorOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectSizeOptions, setSelectSizeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectCargoTypeOptions, setSelectCargoTypeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectedOpr, setSelectedOpr] = useState("");

  const [isAssignCntr, setIsAssignCntr] = useState<boolean>(true); // true = chỉ định, false = không chỉ định

  // State for multiple booking items with their own containers
  const [bookingItems, setBookingItems] = useState([
    {
      id: Date.now(),
      oprCode: "",
      localSztp: "",
      isoSztp: "",
      bookAmount: 1,
      containers: [] as ContainerItem[], // Add containers array for each booking item
    },
  ]);

  // const [selectedCargoType, setSelectedCargoType] = useState("");
  const fieldOprValue = Form.useWatch("oprCode", form);
  const fieldLocalSizeValue = Form.useWatch("localSztp", form);

  const [selectedShip, setSelectedShip] = useState<dtoVesselSchedule>({
    shipCD: "",
    shipVoy: "",
    shipYear: 0,
    createdBy: "",
    shipKey: "",
    oprCD: "",
    shipArrStatus: 0,
    imVoy: "",
    exVoy: "",
  });

  const fetchOperatorFilter = async () => {
    try {
      const searchFilterOperator: any = [];
      const resOpr = await getOperatorDropdown(searchFilterOperator);
      setSelectOperatorOptions(resOpr.data.data || []);
    } catch (error) {
      console.error("Error fetching filter data:", error);
    }
  };

  const fetchSizeFilter = useCallback(async (oprCD: any) => {
    try {
      const searchFilter: any = [];
      if (oprCD)
        searchFilter.push({
          key: "oprCD",
          type: FilterOperationType.Eq,
          value: oprCD,
        });
      const resSize = await getSizeDropdown(searchFilter);
      const sorted = resSize.data.data
        .slice()
        .sort((a: { label: string }, b: { label: string }) =>
          a.label.localeCompare(b.label, "vi")
        );
      setSelectSizeOptions(sorted || []);
    } catch (error) {
      console.error("Error fetching filter data:", error);
    }
  }, []);

  const fetchISOSizeFilter = useCallback(async (oprCD: any, localSztp: any) => {
    try {
      const searchFilter: any = [];
      if (oprCD)
        searchFilter.push({
          key: "oprCD",
          type: FilterOperationType.Eq,
          value: oprCD,
        });
      if (localSztp)
        searchFilter.push({
          key: "localSztp",
          type: FilterOperationType.Contains,
          value: localSztp,
        });
      const resSize = await getLocalSZPT(searchFilter);

      console.log("isoSztp", resSize.data.data[0]?.isoSztp);
      return resSize.data.data[0]?.isoSztp || "";
    } catch (error) {
      console.error("Error fetching filter data:", error);
      return "";
    }
  }, []);

  // Fetch ISO size for specific booking item
  const fetchISOSizeForItem = useCallback(
    async (itemId: number, oprCD: string, localSztp: string) => {
      if (!oprCD || !localSztp) return;

      try {
        const searchFilter: any = [];
        searchFilter.push({
          key: "oprCD",
          type: FilterOperationType.Eq,
          value: oprCD,
        });
        searchFilter.push({
          key: "localSztp",
          type: FilterOperationType.Contains,
          value: localSztp,
        });

        const resSize = await getLocalSZPT(searchFilter);
        const isoSztp = resSize.data.data[0]?.isoSztp || "";

        // Update the specific booking item with isoSztp
        setBookingItems((prevItems) =>
          prevItems.map((item) =>
            item.id === itemId ? { ...item, isoSztp } : item
          )
        );
      } catch (error) {
        console.error("Error fetching ISO size for item:", error);
      }
    },
    []
  );

  const fetchCargoTypeFilter = async () => {
    try {
      const searchFilter: any = [];
      const resOpr = await getCargoTypeTableNew(searchFilter);
      setSelectCargoTypeOptions(resOpr.data || []);
    } catch (error) {
      console.error("Error fetching filter data:", error);
    }
  };

  useEffect(() => {
    fetchOperatorFilter();
    fetchCargoTypeFilter();
  }, []);

  useEffect(() => {
    if (fieldOprValue) {
      fetchSizeFilter(fieldOprValue);
    }
    if (fieldOprValue && fieldLocalSizeValue) {
      fetchISOSizeFilter(fieldOprValue, fieldLocalSizeValue);
    }
  }, [fieldOprValue, fetchSizeFilter, fieldLocalSizeValue, fetchISOSizeFilter]);

  // Update form values when bookingItems change
  useEffect(() => {
    const formValues: any = {};
    bookingItems.forEach((item) => {
      formValues[`localSztp_${item.id}`] = item.localSztp;
      formValues[`isoSztp_${item.id}`] = item.isoSztp;
      formValues[`bookAmount_${item.id}`] = item.bookAmount;
    });
    form.setFieldsValue(formValues);
  }, [bookingItems, form]);

  const handleSelectCont = (
    selectedCont: ContainerItem[] | any,
    itemId?: number
  ) => {
    // Normalize to ContainerItem[]
    let arr: ContainerItem[] = [];
    if (Array.isArray(selectedCont)) {
      arr = selectedCont.map((c) => ({
        cntrDetailId: String(c.id ?? c.cntrDetailId ?? ""),
        assignedCont: String(c.assignedCont ?? ""),
      }));
    } else if (selectedCont && typeof selectedCont === "object") {
      arr = [
        {
          cntrDetailId: String(
            selectedCont.id ?? selectedCont.cntrDetailId ?? ""
          ),
          assignedCont: String(selectedCont.assignedCont ?? ""),
        },
      ];
    }

    if (itemId) {
      // Update specific booking item's containers
      setBookingItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, containers: arr } : item
        )
      );

      // Update the form field for this specific item
      form.setFieldsValue({
        [`cntrNo_${itemId}`]: arr.map((i) => i.assignedCont).join(","),
      });
    } else {
      // Fallback: for backward compatibility, but we don't need this anymore
      console.log("Global container selection (not used)");
    }
  };

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue(selectedShip);
    setSelectedShip(selectedShip);
  };

  // Handle booking items
  const addBookingItem = () => {
    const newItem = {
      id: Date.now(),
      oprCode: "",
      localSztp: "",
      isoSztp: "",
      bookAmount: 1,
      containers: [] as ContainerItem[], // Initialize with empty containers array
    };
    setBookingItems([...bookingItems, newItem]);
  };

  const removeBookingItem = (id: number) => {
    if (bookingItems.length > 1) {
      setBookingItems(bookingItems.filter((item) => item.id !== id));
    }
  };

  const updateBookingItem = (id: number, field: string, value: any) => {
    setBookingItems(
      bookingItems.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );

    // If localSztp changes, fetch ISO size using the common oprCode
    if (field === "localSztp" && value && selectedOpr) {
      fetchISOSizeForItem(id, selectedOpr, value);
    }

    // Trigger form validation for localSztp fields when any localSztp changes
    if (field === "localSztp") {
      setTimeout(() => {
        // Validate all localSztp fields to check for duplicates
        bookingItems.forEach((item) => {
          form.validateFields([`localSztp_${item.id}`]).catch(() => {
            // Ignore validation errors, just trigger the validation
          });
        });
      }, 100);
    }
  };

  // Validate unique localSztp combinations (since oprCode is shared)
  const validateUniqueOperatorSize = () => {
    const localSztps = bookingItems
      .map((item) => item.localSztp)
      .filter((sztp) => sztp !== "");
    const uniqueLocalSztps = new Set(localSztps);
    return uniqueLocalSztps.size === localSztps.length;
  };

  // convert a form value (dayjs/date/string) -> Date | undefined
  const toDateIfPossible = (value: any): Date | undefined => {
    if (value === null || value === undefined || value === "") return undefined;
    // dayjs object
    if (typeof value?.toDate === "function") {
      try {
        const d = value.toDate();
        if (d instanceof Date && !isNaN(d.getTime())) return d;
      } catch {}
    }
    // if it's a Date already
    if (value instanceof Date && !isNaN(value.getTime())) return value;
    // if it's string, try parse via dayjs
    const d = dayjs(value);
    if (d.isValid()) return d.toDate();
    // fallback: try Date constructor
    const d2 = new Date(value);
    if (!isNaN(d2.getTime())) return d2;
    return undefined;
  };

  const stripUndefined = <T extends Record<string, any>>(obj: T): T => {
    const out = {} as T;
    Object.keys(obj).forEach((k) => {
      const v = obj[k];
      if (v !== undefined) out[k as keyof T] = v;
    });
    return out;
  };

  const handleSaveChanges = async () => {
    try {
      setSaving(true);
      const values = await form.validateFields();

      // Validate unique localSztp combinations
      if (!validateUniqueOperatorSize()) {
        throw new Error(
          "LocalSZTP không được trùng lặp trong các booking items"
        );
      }

      // Validate that all booking items have required fields
      for (const item of bookingItems) {
        if (!item.localSztp) {
          throw new Error(
            "Vui lòng chọn LocalSZTP cho tất cả các booking items"
          );
        }
        if (!item.bookAmount || item.bookAmount < 1) {
          throw new Error(
            "Quantity phải lớn hơn hoặc bằng 1 cho tất cả các booking items"
          );
        }
      }

      // Validate that oprCode is selected
      if (!selectedOpr) {
        throw new Error("Vui lòng chọn Operator");
      }

      // Convert dates to Date objects (API expects Date)
      const bookingDate = toDateIfPossible(values.bookingDate) ?? new Date();
      const expDate = toDateIfPossible(values.expDate) ?? new Date();

      // Runtime validation (user-friendly messages)
      if (!values.bookingNo) {
        throw new Error(t("bookingNoRequired") || "BookingNo is required");
      }

      // Check if isAssignCntr is true and any booking item has empty containers
      if (isAssignCntr) {
        const hasEmptyContainers = bookingItems.some(
          (item) => !item.containers || item.containers.length === 0
        );
        if (hasEmptyContainers) {
          const confirmContinue = await showAntdConfirm(
            "Bạn chưa gán container cho một số booking. Bạn có muốn tiếp tục lưu không?"
          );
          if (!confirmContinue) {
            setSaving(false);
            return;
          }
        }
      }

      // Create payloads for each booking item
      const bookingPayloads: CreateAssignBooking[] = bookingItems.map(
        (item) => {
          let cntrDetail: ContainerItem[] = [];

          if (isAssignCntr && item.containers) {
            // Use the specific booking item's containers
            cntrDetail = item.containers.map((c) => ({
              cntrDetailId: String(c.cntrDetailId ?? 0),
              assignedCont: String(c.assignedCont ?? ""),
            }));
          }

          const payload: CreateAssignBooking = {
            bookingContainers: isAssignCntr ? cntrDetail : [],
            isAssignCntr: isAssignCntr,
            bookingDate: bookingDate,
            expDate: expDate,
            bookingNo: String(values.bookingNo ?? ""),
            bookAmount: item.bookAmount,
            oprCode: item.oprCode || selectedOpr,
            isoSztp: item.isoSztp,
            localSztp: item.localSztp,
            note: values.note ?? "",
            pol: values.pol ?? "",
            pod: values.pod ?? "",
            fpod: values.fpod ?? "",
          };

          if (selectedShip) {
            if (selectedShip.vessel?.shipName)
              payload.shipName = selectedShip.vessel.shipName;
            if (selectedShip.shipCD) payload.shipCode = selectedShip.shipCD;
            if (selectedShip.shipYear) payload.shipYear = selectedShip.shipYear;
            if (selectedShip.shipVoy) payload.shipVoy = selectedShip.shipVoy;
          }

          if (values.cargoType) {
            payload.cargoType = String(values.cargoType);
          }

          // Strip undefined
          return stripUndefined(payload) as CreateAssignBooking;
        }
      );

      // Create all bookings using Promise.all
      await Promise.all(
        bookingPayloads.map((payload) => createAssignBooking(payload))
      );

      showSuccess(
        t("saveSuccess") || `Lưu thành công ${bookingItems.length} booking(s)`
      );

      // reset UI
      form.resetFields();
      setIsAssignCntr(true);
      setSelectedOpr("");
      setSelectSizeOptions([]);
      setBookingItems([
        {
          id: Date.now(),
          oprCode: "",
          localSztp: "",
          isoSztp: "",
          bookAmount: 1,
          containers: [] as ContainerItem[], // Add containers array
        },
      ]);
      form.setFieldsValue({
        bookingDate: dayjs(),
        bookAmount: 1,
        containerType: "assign",
        oprCode: "",
      });

      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      if (err?.errorFields) {
        showError(t("pleaseCheckForm") || "Vui lòng kiểm tra lại thông tin");
        setSaving(false);
        return;
      }
      console.error("createBooking error:", err);
      showWarning(`${err.response?.data?.message || err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // Generate initial form values
  const generateInitialValues = () => {
    const values: any = {
      bookingDate: dayjs(),
      expDate: dayjs().endOf("day"),
      bookAmount: 1,
      bookingContainers: [],
      containerType: "assign",
      oprCode: "",
    };

    bookingItems.forEach((item) => {
      values[`localSztp_${item.id}`] = item.localSztp;
      values[`isoSztp_${item.id}`] = item.isoSztp;
      values[`bookAmount_${item.id}`] = item.bookAmount;
    });

    return values;
  };

  return (
    <div className="assign-booking-page">
      <Form
        form={form}
        initialValues={generateInitialValues()}
        layout="vertical"
      >
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Form.Item
              name="bookingDate"
              rules={[
                {
                  required: true,
                  message: t("bookingDateRequired") || "Ngày tạo bắt buộc",
                },
              ]}
            >
              <CdatePicker
                format="YYYY-MM-DD HH:mm:ss"
                style={{ width: "100%", height: 36 }}
                label={t("bookingDate")}
                disabled
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="expDate"
              rules={[
                {
                  required: true,
                  message: t("expDateRequired") || "Expiry date bắt buộc",
                },
              ]}
            >
              <CdatePicker
                format="YYYY-MM-DD HH:mm:ss"
                style={{ width: "100%", height: 36 }}
                label={t("expDate")}
                showTime
                disabledDate={(current) =>
                  current && current < dayjs().startOf("day")
                }
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="bookingNo"
              rules={[
                {
                  required: true,
                  message: t("bookingNoRequired") || "BookingNo bắt buộc",
                },
              ]}
            >
              <CInputLabel
                label={
                  <>
                    {t("bookingNo")}
                    <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                  </>
                }
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="oprCode"
              rules={[
                {
                  required: true,
                  message: "Operator bắt buộc",
                },
              ]}
            >
              <Cselect
                showSearch
                label={
                  <>
                    {t("oprCD")}
                    <span style={{ color: "red", marginLeft: "4px" }}>*</span>
                  </>
                }
                options={selectOperatorOptions}
                onChange={(value) => {
                  setSelectedOpr(value);
                  // Fetch size options for the selected operator
                  if (value) {
                    fetchSizeFilter(value);
                  }
                  // Clear all booking items' localSztp and isoSztp when operator changes
                  const updatedItems = bookingItems.map((item) => ({
                    ...item,
                    localSztp: "",
                    isoSztp: "",
                    containers: [] as ContainerItem[], // Clear containers when operator changes
                  }));
                  setBookingItems(updatedItems);
                }}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "5px",
                padding: "12px",
                border: "1px solid #d9d9d9",
                borderRadius: "6px",
                backgroundColor: "#fafafa",
              }}
            >
              <Typography.Title
                level={5}
                style={{ margin: 0, color: "#0078d7" }}
              >
                Chọn loại booking
              </Typography.Title>
              <Form.Item name="containerType" initialValue="assign">
                <Segmented
                  options={[
                    { label: "Chỉ định", value: "assign" },
                    { label: "Không chỉ định", value: "no-assign" },
                  ]}
                  onChange={(value) => {
                    setIsAssignCntr(value === "assign");
                    // Clear container data when switching
                    if (value === "no-assign") {
                      // Clear containers from all booking items
                      setBookingItems((prevItems) =>
                        prevItems.map((item) => ({ ...item, containers: [] }))
                      );
                      form.setFieldsValue({
                        cntrNo: "",
                        bookingContainers: [],
                      });
                    }
                  }}
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </div>
          </Col>

          {/* Booking Items Section */}
          <Col span={24}>
            <div
              style={{
                border: "1px solid #d9d9d9",
                borderRadius: "6px",
                // backgroundColor: "#fafafa",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "5px",
                  padding: "12px",
                }}
              >
                <Typography.Title
                  level={5}
                  style={{ margin: 0, color: "#0078d7" }}
                >
                  Thông tin hãng khai thác
                </Typography.Title>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={addBookingItem}
                  size="small"
                  style={{
                    backgroundColor: "#0078d7",
                    borderColor: "#0078d7",
                  }}
                ></Button>
              </div>
              {/* Dynamic Booking Items */}
              {bookingItems.map((item) => (
                <Col span={24} key={item.id}>
                  <div
                    style={{
                      // border: "1px solid #e8e8e8",
                      borderRadius: "8px",
                      marginBottom: "5px",
                      padding: "5px",
                      // backgroundColor: "#fff",
                    }}
                  >
                    <Row gutter={[16, 16]}>
                      <Col span={isAssignCntr ? 4 : 10}>
                        <Form.Item
                          name={`localSztp_${item.id}`}
                          rules={[
                            {
                              required: true,
                              message: "LocalSZTP bắt buộc",
                            },
                            {
                              validator: (_, value) => {
                                if (!value) return Promise.resolve();

                                // Check for duplicate localSztp in other booking items
                                const duplicateCount = bookingItems.filter(
                                  (bookingItem) =>
                                    bookingItem.localSztp === value &&
                                    bookingItem.id !== item.id
                                ).length;

                                if (duplicateCount > 0) {
                                  return Promise.reject(
                                    "LocalSZTP không được trùng lặp"
                                  );
                                }

                                return Promise.resolve();
                              },
                            },
                          ]}
                        >
                          <Cselect
                            showSearch
                            label={
                              <>
                                {t("localSztp")}
                                <span
                                  style={{ color: "red", marginLeft: "4px" }}
                                >
                                  *
                                </span>
                              </>
                            }
                            options={selectSizeOptions}
                            onChange={(value) =>
                              updateBookingItem(item.id, "localSztp", value)
                            }
                          />
                        </Form.Item>
                      </Col>

                      <Col span={isAssignCntr ? 4 : 9}>
                        <Form.Item name={`isoSztp_${item.id}`}>
                          <CInputLabel
                            label="ISO Size"
                            value={item.isoSztp}
                            disabled
                            style={{ backgroundColor: "#f5f5f5" }}
                          />
                        </Form.Item>
                      </Col>

                      <Col span={4}>
                        <Form.Item
                          name={`bookAmount_${item.id}`}
                          rules={[
                            {
                              validator: (_, value) => {
                                if (
                                  value === undefined ||
                                  value === null ||
                                  value === ""
                                ) {
                                  return Promise.reject("Quantity bắt buộc");
                                }
                                const num = Number(value);
                                return num >= 1
                                  ? Promise.resolve()
                                  : Promise.reject(
                                      "Quantity phải lớn hơn hoặc bằng 1"
                                    );
                              },
                            },
                          ]}
                        >
                          <CInputNumberLabel
                            label={
                              <>
                                {t("bookAmount")}
                                <span
                                  style={{ color: "red", marginLeft: "4px" }}
                                >
                                  *
                                </span>
                              </>
                            }
                            defaultValue={1}
                            onChange={(value) =>
                              updateBookingItem(item.id, "bookAmount", value)
                            }
                          />
                        </Form.Item>
                      </Col>
                      {isAssignCntr && (
                        <Col span={10}>
                          <Form.Item name={`cntrNo_${item.id}`}>
                            <InputCont
                              selectedOpr={selectedOpr} // Use global selectedOpr
                              selectedSize={item.localSztp}
                              selectedQty={item.bookAmount}
                              onSelectCont={(selectedCont: ContainerItem[]) =>
                                handleSelectCont(selectedCont, item.id)
                              }
                              disabled={!item.localSztp} // Disable if localSztp not selected
                              key={`${item.id}_${item.localSztp}_${item.bookAmount}`} // Force re-render when item changes
                              initialContainers={item.containers} // Pass current containers
                            />
                          </Form.Item>
                        </Col>
                      )}
                      <Col span={2}>
                        <Button
                          type="text"
                          disabled={bookingItems.length === 1}
                          danger
                          icon={<MinusOutlined />}
                          onClick={() => removeBookingItem(item.id)}
                          size="small"
                          style={{ marginTop: "5px" }}
                        >
                          Xóa
                        </Button>
                      </Col>
                    </Row>
                  </div>
                </Col>
              ))}
            </div>
          </Col>

          <Col span={24}>
            <Form.Item name="shipKey">
              <InputShip
                onSelectShip={(selectedShip: dtoVesselSchedule | null) =>
                  selectedShip ? handleSelectShip(selectedShip) : undefined
                }
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item name="pol">
              <CInputLabel label={t("pol")} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="pod">
              <CInputLabel label={t("pod")} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="fpod">
              <CInputLabel label={t("fpod")} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="owner"
              // rules={[{ required: true, message: t("ownerRequired") || "Owner bắt buộc" }]}
            >
              <CInputLabel label={t("owner")} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="cargoType" initialValue="MT">
              <Cselect
                showSearch
                label={t("cargoType")}
                options={selectCargoTypeOptions}
                // onChange={(selectType) => setSelectedCargoType(selectType)}
                allowClear
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="note">
              <CTextAreaLabel
                label={t("note")}
                rows={4}
                onChange={(e) => console.log(e.target.value)}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <div className="action-button">
              <Cbutton
                onClick={handleSaveChanges}
                disabled={saving}
                style={{
                  border: "1px solid #106754",
                  backgroundColor: "#ffffff",
                  color: "#106754",
                }}
              >
                {saving ? t("saving") || "Đang lưu..." : t("saveBooking")}
              </Cbutton>
            </div>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
