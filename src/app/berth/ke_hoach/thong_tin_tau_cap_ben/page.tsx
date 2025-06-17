/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CVesselSelect from "@/components/basicUI/CapiSelect/VesselSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import CraneAssignment from "./CraneAssignment";
// import DockPlan from "./DockPlan";
import ShipInformation from "./ShipInformation";
import ShipPlan from "./ShipPlan";
import CVesselYearSelect from "@/components/basicUI/CapiSelect/VesselYearSelect";
import { useCallback, useEffect, useState } from "react";
import CVesselVoySelect from "@/components/basicUI/CapiSelect/VesselVoySelect";
import { toast } from "react-toastify";
import { getShipKey } from "@/services/selectTableApi";

function ShipArrivalInformation() {
  const t = useTranslations("ShipArrivalInformation");
  const [selectedShipCD, setSelectedShipCD] = useState<string>("");
  const [selectShipYear, setSelectShipYear] = useState<string>("");
  const [selectedShipVoy, setSelectedShipVoy] = useState<string>("");
  const [shipKey, setShipKey] = useState("");
  const [shipCD, setShipCD] = useState("");
  
  const fetchData = useCallback(async () => {
    try {
      const res = await getShipKey(
        selectedShipCD,
        selectShipYear,
        selectedShipVoy
      );
      setShipKey(res.data.shipKey);
      setShipCD(selectedShipCD);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  }, [selectedShipCD, selectShipYear, selectedShipVoy]);

  useEffect(() => {
    if (selectedShipVoy) {
      fetchData();
    }
  }, [selectedShipVoy, fetchData]);

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("shipPlan"),
      children: <ShipPlan shipKey={shipKey} />,
    },
    {
      key: "2",
      label: t("craneAssignment"),
      children: <CraneAssignment shipKey={shipKey} shipCD={shipCD}/>,
    },
    // {
    //   key: "3",
    //   label: t("dockPlan"),
    //   children: <DockPlan />,
    // },
    {
      key: "3",
      label: t("shipInformation"),
      children: <ShipInformation shipCD={shipCD} />,
    },
  ];
  return (
    <>
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Row gutter={[12, 12]}>
              <Col span={8}>
                <CVesselSelect
                  label="Tàu"
                  style={{
                    width: "100%",
                    height: "36px",
                  }}
                  onChange={(value) => setSelectedShipCD(value)}
                />
              </Col>
              <Col span={8}>
                <CVesselYearSelect
                  label="Năm"
                  style={{
                    width: "100%",
                    height: "36px",
                  }}
                  shipCD={selectedShipCD}
                  onChange={(value) => setSelectShipYear(value)}
                />
              </Col>
              <Col span={8}>
                <CVesselVoySelect
                  label="Chuyến"
                  style={{
                    width: "100%",
                    height: "36px",
                  }}
                  shipCD={selectedShipCD}
                  shipYear={selectShipYear}
                  onChange={(value) => setSelectedShipVoy(value)}
                />
              </Col>
              <Col span={8}>
                <CoperatorSelect
                  isOpr
                  label="Hãng khai thác"
                  style={{
                    width: "100%",
                    height: "36px",
                  }}
                />
              </Col>
              <Col span={8}>
                <CInputLabel label="User Voy" />
              </Col>
              <Col span={8}>
                <Cselect className="full" label={t("ReceivingPort")} />
              </Col>
            </Row>
          </>
        }
        content2={<Tabs defaultActiveKey="1" items={items} />}
      />
    </>
  );
}

export default ShipArrivalInformation;
