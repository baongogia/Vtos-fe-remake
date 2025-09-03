/* eslint-disable @typescript-eslint/no-explicit-any */
interface ContainerDetail {
  cntrNo?: string;
  truckNo?: string;
  trailersNumber?: string;
  romoocNumber?: string;
  cBlock?: string;
  cBay?: string;
  cRow?: string;
  cTier?: string;
  retLocation?: string;
  cjModeCd?: string;
  localSztp?: string;
  isoSztp?: string;
  shipName?: string;
  imVoy?: string;
  oprCd?: string;
  sealNo?: string;
  fpod?: string;
  equNo?: string;
  cargoType?: string;
  driverName?: string;
  note?: string;
}

export const printLocationSlip = (
  containerDetail: ContainerDetail,
  userProfile: any
): void => {
  const formatValue = (value: string | undefined | null): string => {
    if (
      !value ||
      value === "N/A" ||
      value === "null" ||
      value === "undefined"
    ) {
      return "";
    }
    return value;
  };

  // Get current date and time
  const now = new Date();
  const printDate = now
    .toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    .replace(",", "");

  // Create the HTML content for printing
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Location Slip - ${containerDetail.cntrNo || "Container"}</title>
      <style>
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
          @page { margin: 0; }
          img { -webkit-print-color-adjust: exact; }
        }

        body {
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 24px;
          background: white;
          color: black;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 30px;
          border-bottom: 2px solid #1976d2;
          padding-bottom: 20px;
          padding-top: 20px;
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .logo {
            width: 120px;
            height: 60px;
            object-fit: contain;
          }

        .company-info h2 {
          margin: 0;
          color: #015c92;
          font-size: 18px;
          font-weight: bold;
        }

        .company-info p {
          margin: 5px 0 0 0;
          color: #666;
          font-size: 12px;
        }

        .title-section {
          text-align: center;
          flex-grow: 1;
        }

        .main-title {
          font-size: 24px;
          font-weight: bold;
          margin: 0 0 5px 0;
          color: #000;
        }

        .sub-title {
          font-size: 16px;
          font-weight: bold;
          margin: 0;
          color: #000;
        }

        .content {
          margin-bottom: 30px;
        }

        .field-row {
          display: flex;
          margin-bottom: 15px;
          align-items: center;
          min-height: 45px;
        }

        .label {
          font-weight: bold;
          color: #333;
          width: 200px;
          font-size: 14px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          flex-shrink: 0;
        }

        .label-english {
          font-size: 11px;
          color: #666;
          font-style: italic;
          margin-top: 2px;
        }

        .value {
          font-weight: normal;
          color: #000;
          font-size: 14px;
          flex-grow: 1;
          display: flex;
          align-items: center;
          padding-left: 20px;
        }

        .container-number {
          font-weight: bold;
          font-size: 16px;
          color: #000;
        }

        .cargo-type {
          color: #d32f2f;
          font-weight: bold;
        }

        .footer {
          margin-top: 40px;
          text-align: center;
          border-top: 1px solid #ccc;
          padding-top: 20px;
        }

        .hotline {
          color: #d32f2f;
          font-weight: bold;
          font-size: 16px;
        }

        .print-button {
          position: fixed;
          top: 20px;
          right: 20px;
          background: #1976d2;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 5px;
          cursor: pointer;
          font-weight: bold;
        }

        .print-button:hover {
          background: #1565c0;
        }
      </style>
    </head>
    <body>
      <button class="print-button no-print" onclick="window.print()">In phiếu</button>
        <div class="header">
          <div class="logo-section">
            <img src="/assets/logo/calogo.png" alt="Logo" class="logo" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
            <div class="logo-fallback" style="display: none; width: 60px; height: 60px; background: linear-gradient(135deg, #015c92, #00c4ff); border-radius: 50%; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 18px;">
              <span>CA</span>
            </div>
          </div>
          <div class="title-section">
            <h1 class="main-title">CẢNG LONG BÌNH TÂN</h1>
            <p class="sub-title">LOCATION SLIP</p>
          </div>
        </div>

      <div class="content">
        <div class="field-row">
          <div class="label">
            Số Xe:<br>
            <span class="label-english">(TruckNo)</span>
          </div>
          <div class="value">${
            containerDetail.truckNo &&
            (containerDetail.trailersNumber || containerDetail.romoocNumber)
              ? `${containerDetail.truckNo}/${
                  containerDetail.trailersNumber ||
                  containerDetail.romoocNumber ||
                  ""
                }`
              : containerDetail.truckNo || ""
          }</div>
        </div>
        <div class="field-row">
          <div class="label">
            Vị trí bãi:<br>
            <span class="label-english">(Yard Location)</span>
          </div>
          <div class="value">${
            containerDetail.cBlock &&
            containerDetail.cBay &&
            containerDetail.cRow &&
            containerDetail.cTier
              ? `${containerDetail.cBlock}-${containerDetail.cBay}-${containerDetail.cRow}-${containerDetail.cTier}`
              : containerDetail.retLocation || ""
          }</div>
        </div>
        <div class="field-row">
          <div class="label">
            Phương án thực hiện:<br>
            <span class="label-english">(Job Mode)</span>
          </div>
          <div class="value">${
            containerDetail.cjModeCd === "TRAR"
              ? "Trả rỗng"
              : containerDetail.cjModeCd === "HBAI"
              ? "Hạ bãi"
              : containerDetail.cjModeCd === "XGTH"
              ? "Xuất giao thẳng"
              : containerDetail.cjModeCd === "LAYN"
              ? "Lấy nguyên"
              : containerDetail.cjModeCd === "CAPR"
              ? "Cấp rỗng"
              : containerDetail.cjModeCd && containerDetail.cjModeCd !== "N/A"
              ? containerDetail.cjModeCd
              : ""
          }</div>
        </div>
        <div class="field-row">
          <div class="label">
            Số Container:<br>
            <span class="label-english">(Container No.)</span>
          </div>
          <div class="value container-number">${formatValue(
            containerDetail.cntrNo
          )}</div>
        </div>
        <div class="field-row">
          <div class="label">
            Loại Cont:<br>
            <span class="label-english">(Cont SizeType)</span>
          </div>
          <div class="value">${
            formatValue(containerDetail.localSztp) ||
            formatValue(containerDetail.isoSztp)
          }</div>
        </div>
        <div class="field-row">
          <div class="label">
            Tàu/ Chuyến:<br>
            <span class="label-english">(Vessel/Voyage)</span>
          </div>
          <div class="value">${
            formatValue(containerDetail.shipName) &&
            formatValue(containerDetail.imVoy)
              ? `${formatValue(containerDetail.shipName)} - ${formatValue(
                  containerDetail.imVoy
                )}`
              : ""
          }</div>
        </div>
        <div class="field-row">
          <div class="label">
            Hãng tàu:<br>
            <span class="label-english">(Operation)</span>
          </div>
          <div class="value">${formatValue(containerDetail.oprCd)}</div>
        </div>
        <div class="field-row">
          <div class="label">
            Số Seal:<br>
            <span class="label-english">(SealNo)</span>
          </div>
          <div class="value">${formatValue(containerDetail.sealNo)}</div>
        </div>
        <div class="field-row">
          <div class="label">
            Cảng dỡ/Cảng chuyển tải:<br>
            <span class="label-english">(Port of Discharge)</span>
          </div>
          <div class="value">${formatValue(containerDetail.fpod)}</div>
        </div>
        <div class="field-row">
          <div class="label">
            Thiết bị nâng hạ:<br>
            <span class="label-english">(Lifting Equipment)</span>
          </div>
          <div class="value">${formatValue(containerDetail.equNo)}</div>
        </div>
        <div class="field-row">
          <div class="label">
            Loại hàng:<br>
            <span class="label-english">(Cargo Type)</span>
          </div>
          <div class="value cargo-type">${formatValue(
            containerDetail.cargoType
          )}</div>
        </div>
        <div class="field-row">
          <div class="label">
            Ghi chú:<br>
            <span class="label-english">(Notes)</span>
          </div>
          <div class="value">
          ${formatValue(containerDetail.note)}
          </div>
        </div>
        <div class="field-row">
          <div class="label">
            In lúc:<br>
            <span class="label-english">(Printed on)</span>
          </div>
          <div class="value">${printDate}</div>
        </div>
        <div class="field-row">
          <div class="label">
            In bởi:<br>
            <span class="label-english">(Printed by)</span>
          </div>
          <div class="value">${formatValue(userProfile.fullName)}</div>
        </div>
      </div>

      <div class="footer">
        <div class="hotline">HOTLINE: 0911.296.006</div>
      </div>
    </body>
    </html>
  `;

  // Create print window
  const printWindow = window.open("", "_blank", "width=800,height=600");
  if (!printWindow) {
    throw new Error("Popup blocked");
  }

  // Write content to print window
  printWindow.document.write(printContent);
  printWindow.document.close();

  // Auto print after content loads
  printWindow.onload = function () {
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };
};
