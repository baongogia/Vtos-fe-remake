"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col } from "antd";
import { useTranslations } from "next-intl";
import React, { useRef } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function EDIFileFormat() {
  const t = useTranslations("EDIFileFormat");
  const gridRef = useRef<AgGridReact>(null);
  const rowData = [
    {
      partnerType: "*",
      customerCode: "DYS",
      description: "DYS",
      email: "khuong.lv@haiants.vn",
      ccMail: "Table Body",
    },
    {
      partnerType: "*",
      customerCode: "DYS",
      description: "DYS",
      email: "khuong.lv@haiants.vn",
      ccMail: "Table Body",
    },
    {
      partnerType: "*",
      customerCode: "DYS",
      description: "DYS",
      email: "khuong.lv@haiants.vn",
      ccMail: "Table Body",
    },
    {
      partnerType: "*",
      customerCode: "DYS",
      description: "DYS",
      email: "khuong.lv@haiants.vn",
      ccMail: "Table Body",
    },
    {
      partnerType: "*",
      customerCode: "DYS",
      description: "DYS",
      email: "khuong.lv@haiants.vn",
      ccMail: "Table Body",
    },
    {
      partnerType: "*",
      customerCode: "DYS",
      description: "DYS",
      email: "khuong.lv@haiants.vn",
      ccMail: "Table Body",
    },
  ];
  const columnDefs = [
    {
      headerName: t("partnerType"),
      field: "partnerType",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("customerCode"),
      field: "customerCode",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("description"),
      field: "description",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("email"),
      field: "email",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("ccMail"),
      field: "ccMail",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];

  const rowData2 = [
    {
      msgId: "MSG001",
      beginString: "Start1",
      fromDateFormat: "YYYY-MM-DD",
      toDateFormat: "DD-MM-YYYY",
      fileFormat: "CSV",
    },
    {
      msgId: "MSG002",
      beginString: "Start2",
      fromDateFormat: "MM-DD-YYYY",
      toDateFormat: "YYYY/MM/DD",
      fileFormat: "JSON",
    },
    {
      msgId: "MSG003",
      beginString: "Start3",
      fromDateFormat: "DD/MM/YYYY",
      toDateFormat: "MM-DD-YYYY",
      fileFormat: "XML",
    },
  ];

  const columnDefs2 = [
    {
      headerName: t("msgId"),
      field: "msgId",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("beginString"),
      field: "beginString",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("fromDateFormat"),
      field: "fromDateFormat",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("toDateFormat"),
      field: "toDateFormat",
      sortable: true,
      filter: true,
      flex: 1,
    },
    {
      headerName: t("fileFormat"),
      field: "fileFormat",
      sortable: true,
      filter: true,
      flex: 1,
    },
  ];
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Col span={6}>
              <Cselect
                style={{ width: "100%", height: 36 }}
                placeholder={t("customerType")}
              />
            </Col>
            <div
              className=""
              style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}
            >
              <Button
                className="btn-query"
                type="default"
                style={{
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  padding: 12,
                  height: 38,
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
              <ActionButtons
                onAdd={() => console.log("add")}
                onDelete={() => console.log("delete")}
                onSave={() => console.log("save")}
              />
            </div>
          </div>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={14.35}
            columnFlex={1}
          />
        </>
      }
      content2={
        <>
          <div
            className=""
            style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}
          >
            <Button
              className="btn-query"
              type="default"
              style={{
                border: "1px solid #EFB008",
                borderRadius: "4px",
                padding: 12,
                height: 38,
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
            <ActionButtons
              onAdd={() => console.log("add")}
              onDelete={() => console.log("delete")}
              onSave={() => console.log("save")}
            />
          </div>

          <AgGridComponent
            rowData={rowData2}
            columnDefs={columnDefs2}
            gridRef={gridRef}
            maxRowsVisible={14.35}
            columnFlex={1}
          />
        </>
      }
    />
  );
}

export default EDIFileFormat;
