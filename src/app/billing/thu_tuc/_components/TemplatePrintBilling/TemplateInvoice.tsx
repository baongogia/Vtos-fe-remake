/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import "./TemplateInvoice.scss";

interface InvoiceData {
  serialNumber?: string;
  invoiceNumber?: string;
  dateOfIssue?: string;
  taxAuthority?: string;
  sellerName?: string;
  sellerTaxCode?: string;
  sellerAddress?: string;
  sellerPhone?: string;
  sellerBank?: string;
  buyerAgentName?: string;
  buyerTaxCode?: string;
  buyerAddress?: string;
  vesselName?: string;
  flagCountry?: string;
  grossTonnage?: string;
  arrivalDate?: string;
  paymentMethod?: string;
  exchangeRate?: string;
  currency?: string;
  serviceDescription?: string;
  unit?: string;
  quantity?: number;
  unitPrice?: number;
  amount?: number;
  vatRate?: number;
  vatAmount?: number;
  totalAmount?: number;
  amountInWords?: string;
  buyerRepresentative?: string;
  accountant?: string;
  director?: string;
}

interface TemplateInvoiceProps {
  data?: InvoiceData;
}

const TemplateInvoice = React.forwardRef<HTMLDivElement, TemplateInvoiceProps>(
  ({ data = {} }, ref) => {
    const {
      serialNumber = "1K25TCB",
      invoiceNumber = "38",
      dateOfIssue = "20 tháng (month) 08 năm (year) 2025",
      taxAuthority = "",
      sellerName = "CÔNG TY CỔ PHẦN CẢNG SÀI GÒN",
      sellerTaxCode = "0100109106-784",
      sellerAddress = "3 Nguyễn Tất Thành , Phường Xóm Chiếu, Thành phố Hồ Chí Minh, Việt Nam",
      sellerPhone = "040 01 01 2501569",
      sellerBank = "NH TMCP HÀNG HẢI - CN.TPHCM",
      buyerAgentName = "CÔNG TY XĂNG DẦU XV 5",
      buyerTaxCode = "0401018683",
      buyerAddress = "01 Trần Phú, HP",
      vesselName = "EVER GIVEN",
      flagCountry = "PANAMA",
      grossTonnage = "220,940",
      arrivalDate = "12/08/2025 14:30",

      serviceDescription = "Dịch vụ container rỗng tự sa lam lên kho 20E MSCU1234566",
      unit = "CONT",
      quantity = 1,
      unitPrice = 327000,
      amount = 327000,
      vatRate = 8,
      vatAmount = 26160,
      totalAmount = 353160,
      amountInWords = "Ba trăm năm mười ba nghìn một trăm sáu mười đồng",
      // buyerRepresentative = "",
      // accountant = "",
      // director = "",
    } = data;

    return (
      <div ref={ref} className="invoice-container">
        <div className="invoice-header">
          <div className="company-logo">
            <img src="/assets/logo/logo-ceh-new.png" alt="Company Logo" />
          </div>

          <div className="invoice-title">
            <h1>HÓA ĐƠN GIÁ TRỊ GIA TĂNG</h1>
            <h2>(VAT INVOICE)</h2>
            <p>Bản thể hiện của hóa đơn điện tử</p>
            <p>
              <em>(Electronic invoice display)</em>
            </p>
            <div className="date-authority">
              <div>Ngày(Date) {dateOfIssue}</div>
              <div>Mã cơ quan thuế (Code of Tax Authority): {taxAuthority}</div>
            </div>
          </div>

          <div className="invoice-number">
            <div>
              Ký hiệu: <em>(Serial):</em> <strong>{serialNumber}</strong>
            </div>
            <div>
              Số: <em>(No.):</em> <strong>{invoiceNumber}</strong>
            </div>
          </div>
        </div>

        {/* Seller Info */}
        <div className="seller-section">
          <div className="section-row">
            <span className="label">
              ĐƠN VỊ BÁN HÀNG <em>(Seller):</em>
            </span>
            <span className="value">{sellerName}</span>
            <span className="label right">
              Số điện thoại <em>(Tel):</em>
            </span>
            <span className="value right">{sellerPhone}</span>
          </div>
          <div className="section-row">
            <span className="label">
              MÃ SỐ THUẾ <em>(Tax code):</em>
            </span>
            <span className="value">{sellerTaxCode}</span>
            <span className="label right">
              NGÂN HÀNG<em>(Bank name):</em>
            </span>
            <span className="value right">{sellerBank}</span>
          </div>
          <div className="section-row">
            <span className="label">
              ĐỊA CHỈ <em>(Address):</em>
            </span>
            <span className="value">{sellerAddress}</span>
          </div>
          <div className="section-row">
            <span className="label">
              TÀI KHOẢN <em>(Payment method):</em>
            </span>
            <span className="value">{sellerPhone}</span>
          </div>
        </div>

        {/* Buyer Info */}
        <div className="buyer-section">
          <div className="section-row">
            <span className="label">
              TÊN ĐẠI LÝ/TÊN KHÁCH HÀNG <em>(Agent/Customer):</em>
            </span>
            <span className="value">{buyerAgentName}</span>
          </div>
          <div className="section-row">
            <span className="label">
              MÃ SỐ THUẾ KHÁCH HÀNG <em>(Tax code):</em>
            </span>
            <span className="value">{buyerTaxCode}</span>
          </div>
          <div className="section-row">
            <span className="label">
              ĐỊA CHỈ <em>(Buyer Address):</em>
            </span>
            <span className="value">{buyerAddress}</span>
          </div>
        </div>

        {/* Vessel Info */}
        <div className="vessel-section">
          <div className="vessel-row">
            <div className="vessel-col">
              <span className="label">
                TÊN TÀU <em>(Name of vessel):</em>
              </span>
              <span className="value">{vesselName}</span>
            </div>
            <div className="vessel-col">
              <span className="label">
                QUỐC TỊCH <em>(Flag):</em>
              </span>
              <span className="value">{flagCountry}</span>
            </div>
            <div className="vessel-col">
              <span className="label">
                TRỌNG TẢI <em>(Gross tonnage):</em>
              </span>
              <span className="value">{grossTonnage}</span>
            </div>
          </div>
          <div className="vessel-row">
            <div className="vessel-col">
              <span className="label">
                NGÀY ĐẾN <em>(Arrival):</em>
              </span>
              <span className="value">{arrivalDate}</span>
            </div>
            <div className="vessel-col">
              <span className="label">
                NGÀY ĐI <em>(Departure):</em>
              </span>
              <span className="value">15/08/2025 16:00</span>
            </div>
            <div className="vessel-col">
              <span className="label">
                NƠI ĐẬU <em>(Berth):</em>
              </span>
              <span className="value">BERTH 01-02</span>
            </div>
          </div>
          <div className="vessel-row">
            <div className="vessel-col">
              <span className="label">
                CĂN CỨ <em>(Based on):</em>
              </span>
              <span className="value">TOS25082061544</span>
            </div>
            <div className="vessel-col">
              <span className="label">
                LOẠI HÀNG <em>(Kinds of goods):</em>
              </span>
              <span className="value">CONTAINER</span>
            </div>
            <div className="vessel-col">
              <span className="label">
                TỶ GIÁ <em>(Exchange rate):</em>
              </span>
              <span className="value">1</span>
            </div>
          </div>
          <div className="vessel-row">
            <div className="vessel-col">
              <span className="label">
                HÌNH THỨC THANH TOÁN <em>(Payment method):</em>
              </span>
              <span className="value">CK</span>
            </div>
            <div className="vessel-col">
              <span className="label"></span>
              <span className="value"></span>
            </div>
            <div className="vessel-col">
              <span className="label">
                Loại tiền <em>(Currency):</em>
              </span>
              <span className="value">VND</span>
            </div>
          </div>
        </div>

        {/* Invoice Table */}
        <table className="invoice-table">
          <thead>
            <tr>
              <th>
                STT
                <br />
                <em>No.</em>
              </th>
              <th>
                Tên hàng hóa, dịch vụ
                <br />
                <em>Description</em>
              </th>
              <th>
                ĐVT
                <br />
                <em>Unit</em>
              </th>
              <th>
                Số lượng
                <br />
                <em>Quantity</em>
              </th>
              <th>
                Đơn giá
                <br />
                <em>Unit price</em>
              </th>
              <th>
                Tiền chưa thuế
                <br />
                <em>Exclude VAT</em>
              </th>
              <th>
                Thuế GTGT
                <br />
                <em>(VAT)</em>
                <br />%
              </th>
              <th>
                Số tiền
                <br />
                <em>Amount</em>
              </th>
              <th>
                Thành tiền
                <br />
                <em>Total amount</em>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>{serviceDescription}</td>
              <td>{unit}</td>
              <td>{quantity}</td>
              <td>{unitPrice.toLocaleString()}</td>
              <td>{amount.toLocaleString()}</td>
              <td>{vatRate}%</td>
              <td>{vatAmount.toLocaleString()}</td>
              <td>{totalAmount.toLocaleString()}</td>
            </tr>
            <tr className="empty-row">
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr className="empty-row">
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
            <tr className="empty-row">
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        {/* Summary Section */}
        <div className="summary-section">
          <div className="summary-row">
            <span className="summary-label">
              Tổng cộng
              <br />
              <em>(In summary)</em>
            </span>
            <span className="summary-label">
              Thuế suất
              <br />
              <em>(VAT rate)</em>
            </span>
            <span className="summary-label">
              Tiền tiền chưa thuế GTGT
              <br />
              <em>(Amount excluding VAT)</em>
            </span>
            <span className="summary-label">
              Tiền tiền thuế GTGT
              <br />
              <em>(VAT amount)</em>
            </span>
            <span className="summary-label">
              Tổng tiền thanh toán
              <br />
              <em>(Amount including VAT)</em>
            </span>
          </div>

          <div className="vat-rows">
            <div className="vat-row">
              <span className="vat-label">Không chịu thuế GTGT</span>
              <span className="vat-value">KCT</span>
              <span className="vat-amount"></span>
              <span className="vat-amount"></span>
              <span className="vat-amount"></span>
            </div>
            <div className="vat-row">
              <span className="vat-label">Tổng tiền chưa thuế GTGT</span>
              <span className="vat-value">0%</span>
              <span className="vat-amount"></span>
              <span className="vat-amount"></span>
              <span className="vat-amount"></span>
            </div>
            <div className="vat-row">
              <span className="vat-label">Tổng tiền chưa thuế GTGT</span>
              <span className="vat-value">5%</span>
              <span className="vat-amount"></span>
              <span className="vat-amount"></span>
              <span className="vat-amount"></span>
            </div>
            <div className="vat-row">
              <span className="vat-label">Tổng tiền chưa thuế GTGT</span>
              <span className="vat-value">8%</span>
              <span className="vat-amount">{amount.toLocaleString()}</span>
              <span className="vat-amount">{vatAmount.toLocaleString()}</span>
              <span className="vat-amount">{totalAmount.toLocaleString()}</span>
            </div>
            <div className="vat-row">
              <span className="vat-label">Tổng tiền chưa thuế GTGT</span>
              <span className="vat-value">10%</span>
              <span className="vat-amount"></span>
              <span className="vat-amount"></span>
              <span className="vat-amount"></span>
            </div>
            <div className="vat-row total-row">
              <span className="vat-label">
                <strong>Tổng cộng tiền thanh toán (Total of payment):</strong>
              </span>
              <span className="vat-value"></span>
              <span className="vat-amount">
                <strong>{amount.toLocaleString()}</strong>
              </span>
              <span className="vat-amount">
                <strong>{vatAmount.toLocaleString()}</strong>
              </span>
              <span className="vat-amount">
                <strong>{totalAmount.toLocaleString()}</strong>
              </span>
            </div>
          </div>

          <div className="amount-words">
            <span className="words-label">Số tiền bằng chữ:</span>
            <span className="words-value">{amountInWords}</span>
          </div>
          <div className="amount-words-en">
            <span className="words-label">Amount in words:</span>
          </div>
        </div>

        {/* Signature Section */}
        <div className="signature-section">
          <div className="signature-col">
            <div className="signature-title">ĐẠI LÝ, KHÁCH HÀNG</div>
            <div className="signature-note">Ký, ghi rõ họ tên</div>
            <div className="signature-note-en">
              <em>(Signature & full name)</em>
            </div>
          </div>
          <div className="signature-col">
            <div className="signature-title">NGƯỜI LẬP HÓA ĐƠN</div>
            <div className="signature-note">Ký, ghi rõ họ tên</div>
            <div className="signature-note-en">
              <em>(Signature & full name)</em>
            </div>
          </div>
          <div className="signature-col">
            <div className="signature-title">GIÁM ĐỐC</div>
            <div className="signature-note">Ký, đóng dấu, ghi rõ họ tên</div>
            <div className="signature-note-en">
              <em>(Signature, stamp & full name)</em>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

TemplateInvoice.displayName = "TemplateInvoice";
export default TemplateInvoice;
