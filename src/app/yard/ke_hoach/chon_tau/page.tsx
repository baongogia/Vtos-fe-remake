/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import {
  selectShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import { getSelectVessel } from "@/services/yard/api";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd"; // Import Modal và InputNumber từ Ant Design
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import "./index.scss";

// Định nghĩa interface SelectVessel
export interface SelectVessel {
  shipCode: string;
  shipYear: string;
  shipVoy: string;
  serviceIn: string;
  shippingLine: string;
  atb: string;
  atd: string;
}

const SelectVessel: React.FC = () => {
  const t = useTranslations("SelectVessel"); // Use translations for ContainerStatus
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const isInitialized = useRef(false);
  const [rowData, setRowData] = useState<SelectVessel[]>([]);
  const { shipData } = useSelector(selectShipData);
  console.log("shipData", shipData);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
    const handleDoubleClick = (event: RowDoubleClickedEvent) => {
    const selectedData = event.data;
    if (selectedData) {
      const shipKeyData = selectedData.shipCD;
      localStorage.setItem("shipCD", shipKeyData);
      localStorage.setItem("selectedData", JSON.stringify(selectedData));
      form.setFieldsValue({ shipCode: selectedData.shipCD });
      dispatch(updateShipData(selectedData));
      showSuccess(mes("succes"));
    }
  };

  const fetchDataCus = useCallback(async () => {
    // ✅ Tránh gọi API nhiều lần
    if (isInitialized.current) {
      return;
    }
    isInitialized.current = true;

    try {
      const res = await getSelectVessel();
      const allData = res.data.data;
      setRowData(allData);

      if (allData.length <= 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(error.response.data);
    }
  }, []);

  useEffect(() => {
    fetchDataCus();
  }, []);
  const columnDefs = useMemo<ColDef[]>(
    () => [
      { field: "shipCD", headerName: t("shipCode"), editable:false },
      { field: "shipYear", headerName: t("shipYear"), editable:false },
      { field: "shipVoy", headerName: t("shipVoy"), editable:false },
      { field: "laneCD", headerName: t("serviceIn"), editable:false },
      { field: "oprCD", headerName: t("shippingLine"), editable:false },
      {
        field: "berthDate",
        headerName: "ATB",
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        editable:false
      },
      {
        field: "atd",
        headerName: "ATD",
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : ""; // Định dạng khi hiển thị
        },
        editable:false
      },
    ],
    [t]
  );

  const dispatch = useDispatch();

  const handleClick = () => {
    const selectedNode = gridRef.current?.api.getSelectedNodes()?.[0];
    const selectedData = selectedNode?.data;
    if (selectedNode) {
      form.setFieldsValue({ shipCode: selectedData.shipCD });
      dispatch(updateShipData(selectedNode.data));
      localStorage.setItem("selectedData", JSON.stringify(selectedNode.data));
      showSuccess(mes("succes"));
    }
  };
  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const buttonProps = {
    return: (
      <>
        <div
          className="button-container"
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Form
            form={form}
            name="validateOnly"
            layout="vertical"
            className="antd-form"
          >
            <Row gutter={[12, 12]}>
              <Col className="gutter-row" span={24}>
                <Form.Item name="">
                  <Button
                    className="btn-query"
                    htmlType="submit"
                    style={{
                      width: "100%",
                      padding: "17px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#5DC9EF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                    onClick={handleClick}
                  >
                    {t("chooseShip")}
                  </Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      </>
    ),
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="select-vessel">
      <LayoutContent
        layoutType={1}
        content1={
          <>
            {/* </div> */}
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              rowSelection="single"
              maxRowsVisible={12}
              columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: mes("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                hideAdd: true,
                hideSave: true,
                hideDelete: true,
                hideDivider: true,
                buttonProps: buttonProps,
              }}
              onRowDoubleClicked={handleDoubleClick}
            />
          </>
        }
      />
    </div>
  );
};

export default SelectVessel;
