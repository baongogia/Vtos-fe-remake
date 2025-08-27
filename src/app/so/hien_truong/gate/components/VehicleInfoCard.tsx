/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { Card, Col, Row } from "antd";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import { getChassisWeight } from "@/services/so/api";
import { ContainerInfoDetail } from "@/model/so/gate/containerInfo";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

type Props = {
  containerDetailSelected: ContainerInfoDetail | undefined;
  setContainerDetailSelected: React.Dispatch<React.SetStateAction<ContainerInfoDetail | undefined>>;
  fetchWeightData: (truckNo?: string, romoocNo?: string) => Promise<void>;
  contStatusKey: number;
};

const VehicleInfoCard: React.FC<Props> = ({ containerDetailSelected, setContainerDetailSelected, contStatusKey, fetchWeightData }) => {
  const t = useTranslations("Gate");
  const [chassisOptions, setChassisOptions] = useState<{ label: string; value: string }[]>([]);

  const fetchChassisWeights = async (localSztp?: string) => {
    try {
      if (localSztp) {
        const response = await getChassisWeight(localSztp);
        if (response.data?.data) {
          setChassisOptions(response.data.data);
        }
      }
    } catch (error) {
      console.error("Error fetch weight", error);
    }
  };

    useEffect(() => {
        setChassisOptions([]);
        if (containerDetailSelected?.localSztp) {
          fetchChassisWeights(containerDetailSelected.localSztp);
        }
      }, [containerDetailSelected?.localSztp]);

  return (
    <Card className="card" style={{ marginBottom: "5px" }} title={t("vehicleInfo.vehicleInformation")}>
      <Row gutter={[8, 4]} className="custom-row">
        <Col xs={24} sm={24} md={24} lg={24} className="custom-col">
          <CInputLabel 
            label={t("vehicleInfo.driverInformation")} 
            value={containerDetailSelected?.driverInfo || ""} 
            name="driverInfo"  
            key={`driverInfo-${contStatusKey}`}
            onChange={(e) => {
              const driverInfo = e.target.value;
              setContainerDetailSelected((prev) => prev ? { ...prev, driverInfo } : prev);
            }}
          />
        </Col>
      </Row>
      <Row gutter={[12, 12]} className="custom-row">
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <Cselect
            label={t("vehicleInfo.chassisType")}
            value={containerDetailSelected?.chzGroup || ""}
            onChange={(value) => {
              setContainerDetailSelected((prev) => prev ? { ...prev, chzGroup: value } : prev);
            }}
            options={chassisOptions}
            style={{ width: "100%" }}
            placeholder={t("vehicleInfo.selectChassisType")}
            showSearch
            allowClear
          />
        </Col>
        <Col xs={24} sm={12} md={12} lg={12} className="custom-col">
          <CInputLabel
            label={t("vehicleInfo.phoneNumber")}
            name="driverPhoneNo"
            type="number"
            value={containerDetailSelected?.driverPhoneNo ?? ""}
            onChange={(e) => {
              const phoneNo = e.target.value;
              setContainerDetailSelected((prev) => prev ? { ...prev, driverPhoneNo: phoneNo } : prev);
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
              setContainerDetailSelected((prev) => prev ? { ...prev, truckNo } : prev);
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
            showTime={true}
            value={containerDetailSelected?.trailerDate ? dayjs(containerDetailSelected.trailerDate) : null}
            onChange={(value) => {
              setContainerDetailSelected((prev: any) => prev ? { 
                ...prev, 
                trailerDate: value // Lưu dayjs object, không format
              } : prev);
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
              setContainerDetailSelected((prev) => prev ? { ...prev, trailerWeight: value } : prev);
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
              setContainerDetailSelected((prev) => prev ? { ...prev, allowedTrailerWeight: value } : prev);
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
              setContainerDetailSelected((prev) => prev ? { ...prev, trailersNumber: remoocNo } : prev);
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
            showTime={true}
            value={containerDetailSelected?.romoocDate ? dayjs(containerDetailSelected.romoocDate) : null}
            onChange={(value) => {
              setContainerDetailSelected((prev: any) => prev ? { 
                ...prev, 
                romoocDate: value
              } : prev);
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
              setContainerDetailSelected((prev) => prev ? { ...prev, romoocWeight: value } : prev);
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
              setContainerDetailSelected((prev) => ({ ...prev, allowedRomoocWeight: value }));
            }}
          />
        </Col>
      </Row>
    </Card>
  );
};

export default VehicleInfoCard;


