/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import "./index.scss";
import { useTranslations } from "next-intl";
import { Button, Col, Form, Radio, Row } from "antd";
import dayjs from "dayjs";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { getOperatorDropdown, getSizeDropdown } from "@/services/selectTableApi";
import Cselect from "@/components/basicUI/Cselect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputShip from "@/components/chooseShip";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";

interface FormValues {
  filterDateRange?: [string, string];
  bookingNo?: string;
  oprCd?: string;
  shipKey?: string;
  pol?: string;
  pod?: string;
  fpod?: string;
  bookingType?: string;
  bookingStatus?: string[];
}

interface FilterProps {
  setSelectedFromDate: React.Dispatch<React.SetStateAction<string>>;
  setSelectedToDate: React.Dispatch<React.SetStateAction<string>>;
  setSelectedBookingNo: React.Dispatch<React.SetStateAction<string>>;
  setSelectedOprCd: React.Dispatch<React.SetStateAction<string>>;
  setSelectedShipKey: React.Dispatch<React.SetStateAction<string>>;
  setSelectedPol: React.Dispatch<React.SetStateAction<string>>;
  setSelectedPod: React.Dispatch<React.SetStateAction<string>>;
  setSelectedFpod: React.Dispatch<React.SetStateAction<string>>;
  setSelectedBookingType: React.Dispatch<React.SetStateAction<string>>;
  setSelectedBookingStatus: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function FilterBooking(props: FilterProps) {
  const {
    setSelectedFromDate,
    setSelectedToDate,
    setSelectedBookingNo,
    setSelectedOprCd,
    setSelectedShipKey,
    setSelectedPol,
    setSelectedPod,
    setSelectedFpod,
    setSelectedBookingType,
    setSelectedBookingStatus,
  } = props;

  const t = useTranslations("BookingRegistration");
  const [filterForm] = Form.useForm();

  const [selectOperatorOptions, setSelectOperatorOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectSizeOptions, setSelectSizeOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const fetchFilter = async () => {
    try {
      const searchFilter: any = [];
      const resOpr = await getOperatorDropdown(searchFilter);
      setSelectOperatorOptions(resOpr.data.data);

      const resSize = await getSizeDropdown(searchFilter);
      setSelectSizeOptions(resSize.data.data);
    } catch (error) {
      console.error("Error fetching filter data:", error);
    }
  };

  useEffect(() => {
    fetchFilter();
  }, []);

  const onFinish = (values: FormValues) => {
    const fromDate = filterForm.getFieldValue("fromDate");
    const toDate = filterForm.getFieldValue("toDate");
    setSelectedFromDate(fromDate);
    setSelectedToDate(toDate);
    setSelectedBookingNo(values.bookingNo || "");
    setSelectedOprCd(values.oprCd || "");
    setSelectedShipKey(values.shipKey || "");
    setSelectedPol(values.pol || "");
    setSelectedPod(values.pod || "");
    setSelectedFpod(values.fpod || "");
    setSelectedBookingType(values.bookingType || "");
    setSelectedBookingStatus(values.bookingStatus || []);
  };

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    filterForm.setFieldsValue(selectedShip);
  };

  return (
    <div className="filter-form">
      <Form
        form={filterForm}
        onFinish={onFinish}
        initialValues={{
          filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
        }}
      >
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Form.Item name="filterDateRange" style={{ width: "100%" }}>
              <CRangePicker
                placeholder={[t("fromDate"), t("toDate")]}
                style={{ width: "100%", height: "36px" }}
                defaultValue={[
                  dayjs().startOf("day"),
                  dayjs().endOf("day"),
                ]} // Giá trị mặc định
                onChange={(dates) => {
                  if (dates && dates[0] && dates[1]) {
                    // Lấy giá trị từ ngày và đến ngày dưới dạng ISO string
                    const fromDate = dates[0].toISOString();
                    const toDate = dates[1].toISOString();
                    filterForm.setFieldsValue({
                      fromDate,
                      toDate,
                    });
                  } else {
                    filterForm.setFieldsValue({
                      fromDate: undefined,
                      toDate: undefined,
                    });
                  }
                }}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Radio.Group>
              <Radio className="custom-radio" value="gateIn">
                {t("assign")}
              </Radio>
              <Radio
                style={{ marginBottom: 6 }}
                className="custom-radio"
                value="notAssign"
              >
                {t("notAssign")}
              </Radio>
            </Radio.Group>
          </Col>

          <Col span={24}>
            <Form.Item name="bookingNo">
              <CInputLabel label={t("bookingNo")} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="oprCode">
              <Cselect
                showSearch
                label={t("oprCd")}
                options={selectOperatorOptions}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="localSztp">
              <Cselect
                showSearch
                label={t("localSztp")}
                options={selectSizeOptions}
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
              <CInputLabel label="POL" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="pod">
              <CInputLabel label="POD" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="fpod">
              <CInputLabel label="FPOD" />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="owner"
              rules={[{ required: true, message: t("ownerRequired") || "Owner bắt buộc" }]}
            >
              <CInputLabel label={t("owner")} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="cargoType">
              <Cselect
                showSearch
                label={t("cargoType")}
                options={selectSizeOptions}
              />
            </Form.Item>
          </Col>

          <Col span={6}>
            <Form.Item>
              <Button
                className="query-btn"
                type="primary"
                style={{
                  padding: "12px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  height: "36px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                }}
                htmlType="submit"
              >
                <AiOutlineLoading3Quarters
                  size={20}
                  className="loading-icon"
                />
                {t("query")}
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
