/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { Card, Col, Row } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CdatePicker from "@/components/basicUI/CdatePicker";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";

type Props = {
  containerDetailSelected: any;
  setContainerDetailSelected: (updater: any) => void;
  fetchWeightData: (truckNo?: string, romoocNo?: string) => Promise<void>;
};

const VehicleInfoCard: React.FC<Props> = ({ containerDetailSelected, setContainerDetailSelected, fetchWeightData }) => {
  const t = useTranslations("Gate");
  return (
    <Card className="card" style={{ marginBottom: "5px" }} title={t("vehicleInfo.vehicleInformation")}>
      <Row gutter={[8, 4]} className="custom-row">
        <Col xs={24} sm={24} md={24} lg={24} className="custom-col">
          <CInputLabel label={t("vehicleInfo.driverInformation")} name="driverInformation" />
        </Col>
      </Row>
      <Row gutter={[12, 12]} className="custom-row">
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel label={t("vehicleInfo.chassisType")} name="chassisType" />
        </Col>
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel
            label={t("vehicleInfo.phoneNumber")}
            name="driverPhoneNo"
            type="number"
            value={containerDetailSelected?.driverPhoneNo ?? ""}
            onChange={(e) => {
              const phoneNo = e.target.value;
              setContainerDetailSelected((prev: any) => ({ ...prev, driverPhoneNo: phoneNo }));
            }}
          />
        </Col>
      </Row>
      <Row gutter={[12, 12]} className="custom-row">
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel
            label={<><>{t("vehicleInfo.truckNo")}</><span style={{ color: "red", marginLeft: 4 }}>*</span></> as any}
            value={containerDetailSelected?.truckNo || ""}
            onChange={(e) => {
              const truckNo = e.target.value;
              setContainerDetailSelected((prev: any) => ({ ...prev, truckNo }));
            }}
            onKeyDown={(e) => {
              if ((e as any).key === "Enter" || (e as any).key === "Tab") {
                const truckNo = (e as any).currentTarget.value;
                if (truckNo.trim()) {
                  fetchWeightData(truckNo.trim(), undefined);
                }
              }
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CdatePicker
            style={{ width: "100%" }}
            label={<><>{t("vehicleInfo.tractorRegistrationDeadline")}</><span style={{ color: "red", marginLeft: 4 }}>*</span></> as any}
            format="YYYY-MM-DD HH:mm:ss"
            showTime={true}
            value={containerDetailSelected?.trailerDate ? dayjs(containerDetailSelected.trailerDate, "YYYY-MM-DD HH:mm:ss") : null}
            onChange={(value) => {
              setContainerDetailSelected((prev: any) => ({ ...prev, trailerDate: value ? value.format("YYYY-MM-DD HH:mm:ss") : "" }));
            }}
          />
        </Col>
      </Row>
      <Row gutter={[12, 12]} className="custom-row">
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel
            label={<><>{t("vehicleInfo.tldk")}</><span style={{ color: "red", marginLeft: 4 }}>*</span></> as any}
            name="tldk"
            type="number"
            value={containerDetailSelected?.trailerWeight ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              setContainerDetailSelected((prev: any) => ({ ...prev, trailerWeight: value }));
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel
            label={<><>{t("vehicleInfo.ttcpDk")}</><span style={{ color: "red", marginLeft: 4 }}>*</span></> as any}
            name="ttcpDk"
            type="number"
            value={containerDetailSelected?.allowedTrailerWeight ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              setContainerDetailSelected((prev: any) => ({ ...prev, allowedTrailerWeight: value }));
            }}
          />
        </Col>
      </Row>
      <Row gutter={[12, 12]} className="custom-row">
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel
            label={<><>{t("vehicleInfo.remoocNumber")}</><span style={{ color: "red", marginLeft: 4 }}>*</span></> as any}
            value={containerDetailSelected?.trailersNumber ?? ""}
            onChange={(e) => {
              const remoocNo = e.target.value;
              setContainerDetailSelected((prev: any) => ({ ...prev, trailersNumber: remoocNo }));
            }}
            onKeyDown={(e) => {
              if ((e as any).key === "Enter" || (e as any).key === "Tab") {
                const remoocNo = (e as any).currentTarget.value;
                if (remoocNo.trim()) {
                  fetchWeightData(undefined, remoocNo.trim());
                }
              }
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CdatePicker
            style={{ width: "100%" }}
            label={<><>{t("vehicleInfo.remoocRegistrationDeadline")}</><span style={{ color: "red", marginLeft: 4 }}>*</span></> as any}
            format="YYYY-MM-DD HH:mm:ss"
            showTime={true}
            value={containerDetailSelected?.romoocDate ? dayjs(containerDetailSelected.romoocDate, "YYYY-MM-DD HH:mm:ss") : null}
            onChange={(value) => {
              setContainerDetailSelected((prev: any) => ({ ...prev, romoocDate: value ? value.format("YYYY-MM-DD HH:mm:ss") : "" }));
            }}
          />
        </Col>
      </Row>
      <Row gutter={[12, 12]} className="custom-row">
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel
            label={<><>{t("vehicleInfo.remoocWeight")}</><span style={{ color: "red", marginLeft: 4 }}>*</span></> as any}
            name="remoocWeight"
            type="number"
            value={containerDetailSelected?.romoocWeight ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              setContainerDetailSelected((prev: any) => ({ ...prev, romoocWeight: value }));
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel
            label={<><>{t("vehicleInfo.ttcpRemooc")}</><span style={{ color: "red", marginLeft: 4 }}>*</span></> as any}
            name="ttcpRemooc"
            type="number"
            value={containerDetailSelected?.allowedRomoocWeight ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              setContainerDetailSelected((prev: any) => ({ ...prev, allowedRomoocWeight: value }));
            }}
          />
        </Col>
      </Row>
    </Card>
  );
};

export default VehicleInfoCard;


