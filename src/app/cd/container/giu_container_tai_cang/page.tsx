/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoHoldCont } from "@/model/cd/container/holdCont";
import { getTerminalHoldCont } from "@/services/cd/api";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, message, Radio, Row } from "antd"; // Import Modal và InputNumber từ Ant Design
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "./index.scss";

interface FormValues {
  terHoldCHK: string;
  searchTerm: string;
  shipKey?: string;
  cntrNo?: string;
  cntrClassCD?: string;
  oprCD?: string;
}

const ContainerHoldAtPort: React.FC = () => {
  const t = useTranslations("ContainerHoldAtPort");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoHoldCont[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoHoldCont[]>([]);
  const mes = useTranslations("HandleNotion");
  const [searchTerm] = useState("");
  const [value, setValue] = useState("");
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();

  const fetchData = useCallback(
    async (
      terHoldCHK: string = "all",
      searchTerm: string = "",
      shipKey?: string,
      cntrNo?: string,
      cntrClassCD?: string,
      oprCD?: string
    ) => {
      if (!shipKey) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "cntrNo", type: "ilike", value: searchTerm }]
          : [];
        if (shipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKey,
          });
        if (cntrNo) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        }
        if (cntrClassCD) {
          searchFilter.push({
            key: "cntrClassCD",
            type: FilterOperationType.IContains,
            value: cntrClassCD,
          });
        }
        if (oprCD) {
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        }
        const res = await getTerminalHoldCont(
          searchFilter,
          terHoldCHK !== undefined ? terHoldCHK : "all"
        );
        setRowData(res.data.data);
      } catch (error) {
        console.log(error);
      }
    },
    []
  );

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKey = form.getFieldValue("shipKey");
    fetchData(
      values.terHoldCHK,
      searchTerm,
      shipKey,
      values.cntrNo,
      values.cntrClassCD,
      values.oprCD
    );
  };

  const columnDefs = useMemo(
    () => [
      { field: "code", headerName: t("shipKey"), editable: false },
      { field: "shipYear", headerName: t("year"), editable: false },
      { field: "shipVoy", headerName: t("voyage"), editable: false },
      { field: "cntrNo", headerName: t("ctnNum"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "classMode.className", headerName: t("class"), editable: false },
      { field: "isoSZTP", headerName: t("sizeISO"), editable: false },
      { field: "terHoldCHK", headerName: t("hold"), editable: true },
      { field: "terHoldDate", headerName: t("holdDate"), editable: false },
      { field: "terHoldReason", headerName: t("holdReason"), editable: false },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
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

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success("Data saved successfully!");
  }, [editedRows]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="containerHoldAtPort-container">
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <Row gutter={12}>
              <Col className="gutter-row" span={5}>
                <Form.Item name="shipKey" style={{ margin: 0 }}>
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cntrNo" style={{ margin: 0 }}>
                  <CInputLabel label={`${t("ctnNum")}`} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="cntrClassCD" style={{ margin: 0 }}>
                  <CntrClassSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("ctnClass")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={4}>
                <Form.Item name="oprCD" style={{ margin: 0 }}>
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("operator")}`}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={5}>
                <Form.Item
                  name="terHoldCHK"
                  style={{ margin: 0 }}
                  className="checkbox-group"
                >
                  <Radio.Group
                    onChange={onChangeRadio}
                    value={value}
                    className="rows-gap"
                    defaultValue={"all"}
                  >
                    <CRadio value={"all"}>{t("jobChange.all")}</CRadio>
                    <CRadio value={"hold"}>{t("jobChange.hold")}</CRadio>
                    <CRadio value={"release"}>{t("jobChange.release")}</CRadio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={2}>
                <Button
                  htmlType="submit"
                  className="btn-query"
                  type="default"
                  style={{
                    width: "100%",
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
                  <AiOutlineLoading3Quarters size={20} /> {t("query")}
                </Button>
              </Col>
            </Row>
          </Form>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
              <ActionButtons onSave={onSave} />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default ContainerHoldAtPort;
