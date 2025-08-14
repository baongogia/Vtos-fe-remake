/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { Button, QRCode } from "antd";
import { CheckCircleOutlined } from "@ant-design/icons";
import "./index.scss";

interface PaymentCompletePageProps {
  orderCode?: string;
  onCreateNew?: () => void;
  onPrintOrder?: () => void;
  title?: string;
  subtitle?: string;
}

const PaymentComplete: React.FC<PaymentCompletePageProps> = ({
  orderCode = "10524051362840",
  onCreateNew,
  onPrintOrder,
  title = "HOÀN THÀNH !",
  subtitle = "Giao dịch đã được thực hiện thành công!"
}) => {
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
            <QRCode
              value={orderCode}
              size={160}
              level="M"
              bordered={false}
            />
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
          
          <Button 
            type="primary" 
            size="large"
            onClick={onPrintOrder}
            className="print-btn"
          >
            IN LỆNH
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentComplete;
