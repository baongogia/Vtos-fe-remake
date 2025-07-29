/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState, useEffect } from "react";
import "./style.scss";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getXepDoTauTheoChuyen } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

function VesselLoadingUnloadingReportByVoyage() {
  const [form] = Form.useForm();
  const t = useTranslations("VesselLoadingUnloadingReportByVoyage");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const columnDefs = [
    { headerName: t("Item"), field: "item" },
    {
      headerName: t("Discharged VSL-CY"),
      children: [
        {
          headerName: "20'",
          children: [
            { headerName: "LD", field: "CY_20F" },
            { headerName: "MT", field: "CY_20E" },
            { headerName: "DG", field: "CY_20D" },
            { headerName: "OG", field: "CY_20O" },
          ],
        },
        {
          headerName: "40'",
          children: [
            { headerName: "LD", field: "CY_40F" },
            { headerName: "MT", field: "CY_40E" },
            { headerName: "DG", field: "CY_40D" },
            { headerName: "OG", field: "CY_40O" },
          ],
        },
        {
          headerName: "45'",
          children: [
            { headerName: "LD", field: "CY_45F" },
            { headerName: "MT", field: "CY_45E" },
            { headerName: "DG", field: "CY_45D" },
            { headerName: "OG", field: "CY_45O" },
          ],
        },
      ],
    },
    {
      headerName: t("Discharged SHIPSIDE"),
      children: [
        {
          headerName: "20'",
          children: [
            { headerName: "LD", field: "SS_20F" },
            { headerName: "MT", field: "SS_20E" },
            { headerName: "DG", field: "SS_20D" },
            { headerName: "OG", field: "SS_20O" },
          ],
        },
        {
          headerName: "40'",
          children: [
            { headerName: "LD", field: "SS_40F" },
            { headerName: "MT", field: "SS_40E" },
            { headerName: "DG", field: "SS_40D" },
            { headerName: "OG", field: "SS_40O" },
          ],
        },
        {
          headerName: "45'",
          children: [
            { headerName: "LD", field: "SS_45F" },
            { headerName: "MT", field: "SS_45E" },
            { headerName: "DG", field: "SS_45D" },
            { headerName: "OG", field: "SS_45G" },
          ],
        },
      ],
    },
    {
      headerName: t("TOTAL"),
      children: [
        {
          headerName: "20'",
          children: [
            { headerName: "LD", field: "T_20F" },
            { headerName: "MT", field: "T_20E" },
            { headerName: "DG", field: "T_20D" },
            { headerName: "OG", field: "T_20O" },
          ],
        },
        {
          headerName: "40'",
          children: [
            { headerName: "LD", field: "T_40F" },
            { headerName: "MT", field: "T_40E" },
            { headerName: "DG", field: "T_40D" },
            { headerName: "OG", field: "T_40O" },
          ],
        },
        {
          headerName: "45'",
          children: [
            { headerName: "LD", field: "T_45F" },
            { headerName: "MT", field: "T_45E" },
            { headerName: "DG", field: "T_45D" },
            { headerName: "OG", field: "T_45O" },
          ],
        },
        {
          headerName: "BOX",
          field: "BOX",
        },
      ],
    },
    {
      headerName: "TEUS",
      field: "TEUS",
    },
  ];
  const columnDefs2 = [
    { headerName: t("Item"), field: "item" },
    {
      headerName: t("Discharged VSL-CY"),
      children: [
        {
          headerName: "20'",
          children: [
            { headerName: "LD", field: "vslCy20Ld" },
            { headerName: "MT", field: "vslCy20Mt" },
            { headerName: "DG", field: "vslCy20Dg" },
            { headerName: "OG", field: "vslCy20Og" },
          ],
        },
        {
          headerName: "40'",
          children: [
            { headerName: "LD", field: "vslCy40Ld" },
            { headerName: "MT", field: "vslCy40Mt" },
            { headerName: "DG", field: "vslCy40Dg" },
            { headerName: "OG", field: "vslCy40Og" },
          ],
        },
        {
          headerName: "45'",
          children: [
            { headerName: "LD", field: "vslCy45Ld" },
            { headerName: "MT", field: "vslCy45Mt" },
            { headerName: "DG", field: "vslCy45Dg" },
            { headerName: "OG", field: "vslCy45Og" },
          ],
        },
      ],
    },
    {
      headerName: t("Discharged SHIPSIDE"),
      children: [
        {
          headerName: "20'",
          children: [
            { headerName: "LD", field: "shipSide20Ld" },
            { headerName: "MT", field: "shipSide20Mt" },
            { headerName: "DG", field: "shipSide20Dg" },
            { headerName: "OG", field: "shipSide20Og" },
          ],
        },
        {
          headerName: "40'",
          children: [
            { headerName: "LD", field: "shipSide40Ld" },
            { headerName: "MT", field: "shipSide40Mt" },
            { headerName: "DG", field: "shipSide40Dg" },
            { headerName: "OG", field: "shipSide40Og" },
          ],
        },
        {
          headerName: "45'",
          children: [
            { headerName: "LD", field: "shipSide45Ld" },
            { headerName: "MT", field: "shipSide45Mt" },
            { headerName: "DG", field: "shipSide45Dg" },
            { headerName: "OG", field: "shipSide45Og" },
          ],
        },
      ],
    },
    {
      headerName: t("TOTAL"),
      children: [
        {
          headerName: "20'",
          children: [
            { headerName: "LD", field: "total20Ld" },
            { headerName: "MT", field: "total20Mt" },
            { headerName: "DG", field: "total20Dg" },
            { headerName: "OG", field: "total20Og" },
          ],
        },
        {
          headerName: "40'",
          children: [
            { headerName: "LD", field: "total40Ld" },
            { headerName: "MT", field: "total40Mt" },
            { headerName: "DG", field: "total40Dg" },
            { headerName: "OG", field: "total40Og" },
          ],
        },
        {
          headerName: "45'",
          children: [
            { headerName: "LD", field: "total45Ld" },
            { headerName: "MT", field: "total45Mt" },
            { headerName: "DG", field: "total45Dg" },
            { headerName: "OG", field: "total45Og" },
          ],
        },
        {
          headerName: "BOX",
          field: "total40Box",
        },
      ],
    },
  ];
  const getRowData = useCallback(() => [
    {
      item: t("discharged"),
      vslCy20Ld: 10,
      vslCy20Mt: 5,
      vslCy20Dg: 2,
      vslCy20Og: 1,
      vslCy40Ld: 20,
      vslCy40Mt: 10,
      vslCy40Dg: 4,
      vslCy40Og: 2,
      vslCy45Ld: 5,
      vslCy45Mt: 3,
      vslCy45Dg: 1,
      vslCy45Og: 0,
      shipSide20Ld: 8,
      shipSide20Mt: 4,
      shipSide20Dg: 1,
      shipSide20Og: 0,
      shipSide40Ld: 15,
      shipSide40Mt: 6,
      shipSide40Dg: 3,
      shipSide40Og: 1,
      shipSide45Ld: 4,
      shipSide45Mt: 2,
      shipSide45Dg: 1,
      shipSide45Og: 0,
      total20Ld: 18,
      total20Mt: 9,
      total20Dg: 3,
      total20Og: 1,
      total40Ld: 35,
      total40Mt: 16,
      total40Dg: 7,
      total40Og: 3,
      total45Ld: 9,
      total45Mt: 5,
      total45Dg: 2,
      total45Og: 0,
      total40Box: 120,
      total45Teus: 240,
    },
    {
      item: t("domestic"),
      vslCy20Ld: 5,
      vslCy20Mt: 2,
      vslCy20Dg: 1,
      vslCy20Og: 0,
      vslCy40Ld: 10,
      vslCy40Mt: 4,
      vslCy40Dg: 2,
      vslCy40Og: 1,
      vslCy45Ld: 2,
      vslCy45Mt: 1,
      vslCy45Dg: 0,
      vslCy45Og: 0,
      shipSide20Ld: 6,
      shipSide20Mt: 2,
      shipSide20Dg: 0,
      shipSide20Og: 1,
      shipSide40Ld: 12,
      shipSide40Mt: 5,
      shipSide40Dg: 1,
      shipSide40Og: 0,
      shipSide45Ld: 2,
      shipSide45Mt: 1,
      shipSide45Dg: 0,
      shipSide45Og: 0,
      total20Ld: 11,
      total20Mt: 4,
      total20Dg: 1,
      total20Og: 1,
      total40Ld: 22,
      total40Mt: 9,
      total40Dg: 3,
      total40Og: 1,
      total45Ld: 4,
      total45Mt: 2,
      total45Dg: 0,
      total45Og: 0,
      total40Box: 60,
      total45Teus: 120,
    },
    {
      item: t("foreign"),
      vslCy20Ld: 5,
      vslCy20Mt: 3,
      vslCy20Dg: 1,
      vslCy20Og: 1,
      vslCy40Ld: 10,
      vslCy40Mt: 6,
      vslCy40Dg: 2,
      vslCy40Og: 1,
      vslCy45Ld: 3,
      vslCy45Mt: 2,
      vslCy45Dg: 1,
      vslCy45Og: 1,
      shipSide20Ld: 5,
      shipSide20Mt: 3,
      shipSide20Dg: 1,
      shipSide20Og: 0,
      shipSide40Ld: 9,
      shipSide40Mt: 5,
      shipSide40Dg: 2,
      shipSide40Og: 1,
      shipSide45Ld: 3,
      shipSide45Mt: 1,
      shipSide45Dg: 1,
      shipSide45Og: 0,
      total20Ld: 10,
      total20Mt: 6,
      total20Dg: 2,
      total20Og: 1,
      total40Ld: 19,
      total40Mt: 11,
      total40Dg: 4,
      total40Og: 2,
      total45Ld: 6,
      total45Mt: 3,
      total45Dg: 2,
      total45Og: 1,
      total40Box: 80,
      total45Teus: 160,
    },
    {
      item: t("totalSummary"),
      vslCy20Ld: 20,
      vslCy20Mt: 10,
      vslCy20Dg: 5,
      vslCy20Og: 2,
      vslCy40Ld: 40,
      vslCy40Mt: 20,
      vslCy40Dg: 10,
      vslCy40Og: 4,
      vslCy45Ld: 10,
      vslCy45Mt: 6,
      vslCy45Dg: 2,
      vslCy45Og: 1,
      shipSide20Ld: 18,
      shipSide20Mt: 10,
      shipSide20Dg: 2,
      shipSide20Og: 1,
      shipSide40Ld: 35,
      shipSide40Mt: 17,
      shipSide40Dg: 5,
      shipSide40Og: 2,
      shipSide45Ld: 8,
      shipSide45Mt: 4,
      shipSide45Dg: 1,
      shipSide45Og: 0,
      total20Ld: 38,
      total20Mt: 20,
      total20Dg: 7,
      total20Og: 3,
      total40Ld: 74,
      total40Mt: 37,
      total40Dg: 15,
      total40Og: 7,
      total45Ld: 18,
      total45Mt: 10,
      total45Dg: 4,
      total45Og: 1,
      total40Box: 260,
      total45Teus: 520,
    },
    {
      item: t("loading"),
      vslCy20Ld: 0,
      vslCy20Mt: 0,
      vslCy20Dg: 0,
      vslCy20Og: 0,
      vslCy40Ld: 0,
      vslCy40Mt: 0,
      vslCy40Dg: 0,
      vslCy40Og: 0,
      vslCy45Ld: 0,
      vslCy45Mt: 0,
      vslCy45Dg: 0,
      vslCy45Og: 0,
      shipSide20Ld: 16,
      shipSide20Mt: 8,
      shipSide20Dg: 4,
      shipSide20Og: 0,
      shipSide40Ld: 40,
      shipSide40Mt: 20,
      shipSide40Dg: 8,
      shipSide40Og: 4,
      shipSide45Ld: 8,
      shipSide45Mt: 4,
      shipSide45Dg: 2,
      shipSide45Og: 0,
      total20Ld: 16,
      total20Mt: 8,
      total20Dg: 4,
      total20Og: 0,
      total40Ld: 40,
      total40Mt: 20,
      total40Dg: 8,
      total40Og: 4,
      total45Ld: 8,
      total45Mt: 4,
      total45Dg: 2,
      total45Og: 0,
      total40Box: 120,
      total45Teus: 240,
    },
    {
      item: t("domestic"),
      vslCy20Ld: 10,
      vslCy20Mt: 4,
      vslCy20Dg: 2,
      vslCy20Og: 0,
      vslCy40Ld: 20,
      vslCy40Mt: 8,
      vslCy40Dg: 4,
      vslCy40Og: 2,
      vslCy45Ld: 4,
      vslCy45Mt: 2,
      vslCy45Dg: 0,
      vslCy45Og: 0,
      shipSide20Ld: 12,
      shipSide20Mt: 4,
      shipSide20Dg: 0,
      shipSide20Og: 2,
      shipSide40Ld: 24,
      shipSide40Mt: 10,
      shipSide40Dg: 2,
      shipSide40Og: 0,
      shipSide45Ld: 4,
      shipSide45Mt: 2,
      shipSide45Dg: 0,
      shipSide45Og: 0,
      total20Ld: 22,
      total20Mt: 8,
      total20Dg: 2,
      total20Og: 2,
      total40Ld: 44,
      total40Mt: 18,
      total40Dg: 6,
      total40Og: 2,
      total45Ld: 8,
      total45Mt: 4,
      total45Dg: 0,
      total45Og: 0,
      total40Box: 120,
      total45Teus: 240,
    },
    {
      item: t("foreign"),
      vslCy20Ld: 10,
      vslCy20Mt: 6,
      vslCy20Dg: 2,
      vslCy20Og: 2,
      vslCy40Ld: 20,
      vslCy40Mt: 12,
      vslCy40Dg: 4,
      vslCy40Og: 2,
      vslCy45Ld: 6,
      vslCy45Mt: 4,
      vslCy45Dg: 2,
      vslCy45Og: 2,
      shipSide20Ld: 10,
      shipSide20Mt: 6,
      shipSide20Dg: 2,
      shipSide20Og: 0,
      shipSide40Ld: 18,
      shipSide40Mt: 10,
      shipSide40Dg: 4,
      shipSide40Og: 2,
      shipSide45Ld: 6,
      shipSide45Mt: 2,
      shipSide45Dg: 2,
      shipSide45Og: 0,
      total20Ld: 20,
      total20Mt: 12,
      total20Dg: 4,
      total20Og: 2,
      total40Ld: 38,
      total40Mt: 22,
      total40Dg: 8,
      total40Og: 4,
      total45Ld: 12,
      total45Mt: 6,
      total45Dg: 4,
      total45Og: 2,
      total40Box: 160,
      total45Teus: 320,
    },
    {
      item: t("totalSummary"),
      vslCy20Ld: 40,
      vslCy20Mt: 20,
      vslCy20Dg: 10,
      vslCy20Og: 4,
      vslCy40Ld: 80,
      vslCy40Mt: 40,
      vslCy40Dg: 20,
      vslCy40Og: 8,
      vslCy45Ld: 20,
      vslCy45Mt: 12,
      vslCy45Dg: 4,
      vslCy45Og: 2,
      shipSide20Ld: 36,
      shipSide20Mt: 20,
      shipSide20Dg: 4,
      shipSide20Og: 2,
      shipSide40Ld: 70,
      shipSide40Mt: 34,
      shipSide40Dg: 10,
      shipSide40Og: 4,
      shipSide45Ld: 16,
      shipSide45Mt: 8,
      shipSide45Dg: 2,
      shipSide45Og: 0,
      total20Ld: 76,
      total20Mt: 40,
      total20Dg: 14,
      total20Og: 6,
      total40Ld: 148,
      total40Mt: 74,
      total40Dg: 30,
      total40Og: 14,
      total45Ld: 36,
      total45Mt: 20,
      total45Dg: 8,
      total45Og: 2,
      total40Box: 520,
      total45Teus: 1040,
    },
    {
      item: t("grandTotal"),
      vslCy20Ld: 40,
      vslCy20Mt: 20,
      vslCy20Dg: 10,
      vslCy20Og: 4,
      vslCy40Ld: 80,
      vslCy40Mt: 40,
      vslCy40Dg: 20,
      vslCy40Og: 8,
      vslCy45Ld: 20,
      vslCy45Mt: 12,
      vslCy45Dg: 4,
      vslCy45Og: 2,
      shipSide20Ld: 36,
      shipSide20Mt: 20,
      shipSide20Dg: 4,
      shipSide20Og: 2,
      shipSide40Ld: 70,
      shipSide40Mt: 34,
      shipSide40Dg: 10,
      shipSide40Og: 4,
      shipSide45Ld: 16,
      shipSide45Mt: 8,
      shipSide45Dg: 2,
      shipSide45Og: 0,
      total20Ld: 76,
      total20Mt: 40,
      total20Dg: 14,
      total20Og: 6,
      total40Ld: 148,
      total40Mt: 74,
      total40Dg: 30,
      total40Og: 14,
      total45Ld: 36,
      total45Mt: 20,
      total45Dg: 8,
      total45Og: 2,
      total40Box: 520,
      total45Teus: 1040,
    },
  ], [t]);

  const [rowData, setRowData] = useState(getRowData);

  useEffect(() => {
    setRowData(getRowData());
  }, [getRowData]);

  const handleSelectedShip = (selectedShip: any) => {
    form.setFieldsValue({
      shipKey: selectedShip.shipKey,
    });
  };

  const fetchData = async (shipKey?: string, oprId?: string) => {
    try {
      const res = await getXepDoTauTheoChuyen(shipKey, oprId);
      const data = res.data.data;
      setRowData(data);
      if (data) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      console.log("error", error);
      showError(error.message);
    }
  };

  const onFisnish = (values: any) => {
    console.log("values", values);
    fetchData(values.shipKey || "", values.oprId || "");
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <LayoutContent
      layoutType={9}
      content1={
        <Form form={form} onFinish={onFisnish}>
          <Row gutter={12}>
            <Col span={7}>
              <Form.Item name={"shipKey"} style={{ margin: 0 }}>
                <InputShip onSelectShip={handleSelectedShip} />
              </Form.Item>
            </Col>
            <Col span={7}>
              <Form.Item name={"oprId"} style={{ margin: 0 }}>
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("Operator")}
                />
              </Form.Item>
            </Col>
            <Col style={{ position: "relative" }} span={8}>
              <textarea
                style={{
                  position: "absolute",
                  width: "98%",
                  top: 0,
                  padding: 1,
                  textIndent: 4,
                  fontWeight: 600,
                  minHeight: 30,
                  zIndex: 1,
                }}
                placeholder={t("note")}
              />
            </Col>
            <Col className="gutter-row" span={2}>
              <Button
                className="btn-query"
                type="default"
                htmlType="submit"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </Form>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: mes("search"),
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      }
      content3={
        <>
          <AgGridComponent
            rowData={[]}
            columnDefs={columnDefs2}
            maxRowsVisible={4}
            columnFlex={0}
            gridRef={React.createRef()}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: ("Tìm kiếm..."),
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      }
    />
  );
}

export default VesselLoadingUnloadingReportByVoyage;
