/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { getEDIFileFormat, getEDIFileName } from "@/services/edi/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

function EDIFileFormat() {
  const t = useTranslations("EDIFileFormat");
  const fileFormatGridRef = useRef<AgGridReact>(null);
  const fileNameGridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [rowData2, setRowData2] = useState<any[]>([]);
// const [rowDataTempFileFormat, setRowDataTempFileFormat] = useState<any[]>([]);
  // const [rowDataTempFileName, setRowDataTempFileName] = useState<any[]>([]);
  const [customerValue, setCustomerValue] = useState("");

  const fetchData = useCallback(async (customerValue: string) => {
      try {
        const res = await getEDIFileFormat(customerValue);
        const allData = res.data.data;
        // setRowDataTempFileFormat(allData);
        setRowData(allData);
      } catch (error: any) {
        toast.error(error.response.data);
      }
    }, []);

      useEffect(() => {
        if (customerValue) {
          fetchData(customerValue);
        }
      }, [fetchData, customerValue]);

        const onRowSelect = async () => {
          const selectedRows = fileFormatGridRef.current?.api.getSelectedRows();
          if (!selectedRows || selectedRows.length === 0) {
            toast.warning("No row selected.");
            return;
          }
      
          const rowData = selectedRows[0];
          const partnerCode = rowData.partnerCode;
          // setPartnerCode(partnerCode);
          // setPartnerType(rowData.partnerType);
      
          if (partnerCode) {
            try {
              const responseShipSchedule = await getEDIFileName(partnerCode);
              const detailData = Array.isArray(responseShipSchedule.data.data) ? responseShipSchedule.data.data : [];
              // setRowDataTempSchedule(detailData);
              setRowData2(detailData);
            } catch (error: any) {
              console.error("Error fetching ship schedule:", error);
              toast.error("Unable to fetch ship schedule data.");
            }
          }
        };
    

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
      field: "partnerCode",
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
      field: "ccEmail",
      sortable: true,
      filter: true,
      flex: 1,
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
                options={[
                  { value: "*", label: "*" },
                  { value: "opr", label: "Hãng tàu/Hãng khai thác" },
                ]}
                onChange={(value) => setCustomerValue(value)}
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
            gridRef={fileFormatGridRef}
            maxRowsVisible={14.35}
            columnFlex={1}
            onSelectionChanged={() => {
              onRowSelect();
              // onSelectionChanged();
            }}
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
            gridRef={fileNameGridRef}
            maxRowsVisible={14.35}
            columnFlex={1}
          />
        </>
      }
    />
  );
}

export default EDIFileFormat;
