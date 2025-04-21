import { useTranslations } from "next-intl";
import React from "react";
import "./index.scss";

export interface dataTotal {
  sum20e?: number | 0;
  sum20f?: number | 0;
  sum40e?: number | 0;
  sum40f?: number | 0;
  sum45e?: number | 0;
  sum45f?: number | 0;
  totalWeight?: string | null;
  totalContainers?: number | 0;
  totalTeu?: number | 0;
}

interface totalComponentProps {
  data: dataTotal;
}

export const TotalComponent: React.FC<totalComponentProps> = React.memo(
  ({ data }) => {
    const t = useTranslations("TotalComponent");

    return (
      <div className="containerTotal">
        <div className="boxGroupTotal">
          <div className="boxTotal">
            <div className="titleTotal">
              20F: <span className="valueTotal">{data.sum20f}</span>
            </div>
          </div>
          <div className="boxTotal">
            <div className="titleTotal">
              20E: <span className="valueTotal">{data.sum20e}</span>
            </div>
          </div>
          <div className="boxTotal">
            <div className="titleTotal">
              40F: <span className="valueTotal">{data.sum40f}</span>
            </div>
          </div>
          <div className="boxTotal">
            <div className="titleTotal">
              40E: <span className="valueTotal">{data.sum40e}</span>
            </div>
          </div>
          <div className="boxTotal">
            <div className="titleTotal">
              45F: <span className="valueTotal">{data.sum45f}</span>
            </div>
          </div>
          <div className="boxTotal">
            <div className="titleTotal">
              45E: <span className="valueTotal">{data.sum45e}</span>
            </div>
          </div>
        </div>

        <div className="boxGroupTotal">
          <div className="boxTotal">
            <div className="titleTotal">
              {t("totalcont")}:{" "}
              <span className="valueTotal">{data.totalContainers}</span>
            </div>
          </div>
          <div className="boxTotal">
            <div className="titleTotal">
              {t("totalteu")}:{" "}
              <span className="valueTotal">{data.totalTeu}</span>
            </div>
          </div>
          <div className="boxTotal">
            <div className="titleTotal">
              {t("totalweight")}:{" "}
              <span className="valueTotal">{data.totalWeight}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

TotalComponent.displayName = "TotalComponent";
