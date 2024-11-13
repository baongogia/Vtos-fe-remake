/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoCntrRfDtl } from "@/model/om/container_lanh/cntrRfDtl";
import { getReeferContMonitor } from "@/services/om/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  Button,
  Col,
  Form,
  InputNumber,
  message,
  Modal,
  Row,
  Switch,
} from "antd";
import moment from "moment";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
interface FormValues {
  searchTerm: string;
  oprCD?: string;
  cYard?: string;
  cBlock?: string;
  cArea?: string;
  cntrNo?: string;
  dailyCheckHour?: string;
  checkDate?: string;
  delivery?: string;
}
function ReeferContainerMonitor() {
  const t = useTranslations("ReeferContainerMonitor");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCntrRfDtl[]>([]);
  const [rowData, setRowData] = useState<dtoCntrRfDtl[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm();
  const fetchReeferContMonitor = useCallback(
    async (
      searchTerm: string = "",
      oprCD: string = "",
      cYard: string = "",
      cBlock: string = "",
      cArea: string = "",
      cntrNo: string = "",
      dailyCheckHour: string = "",
      checkDate: string = "",
      delivery: string = ""
    ) => {
      try {
        const searchFilter: any = searchTerm
          ? [
              {
                key: "cntrDetailMaster.cntrNo",
                type: "ilike",
                value: searchTerm,
              },
            ]
          : [];
        const formattedDate = new Date(checkDate).toISOString();

        if (oprCD)
          searchFilter.push({
            key: "cntrDetailMaster.oprCD",
            type: "=",
            value: oprCD,
          });
        if (cYard) searchFilter.push({ key: "cYard", type: "=", value: cYard });
        if (cBlock)
          searchFilter.push({ key: "cBlock", type: "=", value: cBlock });
        if (cArea) searchFilter.push({ key: "cArea", type: "=", value: cArea });
        if (dailyCheckHour)
          searchFilter.push({
            key: "cntrRfDTL.dailyCheckHour",
            type: "=",
            value: dailyCheckHour,
          });
        if (checkDate)
          searchFilter.push({
            key: "cntrRfDTL.checkDate",
            type: "=",
            value: formattedDate,
          });
        if (delivery)
          searchFilter.push({
            key: "cntrDetailMaster.cmStatus",
            type: "=",
            value: delivery,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrDetailMaster.cntrNo",
            type: "ilike",
            value: cntrNo,
          });

        const res = await getReeferContMonitor(searchFilter);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrClass", headerName: t("direction"), editable: true },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true },
      {
        field: "cntrDetailMaster.cusCD",
        headerName: t("operator"),
        editable: true,
      }, // Nested field example
      { field: "status", headerName: t("status"), editable: true },
      {
        field: "cntrDetailMaster.vesselSchedule.vessel.shipName",
        headerName: t("shipName"),
        editable: true,
      }, // Nested field example
      {
        field: "cntrDetailMaster.vesselSchedule.imVoy",
        headerName: t("imVoy"),
        editable: true,
      },
      {
        field: "cntrDetailMaster.vesselSchedule.exVoy",
        headerName: t("outVoy"),
        editable: true,
      },
      {
        field: "yardPosition",
        headerName: t("yardPosition"),
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
        editable: true,
      },
      {
        field: "cntrDetailMaster.cargoTypeCD",
        headerName: t("product"),
        editable: true,
      },
      { field: "temperature", headerName: t("setUpTem"), editable: true },
      {
        field: "cntrRfDTL.temperature",
        headerName: t("plugTem"),
        editable: true,
      }, // Nested field example
      {
        field: "cntrRfDTL.checkDate",
        headerName: t("plugDate"),
        editable: true,
        valueFormatter: (params) => {
          return moment(params.value).format("DD/MM/YYYY");
        },
      },
      {
        field: "cntrRfDTL.engineStatus",
        headerName: t("comStatus"),
        editable: true,
      },
      {
        field: "cntrRfDTL.cableStatus",
        headerName: t("plugStatus"),
        editable: true,
      },
      {
        field: "cntrRfDTL.measuredVent",
        headerName: t("param"),
        editable: true,
      },
      { field: "cntrRfDTL.ventUnit", headerName: t("unit"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
    ],
    [t]
  );
  // Handle search input
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const onFinish = (values: FormValues) => {
    console.log(values);
    fetchReeferContMonitor(
      searchTerm,
      values.oprCD,
      values.cYard,
      values.cBlock,
      values.cArea,
      values.cntrNo,
      values.dailyCheckHour,
      values.checkDate,
      values.delivery
    );
  };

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
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCntrRfDtl[] = Array.from(
        { length: newRowsCount },
        () => ({
          cntrClass: null,
          cntrNo: null,
          isoSZTP: null,
          cntrDetailMaster: { cusCD: null }, // Adjust for nested field
          status: null,
          vesselSchedule: {
            vessel: { shipCD: null }, // Nested vessel field
            imVoy: null,
            exVoy: null,
          },
          yardPosition: null,
          product: null,
          temperature: null,
          cntrRfDTL: {
            temperature: null,
            checkDate: new Date(),
            engineStatus: null,
            cableStatus: null,
            measuredVent: 0,
            ventUnit: null,
          },
          note: null,
          // Additional fields as required
        })
      );

      // Update the rowData state with the new rows added
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
      message.success(t("rowsAdded", { count: newRowsCount }));
    } else {
      message.error(t("invalidRowCount"));
    }
  }, [newRowsCount, t]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Hide modal
  }, []);

  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("rowsDeleted"));
    } else {
      message.warning(t("noRowsSelected"));
    }
  }, [rowData, t]);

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
            <div className="monitor-container">
              <div className="monitor-container__section1">
                <Row gutter={12}>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="checkDate">
                      <CdatePicker
                        placeholder={t("selectDate")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="dailyCheckHour">
                      <Cselect
                        placeholder={t("selectTime")}
                        style={{ width: "97%", height: "36px" }}
                        options={[
                          { value: "jack", label: "Jack" },
                          { value: "lucy", label: "Lucy" },
                          { value: "Yiminghe", label: "Yiminghe" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="oprCD">
                      <Cselect
                        placeholder={t("administrator")}
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: "jack", label: "Jack" },
                          { value: "lucy", label: "Lucy" },
                          { value: "Yiminghe", label: "Yiminghe" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="cntrNo">
                      <CInputLabel
                        label={t("containerNo")}
                        style={{ width: "97%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </div>
              <div className="monitor-container__section2">
                <Row gutter={12}>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="cYard">
                      <Cselect
                        placeholder="Yard"
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: "jack", label: "Jack" },
                          { value: "lucy", label: "Lucy" },
                          { value: "Yiminghe", label: "Yiminghe" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="cBlock">
                      <Cselect
                        placeholder="Block"
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: "jack", label: "Jack" },
                          { value: "lucy", label: "Lucy" },
                          { value: "Yiminghe", label: "Yiminghe" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="cArea">
                      <Cselect
                        placeholder="cArea"
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: "jack", label: "Jack" },
                          { value: "lucy", label: "Lucy" },
                          { value: "Yiminghe", label: "Yiminghe" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col
                    className="gutter-row"
                    span={24}
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "12px",
                    }}
                  >
                    <Form.Item name="delivery">
                      <Switch
                        checkedChildren="Delivery"
                        unCheckedChildren="Undelivery"
                        defaultChecked
                        style={{ marginTop: "7px" }}
                      />
                    </Form.Item>
                    <Button
                      htmlType="submit"
                      className="query-button"
                      icon={<AiOutlineLoading3Quarters />}
                      style={{
                        marginLeft: "12px",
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
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
                isAddHidden
                isDeleteHidden
                isSaveHidden
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
            />
          </>
        }
      />
    </div>
  );
}

export default ReeferContainerMonitor;
