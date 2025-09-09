import React from "react";
import { Form } from "antd";
import { useTranslations } from "next-intl";
import "./index.scss";

interface ContReportProps {
  fullData?: {
    sum20f?: number;
    sum20e?: number;
    sum20r?: number;
    sum40f?: number;
    sum40e?: number;
    sum40r?: number;
    sum45f?: number;
    sum45e?: number;
    sum45r?: number;
    sum20frf?: number;
    sum20erf?: number;
    sum40erf?: number;
    sum40frf?: number;
    totalContainers?: number;
    totalTeu?: number;
    totalWeight?: number;
  };
  hiddenItems?: string[];
}

const ContReport: React.FC<ContReportProps> = ({ fullData, hiddenItems }) => {
  const t = useTranslations("YardStorageReport");

  type FullData = NonNullable<ContReportProps["fullData"]>;

  const normalizeHiddenSet = (items?: string[]) => {
    const raw = (items ?? []).map((s) =>
      s.toLowerCase().replace(/[^0-9a-z]/g, "")
    );
    const mapped = raw.map((s) => {
      if (s.startsWith("sum")) return s.slice(3); // sum20f -> 20f
      if (s === "2f") return "20f";
      if (s === "2e") return "20e";
      if (s === "2r") return "20r";
      if (s === "4f") return "40f";
      if (s === "4e") return "40e";
      if (s === "4r") return "40r";
      if (s === "2frf") return "20frf";
      if (s === "2erf") return "20erf";
      if (s === "4frf") return "40frf";
      if (s === "4erf") return "40erf";
      return s;
    });
    return new Set(mapped);
  };

  const hiddenSet = normalizeHiddenSet(hiddenItems);

  const CARDS: Array<{ label: string; key: keyof FullData; tag: string }> = [
    { label: "20F", key: "sum20f", tag: "20f" },
    { label: "20E", key: "sum20e", tag: "20e" },
    { label: "20R", key: "sum20r", tag: "20r" },
    { label: "40F", key: "sum40f", tag: "40f" },
    { label: "40E", key: "sum40e", tag: "40e" },
    { label: "40R", key: "sum40r", tag: "40r" },
    { label: "45F", key: "sum45f", tag: "45f" },
    { label: "45E", key: "sum45e", tag: "45e" },
    { label: "45R", key: "sum45r", tag: "45r" },
    { label: "20F RF", key: "sum20frf", tag: "20frf" },
    { label: "20E RF", key: "sum20erf", tag: "20erf" },
    { label: "40F RF", key: "sum40frf", tag: "40frf" },
    { label: "40E RF", key: "sum40erf", tag: "40erf" },
  ];

  return (
    <div className="cont-report">
      <div className="cont-report__container">
        <div className="cont-report__grid">
          {CARDS.filter((c) => !hiddenSet.has(c.tag)).map((c) => (
            <div className="cont-report__card" key={c.tag}>
              <div className="cont-report__label">{c.label}</div>
              <div className="cont-report__value">
                <Form.Item name={c.key} initialValue={0} noStyle>
                  <span>{fullData?.[c.key] ?? 0}</span>
                </Form.Item>
              </div>
            </div>
          ))}

          {/* Total Containers */}
          <div className="cont-report__card cont-report__card--primary">
            <div className="cont-report__label">{t("totalcont")}</div>
            <div className="cont-report__value">
              <Form.Item name="totalContainers" initialValue={0} noStyle>
                <span>{(fullData?.totalContainers ?? 0).toFixed(2)}</span>
              </Form.Item>
            </div>
          </div>

          {/* Total TEU */}
          <div className="cont-report__card cont-report__card--primary">
            <div className="cont-report__label">{t("totalteu")}</div>
            <div className="cont-report__value">
              <Form.Item name="totalTeu" initialValue={0} noStyle>
                <span>{(fullData?.totalTeu ?? 0).toFixed(2)}</span>
              </Form.Item>
            </div>
          </div>

          {/* Total Weight */}
          <div className="cont-report__card cont-report__card--accent">
            <div className="cont-report__label">{t("totalweight")}</div>
            <div className="cont-report__value">
              <Form.Item name="totalWeight" initialValue={0} noStyle>
                <span>{(fullData?.totalWeight ?? 0).toFixed(2)}</span>
              </Form.Item>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContReport;
