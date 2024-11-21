"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function ShipBargeInformationList() {
  const t = useTranslations("ShipBargeInformationList");
  const columnDefs = [
    { headerName: t("maTau"), field: "maTau", sortable: true, filter: true },
    { headerName: t("tenTau"), field: "tenTau", sortable: true, filter: true },
    {
      headerName: t("hangTau"),
      field: "hangTau",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("callSign"),
      field: "callSign",
      sortable: true,
      filter: true,
    },
    { headerName: t("imo"), field: "imo", sortable: true, filter: true },
    { headerName: t("loa"), field: "loa", sortable: true, filter: true },
    { headerName: t("thuTu"), field: "thuTu", sortable: true, filter: true },
    { headerName: t("nhom"), field: "nhom", sortable: true, filter: true },
    { headerName: t("ghiChu"), field: "ghiChu", sortable: true, filter: true },
  ];

  const rowData = [
    {
      maTau: "MT001",
      tenTau: "Ocean Star",
      hangTau: "Vinalines",
      callSign: "OS123",
      imo: "IMO001",
      loa: "200m",
      thuTu: "1",
      nhom: "Nhóm A",
      ghiChu: "Không có",
    },
    {
      maTau: "MT002",
      tenTau: "Sea Queen",
      hangTau: "Maersk",
      callSign: "SQ456",
      imo: "IMO002",
      loa: "250m",
      thuTu: "2",
      nhom: "Nhóm B",
      ghiChu: "Chờ kiểm tra",
    },
    {
      maTau: "MT003",
      tenTau: "Blue Wave",
      hangTau: "CMA CGM",
      callSign: "BW789",
      imo: "IMO003",
      loa: "300m",
      thuTu: "3",
      nhom: "Nhóm C",
      ghiChu: "Sắp xếp lại",
    },
    {
      maTau: "MT004",
      tenTau: "Pacific Spirit",
      hangTau: "Hapag-Lloyd",
      callSign: "PS111",
      imo: "IMO004",
      loa: "180m",
      thuTu: "4",
      nhom: "Nhóm A",
      ghiChu: "Không có",
    },
    {
      maTau: "MT005",
      tenTau: "Golden Bridge",
      hangTau: "COSCO",
      callSign: "GB222",
      imo: "IMO005",
      loa: "220m",
      thuTu: "5",
      nhom: "Nhóm B",
      ghiChu: "Kiểm tra lại",
    },
    {
      maTau: "MT006",
      tenTau: "Atlantic Pearl",
      hangTau: "ONE",
      callSign: "AP333",
      imo: "IMO006",
      loa: "240m",
      thuTu: "6",
      nhom: "Nhóm C",
      ghiChu: "Không có",
    },
    {
      maTau: "MT007",
      tenTau: "Emerald Sun",
      hangTau: "ZIM",
      callSign: "ES444",
      imo: "IMO007",
      loa: "270m",
      thuTu: "7",
      nhom: "Nhóm A",
      ghiChu: "Chưa cập nhật",
    },
    {
      maTau: "MT008",
      tenTau: "Silver Horizon",
      hangTau: "MSC",
      callSign: "SH555",
      imo: "IMO008",
      loa: "290m",
      thuTu: "8",
      nhom: "Nhóm B",
      ghiChu: "Đang xử lý",
    },
    {
      maTau: "MT009",
      tenTau: "Crimson Tide",
      hangTau: "Evergreen",
      callSign: "CT666",
      imo: "IMO009",
      loa: "310m",
      thuTu: "9",
      nhom: "Nhóm C",
      ghiChu: "Cần xác nhận",
    },
    {
      maTau: "MT010",
      tenTau: "Sapphire Dream",
      hangTau: "Yang Ming",
      callSign: "SD777",
      imo: "IMO010",
      loa: "320m",
      thuTu: "10",
      nhom: "Nhóm A",
      ghiChu: "Đã hoàn tất",
    },
  ];
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <>
          <Row gutter={12}>
            <Col span={6}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("type")}
              />
            </Col>
            <Col span={6}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("shipBrand")}
              />
            </Col>
            <Col span={5}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("shipCode")}
              />
            </Col>
            <Col span={5}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("shipName")}
              />
            </Col>
            <Col span={2}>
              <Button
                className="btn-query"
                type="default"
                style={{
                  padding: "17px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  marginLeft: 25,
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </>
      }
      content2={
        <>
          <div style={{ float: "right" }}>
            <ActionButtons
              onAdd={() => console.log("Add")}
              onDelete={() => console.log("Delete")}
              onSave={() => console.log("Save")}
              rowSelected={0}
            />
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={10}
            columnFlex={1}
            gridRef={React.createRef()}
          />
        </>
      }
    />
  );
}

export default ShipBargeInformationList;
