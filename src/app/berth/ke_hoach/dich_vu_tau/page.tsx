"use client";
import ActionButtons from "@/components/action-button";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { BiTrash } from "react-icons/bi";
import { IoMdSave } from "react-icons/io";

function TrainService() {
  const t = useTranslations("TrainService");
  const columnDefs = [
    {
      headerName: t("solution"),
      field: "solution",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("quantity"),
      field: "quantity",
      sortable: true,
      filter: true,
    },
  ];

  const rowData = [
    { solution: "CƯỚC TÀU LAI DẮT", quantity: "2" },
    { solution: "CƯỚC MỞ NẮP HẦM HÀNG", quantity: "2" },
    { solution: "CƯỚC BUỘC CỞI DÂY", quantity: "2" },
  ];
  return (
    <LayoutContent
      layoutType={2}
      content1={
        <>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              paddingBottom: 12,
            }}
            className=""
          >
            <Row>
              <Col span={8}>
                <InputShip />
              </Col>
            </Row>

            <Row
              style={{
                display: "flex",
                alignItems: "center",
              }}
            >
              <Col span={13}>
                <p className="">{t("services")}</p>
              </Col>
              <Col span={8}>
                <CcheckBox>{t("Departing from Berth to Buoy")}</CcheckBox>
              </Col>
              <Col span={3}>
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

            <Row gutter={12}>
              <Col span={6}>
                <CInputLabel label={t("solution")} />
              </Col>
              <Col span={6}>
                <CInputLabel label={t("quantity")} />
              </Col>
              <Col span={6}>
                <CInputLabel label={t("solution")} />
              </Col>
              <Col span={6}>
                <CInputLabel label={t("quantity")} />
              </Col>
            </Row>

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
            <TextArea
              showCount
              maxLength={200}
              placeholder={t("notes")}
              style={{ height: 210, resize: "none" }}
            />
          </div>
        </>
      }
      content2={
        <>
          <Row gutter={[12, 24]}>
            <Col span={24} style={{ fontWeight: 600 }}>
              {t("shipInfo")}
            </Col>
            <Col span={24} style={{ fontWeight: 600 }}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("nation")}
              />
            </Col>
            <Col span={24} style={{ fontWeight: 600 }}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("departurePort")}
              />
            </Col>
            <Col span={24} style={{ fontWeight: 600 }}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("destinationPort")}
              />
            </Col>
            <Col span={12} style={{ fontWeight: 600 }}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("shipAgent")}
              />
            </Col>
            <Col span={12} style={{ fontWeight: 600 }}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                label={t("ETAp/s")}
              />
            </Col>
            <Col span={24} style={{ fontWeight: 600 }}>
              <Cselect style={{ width: "100%", height: 36 }} label={t("LOA")} />
            </Col>
            <Col span={24} style={{ fontWeight: 600 }}>
              <Cselect style={{ width: "100%", height: 36 }} label={t("GRT")} />
            </Col>
            <Col span={24} style={{ fontWeight: 600 }}>
              <Cselect style={{ width: "100%", height: 36 }} label={t("DWT")} />
            </Col>
            <Col span={12} style={{ fontWeight: 600 }}>
              <CdatePicker
                style={{ width: "100%", height: 36 }}
                label={t("D&TImport")}
              />
            </Col>
            <Col span={12} style={{ fontWeight: 600 }}>
              <CdatePicker
                style={{ width: "100%", height: 36 }}
                label={t("D&TExport")}
              />
            </Col>
            <Col span={12} style={{ fontWeight: 600 }}>
              <CdatePicker
                style={{ width: "100%", height: 36 }}
                label={t("D&TImportLoad")}
              />
            </Col>
            <Col span={12} style={{ fontWeight: 600 }}>
              <CdatePicker
                style={{ width: "100%", height: 36 }}
                label={t("D&TExportLoad")}
              />
            </Col>
            <div
              style={{
                fontWeight: 600,
                display: "flex",
                justifyContent: "flex-end",
                width: "100%",
                paddingRight: 6,
                gap: 12,
              }}
            >
              <Button
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: 16,
                  height: 36,
                  color: "white",
                  backgroundColor: "#5DC9EF",
                }}
              >
                <IoMdSave size={20} />
                {t("save")}
              </Button>
              <Button
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: 16,
                  height: 36,
                  color: "white",
                  backgroundColor: "#D83232",
                }}
              >
                <BiTrash size={20} />
                {t("delete")}
              </Button>
            </div>
          </Row>
        </>
      }
    />
  );
}

export default TrainService;
