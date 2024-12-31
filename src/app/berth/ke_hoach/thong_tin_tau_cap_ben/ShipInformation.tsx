/* eslint-disable @typescript-eslint/no-explicit-any */
import CInputLabel from "@/components/basicUI/CInputLabel";
import { dtoShipInformation } from "@/model/berth/ke_hoach/thong-tin-tau-cap-ben/shipInformation";
import { getShipInformation } from "@/services/berth/api";
import { Col, Divider, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface CraneAssignmentProps {
  shipCD: string;
}

export default function ShipInformation({ shipCD }: CraneAssignmentProps) {
  const t = useTranslations("ShipArrivalInformation");
  const mes = useTranslations("HandleNotion");
  const [ship, setShip] = useState<dtoShipInformation | undefined>();
  const [form] = Form.useForm();

  const fetchData = async (shipCD: string) => {
    try {
      const res = await getShipInformation(shipCD);
      // const data = res.data.data;
      // setShip(data);
      // form.setFieldsValue(data[0]); // Chỉ set giá trị đầu tiên nếu có
      console.log("API Response Data:", res.data);
      if (res.data) {
        const data = res.data;
        if (!Array.isArray(data)) {
          const formattedShip = {
            oprCD: data?.oprCD,
            shipCD: data?.shipCD,
            nLoa: data?.nLoa,
            nLBP: data?.nLBP,
            nMaxBeam: data?.nMaxBeam,
            deepHeight: data?.deepHeight,
            tierHeight: data?.tierHeight,
            antenHeight: data?.antenHeight,
          };
          setShip(formattedShip);
          form.setFieldsValue(formattedShip);
        } else {
          toast.error(mes("error.undefineCtn"));
        }
      } else {
        toast.error(mes("error.serverInfor"));
      }
    } catch (error: any) {
      toast.error("Failed to fetch sequence", error);
    }
  };

  useEffect(() => {
    if (shipCD) {
      fetchData(shipCD); // Trigger data fetch when shipCD changes
    }
  }, [shipCD]);

  return (
    <Form
      form={form}
      name="validateOnly"
      layout="vertical"
      className="antd-form"
    >
      {(ship ? [ship] : [{}]).slice(0, 1).map((item, index) => (
        <>
          <Row gutter={[12, 12]} key={index}>
            <Col span={12}>
              <Form.Item name="oprCD">
                <CInputLabel label={t("ShippingLine")} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="shipCD">
                <CInputLabel label={t("Vessel")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Divider style={{ margin: 0 }} />
            </Col>
            <Col style={{ position: "relative" }} span={12}>
              <div className="subinput">m</div>
              <Form.Item name="nLoa">
                <CInputLabel className="full" label={"LOA"} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="tierHeight">
                <CInputLabel label={t("MaxTiersOnDeck")} />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={12}>
              <div className="subinput">m</div>
              <Form.Item name="nLBP">
                <CInputLabel className="full" label={"LBP"} />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={12}>
              <div className="subinput">m</div>
              <Form.Item name="antenHeight">
                <CInputLabel className="full" label={t("AntennaHeight")} />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={12}>
              <div className="subinput">m</div>
              <Form.Item name="nMaxBeam">
                <CInputLabel className="full" label={t("Width")} />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={12}>
              <div className="subinput">m</div>
              <Form.Item name="deepHeight">
                <CInputLabel className="full" label={t("Depth")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="">
                <CInputLabel label={t("CraneAlongSide")} />
              </Form.Item>
            </Col>
          </Row>
        </>
      )
      )}
    </Form>
  );
}
