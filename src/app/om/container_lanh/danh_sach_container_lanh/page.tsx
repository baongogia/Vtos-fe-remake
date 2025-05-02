/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoReeferList } from "@/model/om/container_lanh/reeferList";
import { getReeferList } from "@/services/om/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, InputNumber, message, Modal, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { toast } from "react-toastify";
interface FormValues {
  shipKeyFromForm?: string;
  cntrClassCD?: string;
  oprCD?: string;
  cmStatus?: string;
  isChecked?: string;
  huongCam?: string;
}

function ReeferList() {
  // const mes = useTranslations("HandleNotion");
  const t = useTranslations("ReeferList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoReeferList[]>([]);
  const [isChecked, setIsChecked] = useState(false);
  const [form] = Form.useForm();
  const onChange: CheckboxProps["onChange"] = (e) => {
    setIsChecked(e.target.checked);
  };

  const [rowData, setRowData] = useState<dtoReeferList[]>([]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);

  const fetchData = useCallback(
    async (
      shipKeyFromForm?: string,
      cntrClassCD?: string,
      oprCD?: string,
      cmStatus?: string,
      isChecked?: boolean,
      huongCam?: string
    ) => {
      if (isChecked) {
        shipKeyFromForm = "";
      }
      try {
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (cntrClassCD)
          searchFilter.push({
            key: "cntrClassCD",
            type: FilterOperationType.IContains,
            value: cntrClassCD,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cmStatus)
          searchFilter.push({
            key: "cmStatus",
            type: FilterOperationType.IContains,
            value: cmStatus,
          });
        // Tạo đối số gọi API với isChecked và huongCam chỉ khi có giá trị
        console.log({ isChecked });

        const queryParams: any[] = [searchFilter];
        if (isChecked) {
          queryParams.push(isChecked);
        }
        if (huongCam !== undefined) {
          queryParams.push(huongCam);
        }
        const res = await getReeferList(...queryParams);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  const onFinish = (values: FormValues) => {
    console.log(values);
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchData(
      shipKeyFromForm,
      values.cntrClassCD,
      values.oprCD,
      values.cmStatus,
      isChecked,
      values.huongCam
    );
  };
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("shipNo"), editable: true },
      { field: "shipYear", headerName: t("year"), editable: true },
      { field: "shipVoy", headerName: t("trip"), editable: true },
      { field: "cntrClassCD", headerName: t("direction"), editable: true },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "contCondition", headerName: t("status"), editable: true },
      { field: "cusCD", headerName: t("owner"), editable: true },
      {
        field: "yardPosition",
        headerName: t("yardPosition"),
        editable: true,
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("fe"), editable: true },
      { field: "temperature", headerName: t("tempe"), editable: true },
      { field: "rfOnOff.datePlugIn", headerName: t("dateOut"), editable: true },
      { field: "rfOnOff.inTemp", headerName: t("temPlug"), editable: true },
      {
        field: "rfOnOff.datePlugOut",
        headerName: t("unplugDate"),
        editable: true,
      },
      { field: "rfOnOff.outTemp", headerName: t("temUnplug"), editable: true },
      {
        field: "rfOnOff.cntrRfDtl.checkDate",
        headerName: t("testDate"),
        editable: true,
      },
      {
        field: "rfOnOff.temperature",
        headerName: t("testTem"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
      { field: "isRF", headerName: t("lsrf"), editable: true },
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
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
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
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  if (!isClient) {
    return null; // Prevent server-side rendering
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
            <Row
              style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
              }}
              gutter={12}
            >
              <Col className="gutter-row" span={1.5} md={24} lg={1.5}>
                <CcheckBox checked={isChecked} onChange={onChange}>
                  {t("saveyard")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={4} md={24} lg={4}>
                <Form.Item name="shipKey">
                  <InputShip
                    disabled={isChecked ? true : false}
                    onSelectShip={handleSelectShip}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cntrClassCD">
                  <CntrClassSelect
                    label={t("shipBrand")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cmStatus">
                  <Cselect
                    label={t("shipStatus")}
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { value: null, label: "*" },
                      { value: "R", label: "Reserved" },
                      { value: "B", label: "Baplie Reserved" },
                      { value: "S", label: "Stacking" },
                      { value: "O", label: "Outgoing" },
                      { value: "I", label: "Incoming" },
                      { value: "D", label: "Delivery" },
                      { value: "Z", label: "Remashalling" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="oprCD">
                  <CoperatorSelect
                    isOpr
                    label={t("operator")}
                    style={{ width: "100%", height: "36px" }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="huongCam">
                  <Cselect
                    label={t("plugDirection")}
                    style={{ width: "100%", height: "36px" }}
                    options={[
                      { value: null, label: "*" },
                      { value: "VC", label: "Gate In" },
                      { value: "DT", label: "Discharging" },
                      { value: "HC", label: "Shift Plug In" },
                      { value: "SI", label: "Stuffing Plug In" },
                      { value: "PI", label: "PTI Plugin" },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={2} md={24} lg={2}>
                <Button
                  className="query-button"
                  htmlType="submit"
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
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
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
            />
          </>
        }
      />
    </div>
  );
}

export default ReeferList;
