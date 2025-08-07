/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import { showError, showWarning, showSuccess, showInfo } from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import { AddCreditLenhHaContHang } from "@/services/so/api";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  FileTextOutlined,
  HomeOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Card, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import "./style.scss";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";

interface FilterProps {
  selectedShipKey: string;
  setSelectedShipKey: (key: string) => void;
}

export default function Filter({ selectedShipKey, setSelectedShipKey }: FilterProps) {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UnloadCont");
  
  const methodOptions = [
    { value: "HA_BAI_XUAT_TAU", label: t("methodOptions.unloadYard") },
    { value: "HA_TRUC_TIEP", label: t("methodOptions.directUnload") },
    { value: "HA_BAI_KHAC", label: t("methodOptions.otherYard") },
  ];

  const paymentMethodOptions = [
    { value: "THU_NGAY", label: t("paymentMethodOptions.collectImmediately") },
    { value: "TRA_SAU", label: t("paymentMethodOptions.payLater") },
  ];

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
    setSelectedShipKey(selectedShip.shipKey);
  };

  return (
    <Card className="order-info-card" title={t("orderInfo")}>
      <Form form={form} layout="vertical" className="order-form">
        {/* Row 1 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6} lg={6}>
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
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="shipKey" required>
              <InputShip
                style={{ width: "100%", height: 36 }}
                onSelectShip={handleSelectShip}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="attachService" valuePropName="checked">
              <CcheckBox>{t("attachService")}</CcheckBox>
            </Form.Item>
          </Col>
        </Row>

        {/* Row 2 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="method">
              <Cselect
                options={methodOptions}
                label={t("method")}
                defaultValue="HA_BAI_XUAT_TAU"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="shipper" required>
              <CInputLabel label={t("shipper")} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={12} lg={12}>
            <div className="representative-section">
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={8} md={8} lg={8}>
                  <Form.Item name="idPhone">
                    <CInputLabel label={t("idPhone")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8} md={8} lg={8}>
                  <Form.Item name="representativeName">
                    <CInputLabel label={t("representativeName")} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8} md={8} lg={8}>
                  <Form.Item name="email">
                    <CInputLabel label={t("email")} />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>

        {/* Row 3 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={12} lg={12}>
            <Form.Item name="note">
              <CInputLabel label={t("note")} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={12} lg={12}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6} lg={6}>
                <Form.Item name="barge" valuePropName="checked">
                  <CcheckBox>{t("barge")}</CcheckBox>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={18} lg={18}>
                <Form.Item name="codeYearVoyage">
                  <CInputLabel
                    suffix={<SearchOutlined />}
                    label={t("codeYearVoyage")}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Row 4 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="paymentObject">
              <div style={{ position: "relative" }}>
                <CInputLabel label={t("paymentObject")} />
                <SearchOutlined
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#999",
                    cursor: "pointer",
                  }}
                />
              </div>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <div className="info-text-container">
              <FileTextOutlined style={{ color: "#1890ff" }} />
              <span>{t("paymentObjectName")}</span>
            </div>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Form.Item name="paymentMethod" required>
              <Cselect
                options={paymentMethodOptions}
                defaultValue="THU_NGAY"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <div className="info-text-container">
              <HomeOutlined style={{ color: "#1890ff" }} />
              <span>{t("address")}</span>
            </div>
          </Col>
        </Row>
      </Form>
    </Card>
  );
}
