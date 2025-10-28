/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Form, Col, Radio, Button } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
// import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import CRadio from "@/components/basicUI/Cradio";
import { RadioChangeEvent } from "antd/lib";
import { TiCancel } from "react-icons/ti";
import { deletePlan, getDeletePlan, getListVessel } from "@/services/yard/api";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

// Định nghĩa interface DeletePlan
export interface DeletePlan {
  ship: string;
  block: string;
  import: string;
  export: string;
}

const DeletePlan: React.FC = () => {
  const t = useTranslations("DeletePlan");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [value, setValue] = useState<string | undefined>();
  const [beforeDeparture, setBeforeDeparture] = useState<boolean>(true);
  const [vesselOptions, setVesselOptions] = useState<
      { label: string; value: string }[]
    >([]);
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };
  const [rowData, setRowData] = useState<DeletePlan[]>([]);

  const fetchFilter = useCallback(async (beforeDeparture: boolean) => {
        try {
          const res = await getListVessel(beforeDeparture);
  
          const options = (res?.data?.data || []).map(
            (item: any) => ({
              label: item.label,
              value: item.value,
            })
          );
          setVesselOptions(options);
        } catch (error) {
          console.log("Error fetching filter data:", error);
        }
      }, []);
  
      useEffect(() => {
        fetchFilter(beforeDeparture);
      }, [beforeDeparture]);

  const [columnDefs] = useState<ColDef[]>([
    { field: "ship", headerName: t("ship"), editable: true },
    { field: "block", headerName: t("block"), editable: true },
    { field: "import", headerName: t("import"), editable: true },
    { field: "export", headerName: t("export"), editable: true },
  ]);

  const fetchData = async (
    beforeDeparture: boolean,
    isExport?: boolean,
    block?: string
  ) => {
    try {
      const res = await getDeletePlan(beforeDeparture, isExport, block);
      const allData = res.data.data;
      setRowData(allData);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    fetchData(beforeDeparture);
  }, [beforeDeparture]);

  const onFinish = async () => {
    if (gridRef.current) {
      const selectedNodes = gridRef.current.api.getSelectedNodes();
      const selectedData = selectedNodes.map((node) => node.data);

      if (selectedData.length === 0) {
        showWarning(t("pleaseSelectAtLeastOneRow"));
        return;
      }

      try {
        // Giả sử bạn có API `deletePlan` nhận vào danh sách các dòng cần xóa
        const idsToDelete = selectedData.map((row) => row.id);
        const res = await deletePlan(idsToDelete.join(","));
        if (res.status === 200) {
          showSuccess(t("successDeletePlan"));

          // Refresh lại dữ liệu sau khi xóa
          fetchData(beforeDeparture);
        } else {
          showError(t("failedToDeletePlan"));
        }
      } catch (error) {
        console.error(error);
        showError(t("errorCallingAPI"));
      }
    }
  };

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="delete_plan-area">
      <LayoutContent
        layoutType={3}
        content1={
          <>
            <Form form={form} onFinish={onFinish}>
                            <div style={{ display: "flex", alignItems: "end", width: "100%", gap: 12 }}>
                <Col className="gutter-row" style={{ width: "100%" }}>
                  <div className="vessel-schedule">
                    <h4>{t("vesselSchedule")}</h4>
                    <Form.Item name="vesselSchedule">
                      <Radio.Group
                        onChange={onChangeRadio}
                        value={value}
                        className="radioGroup"
                        defaultValue="beforeExit"
                      >
                        <CRadio
                          className="radioFirst"
                          onChange={() => setBeforeDeparture(true)}
                          value={"beforeExit"}
                        >
                          {t("beforeExit")}
                        </CRadio>
                        <CRadio
                          onChange={() => setBeforeDeparture(false)}
                          value={"afterExit"}
                        >
                          {t("afterExit")}
                        </CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </div>
                </Col>
                <Col className="filter-col">
                <h4>{t("cancelCondition")}</h4>
                    <Col style={{ width: "100%" }}>
                      <Form.Item name="vslVoy">
                        <Cselect
                          label={t("vslVoy")}
                          style={{
                            width: "100%",
                            height: "36px",
                            borderRadius: "8px",
                          }}
                          showSearch
                          allowClear
                          options={vesselOptions}
                        />
                      </Form.Item>
                    </Col>
                    </Col>
                     <Col style={{ width: "100%" }}>
                      <Form.Item name="mode">
                        <Cselect
                          label={t("mode")}
                          style={{
                            width: "100%",
                            height: "36px",
                            borderRadius: "8px",
                          }}
                          showSearch
                          options={[
                            { value: "*", label: "*" },
                            { value: "import", label: t("import") },
                            { value: "export", label: t("export") },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col style={{ width: "100%" }}>
                      <Form.Item name="block">
                        <CblockSelect
                          label={t("block")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                    <Col>
                      <Form.Item name="block">
                        <Button
                          htmlType="submit"
                          type="default"
                          style={{
                            border: "1px solid #D83232",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            color: "#D83232",
                            height: "36px",
                          }}
                        >
                          <TiCancel size={20} />
                          {t("deletePlan")}
                        </Button>
                      </Form.Item>
                    </Col>
                {/* <div
                  className="stack-infor"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    width: "78%",
                  }}
                > */}
                  {/* <h4>{t("cancelCondition")}</h4>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <Col className="select-field">
                      <Form.Item name="vslVoy">
                        <Cselect
                          label={t("vslVoy")}
                          style={{
                            width: "100%",
                            height: "36px",
                            borderRadius: "8px",
                          }}
                          showSearch
                          allowClear
                          options={vesselOptions}
                        />
                      </Form.Item>
                    </Col> */}
                   
                  {/* </div> */}
                {/* </div> */}
              </div>
            </Form>
          </>
        }
        content2={
          <>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={13}
              columnFlex={1}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
            />
          </>
        }
      />
    </div>
  );
};

export default DeletePlan;
