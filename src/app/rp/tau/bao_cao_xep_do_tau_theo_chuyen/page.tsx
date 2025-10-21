/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useRef, useState } from "react";
import "./style.scss";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getXepDoTauTheoChuyen } from "@/services/rp/api";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";

function VesselLoadingUnloadingReportByVoyage() {
  const [form] = Form.useForm();
  const t = useTranslations("VesselLoadingUnloadingReportByVoyage");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);

  // rowData should be an array for AgGrid
  const [rowData, setRowData] = useState<any[]>([]);
  const labelMap: Record<string, string> = {
    hangNoiDischarge: "Hàng nội - Discharge",
    hangNoiLoading: "Hàng nội - Loading",
    hangNgoaiDischarge: "Hàng ngoại - Discharge",
    hangNgoaiLoading: "Hàng ngoại - Loading",
    totalDischarge: "Tổng cộng - Discharge",
    totalLoading: "Tổng cộng - Loading",
    rowQuayCrane: "Quay Crane",
    rowTotal: "Tổng",
  };

  const transformApiToRows = (data: any) => {
    if (!data) return [];
    if (Array.isArray(data)) {
      // nếu API đã trả array thì đảm bảo item có giá trị
      return data.map((r: any, idx: number) => ({ item: r.item ?? `Hàng ${idx + 1}`, ...r }));
    }
    // data là object, map entries -> rows
    return Object.entries(data).map(([key, value]) => {
      return {
        item: labelMap[key] ?? key, // cột đầu tiên chứa tên object (readable)
        ...(value && typeof value === "object" ? value : {}),
      };
    });
  };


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

  const handleSelectedShip = (selectedShip: any) => {
    form.setFieldsValue({
      shipKey: selectedShip.shipKey,
    });
  };

  const fetchData = async (shipKey?: string, oprId?: string) => {
    try {
      const res = await getXepDoTauTheoChuyen(shipKey, oprId);
      const data = res?.data;
      const rows = transformApiToRows(data); // cho bảng 1 (columnDefs)

      // let rows: any[] = [];
      // if (Array.isArray(data)) {
      //   rows = data;
      // } else if (data && typeof data === "object") {
      //   // If object of rows like { id1: {...}, id2: {...} } => use values
      //   const values = Object.values(data);
      //   const allAreObjects = values.length > 0 && values.every((v) => v && typeof v === "object");
      //   rows = allAreObjects ? (values as any[]) : [data];
      // } else {
      //   rows = [];
      // }

      setRowData(rows);

      // show message correctly
      if (!rows || rows.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      console.log("error", error);
      showError(error?.message || "Lỗi khi truy vấn");
    }
  };

  const onFisnish = (values: any) => {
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
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Row gutter={12} style={{ width: "100%" }}>
              <Col span={8}>
                <Form.Item name={"shipKey"} style={{ margin: 0 }}>
                  <InputShip onSelectShip={handleSelectedShip} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name={"oprId"} style={{ margin: 0 }}>
                  <CoperatorSelect
                    isOpr
                    allowClear
                    style={{ width: "100%", height: 36 }}
                    label={t("Operator")}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Col className="gutter-row" >
              <Button
                className="btn-query"
                type="default"
                htmlType="submit"
                style={{
                  padding: "17px",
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
          </div>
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
              placeholder: "Tìm kiếm...",
              onInput: onFilterTextBoxChanged,
            }}
          />
        </>
      }
    />
  );
}

export default VesselLoadingUnloadingReportByVoyage;
