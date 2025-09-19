/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { Button, QRCode, Dropdown, MenuProps } from "antd";
import { CheckCircleOutlined, DownOutlined } from "@ant-design/icons";
import "./index.scss";

interface PaymentCompletePageProps {
  orderCode?: string;
  onCreateNew?: () => void;
  onPrintSingleOrder?: () => void;
  onPrintOrderList?: () => void;
  onPrintInvoice?: () => void;
  onPrintReceipt?: () => void;
  title?: string;
  subtitle?: string;
  paymentType?: string;
  feeCalculation?: any;
  isPaymentCompleted?: boolean;
}

const PaymentComplete: React.FC<PaymentCompletePageProps> = ({
  orderCode = "10524051362840",
  onCreateNew,
  onPrintSingleOrder,
  onPrintOrderList,
  onPrintInvoice,
  onPrintReceipt,
  title = "HOÀN THÀNH !",
  subtitle = "Giao dịch đã được thực hiện thành công!",
  paymentType,
  feeCalculation,
  isPaymentCompleted,
}) => {
  const { pubType } = feeCalculation || {};
  console.log({ isPaymentCompleted });

  const printMenuItems: MenuProps["items"] = [
    {
      key: "single",
      label: "In lệnh đơn",
      onClick: onPrintSingleOrder,
    },
    {
      key: "list",
      label: "In danh sách lệnh",
      onClick: onPrintOrderList,
    },
  ];

  return (
    <div className="payment-complete-container">
      <div className="complete-content">
        <div className="complete-icon">
          <CheckCircleOutlined />
        </div>

        <h1 className="complete-title">{title}</h1>
        <p className="complete-subtitle">{subtitle}</p>

        <div className="order-code-section">
          <div className="order-code-label">Mã lệnh:</div>
          <div className="order-code-value">{orderCode}</div>
        </div>

        <div className="qr-section">
          <div className="qr-label">QR Code</div>
          <div className="qr-container">
            <QRCode value={orderCode} size={160} level="M" bordered={false} />
          </div>
        </div>

        <div className="action-buttons">
          <Button
            type="default"
            size="large"
            onClick={onCreateNew}
            className="new-order-btn"
          >
            LÀM LỆNH MỚI
          </Button>
          <Dropdown
            menu={{ items: printMenuItems }}
            placement="topCenter"
            arrow
          >
            <Button type="primary" size="large" className="print-btn-oder">
              IN LỆNH <DownOutlined />
            </Button>
          </Dropdown>
          {isPaymentCompleted ? (
            pubType === "e-inv" ? (
              <Button
                type="primary"
                size="large"
                onClick={onPrintInvoice}
                className="print-btn"
                style={{
                  display: paymentType === "C" ? "none" : "inline-flex",
                }}
              >
                IN HÓA ĐƠN
              </Button>
            ) : (
              <Button
                type="primary"
                size="large"
                onClick={onPrintReceipt}
                className="print-btn"
              >
                IN PHIẾU TÍNH CƯỚC
              </Button>
            )
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default PaymentComplete;
