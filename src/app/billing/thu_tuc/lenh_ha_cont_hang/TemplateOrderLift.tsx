/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import "./TemplateOrderLift.scss";
import { PrintOrderContainerCount } from "@/model/billing/printOrder";

interface ContainerLiftInfo {
  container: string;
  szTp: string;
  fe: string;
  ngayBay: string;
  hangHoa: string;
  trongLuong: string;
  nhip: string;
  tmdc: string;
  pol: string;
  pod: string;
  fnd: string;
  seal: string;
  position: string;
}

interface OrderLiftData {
  soLenhGiaoNhan?: string;
  soBillBooking?: string;
  phuongAn?: string;
  kieuThanhToan?: string;
  hangKhaiThac?: string;
  ngay?: string;
  hieuUocDen?: string;
  phuongXa?: string;
  phuocGiaoNhan?: string;
  phatHanhBoi?: string;
  noiDongRoi?: string;
  chiTietChuHang?: {
    chuHang?: string;
    daiDienBoi?: string;
    soCMND?: string;
    diaChi?: string;
    ghiChu?: string;
  };
  chiTietTau?: {
    tenTau?: string;
    chuyenBayDau?: string;
    ngayKetThuc?: string;
  };
  thongTinContainer?: {
    rong20?: number;
    rong40?: number;
    hang20?: number;
    hang40?: number;
  };
  containers?: ContainerLiftInfo[];
  nguoiPhatHanh?: string;
  containerCount?: PrintOrderContainerCount;
}

interface TemplateOrderLiftProps {
  data?: OrderLiftData;
}

const TemplateOrderLift = React.forwardRef<
  HTMLDivElement,
  TemplateOrderLiftProps
