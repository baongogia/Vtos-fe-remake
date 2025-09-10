/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useState } from "react";
import "./index.scss";
import { useTranslations } from "next-intl";
import { Button, Col, Form, Radio, Row } from "antd";
import dayjs from "dayjs";
import CRangePicker from "@/components/basicUI/CrangePicker";
import {
  getCargoTypeTableNew,
  getOperatorDropdown,
  getSizeDropdown,
} from "@/services/selectTableApi";
import Cselect from "@/components/basicUI/Cselect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputShip from "@/components/chooseShip";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

interface FormValues {
  filterDateRange?: [dayjs.Dayjs, dayjs.Dayjs];
  bookingNo?: string;
  oprCD?: string;
  shipName?: string;
  localSztp?: string;
  pol?: string;
  pod?: string;
  fpod?: string;
  isAssignCntr?: boolean;
  cusName?: string;
  cargoType?: string;
}

interface FilterProps {
  setFilterAction: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedFromDate: React.Dispatch<React.SetStateAction<string>>;
  setSelectedToDate: React.Dispatch<React.SetStateAction<string>>;
  setSelectedBookingNo: React.Dispatch<React.SetStateAction<string>>;
  setSelectedOprCd: React.Dispatch<React.SetStateAction<string>>;
  setSelectedShipKey: React.Dispatch<React.SetStateAction<string>>;
  setSelectedLocalSztp: React.Dispatch<React.SetStateAction<string>>;
  setSelectedPol: React.Dispatch<React.SetStateAction<string>>;
  setSelectedPod: React.Dispatch<React.SetStateAction<string>>;
  setSelectedFpod: React.Dispatch<React.SetStateAction<string>>;
  setSelectedBookingType: React.Dispatch<
    React.SetStateAction<boolean | undefined>
  >;
  setSelectedCusName?: React.Dispatch<React.SetStateAction<string>>; // optional
  setSelectedCargoType?: React.Dispatch<React.SetStateAction<string>>; // optional
}

export default function FilterBooking(props: FilterProps) {
  const {
    setFilterAction,
    setSelectedFromDate,
    setSelectedToDate,
    setSelectedBookingNo,
    setSelectedOprCd,
    setSelectedShipKey,
    setSelectedLocalSztp,
    setSelectedPol,
    setSelectedPod,
    setSelectedFpod,
    setSelectedBookingType,
    setSelectedCusName,
    setSelectedCargoType,
  } = props;

  const t = useTranslations("BookingRegistration");
  const [filterForm] = Form.useForm();
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(
    dayjs().startOf("day")
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().endOf("day")
  );
  const [selectOperatorOptions, setSelectOperatorOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectSizeOptions, setSelectSizeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectCargoTypeOptions, setSelectCargoTypeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectedShipName, setSelectedShipName] = useState<string>("");
  const selectedOpr = Form.useWatch("oprCD", filterForm);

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
          type: FilterOperationType.IContains,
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

    filterForm.setFieldsValue({
      filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
    });
  }, [filterForm]);

  useEffect(() => {
    if (selectedOpr) {
      fetchSizeFilter(selectedOpr);
    }
  }, [selectedOpr, fetchSizeFilter]);

  const toUtcStartOfDay = (d: dayjs.Dayjs) =>
    new Date(Date.UTC(d.year(), d.month(), d.date(), 0, 0, 0, 0)).toISOString();
  const toUtcEndOfDay = (d: dayjs.Dayjs) =>
    new Date(
      Date.UTC(d.year(), d.month(), d.date(), 23, 59, 59, 999)
    ).toISOString();

  const onFinish = (values: FormValues) => {
    const fromDate = startDate ? toUtcStartOfDay(startDate) : "";
    const toDate = endDate ? toUtcEndOfDay(endDate) : "";

    setSelectedFromDate(fromDate);
    setSelectedToDate(toDate);
    setSelectedBookingNo(values.bookingNo || "");
    setSelectedOprCd(values.oprCD || "");
    setSelectedShipKey(selectedShipName || "");
    setSelectedLocalSztp(values.localSztp || "");
    setSelectedPol(values.pol || "");
    setSelectedPod(values.pod || "");
    setSelectedFpod(values.fpod || "");
    setSelectedBookingType(values.isAssignCntr);
    if (setSelectedCusName) setSelectedCusName(values.cusName || "");
    if (setSelectedCargoType) setSelectedCargoType(values.cargoType || "");
    setFilterAction(true);
    console.log("selectSizeOptions", selectSizeOptions);
  };

  const handleSelectShip = (selectedShip: any) => {
    filterForm.setFieldsValue({ shipName: (selectedShip as any).shipName });
    setSelectedShipName(selectedShip.vessel.shipName);
  };

  return (
    <div className="filter-form">
      <Form
        form={filterForm}
        onFinish={onFinish}
        initialValues={{
          filterDateRange: [dayjs().startOf("day"), dayjs().endOf("day")],
          // isAssignCntr: true,
        }}
      >
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Form.Item name="filterDateRange" style={{ width: "100%" }}>
              <CRangePicker
                label={[t("fromDate"), t("toDate")]}
                placeholder={["", ""]}
                style={{ width: "100%", height: "36px" }}
                format={"DD/MM/YYYY HH:mm:ss"}
                value={startDate && endDate ? [startDate, endDate] : null}
                onChange={(dates) => {
                  if (dates && dates[0] && dates[1]) {
                    setStartDate(dates[0]);
                    setEndDate(dates[1]);
                  } else {
                    setStartDate(null);
                    setEndDate(null);
                  }
                }}
              />
            </Form.Item>
          </Col>

          <Form.Item
            name="isAssignCntr"
            initialValue={undefined}
            style={{ width: "100%" }}
          >
            <Radio.Group>
              <Radio className="custom-radio" value={undefined}>
                {t("all")}
              </Radio>
              <Radio className="custom-radio" value={true}>
                {t("assign")}
              </Radio>
              <Radio
                style={{ marginBottom: 6 }}
                className="custom-radio"
                value={false}
              >
                {t("notAssign")}
              </Radio>
            </Radio.Group>
          </Form.Item>

          <Col span={24}>
            <Form.Item name="bookingNo">
              <CInputLabel label={t("bookingNo")} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="oprCD">
              <Cselect
                showSearch
                label={t("oprCD")}
                options={selectOperatorOptions}
                allowClear
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="localSztp">
              <Cselect
                showSearch
                label={t("localSztp")}
                options={selectSizeOptions}
                allowClear
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="shipName">
              <InputShip
                onSelectShip={handleSelectShip}
                style={{ width: "100% important" }}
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
            <Form.Item name="cusName">
              <CInputLabel label={t("owner")} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="cargoType">
              <Cselect
                showSearch
                label={t("cargoType")}
                options={selectCargoTypeOptions}
                allowClear
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <div className="action-button">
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
                <AiOutlineLoading3Quarters size={20} className="loading-icon" />
                {t("query")}
              </Button>
            </div>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
