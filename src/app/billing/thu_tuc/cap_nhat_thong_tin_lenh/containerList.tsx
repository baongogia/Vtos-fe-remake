import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import Title from "antd/es/typography/Title";
import { useTranslations } from "next-intl";
import React, { useMemo, useRef } from "react";

type Container = {
  bookingNo?: string;
  edoNo?: string;
  contNo?: string;
  size?: string;
  isoSize?: string;
  operator?: string;
  shipYearVoy?: string;
  pod?: string;
  fpod?: string;
  cargoType?: string;
  commodity?: string;
  sealNo?: string;
  sealNo1?: string;
  domesticForeign?: string;
  completed?: string;
  transship?: string;
  deliveryPort?: string;
  consigneeName?: string;
  idPhone?: string;
  email?: string;
  bargeYearVoy?: string;
  note?: string;
  weightTons?: number;
  temperature?: number;
  ventilation?: number;
  ventilationUnit?: string;
  imdgClass?: string;
  unno?: string;
  emptyReturnPlace?: string;
  storageFree?: string;
};

type ContainerListProps = {
  rowData: Container[];
  onCellValueChanged?: (params: unknown) => void;
};

function ContainerList({ rowData, onCellValueChanged }: ContainerListProps) {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("UpdateOrder");

  const columnDefs = useMemo(
    () => [
      { headerName: t("bookingNoHeader"), field: "bookingNo", minWidth: 140 },
      { headerName: t("edoNoHeader"), field: "edoNo", minWidth: 140 },
      { headerName: t("contNoHeader"), field: "contNo", minWidth: 150 },
      { headerName: t("sizeHeader"), field: "size", minWidth: 100 },
      { headerName: t("isoSizeHeader"), field: "isoSize", minWidth: 110 },
      { headerName: t("operatorHeader"), field: "operator", minWidth: 140 },
      {
        headerName: t("shipYearVoyHeader"),
        field: "shipYearVoy",
        minWidth: 170,
      },
      { headerName: t("podHeader"), field: "pod", minWidth: 90 },
      { headerName: t("fpodHeader"), field: "fpod", minWidth: 90 },
      { headerName: t("cargoTypeHeader"), field: "cargoType", minWidth: 120 },
      { headerName: t("commodityHeader"), field: "commodity", minWidth: 160 },
      { headerName: t("sealNoHeader"), field: "sealNo", minWidth: 130 },
      { headerName: t("sealNo1Header"), field: "sealNo1", minWidth: 130 },
      {
        headerName: t("domesticForeignHeader"),
        field: "domesticForeign",
        minWidth: 110,
      },
      { headerName: t("completedHeader"), field: "completed", minWidth: 100 },
      { headerName: t("transshipHeader"), field: "transship", minWidth: 120 },
      {
        headerName: t("deliveryPortHeader"),
        field: "deliveryPort",
        minWidth: 140,
      },
      {
        headerName: t("consigneeNameHeader"),
        field: "consigneeName",
        minWidth: 160,
      },
      { headerName: t("idPhoneHeader"), field: "idPhone", minWidth: 140 },
      { headerName: t("emailHeader"), field: "email", minWidth: 170 },
      {
        headerName: t("bargeYearVoyHeader"),
        field: "bargeYearVoy",
        minWidth: 170,
      },
      { headerName: t("noteHeader"), field: "note", minWidth: 140 },
      { headerName: t("weightTonsHeader"), field: "weightTons", minWidth: 140 },
      {
        headerName: t("temperatureHeader"),
        field: "temperature",
        minWidth: 120,
      },
      {
        headerName: t("ventilationHeader"),
        field: "ventilation",
        minWidth: 120,
      },
      {
        headerName: t("ventilationUnitHeader"),
        field: "ventilationUnit",
        minWidth: 120,
      },
      { headerName: t("imdgClassHeader"), field: "imdgClass", minWidth: 110 },
      { headerName: t("unnoHeader"), field: "unno", minWidth: 110 },
      {
        headerName: t("emptyReturnPlaceHeader"),
        field: "emptyReturnPlace",
        minWidth: 150,
      },
      {
        headerName: t("storageFreeHeader"),
        field: "storageFree",
        minWidth: 130,
      },
    ],
    [t]
  );

  return (
    <>
      <Title level={5} className="card-title">
        {t("orderDetail")}
      </Title>
      <AgGridComponent
        gridRef={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        maxRowsVisible={15}
        showExportExcel={false}
        onCellValueChanged={onCellValueChanged}
      />
    </>
  );
}

export default ContainerList;