>(({ data = {} }, ref) => {
  const {
    soLenhGiaoNhan = "",
    soBillBooking = "",
    phuongAn = "",
    kieuThanhToan = "",
    hangKhaiThac = "",
    ngay = "",
    hieuUocDen = "",
    phuongXa = "",
    phuocGiaoNhan = "",
    phatHanhBoi = "",
    noiDongRoi = "",
    chiTietChuHang = {},
    chiTietTau = {},
    thongTinContainer = {},
    containers = [],
    nguoiPhatHanh = "",
  } = data;

  const containerCount: PrintOrderContainerCount | undefined = (data as any)?.containerCount;
  const show = {
    rong20: containerCount?.c20E ?? thongTinContainer.rong20 ?? 0,
    rong20hc: containerCount?.c20HCE ?? 0,
    rong40: containerCount?.c40E ?? thongTinContainer.rong40 ?? 0,
    rong40hc: containerCount?.c40HCE ?? 0,
    rong45: containerCount?.c45E ?? 0,
    rong48: containerCount?.c48E ?? 0,
    hang20: containerCount?.c20F ?? thongTinContainer.hang20 ?? 0,
    hang20hc: containerCount?.c20HCF ?? 0,
    hang40: containerCount?.c40F ?? thongTinContainer.hang40 ?? 0,
    hang40hc: containerCount?.c40HCF ?? 0,
    hang45: containerCount?.c45F ?? 0,
    hang48: containerCount?.c48F ?? 0,
  };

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
        <h1 className="main-title">PHIẾU LỆNH NÂNG HẠ CONTAINER</h1>
      </div>

      {/* Main form content */}
      <div className="lift-order-form">
        {/* Row 1 */}
        <div className="form-row">
          <div className="form-field">
            <span className="field-label">Số lệnh giao nhận:</span>
            <span className="field-value">{soLenhGiaoNhan}</span>
          </div>
          <div className="form-field">
            <span className="field-label">Số Bill/Booking:</span>
            <span className="field-value">{soBillBooking}</span>
          </div>
          <div className="form-field">
            <span className="field-label">Phương án:</span>
            <span className="field-value">{phuongAn}</span>
          </div>
          <div className="form-field">
            <span className="field-label">Kiểu thanh toán:</span>
            <span className="field-value">{kieuThanhToan}</span>
          </div>
        </div>

        {/* Row 2 - Layout 3 cột như ảnh */}
        <div className="ship-details-row">
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Hãng khai thác:</span>
              <span className="field-value">{hangKhaiThac}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Ngày:</span>
              <span className="field-value">{ngay}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Hiệu lực đến:</span>
              <span className="field-value">{hieuUocDen}</span>
            </div>
          </div>
        </div>

        <div className="ship-details-row">
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Ph/thức vận chuyển:</span>
              <span className="field-value">{phuongXa}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">P/thức giao nhận:</span>
              <span className="field-value">{phuocGiaoNhan}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label"></span>
              <span className="field-value"></span>
            </div>
          </div>
        </div>

        <div className="ship-details-row">
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Theo lệnh GN số:</span>
              <span className="field-value">{phuocGiaoNhan}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Phát hành bởi:</span>
              <span className="field-value">{phatHanhBoi}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label"></span>
              <span className="field-value"></span>
            </div>
          </div>
        </div>

        <div className="ship-details-row">
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Nơi đóng rút:</span>
              <span className="field-value">{noiDongRoi}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Nơi trả rỗng:</span>
              <span className="field-value">{noiDongRoi}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label"></span>
              <span className="field-value"></span>
            </div>
          </div>
        </div>

        {/* Chi tiết Chủ hàng section */}
        <span style={{ fontSize: '14px', fontWeight: 'bold', margin: '3px' }}>Chi tiết Chủ hàng</span>
        <div className="ship-details-row">
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Chủ hàng:</span>
              <span className="field-value">{chiTietChuHang.chuHang}</span>
            </div>
            <div className="form-field">
              <span className="field-label">Địa chỉ:</span>
              <span className="field-value">{chiTietChuHang.diaChi}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Đại diện bởi:</span>
              <span className="field-value">{chiTietChuHang.daiDienBoi}</span>
            </div>
            <div className="form-field">
              <span className="field-label">Số CMND/CCCD:</span>
              <span className="field-value">{chiTietChuHang.soCMND}</span>
            </div>
          </div>
          <div className="ship-column">
          </div>
        </div>
        <div className="ship-details-row">
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Ghi chú:</span>
              <span className="field-value">{chiTietChuHang.ghiChu}</span>
            </div>
          </div>
          <div className="ship-column"></div>
          <div className="ship-column"></div>
        </div>
        <span style={{ fontSize: '14px', fontWeight: 'bold', margin: '3px' }}>Chi tiết tàu</span>
        <div className="ship-details-row">
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Tên tàu:</span>
              <span className="field-value">{chiTietTau.tenTau}</span>
            </div>
            <div className="form-field">
              <span className="field-label">Ngày bắt đầu giao hàng:</span>
              <span className="field-value">{chiTietTau.ngayKetThuc}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Chuyến:</span>
              <span className="field-value">{chiTietTau.chuyenBayDau}</span>
            </div>
            <div className="form-field">
              <span className="field-label">Ngày kết thúc nhận hàng:</span>
              <span className="field-value">{chiTietTau.ngayKetThuc}</span>
            </div>
          </div>
          <div className="ship-column">
            <div className="form-field">
              <span className="field-label">Ngày cập:</span>
              <span className="field-value">{chiTietTau.ngayKetThuc}</span>
            </div>
          </div>
        </div>

        {/* Thông tin Container section */}
        <span style={{ fontSize: '14px', fontWeight: 'bold', margin: '3px' }}>Thông tin Container</span>
        <div className="container-info-grid">
          <div className="container-size-row">
            <span className="size-label">Rỗng</span>
            <span className="size-label">Size: 20'</span>
            <span className="size-value">
              <span className="value-number">{show.rong20}</span> Boxes
            </span>
            <span className="size-label">20HC</span>
            <span className="size-value"><span className="value-number">{show.rong20hc}</span> Boxes</span>
            <span className="size-label">40'</span>
            <span className="size-value"><span className="value-number">{show.rong40}</span> Boxes</span>
            <span className="size-label">40HC</span>
            <span className="size-value"><span className="value-number">{show.rong40hc}</span> Boxes</span>
            <span className="size-label">45'</span>
            <span className="size-value"><span className="value-number">{show.rong45}</span> Boxes</span>
            <span className="size-label">48&#39;</span>
            <span className="size-value"><span className="value-number">{show.rong48}</span> Boxes</span>
          </div>
          <div className="container-size-row">
            <span className="size-label">Hàng</span>
            <span className="size-label">Size: 20'</span>
            <span className="size-value">
              <span className="value-number">{show.hang20}</span> Boxes
            </span>
            <span className="size-label">20HC</span>
            <span className="size-value"><span className="value-number">{show.hang20hc}</span> Boxes</span>
            <span className="size-label">40'</span>
            <span className="size-value"><span className="value-number">{show.hang40}</span> Boxes</span>
            <span className="size-label">40HC</span>
            <span className="size-value"><span className="value-number">{show.hang40hc}</span> Boxes</span>
            <span className="size-label">45'</span>
            <span className="size-value"><span className="value-number">{show.hang45}</span> Boxes</span>
            <span className="size-label">48'</span>
            <span className="size-value"><span className="value-number">{show.hang48}</span> Boxes</span>
          </div>
        </div>
      </div>

      {/* Container Table */}
      <table className="container-lift-table">
        <thead>
          <tr>
            <th>CONTAINER</th>
            <th>SzTp</th>
            <th>F/E</th>
            <th>Ngày Bay</th>
            <th>Hàng Hóa</th>
            <th>Trọng Lượng (Kg)</th>
            <th>Nhíp dỡ</th>
            <th>TMĐC</th>
            <th>POL</th>
            <th>POD</th>
            <th>FND</th>
            <th>SEAL</th>
            <th>POSITION</th>
          </tr>
        </thead>
        <tbody>
          {containers.map((container, index) => (
            <tr key={index}>
              <td>{container.container}</td>
              <td>{container.szTp}</td>
              <td>{container.fe}</td>
              <td>{container.ngayBay}</td>
              <td>{container.hangHoa}</td>
              <td>{container.trongLuong}</td>
              <td>{container.nhip}</td>
              <td>{container.tmdc}</td>
              <td>{container.pol}</td>
              <td>{container.pod}</td>
              <td>{container.fnd}</td>
              <td>{container.seal}</td>
              <td>{container.position}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Footer signatures */}
      <div className="lift-order-footer">
        <div className="signature-group">
          <div className="signature-title">Chỉ ký nhận vận lập lệnh</div>
        </div>
        <div className="signature-group">
          <div className="signature-title">Chỉ ký khách hàng</div>
        </div>
        <div className="signature-group">
          <div className="signature-title">Xác nhận thanh toán</div>
        </div>
      </div>

      <div className="final-signature">
        <div className="signature-name">
          <strong>{nguoiPhatHanh}</strong>
        </div>
      </div>
    </div>
  );
});

TemplateOrderLift.displayName = "TemplateOrderLift";
export default TemplateOrderLift;
