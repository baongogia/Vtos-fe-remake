/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/rules-of-hooks */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess } from "@/hooks/useNotification";
import { emptyRequestApi } from "@/services/so/empty_request/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Input, message, Row, Select, Spin } from "antd";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FaCheck } from "react-icons/fa";
import LayoutContent from "./../../../../components/layoutContent/index";
import "./style.scss";
import { filterQueryStringParams } from "@/utils/client/filter";

type filterContainerType = {
  cntrNo?: string;
  block?: string;
  cArea?: string;
};

const defaultSearch = {
  cntrNo: undefined,
  block: "1",
  cArea: "1",
};

export default function page() {
  const t = useTranslations("EmptyRequest");
  const [filterContainer, setFilterContainer] =
    useState<filterContainerType>(defaultSearch);
  const [orderRows, setOrderRows] = useState<any[]>([]);
  const firstGridRef = useRef<AgGridReact>(null);
  const secondGridRef = useRef<AgGridReact>(null);
  const [selectedContainer, setSelectedContainer] = useState<any>();
  const [selectedOrder, setSelectedOrder] = useState<any>();
  const [containerRows, setContainerRows] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  dayjs.extend(utc);
  dayjs.extend(timezone);

  useEffect(() => {}, [selectedContainer]);

  const containerColumns: ColDef[] = [
    {
      headerName: t("containerNumber"),
      field: "cntrNo",
      editable: false,
    },
    { headerName: t("status"), field: "contCondition", editable: false },
    { headerName: t("location"), field: "yardPosition", editable: false },
    { headerName: t("yardStock"), field: "soNgayTonKho", editable: false },
    { headerName: t("destinationPort"), field: "fpod", editable: false },
  ];

  const ordersColumns: ColDef[] = [
    { headerName: t("orderNumber"), field: "eirNo", editable: false },
    { headerName: t("truckNumber"), field: "truckNo", editable: false },
    {
      headerName: t("time"),
      field: "timeIn",
      editable: false,
      valueFormatter: (params) =>
        dayjs(params.value).tz("Asia/Ho_Chi_Minh").format("DD/MM/YYYY HH:mm"),
    },
  ];

  const handleLoadOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const resultLoad = await emptyRequestApi.getEmptyOrders();
      if (resultLoad.data?.data?.length) {
        const resData = resultLoad.data?.data;
        setOrderRows(resData);
      }
    } catch (error) {
      console.error(error);
      message.error(t("loadFailMessage"));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  const handleMapQuery = (order: any, filter?: any) => {
    const listFilter: any = [];
    for (const key in order) {
      const valueItem = order[key];
      if (order[key]) {
        listFilter.push({
          key,
          value: valueItem,
        });
      }
    }
    if (filter) {
      for (const key in filter) {
        const valueItem = filter[key];
        if (filter[key] && valueItem !== "1") {
          listFilter.push({
            key,
            value: valueItem,
          });
        }
      }
    }
    return filterQueryStringParams(listFilter);
  };

  const handleLoadContStacking = useCallback(
    async (order: any, filter?: any) => {
      setIsLoading(true);
      try {
        if (!order.oprCD || !order.isoSztp) {
          return;
        }
        const queryString = handleMapQuery(order, filter);
        const resultLoad = await emptyRequestApi.getStackingContainer(
          queryString
        );
        if (resultLoad.data?.data?.length) {
          const resData = resultLoad.data?.data;
          setContainerRows(resData);
        } else {
          setContainerRows([]);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      const dataSend = {
        cntrDetailId: selectedContainer.id,
        gateMonitorId: selectedOrder.id,
      };
      const resultComplete = await emptyRequestApi.completeEmptyRequest(
        dataSend
      );
      if (!resultComplete.data?.errorCode) {
        showSuccess("Cấp container thành công!");
        // Fetch lại cả orders và container stacking
        // await handleLoadOrders();
        // if (selectedOrder) {
        //   await handleLoadContStacking(
        //     {
        //       oprCD: selectedOrder.oprCD,
        //       isoSztp: selectedOrder.isoSztp,
        //     },
        //     filterContainer
        //   );
        // }
        
        // Filter for order's grid
        const newOrderRows = orderRows.filter((order) => {
          return order.id !== selectedOrder.id
        })

        // Update state order row
        setOrderRows(newOrderRows)

        // Reset selectOrder and selectContainer infomation after submit
        setSelectedOrder(undefined);
        setSelectedContainer(undefined);

        // Reset data in container's grid
        setContainerRows([]);

        // Call handleLoadOrders to sync order data
        handleLoadOrders();
      } else {
        showError("Không thể cấp container, vui lòng thử lại!");
      }
    } catch (error) {
      console.error(error);
      showError("Có lỗi xảy ra khi cấp container, vui lòng thử lại!");
    } finally {
      setIsLoading(false);
    }
  };

  const onFilterTextBoxChanged = useCallback(() => {
    firstGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (!selectedOrder) {
      return;
    }
    handleLoadContStacking({
      oprCD: selectedOrder.oprCD,
      isoSztp: selectedOrder.isoSztp,
    });
  }, [selectedOrder, handleLoadContStacking]);

  useEffect(() => {
    handleLoadOrders();
  }, [handleLoadOrders]);

  return (
    <Spin spinning={isLoading}>
      <LayoutContent
        layoutType={5}
        option={{ sizeAdjust: [3.5, 6.5], floatButton: true }}
        content1={
          <div className="left left-panel">
            <Row>
              <Col span={24} style={{ marginTop: "10px" }}>
                <div className="aggrid-modern">
                  <AgGridComponent
                    showSearch={true}
                    rowData={orderRows}
                    columnDefs={ordersColumns}
                    gridRef={firstGridRef as React.RefObject<AgGridReact<any>>}
                    rowSelection="single"
                    showExportExcel={false}
                    columnFlex={1}
                    maxRowsVisible={12}
                    onRowDoubleClicked={(event) => {
                      const rowData = event.data;
                      setSelectedOrder(rowData);
                    }}
                    inputSearchProps={{
                      id: "filter-text-box",
                      placeholder: "Tìm kiếm",
                      onInput: onFilterTextBoxChanged,
                    }}
                  />
                </div>
              </Col>
            </Row>
          </div>
        }
        content2={
          <div className="content_empty right-panel">
            <div className="top">
              <div className="top__title">
                <h1>
                  {t("orderNumberTitle")}: {selectedOrder?.eirNo}
                </h1>
              </div>
              <div className="top__content">
                <Row gutter={[16, 8]}>
                  <Col
                    xs={12}
                    sm={6}
                    md={4}
                    lg={4}
                    xl={6}
                    className="top__content--item"
                  >
                    <span>{t("operator")}: </span>
                    <span>{selectedOrder?.oprCD}</span>
                  </Col>
                  <Col
                    xs={12}
                    sm={6}
                    md={4}
                    lg={4}
                    xl={6}
                    className="top__content--item"
                  >
                    <span>{t("size")}: </span>
                    <span>{selectedOrder?.isoSztp}</span>
                  </Col>
                  <Col
                    xs={12}
                    sm={12}
                    md={6}
                    lg={6}
                    xl={6}
                    className="top__content--item"
                  >
                    <span>{t("bookingNumber")}: </span>
                    <span>{selectedOrder?.bookingNo}</span>
                  </Col>
                  <Col
                    xs={12}
                    sm={12}
                    md={6}
                    lg={6}
                    xl={6}
                    className="top__content--item"
                  >
                    <span>{t("dischargePort")}: </span>
                    <span>
                      {selectedOrder?.POD
                        ? selectedOrder?.pod / selectedOrder?.fpod
                        : t("noData")}
                    </span>
                  </Col>
                </Row>
              </div>
            </div>
            <div
              className="mid"
              style={{ borderTop: "1px solid #EBEBEB", paddingTop: "10px" }}
            >
              <Row gutter={[16, 12]}>
                <Col xs={24} sm={12} md={6} lg={6} xl={6}>
                  <Input
                    className="input-container"
                    name="cntrNo"
                    value={filterContainer.cntrNo}
                    placeholder={t("containerNumberPlaceholder")}
                    style={{ width: "100%" }}
                    onChange={(e) => {
                      setFilterContainer({
                        ...filterContainer,
                        cntrNo: e.target.value,
                      });
                    }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6} lg={6} xl={6}>
                  <Select
                    className="select-block"
                    value={filterContainer.block}
                    style={{ width: "100%" }}
                    options={[
                      {
                        value: "1",
                        label: t("selectBlockLabel"),
                        disabled: true,
                      },
                      { value: "A", label: t("blockA") },
                    ]}
                    onChange={(value) => {
                      setFilterContainer({
                        ...filterContainer,
                        block: value,
                      });
                    }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6} lg={6} xl={6}>
                  <Select
                    className="select-region"
                    value={filterContainer.cArea}
                    style={{ width: "100%" }}
                    options={[
                      {
                        value: "1",
                        label: t("selectRegionLabel"),
                        disabled: true,
                      },
                      { value: "A", label: t("regionMR") },
                    ]}
                    onChange={(value) => {
                      setFilterContainer({
                        ...filterContainer,
                        block: value,
                      });
                    }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6} lg={6} xl={6}>
                  <Button
                    className="btn-load"
                    type="primary"
                    style={{ width: "100%" }}
                    onClick={() => {
                      if (!selectedOrder?.oprCD || !selectedOrder?.isoSztp) {
                        showError("Vui lòng chọn lệnh trước khi nạp dữ liệu!");
                        return;
                      }
                      handleLoadContStacking(
                        {
                          oprCD: selectedOrder.oprCD,
                          isoSztp: selectedOrder.isoSztp,
                        },
                        filterContainer
                      );
                    }}
                  >
                    {t("loadData")}
                  </Button>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <div className="aggrid-modern">
                    <AgGridComponent
                      rowData={containerRows}
                      columnDefs={containerColumns}
                      gridRef={
                        secondGridRef as React.RefObject<AgGridReact<any>>
                      }
                      rowSelection="single"
                      columnFlex={1}
                      showExportExcel={false}
                      maxRowsVisible={5}
                      onRowDoubleClicked={(event) => {
                        const rowData = event.data;
                        setSelectedContainer(rowData);
                      }}
                    />
                  </div>
                </Col>
              </Row>
            </div>
            <div className="bot">
              <Row style={{ height: "100%" }} gutter={[16, 12]}>
                <Col xs={8} sm={8} md={8} lg={8} xl={8}>
                  <div className="container-number-highlight">
                    <span>{t("containerNumber")}: </span>
                    <span>{selectedContainer?.cntrNo ?? ""}</span>
                  </div>
                  <div className="textTitle">
                    <span>
                      {t("notes")}: {selectedContainer?.note ?? ""}
                    </span>
                  </div>
                </Col>
                <Col xs={12} sm={12} md={12} lg={12} xl={12}>
                  <div className="textTitle">
                    <span>{t("containerPosition")}: </span>
                    <span>{selectedContainer?.yardPosition ?? ""}</span>
                  </div>
                  <div className="textTitle">
                    <span>{t("equipment")}: </span>
                    <span>{selectedContainer?.equNo ?? ""}</span>
                  </div>
                </Col>
                <Col xs={4} sm={4} md={4} lg={4} xl={4}>
                  <Button
                    className="btn-confirm"
                    onClick={() => {
                      if (!selectedContainer?.cntrNo) {
                        showError(t("pleaseDefineContainer"));
                        return;
                      }
                      handleComplete();
                    }}
                    style={{ width: "100%", height: "80%" }}
                    type="primary"
                  >
                    <FaCheck fontSize="32" color="white" />
                  </Button>
                </Col>
              </Row>
            </div>
          </div>
        }
      />
    </Spin>
  );
}
