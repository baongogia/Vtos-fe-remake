/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import "./TemporaryReceipt.scss";
import { TemporaryReceiptProps } from "./types";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";

const TemporaryReceipt = React.forwardRef<
  HTMLDivElement,
  TemporaryReceiptProps
>(({ billingData }, ref) => {
  const { userProfile } = useSelector((state: RootState) => state.auth);

  // Format date for billing receipt
  const formatDate = (day: number, month: number, year: number): string => {
    return `${day} tháng ${month} năm ${year}`;
  };

  // Default order template rendering
  return (
    <div ref={ref} className="template-order-container">
      {/* Header với logo */}
      <div className="order-header">
        <div className="company-logo">
          <img
            src="/assets/logo/logo-ceh-new.png"
            alt="CEH Logo"
            className="logo-img"
          />
        </div>
        <div className="company-info">
          <h3 className="company-title">
            CHI NHÁNH CÔNG TY CỔ PHẦN CẢNG SÀI GÒN - CẢNG TÂN THUẬN
          </h3>
          <h4 className="company-subtitle">
            SAIGON PORT JOIN STOCK COMPANY - TAN THUAN PORT
          </h4>
          <p className="address-line">
            Address: 18B Lưu Trọng Lư, Phường Tân Thuận, TP. Hồ Chí Minh, Việt
            Nam
          </p>
          <p className="contact-line">
            Telephone: (84 - 28) 38723569 - Fax: (84 - 28) 38728447 - Email:
            cms@tanthuanport.vn
          </p>
        </div>
      </div>

      {/* Title centered */}
      <div className="title-section">
        <h1 className="main-title">PHIẾU TẠM THU</h1>
        <h2 className="sub-title">
          <em>
            {formatDate(
              billingData.drDay,
              billingData.drMonth,
              billingData.drYear
            )}
          </em>
        </h2>
      </div>

      {/* Order info right corner */}
      <div className="order-info-section" style={{ marginBottom: "10px" }}>
        <div className="info-row">
          <span className="label-bold">Số:</span>{" "}
          <span style={{ color: "blue", fontSize: "15px", fontWeight: "bold" }}>
            {billingData.drNo}
          </span>
        </div>
      </div>

      {/* Main Content grid */}
      <div className="main-content">
        {/* Row 1 - Two fields, left and right aligned */}
        <div className="content-row row-two">
          <div className="field-group">
            <div className="field-line">
              <span className="label">Khách hàng:</span>{" "}
              <span className="value">{billingData.payerName}</span>
            </div>
            <div className="field-sublabel">
              <em>Customer:</em>
            </div>
          </div>
          <div className="field-group">
            <div className="field-line">
              <span className="label">Mã số thuế:</span>{" "}
              <span className="value">{billingData.taxCode}</span>
            </div>
            <div className="field-sublabel">
              <em>Tax code:</em>
            </div>
          </div>
        </div>

        <div className="content-row row-two">
          <div className="field-group">
            <div className="field-line">
              <span className="label">Địa chỉ:</span>{" "}
              <span className="value">{billingData.payerAddress}</span>
            </div>
            <div className="field-sublabel">
              <em>Address.</em>
            </div>
          </div>
          <div className="field-group"></div>
          <div className="field-group"></div>
        </div>
      </div>

      {/* Container Table */}
      <table className="billing-table">
        <thead>
          <tr>
            <th className="col-seq">
              TT
              <br />
              <em>Seq.</em>
            </th>
            <th className="col-description">
              Nội dung
              <br />
              <em>Description</em>
            </th>
            <th className="col-unit">
              ĐVT
              <br />
              <em>Unit</em>
            </th>
            <th className="col-quantity">
              Số lượng
              <br />
              <em>Quantity</em>
            </th>
            <th className="col-price">
              Đơn giá
              <br />
              <em>Price</em>
            </th>
            <th className="col-vat">
              VAT
              <br />
              <em>Vat</em>
            </th>
            <th className="col-amount">
              Thành tiền
              <br />
              <em>Amount</em>
            </th>
            <th className="col-remark">
              Ghi chú
              <br />
              <em>Remark</em>
            </th>
          </tr>
        </thead>
        <tbody>
          {billingData.rowDetail.map((item, index) => (
            <tr key={index}>
              <td>{item.stt}</td>
              <td>{item.trfDesc}</td>
              <td>{item.invUnit || ""}</td>
              <td>{item.qty || ""}</td>
              <td>
                {(parseFloat(item.unitRate) || 0).toLocaleString("en-US")}
              </td>
              <td>{(parseFloat(item.vat) || 0).toLocaleString("en-US")}</td>
              <td>{(parseFloat(item.tAmount) || 0).toLocaleString("en-US")}</td>
              <td>{item.remark || ""}</td>
            </tr>
          ))}
          {/* Total row */}
          <tr className="total-row">
            <td colSpan={5} className="total-label">
              TỔNG CỘNG
            </td>
            <td></td>
            <td className="total-amount">
              {billingData.rowDetail
                .reduce(
                  (total, item) => total + (parseFloat(item.tAmount) || 0),
                  0
                )
                .toLocaleString("en-US")}
            </td>
            <td></td>
          </tr>
        </tbody>
      </table>

      {/* Amount in words */}

      {/* Footer */}
      <div className="order-footer">
        <div className="amount-words">
          <strong>Tổng tiền bằng chữ:</strong> <em>{billingData.inWords}</em>
          <br />
          <em>Total amount in words:</em>{" "}
        </div>
      </div>
      <div className="oder-footer-right">
        <div className="footer-right">
          <div className="date-location">
            Tp.Hồ Chí Minh, ngày {new Date().getDate()} tháng{" "}
            {(new Date().getMonth() + 1).toString().padStart(2, "0")} năm{" "}
            {new Date().getFullYear()}
          </div>
          <div className="signature-section">
            <div className="signature-label">Người lập phiếu</div>
            <div className="signature-name">
              <strong>{userProfile?.fullName || billingData.userName}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

TemporaryReceipt.displayName = "TemporaryReceipt";
export default TemporaryReceipt;
