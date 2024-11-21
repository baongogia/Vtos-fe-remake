"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Divider, Row } from "antd";
import { useTranslations } from "next-intl";
import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function LogFollowUp() {
  const t = useTranslations("LogFollowUp");
  const columnDefs = [
    {
      headerName: "Chọn",
      field: "select",
      sortable: true,
      filter: true,
    },
    {
      headerName: "Mã hãng tàu",
      field: "code",
      sortable: true,
      filter: true,
    },
    {
      headerName: "Tên hãng tàu",
      field: "name",
      sortable: true,
      filter: true,
    },
  ];

  const rowData = [
    { select: false, code: "YML", name: "YANGMING LINES" },
    { select: false, code: "MEL", name: "MEL" },
    { select: false, code: "HAP", name: "HARDSEA AGENCIES PTE LTD" },
    { select: false, code: "128AEL", name: "AEL FOR 128" },
    { select: false, code: "128ESL", name: "ESL FOR 128" },
    { select: false, code: "128GMD", name: "GMD FOR TC128" },
    { select: false, code: "128HAL", name: "HAL FOR 128" },
    { select: false, code: "128YCL", name: "YCL FOR 128" },
    { select: false, code: "128NYK", name: "NYK FOR 128" },
    { select: false, code: "128OOCL", name: "OOCL FOR 128" },
  ];
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <>
          <Row gutter={12}>
            <Col span={5}>
              <InputShip />
            </Col>
            <Col className="gutter-row" span={0.4}>
              <Divider
                type="vertical"
                style={{
                  height: "36px",
                }}
              />
            </Col>
            <Col span={3}>
              <CdatePicker
                style={{ width: "100%", height: 36 }}
                placeholder={""}
                label={t("fromday")}
              />
            </Col>
            <Col span={3}>
              <CdatePicker
                style={{ width: "100%", height: 36 }}
                placeholder={""}
                label={t("today")}
              />
            </Col>
            <Col className="gutter-row" span={0.4}>
              <Divider
                type="vertical"
                style={{
                  height: "36px",
                }}
              />
            </Col>
            <Col span={5}>
              <Cselect style={{ width: "100%", height: 36 }} label={t("opr")} />
            </Col>
            <Col span={5}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("type")}
              />
            </Col>
            <Col span={1}>
              <Button
                className="btn-query"
                type="default"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  marginLeft: 25,
                  height: 36,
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

export default LogFollowUp;
