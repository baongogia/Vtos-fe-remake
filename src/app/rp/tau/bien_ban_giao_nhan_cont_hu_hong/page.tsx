/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import { Button, Col, Form, Tooltip } from "antd";
import React, { useCallback, useRef, useState } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getHandoverRecordDamagedContainer } from "@/services/rp/api";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CSizeMultiSelect from "@/components/basicUI/CapiSelect/SizeMultiSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import ContReport from "@/components/report/ContReport";
import { SumCont } from "@/model/rp/dtoSumCont";
import "./style.scss";

function DamagedContainerHandoverRecord() {
  const [form] = Form.useForm();
  const t = useTranslations("DamagedContainerHandoverRecord");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState([]);
  const [fullData, setFullData] = useState<SumCont>({});

  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };

  const columnDefs = [
    { headerName: t("Select"), field: "iCheck", type: "boolean", editable: false },
    { headerName: t("Container Number"), field: "cntrNo", editable: false },
    { headerName: t("Direction"), field: "cntrClass", editable: false },
    { headerName: t("ISO Size"), field: "isoSizeType", editable: false },
    { headerName: t("Operator"), field: "oprCd", editable: false },
    { headerName: t("Seal Number"), field: "sealNo", editable: false },
    { headerName: t("Seal Number 1"), field: "sealNo1", editable: false },
    { headerName: t("Container Condition"), field: "fe", editable: false },
  ];

  const fetchData = async (
    shipKey: string,
    fe?: string,
    cntrClass?: string
  ) => {
    try {
      const res = await getHandoverRecordDamagedContainer(
        shipKey,
        fe,
        cntrClass
      );
      const data = res.data.data;
      setRowData(data);
      setFullData(res.data.sumCont);
      if (data.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(mes("error.serverInfor"));
      console.log(error);
    }
  };

  const onFinish = (values: any) => {
    if (!values.shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    const { shipKey, fe, cntrClass } = values;
    fetchData(shipKey, fe, cntrClass);
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <div className="damagedContainerHandoverRecord_area-ct1">
          <Form onFinish={onFinish} form={form}>
            <div style={{ display: "flex", alignItems: "center", width: "100%", gap: 12 }}>
              <Col style={{ width: "100%" }}>
                <Form.Item name={"shipKey"} style={{ margin: 0 }}>
                  <InputShip onSelectShip={handleSelectedShip} />
                </Form.Item>
              </Col>

              <Col style={{ width: "100%" }}>
                <Form.Item name="cntrClass" style={{ margin: 0 }}>
                  <CntrClassSelect className="full" label={t("Direction")} />
                </Form.Item>
              </Col>

              <Col style={{ width: "100%" }}>
                <Form.Item name="isoSize" style={{ margin: 0 }}>
                  <CSizeMultiSelect
                    className="full"
                    label={t("size")}

                    mode="multiple"
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                    maxTagCount="responsive" // Đảm bảo số lượng thẻ hiển thị phù hợp
                    maxTagPlaceholder={(omittedValues) => (
                      <Tooltip
                        overlayStyle={{ pointerEvents: "none" }}
                        title={omittedValues
                          .map(({ label }) => label)
                          .join(", ")}
                      >
                        <span>+{omittedValues.length} more</span>
                      </Tooltip>
                    )}
                    allowClear
                  />
                </Form.Item>
              </Col>

              <Col style={{ width: "100%" }}>
                <Form.Item name="fe" style={{ margin: 0 }}>
                  <CFESelect className="full" label={"F/E"} />
                </Form.Item>
              </Col>

              <Col className="gutter-row">
                <Button
                  className="btn-query"
                  type="default"
                  htmlType="submit"
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </div>
          </Form>
        </div>
      }
      content2={
        <div className="damagedContainerHandoverRecord_area-ct2">
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={11}
            columnFlex={1}
            gridRef={React.createRef()}
            showSearch={true}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: ("Tìm kiếm..."),
              onInput: onFilterTextBoxChanged,
            }}
          />
          <ContReport
            fullData={fullData}
            hiddenItems={["20r", "40r", "45r"]}
          />
        </div>
      }
    />
  );
}

export default DamagedContainerHandoverRecord;
