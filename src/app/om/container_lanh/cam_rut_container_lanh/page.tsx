/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoRfOnOffCommand } from "@/model/om/container_lanh/rfOnOffCommand";
import { deteleRefeerOnOff, getRefeerOnOff } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio, RadioChangeEvent, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import moment from "moment";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "./index.scss";
interface FormValues {
  searchTerm: string;
  oprCode?: string;
  fromDate?: string;
  toDate?: string;
  cntrNo?: string;
  isChecked?: boolean;
  shipKeyFromForm?: string;
  unPlugged?: string;
}
function PlugUnPlugReeferContainer() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("PlugUnPlugReeferContainer");
  const onChange: CheckboxProps["onChange"] = (e) => {
    setIsChecked(e.target.checked);
  };
  const [value, setValue] = useState();
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const [searchTerm, setSearchTerm] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoRfOnOffCommand[]>([]);
  // const [shipKey, setShipKey] = useState("");
  const [form] = Form.useForm();

  // Fetch data based on shipKey and search criteria
  const fetchData = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      operatorCode?: string,
      fromDate?: string,
      toDate?: string,
      containerNo?: string,
      isChecked?: boolean,
      unPlugged?: string
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "shipCode", type: "ilike", value: searchTerm }]
          : [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (operatorCode)
          searchFilter.push({
            key: "oprCode",
            type: FilterOperationType.Eq,
            value: operatorCode,
          });
        if (isChecked)
          searchFilter.push({
            key: "cntrDetail.cmStatus",
            type: FilterOperationType.Ne,
            value: "D",
          });
        if (isChecked)
          searchFilter.push({
            key: "cntrDetail.cmStatus",
            type: FilterOperationType.Ne,
            value: "B",
          });
        if (fromDate) {
          searchFilter.push({
            key: "dateIn",
            type: FilterOperationType.Gte,
            value: new Date(fromDate).toISOString(),
          });
        }
        if (toDate) {
          searchFilter.push({
            key: "dateIn",
            type: FilterOperationType.Lte,
            value: new Date(toDate).toISOString(),
          });
        }
        if (containerNo) {
          searchFilter.push({
            key: "cntrNo",
            type: "ilike",
            value: containerNo,
          });
        }
        if (unPlugged === "rbNotPlugin") {
          searchFilter.push({
            key: "datePlugIn",
            type: FilterOperationType.EqNull,
            value: null,
          });
        } else if (unPlugged === "rbNotCompleted") {
          searchFilter.push({
            key: "datePlugIn",
            type: FilterOperationType.EqNull,
            value: null,
          });
          searchFilter.push({
            key: "datePlugOut",
            type: FilterOperationType.EqNull,
            value: null,
          });
        } else if (unPlugged === "rbNotCorbCompletedmpleted") {
          searchFilter.push({
            key: "datePlugOut",
            type: FilterOperationType.EqNull,
            value: null,
          });
        }

        const res = await getRefeerOnOff(searchFilter);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  // Effect to initialize client-side rendering
  useEffect(() => setIsClient(true), []);

  // // Effect to trigger data fetch when shipKey or searchTerm changes
  // useEffect(() => {
  //   if (shipKey) fetchData(searchTerm);
  // }, [shipKey, searchTerm, fetchData]);

  // Handle ship selection and update shipKey
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  // Handle search input
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // Handle form submission

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      searchTerm,
      shipKeyFromForm,
      values.oprCode,
      values.fromDate,
      values.toDate,
      values.cntrNo,
      isChecked,
      values.unPlugged
    );
  };

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the validation changes
    }
  }, [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.redrawRows(); // Redraw grid rows to apply styling changes
    }
  }, []);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCode", headerName: t("shipNo"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("trip"), editable: false },
      { field: "cntrClass", headerName: t("direction"), editable: false },
      {
        field: "cntrNo",
        headerName: t("containerNo"),
        editable: false,
      },
      { field: "oprCode", headerName: t("operator"), editable: false },
      { field: "localSZPT", headerName: t("size"), editable: false },
      { field: "isoSZTP", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
      {
        field: "yardLocation",
        headerName: t("yardPosition"),
        editable: false,
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
      {
        field: "shipLocation",
        headerName: t("shipPosition"),
        editable: false,
        valueGetter: (params: any) => {
          const { cBay, cRow, cTier } = params.data;
          return [cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
      { field: "temperature", headerName: t("setUpTem"), editable: false },
      { field: "vent", headerName: t("param"), editable: false },
      { field: "ventUnit", headerName: t("unit"), editable: false },
      {
        field: "dateIn",
        headerName: t("yardDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
        },
      },
      { field: "cCam", headerName: t("plug"), editable: false },
      {
        field: "chuongCam",
        headerName: t("plugDirection"),
        editable: false,
      },
      { field: "inTemp", headerName: t("plugTem"), editable: false },
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
        },
      },
      {
        field: "dateOut",
        headerName: t("yardOutDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
        },
      },
      { field: "cRut", headerName: t("plugOut"), editable: false },
      {
        field: "chuongRut",
        headerName: t("plugOutDirection"),
        editable: false,
      },
      { field: "outTemp", headerName: t("plugOutTem"), editable: false },
      { field: "datePlugOut", headerName: t("plugOutDate"), editable: false },
      { field: "fDate", headerName: t("usageDate"), editable: false },
      { field: "note", headerName: t("note"), editable: false },
      { field: "cntrDetail.cusCD", headerName: t("customer"), editable: false },
      {
        field: "paymentType",
        headerName: t("paymentMethod"),
        editable: false,
      },
      { field: "paymentChk", headerName: t("payment"), editable: false },
      { field: "draftInvNo", headerName: t("fareNote"), editable: false },
    ],
    [t]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      try {
        await Promise.all(
          selectedData.map((data) => deteleRefeerOnOff(data.id))
        );
        const remainingRows = rowData.filter(
          (row) => !selectedData.some((data) => data.code === row.code)
        );
        setRowData(remainingRows);
        toast.success(mes("success.rowsDeleted"));
        fetchData();
      } catch (error: any) {
        toast.error(
          mes("error.deletingRows", { error: error.response?.data?.message })
        );
      }
    } else {
      toast.warning(mes("warning.noRowsSelected"));
    }
  }, [fetchData, mes, rowData]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <div className="plug-container">
              <div className="plug-container__section1">
                <section className="first-left">
                  <Row className="row-gap-left">
                    <Col className="gutter-row" span={24}>
                      <Form.Item name="shipKey">
                        <InputShip onSelectShip={handleSelectShip} />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-gap" span={24}>
                      <Form.Item name="oprCode">
                        <CoperatorSelect isOpr placeholder={t("operator")} />
                      </Form.Item>
                    </Col>
                  </Row>
                </section>
                <section className="first-right">
                  <Row className="row-gap-right">
                    <Col className="gutter-row" span={24}>
                      <Form.Item
                        name="fromDate"
                        rules={[
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              const endDate = getFieldValue("toDate");
                              if (
                                !value ||
                                !endDate ||
                                value.isBefore(endDate)
                              ) {
                                return Promise.resolve();
                              }
                              return Promise.reject(
                                new Error("Ngày vào không thể lớn hơn ngày ra")
                              );
                            },
                          }),
                        ]}
                      >
                        <CdatePicker
                          placeholder={t("fromDate")}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-gap" span={24}>
                      <Form.Item
                        name=""
                        rules={[
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              const startDate = getFieldValue("fromDate");
                              if (
                                !value ||
                                !startDate ||
                                value.isAfter(startDate)
                              ) {
                                return Promise.resolve();
                              }
                              return Promise.reject(
                                new Error("Ngày ra không thể bé hơn ngày vào")
                              );
                            },
                          }),
                        ]}
                      >
                        <CdatePicker
                          placeholder={t("toDate")}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </section>
              </div>
              <div className="plug-container__section2">
                <h4>{t("plugStatus")}</h4>
                <Row gutter={12}>
                  <Col className="gutter-row" span={24}>
                    <Form.Item name="unPlugged">
                      <Radio.Group
                        onChange={onChangeRadio}
                        value={value}
                        className="rows-gap"
                        defaultValue={null}
                      >
                        <CRadio value={null}>{t("all")}</CRadio>
                        <CRadio value={"rbNotPlugin"}>{t("unPlugged")}</CRadio>
                        <CRadio value={"rbNotCompleted"}>
                          {t("notUnplugged")}
                        </CRadio>
                        <CRadio value={"rbCompleted"}>
                          {t("notPluggedIn")}
                        </CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                </Row>

                <Row style={{ marginTop: "12px" }}>
                  <Col className="gutter-row" span={10}>
                    <Form.Item name="isCheck" valuePropName="checked">
                      <CcheckBox checked={isChecked} onChange={onChange}>
                        {t("getList")}
                      </CcheckBox>
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={12} style={{ marginTop: "12px" }}>
                  <Col className="gutter-row" span={17}>
                    <Form.Item name="cntrNo">
                      <CInputLabel
                        label={t("containerNo")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={7}>
                    <Button
                      htmlType="submit"
                      className="query-button"
                      icon={<AiOutlineLoading3Quarters />}
                      style={{
                        padding: "18px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                      }}
                    >
                      {t("query")}
                    </Button>
                  </Col>
                </Row>
              </div>
            </div>
          </Form>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                onSearch={onSearch}
                onPressEnter={() => form.submit()}
              />
              <ActionButtons isAddDelete onDelete={deleteRow} isSaveHidden />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={12}
            />
          </>
        }
      />
    </div>
  );
}

export default PlugUnPlugReeferContainer;
