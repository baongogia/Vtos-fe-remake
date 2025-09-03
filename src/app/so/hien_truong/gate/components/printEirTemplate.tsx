/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import "./printEirTemplate.scss";
import dayjs from "dayjs";

const sampleEirData = {
  eirNo: "EIR20250822",
  issueDate: "2025-08-22T00:00:00",
  expDate: "2025-08-25T00:00:00",
  invoiceNo: "INV20250822",
  bookingNo: "BL123456789",
  fpod: "Hải Phòng",
  transist: "2025-08-28T00:00:00",
  shipCD: "5ANHEMSIEUNHAN",
  imVoy: "5DDW",
  exVoy: "5DQ",
  cBlock: "DOR",
  cBay: "35",
  cRow: "02",
  cTier: "1",
  cjModeCd: "Hạ bãi",
  shipperName: "Công ty TNHH Vận tải ABC",
  expPluginDate: "2025-08-22T00:00:00",
  cntrNo: "TGHU1234567",
  isoSztp: "40HC",
  oprCd: "VINALINES",
  sealNo: "123",
  sealNo1: "",
  status: "F",
  cmdWeight: "28.5",
  dgCd: "",
  unno: "",
  temp: "",
  truckNo: "51C-12345",
  trailersNumber: "R12345",
  timeIn: "2025-08-22T08:30:00",
  timeOut: new Date().toISOString(),
  note: "Không rách vỏ",
  retLocation: "HAI PHONG",
  oogTop: "",
  oogLeft: "",
  oogRight: "",
  signaturePersonName: "Nguyễn Văn A",
};

interface PrintAllTemplatesProps {
  eirData?: any;
}

const PrintAllTemplates = React.forwardRef<
  HTMLDivElement,
  PrintAllTemplatesProps
