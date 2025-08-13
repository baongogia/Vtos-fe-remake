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
  ({}, ref) => {
    return (
      <div ref={ref} className="template-order-container">
        {/* Header với logo */}
        <div className="order-header">
          <div className="company-logo">
            <img src="/assets/logo/logo CEH.png" alt="CEH Logo" className="logo-img" />
          </div>
          <div className="company-info">
            <h3 className="company-title">CHI NHÁNH CÔNG TY CỔ PHẦN CẢNG SÀI GÒN - CẢNG TÂN THUẬN</h3>
            <h4 className="company-subtitle">SAIGON PORT JOIN STOCK COMPANY - TAN THUAN PORT</h4>
            <p className="address-line">Address: 18B Lưu Trọng Lư, Phường Tân Thuận, TP. Hồ Chí Minh, Việt Nam</p>
            <p className="contact-line">Telephone: (84 - 28) 38723569 - Fax: (84 - 28) 38728447 - Email: cms@tanthuanport.vn</p>
          </div>
        </div>

        {/* Title centered */}
        <div className="title-section">
          <h1 className="main-title">LỆNH GIAO NHẬN CONTAINER</h1>
          <h2 className="sub-title"><em>EQUIPMENT INTERCHANGE ORDER</em></h2>
        </div>

        {/* Order info right corner */}
        <div className="order-info-section">
          <div className="info-row">
            <span className="label-bold">Số Lệnh <em>(Order No):</em></span> <span className="value">2508120002</span>
          </div>
          <div className="info-row">
            <span className="label-bold">Ngày lệnh <em>(Issue Date):</em></span> <span className="value">12/08/2025 13:57</span>
          </div>
          <div className="info-row">
            <span className="label-bold">Hạn điện <em>(Plug exp. date):</em></span>
          </div>
        </div>

        {/* Main Content grid */}
        <div className="main-content">
          {/* Row 1 - Single field, left aligned */}
          <div className="content-row row-single">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Giao cho/ Nhận của:</span> <span className="value">aaa</span>
              </div>
              <div className="field-sublabel"><em>Delivered to / Received fr:</em></div>
            </div>
          </div>

          <div className="content-row row-two">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Số vận đơn/ Số Booking:</span> <span className="value">123</span>
              </div>
              <div className="field-sublabel"><em>Bill No./ Booking No.</em></div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Giá trị đến:</span> <span className="value">Lưu bãi</span>
              </div>
              <div className="field-sublabel"><em>Valid to:</em> <span className="value">Lưu cont:</span></div>
            </div>
          </div>

          {/* Row 3 - Three fields, left middle right */}
          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Tên tàu:</span> <span className="value">5ANHEMSIEUNHAN</span>
              </div>
              <div className="field-sublabel"><em>Vessel:</em></div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Chuyến:</span> <span className="value">AQQA121/AQQA421</span>
              </div>
              <div className="field-sublabel"><em>Voy:</em></div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Ngày đến/ đi:</span> <span className="value">10/08/2025 09:28</span>
              </div>
              <div className="field-sublabel"><em>ETA / ETD:</em> <span className="value">11/08/2025 09:28</span></div>
            </div>
          </div>

          {/* Row 4 - Three fields, left middle right */}
          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Hãng tàu:</span> <span className="value">SGL</span>
              </div>
              <div className="field-sublabel"><em>Operator:</em></div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Hóa đơn:</span>
              </div>
              <div className="field-sublabel"><em>Invoice:</em></div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Phương án giao/ nhận:</span> <span className="value">HẠ BÃI</span>
              </div>
              <div className="field-sublabel"><em>Delivering / Receiving task:</em></div>
            </div>
          </div>

          {/* Row 5 - Three fields, left middle right */}
          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Nơi trả hàng/vỏ:</span>
              </div>
              <div className="field-sublabel"><em>PLACE stop off:</em></div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Nội/Ngoại:</span> <span className="value">Nội</span>
              </div>
              <div className="field-sublabel"><em>Local/Foreign:</em></div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Số ngày miễn lưu:</span>
              </div>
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
              <th className="col-seal">Seal Thực tế<br/><em>Actual Seal</em></th>
              <th className="col-weight">Trọng lượng<br/><em>Weight (tấn)</em></th>
              <th className="col-commodity">Loại hàng<br/><em>Commodity</em></th>
              <th className="col-remark">Ghi chú<br/><em>Remark</em></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>MSCU6639870</td>
              <td>22G0</td>
              <td></td>
              <td></td>
              <td>2.00</td>
              <td>EMPTY<br/>FLATRACK</td>
              <td></td>
            </tr>
          </tbody>
        </table>

        {/* Footer */}
        <div className="order-footer">
          <div className="qr-section">
            <div className="qr-label"><strong>QR Code</strong></div>
            <div className="qr-code">
              <div className="qr-pattern">
                <div className="qr-squares">
                  <div className="qr-square big top-left"></div>
                  <div className="qr-square big top-right"></div>
                  <div className="qr-square big bottom-left"></div>
                </div>
                <div className="qr-dots">
                  <div className="dot" style={{top: '12%', left: '18%'}}></div>
                  <div className="dot" style={{top: '17%', left: '28%'}}></div>
                  <div className="dot" style={{top: '22%', left: '38%'}}></div>
                  <div className="dot" style={{top: '27%', left: '48%'}}></div>
                  <div className="dot" style={{top: '32%', left: '58%'}}></div>
                  <div className="dot" style={{top: '37%', left: '18%'}}></div>
                  <div className="dot" style={{top: '42%', left: '68%'}}></div>
                  <div className="dot" style={{top: '47%', left: '28%'}}></div>
                  <div className="dot" style={{top: '52%', left: '78%'}}></div>
                  <div className="dot" style={{top: '57%', left: '38%'}}></div>
                  <div className="dot" style={{top: '62%', left: '18%'}}></div>
                  <div className="dot" style={{top: '67%', left: '48%'}}></div>
                  <div className="dot" style={{top: '72%', left: '68%'}}></div>
                  <div className="dot" style={{top: '77%', left: '28%'}}></div>
                  <div className="dot" style={{top: '82%', left: '58%'}}></div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="signature-section">
            <div className="signature-label">Người phát hành</div>
            <div className="signature-name"><strong>PHONGTQ</strong></div>
          </div>
        </div>
      </div>
    );
  }
);

TemplateOrder.displayName = "TemplateOrder";
export default TemplateOrder;