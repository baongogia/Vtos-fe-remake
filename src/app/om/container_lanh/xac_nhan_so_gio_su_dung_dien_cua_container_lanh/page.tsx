/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoReportReeferConfirm } from "@/model/om/container_lanh/reportReeferConfirm";
import { getReportReeferConfirm } from "@/services/om/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, InputNumber, message, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
interface FormValues {
  searchTerm: string;
  shipKeyFromForm?: string;
  isoSZTP?: string;
  cntrClass?: string;
  status?: string;
}
function ReeferElectricityUsageHours() {
  const t = useTranslations("ReeferElectricityUsageHours");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoReportReeferConfirm[]>([]);
  const [rowData, setRowData] = useState<dtoReportReeferConfirm[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  // Fetch data based on shipKey and search criteria
  const fetchData = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      isoSZTP?: string,
      cntrClass?: string,
      status?: string
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [
              {
                key: "cntrNo",
                type: FilterOperationType.IContains,
                value: searchTerm,
              },
            ]
          : [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: FilterOperationType.Eq,
            value: shipKeyFromForm,
          });
        if (isoSZTP)
          searchFilter.push({
            key: "isoSZTP",
            type: FilterOperationType.IContains,
            value: isoSZTP,
          });
        if (cntrClass) {
          searchFilter.push({
            key: "cntrClass",
            type: FilterOperationType.Contains,
            value: cntrClass,
          });
        }
        if (status) {
          searchFilter.push({
            key: "status",
            type: FilterOperationType.Contains,
            value: status,
          });
        }

        const res = await getReportReeferConfirm(searchFilter);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  // Handle ship selection and update shipKey
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  const onFinish = (values: FormValues) => {
    console.log(values);
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      searchTerm,
      shipKeyFromForm,
      values.isoSZTP,
      values.cntrClass,
      values.status
    );
  };
  // const [shipKey, setShipKey] = useState("");
  const [form] = Form.useForm();
  // Handle search input
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "haiMuoi", headerName: "20", editable: true },
      { field: "bonMuoi", headerName: "40", editable: true },
      { field: "shipNameVoy", headerName: t("shipTrip"), editable: true },
      {
        field: "vesselSchedule.berthDate",
        headerName: t("arrivalDate"),
        editable: true,
      },
      { field: "datePlugIn", headerName: t("plugDate"), editable: true },
      { field: "datePlugOut", headerName: t("unplugDate"), editable: true },
      { field: "soGioThucTe", headerName: t("hour"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.cntrNo === event.data.cntrNo);
      if (existingRow) {
        return prev.map((row) =>
          row.cntrNo === event.data.cntrNo ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("allEditedRows", editedRows);
    message.success(t("dataSaved"));
  }, [editedRows, t]);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
  }, []);

  const handleModalOk = useCallback(() => {}, []);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Hide modal
  }, []);

  const deleteRow = useCallback(() => {}, []);

  if (!isClient) {
    return null;
  }

  return (
    <div>
      <Modal
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <div>
              <Row gutter={12}>
                <Col className="gutter-row" span={3}>
                  <Cselect
                    placeholder="Chọn tháng"
                    style={{ width: "100%", height: "36px" }}
                    showSearch
                    options={[
                      { value: 1, label: "Tháng 1" },
                      { value: 2, label: "Tháng 2" },
                      { value: 3, label: "Tháng 3" },
                      { value: 4, label: "Tháng 4" },
                      { value: 5, label: "Tháng 5" },
                      { value: 6, label: "Tháng 6" },
                      { value: 7, label: "Tháng 7" },
                      { value: 8, label: "Tháng 8" },
                      { value: 9, label: "Tháng 9" },
                      { value: 10, label: "Tháng 10" },
                      { value: 11, label: "Tháng 11" },
                      { value: 12, label: "Tháng 12" },
                    ]}
                  />
                </Col>
                <Col className="gutter-row" span={3}>
                  <CdatePicker
                    placeholder="Chọn năm"
                    picker="year"
                    style={{ width: "100%", height: "36px" }}
                  />
                </Col>
                <Col className="gutter-row" span={3}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3}>
                  <Form.Item name="isoSZTP">
                    <CInputLabel
                      label={t("inputSize")}
                      style={{ width: "100%", height: "36px " }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3}>
                  <Form.Item name="status">
                    <CoperatorSelect
                      isOpr
                      placeholder={mes("selectStatus")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3}>
                  <Form.Item name="">
                    <Cselect
                      placeholder={t("selectShipCompany")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: "jack", label: "Jack" },
                        { value: "lucy", label: "Lucy" },
                        { value: "Yiminghe", label: "Yiminghe" },
                        {
                          value: "disabled",
                          label: "Disabled",
                          disabled: true,
                        },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3}>
                  <Form.Item name="cntrClasss">
                    <CntrClassSelect
                      placeholder={t("selectDirection")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3}>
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
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default ReeferElectricityUsageHours;
