/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Col, TabsProps, Tabs, Button, Row } from "antd"; // Import Modal và InputNumber từ Ant Design
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import "./index.scss";
import ActionButtons from "@/components/action-button";
import AreaList from "./AreaList";
import SettingForm from "./SettingForm";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { deleteSetting, getSettingList } from "@/services/yard/api";
import CVesselSelect from "@/components/basicUI/CapiSelect/VesselSelect";
import CVesselYearSelect from "@/components/basicUI/CapiSelect/VesselYearSelect";
import CVesselVoySelect from "@/components/basicUI/CapiSelect/VesselVoySelect";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  shipCD?: string;
  shipYear?: string;
  shipVoy?: string;
  cntrClass?: string;
  oprCD?: string;
  status?: string;
}

const RegionalPlan: React.FC = () => {
  const t = useTranslations("RegionalPlan");
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [ship, setShip] = useState<any | undefined>();
  const [selectedShipCD, setSelectedShipCD] = useState<string>("");
  const [selectShipYear, setSelectShipYear] = useState<string>("");
  // const [selectedShipVoy, setSelectedShipVoy] = useState<string>("");

  const fetchDataCus = async (
    shipCD?: string,
    shipYear?: string,
    shipVoy?: string,
    cntrClass?: string,
    oprCD?: string,
    status?: string
  ) => {
    try {
      const searchFilter: any = [];
      const res = await getSettingList(
        searchFilter,
        shipCD,
        shipYear,
        shipVoy,
        cntrClass,
        oprCD,
        status
      );
      const allData = res.data.data; // Retrieve all data
      setRowData(allData);


                if (allData.length <= 0) {
                  showWarning(mes("nofind")); // Không tìm thấy
                } else {
                  showSuccess(mes("successs")); // Tải dữ liệu thành công
                }
    } catch (error: any) {
      showError(error.response.data);
    }
  };

  const onFinish = (values: FormValues) => {
    fetchDataCus(
      values.shipCD,
      values.shipYear,
      values.shipVoy,
      values.cntrClass,
      values.oprCD,
      values.status
    );
  };

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";
    fetchDataCus();

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const columnDefsSettingList = useMemo<ColDef[]>(() => [
    { field: "shipCD", headerName: t("shipID"), editable: true },
    { field: "shipYear", headerName: t("shipYear"), editable: true },
    { field: "shipVoy", headerName: t("shipVoy"), editable: true },
    { field: "oprCD", headerName: t("oprID"), editable: true },
    { field: "typeCD", headerName: t("typeID"), editable: true },
    { field: "cargoType", headerName: t("cargoType"), editable: true },
    { field: "dmgCond", headerName: t("dmgCond"), editable: true },
    { field: "sz", headerName: t("size"), editable: true },
    { field: "hcChk", headerName: t("hcCHK"), editable: true },
    { field: "pod", headerName: t("pod"), editable: true },
    { field: "fpol", headerName: t("fpod"), editable: true },
    { field: "fe", headerName: t("fullEmpty"), editable: true },
    { field: "cntrClass", headerName: t("cntrClass"), editable: true },
  ], [t]); 

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("settingForm"),
      children: <SettingForm shipData={ship} />,
    },
    {
      key: "2",
      label: t("areaList"),
      children: <AreaList shipData={ship} />,
    },
  ];

  const onRowSelect = async () => {
    if (!gridRef?.current) {
      console.error("gridRef is not attached.");
      return;
    }

    const selectedRows = gridRef.current.api.getSelectedRows();

    if (!selectedRows || selectedRows.length === 0) {
      showWarning(mes("warning.noRowsSelect"));
      setShip(undefined); // Xóa dữ liệu nếu không có hàng nào được chọn
      return;
    }

    setShip(selectedRows[0]); // Gán dữ liệu cho SettingForm
  };

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];

      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            await deleteSetting(data.id);
            fetchDataCus();
          }
          // Dù có id hay không, cũng xóa dòng khỏi rowData
          const index = remainingRows.findIndex(
            (row) => row.classCode === data.classCode
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
  }, [rowData, mes]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="regionalPlan-area">
    <LayoutContent
      layoutType={2}
      content1={
        <>
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <div
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <h4 className="title-t">{t("settingList")}</h4>
              <Row gutter={[12, 12]} className="filter-area">
                <Col span={8}>
                  <Form.Item name="shipCD">
                    <CVesselSelect
                      label={t("shipCode")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      onChange={(value) => setSelectedShipCD(value)}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="shipYear">
                    <CVesselYearSelect
                      label={t("shipYear")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      shipCD={selectedShipCD}
                      onChange={(value) => setSelectShipYear(value)}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="shipVoy">
                    <CVesselVoySelect
                      label={t("shipVoy")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                      shipCD={selectedShipCD}
                      shipYear={selectShipYear}
                      // onChange={(value) => setSelectedShipVoy(value)}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="cntrClass">
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("enterdirection")}`}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                    isOpr
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("operator")}`}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="status">
                    <CFESelect
                      style={{
                        width: "100%",
                        height: "36px",
                        borderRadius: "8px",
                      }}
                      label={`${t("feType")}`}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
              >
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    height: "36px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    opacity: "1",
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} />
                  {t("query")}
                </Button>
                <ActionButtons
                  hideAdd
                  hideSave
                  onAdd={() => console.log("Add")}
                  onSave={() => console.log("Save")}
                  onDelete={deleteRow}
                />
              </div>
            </div>
          </Form>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefsSettingList}
            gridRef={gridRef}
            maxRowsVisible={6}
            rowSelection="single"
            onSelectionChanged={onRowSelect}
          />
        </>
      }
      content2={<Tabs defaultActiveKey="1" items={items} />}
    />
   </div>
  );
};

export default RegionalPlan;
