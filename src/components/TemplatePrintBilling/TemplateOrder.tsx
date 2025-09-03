/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { QRCode } from "antd";
import "./TemplateOrder.scss";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/RootReducer";

interface ContainerInfo {
  cntrNo: string;
  size: string;
  location: string;
  sealNumber: string;
  weight: string;
  commodityType: string;
  remark: string;
  cjModeName: string;
}

interface OrderData {
  orderCode?: string;
  issueDate?: string;
  deliverTo?: string;
  invoiceNo?: string;
  voyage?: string;
  receivingMethod?: string;
  freeFreeTime?: string;
  paymentObject?: string;
  paymentObjectName?: string;
  shipper?: string;
  containers?: ContainerInfo[];
  signaturePersonName?: string;
  billBookingNo?: string;
  validTo?: string;
  vesselName?: string;
  voyageNo?: string;
  etaEtd?: string;
  operator?: string;
  localForeign?: string;
  placeStopOff?: string;
  expPluginDate?: string;
  expiryDate?: string;
}

interface TemplateOrderProps {
  data?: OrderData;
}

const TemplateOrder = React.forwardRef<HTMLDivElement, TemplateOrderProps>(
  ({ data = {} }, ref) => {
    const { userProfile } = useSelector((state: RootState) => state.auth);

    // Hàm format date thành YYYY-MM-DD HH:mm:ss
    const formatDateTime = (dateString?: string) => {
      if (!dateString) return "";
      try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        const seconds = String(date.getSeconds()).padStart(2, "0");

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      } catch {
        return dateString;
      }
    };

    const {
      orderCode = "",
      issueDate = "",
      deliverTo = "",
      invoiceNo = "",
      voyage = "",
      receivingMethod = "",
      freeFreeTime = "",
      containers = [],
      signaturePersonName = "",
      billBookingNo = "",
      // validTo = "",
      vesselName = "",
      voyageNo = "",
      etaEtd = "",
      operator = "",
      localForeign = "",
      placeStopOff = "",
      expPluginDate = "",
      expiryDate = "",
    } = data;

    return (
      <div ref={ref} className="template-order-container">
        {/* Header với logo */}
        <div className="order-header">
          <div className="company-logo">
            <img
              src="/assets/logo/logo CEH.png"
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
          <h1 className="main-title">LỆNH GIAO NHẬN CONTAINER</h1>
          <h2 className="sub-title">
            <em>EQUIPMENT INTERCHANGE ORDER</em>
          </h2>
        </div>

        {/* Order info right corner */}
        <div className="order-info-section">
          <div className="info-row">
            <span className="label-bold">
              Số Lệnh <em>(Order No) : </em>
            </span>{" "}
            <span className="value">{orderCode}</span>
          </div>
          <div className="info-row">
            <span className="label-bold">
              Ngày lệnh <em>(Issue Date):</em>
            </span>{" "}
            <span className="value">{formatDateTime(issueDate)}</span>
          </div>
          <div className="info-row">
            <span className="label-bold">
              Hạn điện <em>(Plug exp. date):</em>
            </span>{" "}
            <span className="value">{formatDateTime(expPluginDate)}</span>
          </div>
        </div>

        {/* Main Content grid */}
        <div className="main-content">
          {/* Row 1 - Single field, left aligned */}
          <div className="content-row row-single">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Giao cho/ Nhận của:</span>{" "}
                <span className="value">{deliverTo}</span>
              </div>
              <div className="field-sublabel">
                <em>Delivered to / Received By:</em>
              </div>
            </div>
          </div>

          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Số vận đơn/ Số Booking:</span>{" "}
                <span className="value">{billBookingNo}</span>
              </div>
              <div className="field-sublabel">
                <em>Bill No./ Booking No.</em>
              </div>
            </div>
            <div className="field-group"></div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Giá trị đến:</span>&nbsp;&nbsp;&nbsp;
                <span className="value">
                  Lưu bãi:{" "}
                  <span style={{ fontWeight: "bold" }}>{expiryDate}</span>
                </span>
              </div>
              <div className="field-sublabel">
                <em>Valid Until:</em>
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{" "}
                <span style={{ fontWeight: "400", fontStyle: "normal" }}>
                  Lưu cont
                </span>
              </div>
            </div>
          </div>

          {/* Row 3 - Three fields, left middle right */}
          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Tên tàu:</span>{" "}
                <span className="value">{vesselName}</span>
              </div>
              <div className="field-sublabel">
                <em>Vessel:</em>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Chuyến:</span>{" "}
                <span className="value">{voyageNo || voyage}</span>
              </div>
              <div className="field-sublabel">
                <em>Voyage:</em>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Ngày đến/ đi:</span>{" "}
                <span className="value">
                  {etaEtd ? formatDateTime(etaEtd) : "---"}
                </span>
              </div>
              <div className="field-sublabel">
                <em>ETA / ETD:</em>
              </div>
            </div>
          </div>

          {/* Row 4 - Three fields, left middle right */}
          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Hãng tàu:</span>{" "}
                <span className="value">{operator}</span>
              </div>
              <div className="field-sublabel">
                <em>Operator:</em>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Hóa đơn:</span>{" "}
                <span className="value">{invoiceNo}</span>
              </div>
              <div className="field-sublabel">
                <em>Invoice:</em>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Phương án giao/ nhận:</span>{" "}
                <span className="value">{receivingMethod}</span>
              </div>
              <div className="field-sublabel">
                <em>Delivering / Receiving Method:</em>
              </div>
            </div>
          </div>

          {/* Row 5 - Three fields, left middle right */}
          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Nơi trả hàng/vỏ:</span>{" "}
                <span className="value">{placeStopOff}</span>
              </div>
              <div className="field-sublabel">
                <em>Drop-off Location:</em>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Nội/Ngoại:</span>{" "}
                <span className="value">{localForeign}</span>
              </div>
              <div className="field-sublabel">
                <em>Local/Foreign:</em>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Số ngày miễn lưu:</span>{" "}
                <span className="value">{freeFreeTime}</span>
              </div>
              <div className="field-sublabel">
                <em>Free Day:</em>
              </div>
            </div>
          </div>
        </div>

        {/* Container Table */}
        <table className="container-table">
          <thead>
            <tr>
              <th className="col-container">
                Số Container
                <br />
                <em>Container No.</em>
              </th>
              <th className="col-size">
                Kích cỡ
                <br />
                <em>Size</em>
              </th>
              <th className="col-location">
                Vị trí
                <br />
                <em>Location</em>
              </th>
              <th className="col-seal">
                Seal Thực tế
                <br />
                <em>Actual Seal</em>
              </th>
              <th className="col-weight">
                Trọng lượng
                <br />
                <em>Weight (tấn)</em>
              </th>
              <th className="col-commodity">
                Loại hàng
                <br />
                <em>Goods</em>
              </th>
              <th className="col-remark">
                Ghi chú
                <br />
                <em>Notes</em>
              </th>
              <th className="col-remark">
                Tác nghiệp
                <br />
                <em>Delivery Mode</em>
              </th>
            </tr>
          </thead>
          <tbody>
            {containers.map((container, index) => (
              <tr key={index}>
                <td>{container.cntrNo}</td>
                <td>{container.size}</td>
                <td>{container.location}</td>
                <td>{container.sealNumber}</td>
                <td>{container.weight}</td>
                <td>{container.commodityType}</td>
                <td>{container.remark}</td>
                <td>{container.cjModeName}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer */}
        <div className="order-footer">
          <div className="qr-section">
            {/* <div className="qr-label">
              <strong>QR Code</strong>
            </div> */}
            <div className="qr-container">
              <QRCode value={orderCode} size={120} level="M" bordered={false} />
            </div>
          </div>

          <div className="signature-section">
            <div className="signature-label">Người phát hành</div>
            <div className="signature-name">
              <strong>{userProfile?.fullName || signaturePersonName}</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

TemplateOrder.displayName = "TemplateOrder";
export default TemplateOrder;
