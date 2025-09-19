/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { Button, QRCode, Dropdown, MenuProps } from "antd";
import { CheckCircleOutlined, DownOutlined } from "@ant-design/icons";
import "./index.scss";
import { printEInvoice } from "@/services/billing/api";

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
  orderCode = "",
  onCreateNew,
  onPrintSingleOrder,
  onPrintOrderList,
  onPrintReceipt,
  title = "HOÀN THÀNH !",
  subtitle = "Giao dịch đã được thực hiện thành công!",
  paymentType,
  feeCalculation,
  isPaymentCompleted,
}) => {
  const { pubType } = feeCalculation || {};

  const printPDF = (name: string, content: string) => {
    console.log("printPDF - name:", name);
    console.log("printPDF - content type:", typeof content);
    console.log("printPDF - content length:", content?.length);

    try {
      if (!content) {
        console.error("Content is empty!");
        return;
      }

      // Xử lý base64 string
      let base64Data = content;

      // Loại bỏ data URL prefix nếu có
      if (content.startsWith("data:")) {
        base64Data = content.split(",")[1];
      }

      console.log("base64Data length:", base64Data.length);

      // Chuyển base64 thành binary
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);

      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      console.log("bytes length:", bytes.length);

      // Tạo blob từ binary data
      const blob = new Blob([bytes], { type: "application/pdf" });
      console.log("blob size:", blob.size);

      if (blob.size === 0) {
        console.error("Blob is empty after processing!");
        return;
      }

      const url = URL.createObjectURL(blob);
      const newWindow = window.open(url, "_blank");

      if (newWindow) {
        newWindow.onload = () => {
          setTimeout(() => {
            newWindow.print();
          }, 1000);
        };

        // Cleanup URL sau 10 giây
        setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 10000);
      } else {
        console.log("Popup blocked, fallback to download");
        // Fallback: download file
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Error in printPDF:", error);
    }
  };

  const handlePrintInvoice = async (orderCode: string) => {
    try {
      const data = {
        sfkey: orderCode,
        number: 1,
      };
      const res = await printEInvoice(data);

      if (res && res.data) {
        if (!res.data.name) {
          console.error("Missing name in response");
          return;
        }
        if (!res.data.content) {
          console.error("Missing content in response");
          return;
        }
        printPDF(res.data.name, res.data.content);
      } else {
        console.error("Invalid response structure");
      }
    } catch (error) {
      console.log("error printEInvoice", error);
    }
  };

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
                onClick={() => handlePrintInvoice(orderCode)}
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