>(({ eirData }, ref) => {
  console.log(eirData);
  const {
    eirNo,
    issueDate,
    invoiceNo,
    expDate,
    fpod,
    transist,
    shipperName,
    expPluginDate,
    bookingNo,
    shipCD,
    imVoy,
    exVoy,
    cBlock,
    cBay,
    cRow,
    cTier,
    cjModeCd,
    cntrNo,
    isoSztp,
    oprCd,
    sealNo,
    sealNo1,
    status,
    cmdWeight,
    dgCd,
    unno,
    temp,
    oogTop,
    oogLeft,
    oogRight,
    truckNo,
    trailersNumber,
    timeIn,
    timeOut,
    note,
    retLocation,
    signaturePersonName,
  } = eirData || sampleEirData || {};

  return (
    <div ref={ref}>
      <div className="template-order-container">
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
          <h1 className="main-title">PHIẾU GIAO NHẬN CONTAINER</h1>
          <h2 className="sub-title">
            <em>Equipment Interchange Receipt</em>
          </h2>
        </div>

        {/* Order info right corner */}
        <div className="order-info-section">
          <div className="info-row">
            <span className="label-bold">
              Số Lệnh <em>(Eir Number):</em>
            </span>{" "}
            <span className="value">{eirNo}</span>
          </div>
          <div className="info-row">
            <span className="label-bold">
              Ngày lệnh <em>(Eir Date):</em>
            </span>{" "}
            <span className="value">
              {issueDate ? dayjs(issueDate).format("DD/MM/YYYY HH:mm:ss") : ""}
            </span>
          </div>
          <div className="info-row">
            <span className="label-bold">
              Số hóa đơn <em>(Invoice No):</em>
            </span>{" "}
            <span className="value">{invoiceNo}</span>
          </div>
        </div>

        {/* Main Content grid */}
        <div className="main-content">
          {/* Row 1 - Single field, left aligned */}
          <div className="content-row row-single">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Khách hàng:</span>{" "}
                <span className="value">{shipperName}</span>
              </div>
              <div className="field-sublabel">
                <em>Customer:</em>
              </div>
            </div>
          </div>

          {/* Row 3 - Three fields, left middle right */}
          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Cont stored until:</span>{" "}
                <span className="value">
                  {" "}
                  {expPluginDate
                    ? dayjs(expPluginDate).format("DD/MM/YYYY HH:mm:ss")
                    : ""}
                </span>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Vị trí bãi:</span>{" "}
                <span className="value">{`${cBlock}-${cBay}-${cRow}-${cTier}`}</span>
              </div>
              <div className="field-sublabel">
                <em>Location:</em>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Lưu bãi đến ngày:</span>{" "}
                <span className="value">
                  <span className="value">
                    {expDate
                      ? dayjs(expDate).format("DD/MM/YYYY HH:mm:ss")
                      : ""}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Row 4 - Three fields, left middle right */}
          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Bill/Booking Ref:</span>{" "}
                <span className="value">{bookingNo}</span>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Phương án:</span>{" "}
                <span className="value">
                  {cjModeCd === "TRAR"
                    ? "Trả rỗng"
                    : cjModeCd === "HBAI"
                    ? "Hạ bãi"
                    : cjModeCd === "XGTH"
                    ? "Xuất giao thẳng"
                    : cjModeCd === "LAYN"
                    ? "Lấy nguyên"
                    : cjModeCd === "CAPR"
                    ? "Cấp rỗng"
                    : ""}
                </span>
              </div>
              <div className="field-sublabel">
                <em>DeliveryMode:</em>
              </div>
            </div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Cảng đích:</span>{" "}
                <span className="value">{fpod}</span>
              </div>
              <div className="field-sublabel">
                <em>Destination:</em>
              </div>
            </div>
          </div>

          <div className="content-row row-three">
            <div className="field-group">
              <div className="field-line">
                <span className="label">Tàu/chuyến:</span>{" "}
                <span className="value">{`${shipCD}/${imVoy}/${exVoy}`}</span>
              </div>
              <div className="field-sublabel">
                <em>Vessel/Voyage:</em>
              </div>
            </div>
            <div className="field-group"></div>
            <div className="field-group">
              <div className="field-line">
                <span className="label">Cảng chuyển tải:</span>{" "}
                <span className="value">{transist}</span>
              </div>
              <div className="field-sublabel">
                <em>Transit:</em>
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
              <th className="col-operator">
                Hãng khai thác
                <br />
                <em>Operator</em>
              </th>
              <th className="col-seal-opr">
                Seal hãng
                <br />
                <em>Shipping&apos;s Seal</em>
              </th>
              <th className="col-seal">
                Seal Thực tế
                <br />
                <em>Actual Seal</em>
              </th>
              <th className="col-status">
                Trạng thái
                <br />
                <em>Status</em>
              </th>
              <th className="col-weight">
                Trọng lượng
                <br />
                <em>Weight (tấn)</em>
              </th>
              <th className="col-imdg">IMDG</th>
              <th className="col-unno">UNNO</th>
              <th className="col-oog">OH/OW/OL</th>
              <th className="col-temp">Temp</th>
            </tr>
          </thead>
          <tbody>
            {/* Phần 1 */}
            <tr>
              <td>{cntrNo}</td>
              <td>{isoSztp}</td>
              <td>{oprCd}</td>
              <td>{sealNo}</td>
              <td>{sealNo1}</td>
              <td>{status}</td>
              <td>{cmdWeight}</td>
              <td>{dgCd}</td>
              <td>{unno}</td>
              <td>{`${oogTop ? oogTop : "0.00"}/${oogLeft ? oogLeft : "0.00"}/${
                oogRight ? oogRight : "0.00"
              }`}</td>
              <td>{temp}</td>
            </tr>
            {/* Phần 2 */}
            <tr>
              <td colSpan={4}>
                <img
                  src="/assets/logo/eir-cont.jpg"
                  alt="Container Logo"
                  className="logo-img"
                  style={{ width: "100%", height: "20%" }}
                />
              </td>
              <td colSpan={3} className="customer-sign-cell">
                <div className="customer-sign-content">
                  <strong>
                    Khách hàng (Đã kiểm tra và đồng ý giao nhận container)
                  </strong>
                  <div className="sign-space"></div>
                  <p>
                    <strong>Họ tên</strong>
                  </p>
                </div>
              </td>
              <td colSpan={4} className="print-person-cell">
                <div className="print-person-content">
                  <strong>Người in phiếu</strong>
                  <div>
                    <strong>{signaturePersonName}</strong>
                  </div>
                  <p>
                    <strong>Họ tên</strong>
                  </p>
                </div>
              </td>
            </tr>
            {/* Phần 3 */}
            <tr>
              <td colSpan={4}>
                <div className="note-center">
                  <p>Ghi chú (Notes)</p>
                  <div>{note}</div>
                </div>
              </td>
              <td colSpan={7}>
                <div className="ret-location-center">
                  <strong>
                    Nơi trả container rỗng (EMPTY RETURN LOCATION)
                  </strong>
                  <div>{retLocation}</div>
                </div>
              </td>
            </tr>
            {/* Phần 4 */}
            <tr>
              <td colSpan={4}>
                <div>
                  <p>
                    Số xe vận chuyển (Truck No): <strong>{truckNo}</strong>
                  </p>
                </div>
              </td>
              <td colSpan={7}>
                <div>
                  <p>
                    Số Chassis (Chassis No): <strong>{trailersNumber}</strong>
                  </p>
                </div>
              </td>
            </tr>
            {/* Phần 5 */}
            <tr>
              <td colSpan={4}>
                <div>
                  <p>
                    Thời gian xe vào cổng (Truck Gate-in Time):{" "}
                    <strong>
                      {timeIn
                        ? dayjs(timeIn).format("DD/MM/YYYY HH:mm:ss")
                        : dayjs().format("DD/MM/YYYY HH:mm:ss")}
                    </strong>
                  </p>
                </div>
              </td>
              <td colSpan={7}>
                <div>
                  <p>
                    Thời gian xe ra cổng ( Truck Gate-out Time
                    ):&nbsp;&nbsp;&nbsp;{" "}
                    <strong>
                      {" "}
                      {timeOut
                        ? dayjs(timeOut).format("DD/MM/YYYY HH:mm:ss")
                        : dayjs().format("DD/MM/YYYY HH:mm:ss")}
                    </strong>
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
});

PrintAllTemplates.displayName = "PrintAllTemplates";

export { PrintAllTemplates };

// Bạn có thể dùng data này để test component PrintAllTemplates
