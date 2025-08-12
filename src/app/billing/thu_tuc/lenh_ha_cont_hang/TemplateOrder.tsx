/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import "./TemplateOrder.scss";

interface ContainerInfo {
  cntrNo: string;
  size: string;
  location: string;
  sealNumber: string;
  weight: string;
  commodityType: string;
  remark: string;
}

interface TemplateOrderProps {
  orderCode?: string;
  issueDate?: string;
  expiryDate?: string;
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
}

const TemplateOrder = React.forwardRef<HTMLDivElement, TemplateOrderProps>(
  ({
    orderCode = "2508120002",
    issueDate = "12/08/2025 13:57",
    expiryDate = "",
    deliverTo = "Lưu tại",
    invoiceNo = "123",
    voyage = "AQQAIZIAQQAA21",
    receivingMethod = "Hạ bãi",
    freeFreeTime = "",
    paymentObject = "",
    paymentObjectName = "SIEMSIEILNHAN",
    shipper = "",
    containers = [],
    signaturePersonName = "PHUONGTO"
  }, ref) => {
    return (
      <div ref={ref} className="template-order-container">
        {/* Header */}
        <div className="order-header">
          <div className="company-logo">
            <div className="logo-box">
              <div className="logo-text">VTOSPRO</div>
            </div>
          </div>
          <div className="company-info">
            <h3 className="company-title">CHI NHÁNH CÔNG TY CỔ PHẦN CẢNG SÀI GÒN - CẢNG TÂN THUẬN</h3>
            <h4 className="company-subtitle">SAIGON PORT JOIN STOCK COMPANY - TAN THUAN PORT</h4>
            <p className="address-line">Address: 18B Lưu Trọng Lư, Phường Tân Thuận, TP. Hồ Chí Minh, Việt Nam</p>
            <p className="contact-line">Telephone: (84 - 28) 38733569 - Fax: (84 - 28) 38728447 - Email: cms@tinthuanport.vn</p>
          </div>
        </div>

        {/* Title */}
        <div className="order-title">
          <h1 className="main-title">LỆNH GIAO NHẬN CONTAINER</h1>
          <h2 className="sub-title"><em>EQUIPMENT INTERCHANGE ORDER</em></h2>
        </div>

        {/* Order Details */}
        <div className="order-details">
          <div className="details-row">
            <div className="detail-item">
              <span className="label">Số Lệnh <em>(Order No):</em></span>
              <span className="value-box">{orderCode}</span>
            </div>
            <div className="detail-item right-align">
              <span className="label">Hạn đến <em>(Plug exp. date):</em></span>
              <span className="value-underline">{expiryDate}</span>
            </div>
          </div>
          
          <div className="details-row">
            <div className="detail-item">
              <span className="label">Ngày lệnh <em>(Issue Date):</em></span>
              <span className="value-box">{issueDate}</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="main-content">
          <div className="left-column">
            <div className="field-group">
              <div className="field-label">Giao cho/ Nhận của: <strong>{paymentObjectName}</strong></div>
              <div className="field-sublabel"><em>Delivered to / Receiver:</em></div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Số vận đơn/ Số Booking: <strong>{invoiceNo}</strong></div>
              <div className="field-sublabel"><em>Bill No./ Booking No.</em></div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Tên tàu: <strong>{voyage}</strong></div>
              <div className="field-sublabel"><em>Vessel:</em></div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Hãng tàu: <strong>SGL</strong></div>
              <div className="field-sublabel"><em>Operator:</em></div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Nội lưu hàng/vỏ:</div>
              <div className="field-sublabel"><em>PLACE stop off:</em></div>
            </div>
          </div>
          
          <div className="right-column">
            <div className="field-group">
              <div className="field-label">Giá trị đến: <strong>{deliverTo}</strong></div>
              <div className="field-sublabel"><em>Value to:</em></div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Lưu cont:</div>
              <div className="field-sublabel"><em>EH. / ETD:</em> 11/08/2025 09:28</div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Phương án giao/ nhận: <strong>HẠ BÃI</strong></div>
              <div className="field-sublabel"><em>Delivering Receiving goal:</em></div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Hạ đơn:</div>
              <div className="field-sublabel"><em>Invoice:</em></div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Nội/Ngoại: <strong>Nội</strong></div>
              <div className="field-sublabel"><em>Local/Foreign:</em></div>
            </div>
            
            <div className="field-group">
              <div className="field-label">Số ngày miễn lưu:</div>
              <div className="field-sublabel"><em>Free Day:</em></div>
            </div>
          </div>
        </div>

        {/* Container Table */}
        <table className="container-table">
          <thead>
            <tr>
              <th className="col-container">Số Container<br/><em>Container No.</em></th>
              <th className="col-size">Kích cỡ<br/><em>Size</em></th>
              <th className="col-location">Vị trí<br/><em>Location</em></th>
              <th className="col-seal">Seal Hàng tàu<br/><em>Actual Seal</em></th>
              <th className="col-weight">Trọng lượng<br/><em>Weight (tấn)</em></th>
              <th className="col-commodity">Loại hàng<br/><em>Commodity</em></th>
              <th className="col-remark">Ghi chú<br/><em>Remark</em></th>
            </tr>
          </thead>
          <tbody>
            {containers.length > 0 ? containers.map((container, index) => (
              <tr key={index}>
                <td>{container.cntrNo}</td>
                <td>{container.size}</td>
                <td>{container.location}</td>
                <td>{container.sealNumber}</td>
                <td>{container.weight}</td>
                <td>{container.commodityType}</td>
                <td>{container.remark}</td>
              </tr>
            )) : (
              <tr>
                <td>MSCU6639870</td>
                <td>22G0</td>
                <td></td>
                <td></td>
                <td>2.00</td>
                <td>EMPTY<br/>FLATRACK</td>
                <td></td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Footer */}
        <div className="order-footer">
          <div className="qr-section">
            <div className="qr-code">
              <div className="qr-grid">
                {/* QR Code pattern */}
                <div className="qr-row">
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                </div>
                <div className="qr-row">
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                </div>
                <div className="qr-row">
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                </div>
                <div className="qr-row">
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                </div>
                <div className="qr-row">
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                </div>
                <div className="qr-row">
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                </div>
                <div className="qr-row">
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                </div>
                <div className="qr-row">
                  <div className="qr-cell"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell"></div>
                  <div className="qr-cell"></div>
                </div>
                <div className="qr-row">
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                  <div className="qr-cell filled"></div>
                </div>
              </div>
            </div>
            <div className="qr-label"><strong>QR Code</strong></div>
          </div>
          
          <div className="signature-section">
            <div className="signature-label">Người phát hành</div>
            <div className="signature-space"></div>
            <div className="signature-name"><strong>{signaturePersonName}</strong></div>
          </div>
        </div>
      </div>
    );
  }
);

TemplateOrder.displayName = "TemplateOrder";
export default TemplateOrder;