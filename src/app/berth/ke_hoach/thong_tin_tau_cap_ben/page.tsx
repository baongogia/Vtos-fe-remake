/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
// import CVesselSelect from "@/components/basicUI/CapiSelect/VesselSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Form, Row, Tabs, TabsProps } from "antd";
import { useTranslations } from "next-intl";
import CraneAssignment from "./CraneAssignment";
// import DockPlan from "./DockPlan";
import ShipInformation from "./ShipInformation";
import ShipPlan from "./ShipPlan";
// import CVesselYearSelect from "@/components/basicUI/CapiSelect/VesselYearSelect";
import { useCallback, useEffect, useState } from "react";
// import CVesselVoySelect from "@/components/basicUI/CapiSelect/VesselVoySelect";
// import { getShipKey } from "@/services/selectTableApi";
import DockPlan from "./DockPlan";
import { getVesselPlan } from "@/services/berth/api";
// import { showError } from "@/hooks/useNotification";
import InputShip from "@/components/chooseShip";
import { useSelectData } from "@/hooks/useSelectData";

function ShipArrivalInformation() {
  const t = useTranslations("ShipArrivalInformation");
  // const [selectedShipCD, setSelectedShipCD] = useState<string>("");
  // const [selectShipYear, setSelectShipYear] = useState<string>("");
  // const [selectedShipVoy, setSelectedShipVoy] = useState<string>("");
  const [shipKey, setShipKey] = useState("");
  const [shipCD, setShipCD] = useState("");
  const [selectedOperator, setSelectedOperator] = useState<string>("");
  const [form] = Form.useForm();
  const { terminalOptions } = useSelectData({ fetchTeminal: true });

  // const fetchData = useCallback(async () => {
  //   try {
  //     const res = await getShipKey(
  //       selectedShipCD,
  //       selectShipYear,
  //       selectedShipVoy
  //     );
  //     setShipKey(res.data.shipKey);
  //     setShipCD(selectedShipCD);
  //   } catch (error: any) {
  //     showError(error.response.data);
  //   }
  // }, [selectedShipCD, selectShipYear, selectedShipVoy]);

  const fetchDataShipInfor = useCallback(
    async (shipKey: string) => {
      try {
        const res = await getVesselPlan(shipKey);
        const data = res.data || {};
        form.setFieldsValue(data);
        setSelectedOperator(data.oprCD);
      } catch (error) {
        console.log(error);
      }
    },
    [form]
  );

  useEffect(() => {
    // if (selectedShipVoy) {
    //   fetchData();
    // }

    if (shipKey) {
      fetchDataShipInfor(shipKey);
    }
  }, [shipKey, fetchDataShipInfor]);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({
      shipKey: (selectedShip as any).shipKey,
      terminalCD: selectedShip.terminalCD,
      oprCD: selectedShip.oprCD,
    });
    setShipKey(selectedShip.shipKey);
    setShipCD(selectedShip.shipCD);
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("shipPlan"),
      children: (
        <ShipPlan
          shipKey={shipKey}
          operator={selectedOperator}
          formPage={form}
        />
      ),
    },
    {
      key: "2",
      label: t("craneAssignment"),
      children: (
        <CraneAssignment
          shipKey={shipKey}
          shipCD={shipCD}
          operator={selectedOperator}
        />
      ),
    },
    {
      key: "3",
      label: t("dockPlan"),
      children: <DockPlan shipKey={shipKey} operator={selectedOperator} />,
    },
    {
      key: "4",
      label: t("shipInformation"),
      children: <ShipInformation shipCD={shipCD} />,
    },
  ];

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  return (
    <>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="shipArrivalInformation_area">
            <Form
              form={form}
              name="validateOnly"
              layout="vertical"
              className="antd-form"
            >
              <Row gutter={[12, 12]}>
                {/* <Col span={8}>
                  <CVesselSelect
                    label={t("ship")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    onChange={(value) => setSelectedShipCD(value)}
                  />
                </Col>
                <Col span={8}>
                  <CVesselYearSelect
                    label={t("year")}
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
                    label={t("voyage")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    shipCD={selectedShipCD}
                    shipYear={selectShipYear}
                    onChange={(value) => setSelectedShipVoy(value)}
                  />
                </Col> */}
                <Col span={6}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectShip}  isAllVB/>
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="oprCD" style={{ margin: 0 }}>
                    <CoperatorSelect
                      isOpr
                      label={t("oprCD")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      onChange={(value) => setSelectedOperator(value)}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <CInputLabel label="User Voy" />
                </Col>
                <Col span={6}>
                  <Form.Item name="terminalCD" style={{ margin: 0 }}>
                    <Cselect
                      className="full"
                      label={t("ReceivingPort")}
                      options={terminalOptions}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </div>
        }
        content2={<Tabs defaultActiveKey="1" items={items} />}
      />
    </>
  );
}

export default ShipArrivalInformation;
