/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useState } from "react";
import "./index.scss";
import { useTranslations } from "next-intl";
import { Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { getCargoTypeTableNew, getLocalSZPT, getOperatorDropdown, getSizeDropdown } from "@/services/selectTableApi";
import Cselect from "@/components/basicUI/Cselect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CdatePicker from "@/components/basicUI/CdatePicker";
import InputCont from "@/components/chooseContainerBooking";
import CInputNumberLabel from "@/components/basicUI/CInputNumberLabel";
import InputShip from "@/components/chooseShip";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";
import CTextAreaLabel from "@/components/basicUI/CTextArea";
import Cbutton from "@/components/basicUI/Cbutton";
import { showError, showSuccess } from "@/hooks/useNotification";
import { toInteger } from "lodash";
import { createAssignBooking } from "@/services/billing/apti";
import type { CreateAssignBooking, ContainerItem } from "@/model/billing/booking";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

export default function AssignBooking() {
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
  const [cont, setCont] = useState<ContainerItem[]>([]);
  const [selectedOpr, setSelectedOpr] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedISOSize, setSelectedISOSize] = useState("");
  const [selectedQty, setSelectedQty] = useState(1);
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

  const fetchSizeFilter = useCallback(
    async (
      oprCD: any,
    ) => {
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

  const fetchISOSizeFilter = useCallback(
    async (
      oprCD: any,
      localSztp: any,
    ) => {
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

        setSelectedISOSize(resSize.data.data[0].isoSztp || "");
        console.log("isoSztp", resSize.data.data[0].isoSztp);

      } catch (error) {
        console.error("Error fetching filter data:", error);
      }
    }, []);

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
      fetchISOSizeFilter(fieldOprValue, fieldLocalSizeValue)
    }
  }, [fieldOprValue, fetchSizeFilter, fieldLocalSizeValue, fetchISOSizeFilter]);

  const handleSelectCont = (selectedCont: ContainerItem[] | any) => {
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
          cntrDetailId: String(selectedCont.id ?? selectedCont.cntrDetailId ?? ""),
          assignedCont: String(selectedCont.assignedCont ?? ""),
        },
      ];
    }

    // set CSV for form display and structured array
    form.setFieldsValue({
      cntrNo: arr.map((i) => i.assignedCont).join(","),
      bookingContainers: arr,
    });

    setCont(arr);
  };

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue(selectedShip);
    setSelectedShip(selectedShip)
  };

  // convert a form value (dayjs/date/string) -> Date | undefined
  const toDateIfPossible = (value: any): Date | undefined => {
    if (value === null || value === undefined || value === "") return undefined;
    // dayjs object
    if (typeof value?.toDate === "function") {
      try {
        const d = value.toDate();
        if (d instanceof Date && !isNaN(d.getTime())) return d;
      } catch { }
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

      // normalize cont -> ContainerItem[]
      const cntrDetail: ContainerItem[] = cont.map((c) => ({
        cntrDetailId: String(c.cntrDetailId ?? 0),
        assignedCont: String(c.assignedCont ?? ""),
      }));

      // Convert dates to Date objects (API expects Date)
      const bookingDate = toDateIfPossible(values.bookingDate) ?? new Date();
      const expDate = toDateIfPossible(values.expDate) ?? new Date();

      // determine isoSztp (try to use explicit field, otherwise selectedSize)
      const isoSztpValue: string | undefined = selectedISOSize ?? undefined;
      const localSztpValue: string | undefined = selectedSize ?? undefined;

      // Build payload exactly matching project CreateBooking interface (dates are Date)
      const payload: CreateAssignBooking = {
        bookingContainers: cntrDetail,
        isAssignCntr: true,
        bookingDate: bookingDate,
        expDate: expDate,
        bookingNo: String(values.bookingNo ?? ""),
        bookAmount: Number(values.bookAmount ?? 0),
        oprCode: String(selectedOpr ?? ""),
        isoSztp: isoSztpValue ?? "",   
        localSztp: localSztpValue ?? "",
        note: values.note ?? "",
        pol: values.pol ?? "",
        pod: values.pod ?? "",
        fpod: values.fpod ?? "",
        // cargoType: String(selectedCargoType ?? null),
      };

      if (selectedShip) {
        if (selectedShip.vessel?.shipName) payload.shipName = selectedShip.vessel.shipName;
        if (selectedShip.shipCD) payload.shipCode = selectedShip.shipCD;
        if (selectedShip.shipYear) payload.shipYear = selectedShip.shipYear;
        if (selectedShip.shipVoy) payload.shipVoy = selectedShip.shipVoy;
      }

      if (values.cargoType) {
        payload.cargoType = String(values.cargoType);
      }

      // Runtime validation (user-friendly messages)
      if (!payload.bookingNo) {
        throw new Error(t("bookingNoRequired") || "BookingNo is required");
      }
      if (!payload.oprCode) {
        throw new Error(t("oprCodeRequired") || "Operator is required");
      }
      if (!payload.localSztp) {
        // interface requires both; require at least localSztp or isoSztp filled properly
        throw new Error(t("localSztpRequired") || "Local/ISO size is required");
      }
      if (!payload.bookAmount || payload.bookAmount < 1) {
        throw new Error(t("bookAmountMin") || "bookAmount must be >= 1");
      }
      if (!payload.bookingContainers || payload.bookingContainers.length === 0) {
        throw new Error(t("cntrNoRequired") || "At least one container must be selected");
      }

      // Strip undefined (not strictly necessary here since payload has all keys)
      const cleanPayload = stripUndefined(payload) as CreateAssignBooking;

      await createAssignBooking(cleanPayload);

      showSuccess(t("saveSuccess") || "Lưu booking thành công");

      // reset UI
      form.resetFields();
      setCont([]);
      form.setFieldsValue({
        bookingDate: dayjs(),
        bookAmount: 1,
      });
    } catch (err: any) {
      if (err?.errorFields) {
        showError(t("pleaseCheckForm") || "Vui lòng kiểm tra lại thông tin");
        setSaving(false);
        return;
      }
      console.error("createBooking error:", err);
      showError(t("saveFailed") || "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="assign-booking-page">
      <Form
        form={form}
        initialValues={{
          bookingDate: dayjs(),
          expDate: dayjs().endOf("day"),
          bookAmount: 1,
          bookingContainers: [],
        }}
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

          <Col span={24}>
            <Form.Item
              name="bookingNo"
              rules={[
                { required: true, message: t("bookingNoRequired") || "BookingNo bắt buộc" },
              ]}
            >
              <CInputLabel label={
                <>
                  {t("bookingNo")}
                  <span style={{ color: "red", marginLeft: "4px" }}>
                    *
                  </span>
                </>
              } />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="oprCode"
              rules={[{ required: true, message: t("oprCodeRequired") || "Operator bắt buộc" }]}
            >
              <Cselect
                showSearch
                label={
                  <>
                    {t("oprCD")}
                    <span style={{ color: "red", marginLeft: "4px" }}>
                      *
                    </span>
                  </>
                }
                options={selectOperatorOptions}
                onChange={(selectOpr) => setSelectedOpr(selectOpr)}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="localSztp"
              rules={[{ required: true, message: t("localSztpRequired") || "LocalSZTP bắt buộc" }]}
            >
              <Cselect
                showSearch
                label={
                  <>
                    {t("localSztp")}
                    <span style={{ color: "red", marginLeft: "4px" }}>
                      *
                    </span>
                  </>
                }
                options={selectSizeOptions}
                onChange={(selectSize) => {
                  setSelectedSize(selectSize);
                  // const label =
                  //   selectSizeOptions.find((opt) => opt.value === selectSize)?.label ?? selectSize;
                  // setSelectedSizeFindCont(label);
                  // console.log("Selected Size:", label);
                }}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="bookAmount"
              rules={[
                // { required: true, message: t("bookAmountRequired") || "Quantity bắt buộc" },
                {
                  validator: (_, value) => {
                    if (value === undefined || value === null || value === "") {
                      return Promise.reject(t("bookAmountRequired") || "Quantity bắt buộc");
                    }
                    const num = Number(value);
                    return num >= 1
                      ? Promise.resolve()
                      : Promise.reject(t("bookAmountMin") || "Quantity phải lớn hơn hoặc bằng 1");
                  },
                },
              ]}
            >
              <CInputNumberLabel
                label={
                  <>
                    {t("bookAmount")}
                    <span style={{ color: "red", marginLeft: "4px" }}>
                      *
                    </span>
                  </>
                }
                defaultValue={1}
                onChange={(selectQty) => setSelectedQty(toInteger(selectQty))}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="cntrNo"
              rules={[{ required: true, message: t("cntrNoRequired") || "Container number bắt buộc" }]}
            >
              <InputCont
                selectedOpr={selectedOpr}
                selectedSize={selectedSize}
                selectedQty={selectedQty}
                onSelectCont={(selectedCont: ContainerItem[]) => handleSelectCont(selectedCont)}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="shipKey">
              <InputShip onSelectShip={(selectedShip: dtoVesselSchedule) => handleSelectShip(selectedShip)} />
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
            <Form.Item
              name="cargoType"
              initialValue="MT"
            >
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
              <CTextAreaLabel label={t("note")} rows={4} onChange={(e) => console.log(e.target.value)} />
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
