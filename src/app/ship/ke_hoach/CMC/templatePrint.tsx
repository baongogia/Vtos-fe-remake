/* eslint-disable @typescript-eslint/no-explicit-any */
import { useTranslations } from "next-intl";
import React from "react";

export interface PrintData {
  shipCD?: string | null;
  cntrClass: string;
  cVPos?: string | null;
  cntrNo?: string | null;
  oprCD?: string | null;
  cargoType?: string | null;
  isoSztp?: string | null;
  status?: string | null;
  wgtGrp?: string | null;
  oogTop?: number | null;
  oogLeft?: number | null;
  oogRight?: number | null;
  oogBack?: number | null;
  oogFront?: number | null;
  poDischarge?: string | null;
}

interface TemplatePrintProps {
  text?: string; // Tiêu đề trang in (nếu có)
  dataPrint: PrintData; // Dữ liệu của 1 hàng (1 container)
}

const TemplatePrint = React.forwardRef<HTMLDivElement, TemplatePrintProps>(
  ({ dataPrint }, ref) => {
    const oogData = [
      { label: "Top", value: dataPrint.oogTop },
      { label: "Left", value: dataPrint.oogLeft },
      { label: "Right", value: dataPrint.oogRight },
      { label: "Back", value: dataPrint.oogBack },
      { label: "Front", value: dataPrint.oogFront },
    ];
    const t = useTranslations("TemplatePrint")
    const hasOogData = oogData.some((item) => item.value !== null && item.value !== undefined);

    return (
      <div ref={ref} className="print-container" style={{ padding: "20px", fontFamily: "Arial, sans-serif", maxWidth: "800px", margin: "0 auto" }}>

        <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ddd" }}>
          <tbody>
            <SectionHeader title="Thông tin cơ bản" />
            <InfoRow label={t("shipCD")} value={dataPrint.shipCD} />
            <InfoRow label={t("containerNumber")} value={dataPrint.cntrNo} />
            <InfoRow label={t("containerType")} value={dataPrint.cargoType} />
            <InfoRow label={t("isoSize")} value={dataPrint.isoSztp} />
            <InfoRow label="CBay-CRow-CTier" value={dataPrint.cVPos} />

            <SectionHeader title={t("transportInformation")} />
            <InfoRow label={t("oprCD")} value={dataPrint.oprCD} />
            <InfoRow label={t("status")} value={dataPrint.cntrClass} />
            <InfoRow label={t("containerDirection")} value={dataPrint.status} />
            <InfoRow label={t("weight")} value={dataPrint.wgtGrp} />
            <InfoRow label={t("dischargePort")} value={dataPrint.poDischarge} />

            {hasOogData && <SectionHeader title={t("OOGInformation")}/>}
            {oogData.map(
              (item) =>
                item.value !== null && item.value !== undefined && (
                  <InfoRow key={item.label} label={`OOG ${item.label}`} value={item.value.toString()} />
                )
            )}
          </tbody>
        </table>
      </div>
    );
  }
);

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <tr style={{ backgroundColor: "#f4f4f4", fontWeight: "bold" }}>
    <td colSpan={2} style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>{title}</td>
  </tr>
);

const InfoRow: React.FC<{ label: string; value?: string | null }> = ({ label, value }) => (
  <tr>
    <td style={{ padding: "8px", border: "1px solid #ddd", fontWeight: "bold", backgroundColor: "#f9f9f9", width: "30%" }}>{label}</td>
    <td style={{ padding: "8px", border: "1px solid #ddd", width: "70%" }}>{value || "-"}</td>
  </tr>
);

TemplatePrint.displayName = "TemplatePrint";
export default TemplatePrint;