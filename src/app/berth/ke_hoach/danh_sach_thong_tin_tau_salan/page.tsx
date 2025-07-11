/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CselectVesselType from "@/components/basicUI/CapiSelect/VesselTypeSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { dtoVessel } from "@/model/om/chon_tau/vessel";
import { getShipBargeList } from "@/services/berth/api";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError } from "@/hooks/useNotification";

interface FormValues {
  vesselType?: string;
  oprID?: string;
  shipCD?: string;
  shipName?: string;
}
function ShipBargeInformationList() {
  const t = useTranslations("ShipBargeInformationList");
  const mes = useTranslations("HandleNotion")
  const [rowData, setRowData] = useState<dtoVessel[]>([]);
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();

  const fetchData = useCallback(
    async (
      vesselType?: string,
      oprID?: string,
      shipCD?: string,
      shipName?: string
    ) => {
      try {
        const searchFilter: any = [];
        if (vesselType) {
          searchFilter.push({
            key: "vesselType",
            type: FilterOperationType.InStrings,
            value: vesselType,
          });
        }
        if (oprID)
          searchFilter.push({
            key: "oprID",
            type: FilterOperationType.IContains,
            value: oprID,
          });
        if (shipCD)
          searchFilter.push({
            key: "shipCD",
            type: FilterOperationType.IContains,
            value: shipCD,
          });
        if (shipName)
          searchFilter.push({
            key: "shipName",
            type: FilterOperationType.IContains,
            value: shipName,
          });
        const res = await getShipBargeList(searchFilter);
        console.log(vesselType);

        setRowData(res.data.data);
      } catch (error: any) {
        console.log(error);
        showError(mes("error.serverInfor"));
        console.log(error);
      }
    },
    []
  );

  const columnDefs = [
    { headerName: t("maTau"), field: "shipCD", sortable: true, filter: true },
    {
      headerName: t("tenTau"),
      field: "shipName",
      sortable: true,
      filter: true,
    },
    { headerName: t("hangTau"), field: "oprID", sortable: true, filter: true },
    {
      headerName: t("callSign"),
      field: "callSign",
      sortable: true,
      filter: true,
    },
    { headerName: t("imo"), field: "imo", sortable: true, filter: true },
    { headerName: t("loa"), field: "nLoa", sortable: true, filter: true },
    {
      headerName: t("thuTu"),
      field: "inUseCount",
      sortable: true,
      filter: true,
    },
    { headerName: t("nhom"), field: "grw", sortable: true, filter: true },
    { headerName: t("ghiChu"), field: "note", sortable: true, filter: true },
  ];

  const onFinish = (values: FormValues) => {
    fetchData(values.vesselType, values.oprID, values.shipCD, values.shipName);
  };

  useEffect(() => {
    fetchData(); // Không truyền tham số để lấy toàn bộ dữ liệu
  }, [fetchData]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <>
          <Form
            form={form}
            onFinish={onFinish}
            // style={{
            //   display: "flex",
            //   justifyContent: "space-between",
            //   gap: "12px",
            // }}
            layout="inline"
          >
            <Row style={{ width: "100%" }}>
              <Col style={{ width: "23%" }}>
                <Form.Item name="vesselType">
                  <CselectVesselType
                    style={{ width: "100%", height: 36 }}
                    label={t("type")}
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "23%" }}>
                <Form.Item name="oprID">
                  <CoperatorSelect
                    style={{ width: "100%", height: 36 }}
                    label={t("shipBrand")}
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "23%" }}>
                <Form.Item name="shipCD">
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={t("shipCode")}
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "23%" }}>
                <Form.Item name="shipName">
                  <CInputLabel
                    style={{ width: "100%", height: 36 }}
                    label={t("shipName")}
                  />
                </Form.Item>
              </Col>
              <Col style={{ width: "8%" }}>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    textAlign: "center",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    width: "100%",
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>
          </Form>
        </>
      }
      content2={
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              paddingBottom: "12px",
            }}
          >
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={10}
            columnFlex={0}
            gridRef={gridRef}
            showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              
          />
        </>
      }
    />
  );
}

export default ShipBargeInformationList;
