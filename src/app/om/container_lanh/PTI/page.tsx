/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, Button, Radio, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
// import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import "./index.scss";
import CRadio from "@/components/basicUI/Cradio";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputSearch from "@/components/basicUI/InputSearch";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { RadioChangeEvent } from "antd/lib";
import { dtoPTI, dtoPTIRF } from "@/model/om/container_lanh/PTI";
import { toast } from "react-toastify";
import { getPRI, getPRIRF } from "@/services/om/api";
import dayjs from "dayjs";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import LoadConditionSelect from "@/components/basicUI/CapiSelect/LoadConditionSelect";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

interface FormValues {
  searchTermRF?: string;
  plugCondition?: string | undefined;
  contCondition?: string;
  oprCD?: string;
  cBlock?: string;
  cArea?: string;
  cntrNo?: string;
  contSize?: string;
}
const PTI: React.FC = () => {
  // const mes = useTranslations("HandleNotion");
  const t = useTranslations("PTI");
  const [isClient, setIsClient] = useState(false);
  const [value, setValue] = useState();
  const [rowData, setRowData] = useState<dtoPTI[]>([]);
  const [rowDataRF, setRowDataRF] = useState<dtoPTIRF[]>([]);
  const [form] = Form.useForm();
  const onChange = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const fetchData = useCallback(
    async (
      contCondition?: string,
      oprCD?: string,
      cBlock?: string,
      cArea?: string,
      cntrNo?: string,
      contSize?: string
    ) => {
      try {
        const searchFilter: any = [];

        if (contCondition)
          searchFilter.push({
            key: "contCondition",
            type: FilterOperationType.Contains,
            value: contCondition,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.Contains,
            value: oprCD,
          });
        if (cBlock)
          searchFilter.push({
            key: "cBlock",
            type: FilterOperationType.Contains,
            value: cBlock,
          });
        if (cArea)
          searchFilter.push({
            key: "cArea",
            type: FilterOperationType.Contains,
            value: cArea,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.Contains,
            value: cntrNo,
          });
        const res = await getPRI(searchFilter, contSize || "");

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  const fetchDataRF = useCallback(
    async (
      plugCondition: string = "allOrder",
      oprCD: string,
      cBlock?: string,
      cArea?: string,
      contSize?: string
    ) => {
      try {
        const searchFilter: any = [];
        if (oprCD)
          searchFilter.push({
            key: "oprCode",
            type: FilterOperationType.Contains,
            value: oprCD,
          });
        if (cBlock)
          searchFilter.push({
            key: "cBlock",
            type: FilterOperationType.Contains,
            value: cBlock,
          });
        if (cArea)
          searchFilter.push({
            key: "cArea",
            type: FilterOperationType.Contains,
            value: cArea,
          });
        const res = await getPRIRF(
          searchFilter,
          plugCondition !== undefined ? plugCondition : "allOrder",
          contSize || ""
        );

        setRowDataRF(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  const onFinish = (values: FormValues) => {
    console.log(values);

    fetchData(
      values.contCondition || "",
      values.oprCD || "",
      values.cBlock,
      values.cArea,
      values.cntrNo,
      values.contSize
    );
    fetchDataRF(
      values.plugCondition || "",
      values.oprCD || "",
      values.cBlock,
      values.cArea,
      values.contSize
    );
  };
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const columnDefs1: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("ctnNum"), editable: true },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "localSztp", headerName: t("size"), editable: true },
      { field: "isoSztp", headerName: t("sizeISO"), editable: true },
      {
        field: "status",
        headerName: t("fullEmpty"),
        editable: true,
        valueGetter: (params) => {
          const status = params.data.status;
          if (status === "F") return "FULL";
          if (status === "E") return "EMPTY";
          return status || ""; // Trả về giá trị mặc định nếu không phải "F" hoặc "E"
        },
      },
      { field: "cmStatus", headerName: t("ctnStatus"), editable: true },
      {
        field: "dateIn",
        headerName: t("enteredYardDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.format("DD/MM/YYYY") : "";
        },
      },
      {
        field: "yardPosition",
        headerName: t("yardPosition"),
        editable: true,
        valueGetter: (params: any) => {
          const { cBlock, cBay, cRow, cTier } = params.data;
          return [cBlock, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
      { field: "cjModeCD", headerName: t("solution"), editable: true },
      {
        field: "cableStatus",
        headerName: t("cableStatus"),
        editable: true,
      },
      {
        field: "engineStatus",
        headerName: t("machineStatus"),
        editable: true,
      },
      {
        field: "note",
        headerName: t("damageConditionNotes"),
        editable: true,
      },
      { field: "select", headerName: t("select"), editable: true },
      {
        field: "srvOdr.cjModeCD",
        headerName: t("serviceType"),
        editable: true,
      },
      { field: "ssOderNo", headerName: t("serviceOrder"), editable: true },
      { field: "srvOdr.ssOderNo", headerName: t("ssOrderNo"), editable: true },
      { field: "cntrClassCD", headerName: t("direction"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const onFilterTextBoxChangedRF = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box-RF") as HTMLInputElement).value
    );
  }, []);
  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const columnDefs2: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("ctnNum"), editable: true },
      { field: "oprCode", headerName: t("operator"), editable: true },
      { field: "localSztp", headerName: t("size"), editable: true },
      { field: "isoSztp", headerName: t("sizeISO"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "refNo", headerName: t("serviceOrder"), editable: true },
      { field: "jobTypeRF", headerName: t("type"), editable: true },
      {
        field: "orderDate",
        headerName: t("orderCreateDate"),
        editable: true,
      },
      { field: "datePlugIn", headerName: t("plugInDate"), editable: true },
      { field: "datePlugOut", headerName: t("pullOutDate"), editable: true },
      {
        field: "engineStatusPlugOut",
        headerName: t("machinePowerStatus"),
        editable: true,
      },
      {
        field: "cableStatusPlugOut",
        headerName: t("cablePowerStatus"),
        editable: true,
      },
      { field: "note", headerName: t("notes"), editable: true },
      {
        field: "inTemp",
        headerName: t("measuredTemperature"),
        editable: true,
      },
      { field: "print", headerName: t("print"), editable: true },
      { field: "shipKey", headerName: t("shipKey"), editable: true },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: true,
      },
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

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="pti-container">
      <Modal
        title="Thêm dòng mới"
        visible={isModalVisible}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("addQuestion")}:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              <div className="filter-container">
                <div className="col1">
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                      isOpr
                      style={{ width: "100%", height: "36px" }}
                      label={t("ctnOperator")}
                      className="front-field"
                    />
                  </Form.Item>
                  <Form.Item name="cBlock">
                    <CblockSelect
                      style={{ width: "100%", height: "36px" }}
                      label="Block"
                      className="front-field"
                    />
                  </Form.Item>
                </div>

                <div className="col1">
                  <Form.Item name="contSize">
                    <Cselect
                      label={t("size")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: null, label: "*" },
                        { value: "20", label: "20" },
                        { value: "40", label: "40" },
                        { value: "45", label: "45" },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item name="cArea">
                    <CareaSelect
                      style={{ width: "100%", height: "36px" }}
                      label={t("area")}
                      className="front-field"
                    />
                  </Form.Item>
                </div>

                <div className="col1">
                  <Form.Item name="contCondition">
                    <LoadConditionSelect
                      label={t("condition")}
                      style={{ width: "100%" }}
                      className="select-field"
                    />
                  </Form.Item>
                  <Form.Item name="cntrNo">
                    <CInputLabel label={t("ctnNum")} className="front-field" />
                  </Form.Item>
                </div>

                <div className="colRadio">
                  <Form.Item name="plugCondition">
                    <Radio.Group
                      onChange={onChange}
                      value={value}
                      className="radioGroup"
                      defaultValue={"allOrder"}
                    >
                      <CRadio value={"notCompleted"}>
                        {t("notCompleted")}
                      </CRadio>
                      <CRadio value={"completed"}>{t("completed")}</CRadio>
                      <CRadio value={"allOrder"}>{t("allOrders")}</CRadio>
                    </Radio.Group>
                  </Form.Item>
                </div>

                {/* <div className="col1"> */}
                <Button
                  className="btn-query"
                  type="default"
                  htmlType="submit"
                  style={{
                    padding: "18px",
                    marginRight: "12px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    opacity: "0.3 : 1",
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> Truy vấn
                </Button>
                {/* </div> */}
              </div>
            </Form>
          </>
        }
        content2={
          <>
            <div className="first-table">
              <h3 className="table-tile">{t("ctnList")}</h3>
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
                {/* <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                /> */}
              </div>
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs1}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={5}
                // columnFlex={1}
              />
            </div>
            <div>
              <h3 className="table-tile">{t("coldCtnList")}</h3>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "12px",
                }}
              >
                <InputSearch
                  placeholder={t("search")}
                  id="filter-text-box-RF"
                  onInput={onFilterTextBoxChangedRF}
                />
                {/* <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                /> */}
              </div>
              <AgGridComponent
                rowData={rowDataRF}
                columnDefs={columnDefs2}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={5}
                // columnFlex={1}
              />
            </div>
          </>
        }
      />
    </div>
  );
};

export default PTI;
