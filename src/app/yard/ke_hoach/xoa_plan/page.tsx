/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Row, Form, Col, Radio, Button } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
// import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";
import CRadio from "@/components/basicUI/Cradio";
import { RadioChangeEvent } from "antd/lib";
import { TiCancel } from "react-icons/ti";
import { deletePlan, getDeletePlan } from "@/services/yard/api";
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
  const onChangeRadio = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };

  const [rowData, setRowData] = useState<DeletePlan[]>([]);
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
              <Row
                gutter={12}
                className="filter-area"
                style={{ width: "100%", display: "flex", gap: "12px" }}
              >
                <Col className="gutter-row" style={{ width: "21%" }}>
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
                <div
                  className="stack-infor"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    width: "78%",
                  }}
                >
                  <h4>{t("cancelCondition")}</h4>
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
                          options={[
                            { value: "*", label: "*/*/*" },
                            { value: 1, label: "DH/2023/0001" },
                            { value: 2, label: "DH/2023/0002" },
                            { value: 3, label: "DH/2023/0003" },
                            { value: 4, label: "DH/2023/0004" },
                            { value: 5, label: "DH/2023/0005" },
                            { value: 6, label: "DH/2023/0006" },
                            { value: 7, label: "DH/2023/0007" },
                            { value: 8, label: "DH/2023/0008" },
                            { value: 9, label: "DH/2023/0009" },
                            { value: 10, label: "DH/2023/0010" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="select-field">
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
                    <Col className="select-field">
                      <Form.Item name="block">
                        <CblockSelect
                          label={t("block")}
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                        />
                      </Form.Item>
                    </Col>
                    <Col style={{ width: "19%" }}>
                      <Form.Item name="block">
                        <Button
                          className="btn-query"
                          htmlType="submit"
                          type="default"
                          style={{
                            border: "1px solid #D83232",
                            borderRadius: "4px",
                            fontWeight: "bold",
                            backgroundColor: "white",
                            color: "#D83232",
                            width: "100%",
                            height: "36px",
                          }}
                        >
                          <TiCancel size={20} />
                          {t("deletePlan")}
                        </Button>
                      </Form.Item>
                    </Col>
                  </div>
                </div>
              </Row>
            </Form>
          </>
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
              {/* <InputSearch placeholder={t("search")} /> */}
            </div>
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
