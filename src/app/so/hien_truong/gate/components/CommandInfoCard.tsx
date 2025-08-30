/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { Card, Descriptions } from "antd";
import { useTranslations } from "next-intl";

type Props = {
  containerDetailSelected: any;
  formatDateTime: (iso?: string | null) => string;
};

const CommandInfoCard: React.FC<Props> = ({ containerDetailSelected, formatDateTime }) => {
  const t = useTranslations("Gate");
  return (
    <Card className="card" title={t("commandInfo.commandInfo")}>
      <Descriptions
        bordered
        column={4}
        size="small"
        labelStyle={{ fontWeight: 600 }}
        contentStyle={{ fontWeight: 400 }}
      >
        <Descriptions.Item label={t("commandInfo.shipName")} span={2}>
          {containerDetailSelected?.shipName}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.importExportTrip")} span={2}>
          {containerDetailSelected?.imVoy && containerDetailSelected?.exVoy
            ? `${containerDetailSelected.imVoy} / ${containerDetailSelected.exVoy}`
            : containerDetailSelected?.imVoy || containerDetailSelected?.exVoy || ""}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.carrier")} span={2}>
          {containerDetailSelected?.oprCd}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.cargo")} span={2}>
          {containerDetailSelected?.status === 'E' ? 'Empty' : 
           containerDetailSelected?.status === 'F' ? 'Full' : 
           containerDetailSelected?.status}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.etb")} span={2}>
          {formatDateTime(containerDetailSelected?.etb)}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.etd")} span={2}>
          {formatDateTime(containerDetailSelected?.etd)}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.consignee")} span={4}>
          {containerDetailSelected?.shipperName}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.solution")} span={2}>
          {containerDetailSelected?.cjModeName}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.method")} span={2}>
          {containerDetailSelected?.dMethodCd}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.orderCreationDate")} span={2}>
          {formatDateTime(containerDetailSelected?.issueDate)}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.orderDeadlineDate")} span={2}>
          {formatDateTime(containerDetailSelected?.expDate)}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.billOfLadingBookingNo")} span={2}>
          {containerDetailSelected?.bookingNo ?? containerDetailSelected?.blNo}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.electronicDeadlineDate")} span={2}>
          {formatDateTime(containerDetailSelected?.expPluginDate)}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.class")} span={1}>
          {containerDetailSelected?.class}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.unno")} span={1}>
          {containerDetailSelected?.unno}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.ventilation")} span={1}>
          {containerDetailSelected?.vent}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.unit")} span={1}>
          {containerDetailSelected?.ventUnit}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.cargoType")} span={2}>
          {containerDetailSelected?.cargoType}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.podFpod")} span={2}>
          {containerDetailSelected?.fpod}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.transitMode")} span={2}>
          {containerDetailSelected?.transist}
        </Descriptions.Item>
        <Descriptions.Item label={t("commandInfo.containerReturnLocation")} span={2}>
          {containerDetailSelected?.gatePlate ?? containerDetailSelected?.retLocation}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
};

export default CommandInfoCard;


