/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import {
  selectShipData
} from "@/lib/store/slices/shipDataSlice";
import { dtoCMC } from "@/model/ship/ke-hoach/CMC";
import { getCMC } from "@/services/ship-planning/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Form, Radio } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import "./index.scss";

interface FormValues {
  shipKey?: string;
  shipCD?: string;
  shipYear?: string;
  shipVoy?: string;
  isImport?: boolean;
  isFull?: boolean;
  is20?: boolean;
  oprCD?: string;
  cVBay?: string;
  fpod?: string;
  pod?: string;
}

const CMC: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("CMC");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  // const [isSelected, setIsSelected] = useState(false); // Thêm state để kiểm tra đã chọn
  const [rowData, setRowData] = useState<dtoCMC[]>([]);
  const [form] = Form.useForm();
  const storedShipData = useSelector(selectShipData);
  const fetchData = useCallback(
    async (
      shipKey?: string,
      shipCD?: string,
      shipYear?: string,
      shipVoy?: string,
      isImport?: boolean,
      isFull?: boolean,
      is20?: boolean,
      oprCD?: string,
      cVBay?: string,
      fpod?: string,
      pod?: string
    ) => {
      try {
        const searchFilter: any = [];
        if (shipKey)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKey,
          });
        if (shipCD)
          searchFilter.push({
            key: "shipCD",
            type: "ilike",
            value: shipCD,
          });
        if (shipYear)
          searchFilter.push({
            key: "shipYear",
            type: FilterOperationType.Eq,
            value: shipYear,
          });
        if (shipVoy)
          searchFilter.push({
            key: "shipVoy",
            type: "ilike",
            value: shipVoy,
          });
        const res = await getCMC(
          searchFilter,
          isImport,
          isFull,
          is20,
          oprCD,
          cVBay,
          fpod,
          pod
        );
        const data = res.data.data;
        if (data.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
        setRowData(data);
      } catch (error) {
        console.log(error);
      }
    },
    []
  );

  const onFinish = (values: FormValues) => {
    const shipKey = storedShipData.shipData?.shipKey ?? undefined;
    const shipCD = storedShipData.shipData?.shipCD ?? undefined;
    const shipYear = storedShipData.shipData?.shipYear ?? undefined;
    const shipVoy = storedShipData.shipData?.shipVoy ?? undefined;
    const isImport = activeSelects.import ?? undefined;
    fetchData(
      shipKey,
      shipCD,
      shipYear,
      shipVoy,
      isImport,
      values.isFull,
      values.is20,
      values.oprCD,
      values.cVBay,
      values.fpod,
      values.pod
    );
  };

  const [activeSelects, setActiveSelects] = useState({
    import: true,
    export: false,
  });

  const handleSelectChange = (option: any) => {
    setActiveSelects({
      import: option === "import",
      export: option === "export",
    });
  };

  const [fullEmptyChecks, setFullEmptyChecks] = useState({
    full: false,
    empty: false,
  });

  const handleFullEmptyChange = (key: keyof typeof fullEmptyChecks) => {
    setFullEmptyChecks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const columnDefsIM: ColDef[] = useMemo(
    () => [
      { field: "cVBay", headerName: "V-Bay", editable: true }, 
      { field: "cVRow", headerName: "V-Row", editable: true },
      { field: "cVTier", headerName: "V-Tier", editable: true },
      //ko biet truong
      { field: "checkPrint", headerName: t("checkPrint"), editable: true },
      //ko biet truong
      {
        field: "operationSequence",
        headerName: t("operationSequence"),
        editable: true,
      },
      { field: "cntrNo", headerName: t("ctnNum"), editable: true },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "poLoading", headerName: t("loadingPort"), editable: true },
      {
        field: "fpoDischarge",
        headerName: t("destinationPort"),
        editable: true,
      },
      //thieu truong
      { field: "weight", headerName: t("weight"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      //thieu truong
      { field: "hazardCode", headerName: t("hazardCode"), editable: true },
      { field: "isoSztp", headerName: t("isoSize"), editable: true },
      { field: "cntrSeq", headerName: t("ctnSEQ"), editable: true },
      { field: "equCode", headerName: t("deviceCode"), editable: true },
      //ko biet truong
      { field: "bayTTNum", headerName: t("bayTTNum"), editable: true },
      { field: "equSeq", headerName: t("ttDevice"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "jobTypeRF", headerName: t("workType"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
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

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="CMC-area" style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
          >
            <div className="filter-component">
              {/* Column 1 */}
              <div className="col1-filter">

                <div style={{ display: "flex", width: "100%", gap: "12px" }}>
                  <div className="filter-with-title">
                    <h3 className="title-filter">{t("direction")}</h3>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "7px",
                        // justifyContent: "space-between",
                        // width: "100%",
                      }}
                    >
                      <Radio.Group className="checkbox-filter">
                      <CRadio
                        value={activeSelects.import}
                        checked={activeSelects.import}
                        onChange={() => handleSelectChange("import")}
                      >
                        {t("importCargo")}
                      </CRadio>
                      <CRadio
                        value={activeSelects.export}
                        checked={activeSelects.export}
                        onChange={() => handleSelectChange("export")}
                      >
                        {t("exportCargo")}
                      </CRadio>
                      </Radio.Group>
                    </div>
                  </div>
                    <div className="filter-with-title">
                      <h3 className="title-filter">{t("status")}</h3>
                      <div className="checkbox-filter">
                        <CcheckBox
                          checked={fullEmptyChecks.full}
                          onChange={() => handleFullEmptyChange("full")}
                        >
                          {t("full")}
                        </CcheckBox>
                        <CcheckBox
                          checked={fullEmptyChecks.empty}
                          onChange={() => handleFullEmptyChange("empty")}
                        >
                          {t("empty")}
                        </CcheckBox>
                      </div>
                    </div>
                    <div className="filter-with-title" >
                      <h3 className="title-filter">{t("size")}</h3>
                      <div>
                        <Form.Item name="is20" style={{ margin: 0 }}>
                          <Radio.Group className="checkbox-filter">
                            <CRadio value="true">20</CRadio>
                            <CRadio value="false">40</CRadio>
                          </Radio.Group>
                        </Form.Item>
                      </div>
                    </div>
                </div>
                <CInputLabel label={t("ctnNum")} />
              </div>

              {/* Column 2 */}
              <div className="col2-filter">
                <Cselect
                  label={`${t("print")}`}
                  className="childSelect-field"
                />
                <Cselect
                  label={`${t("crane")}`}
                  className="childSelect-field"
                />
                <CRangePicker
                  placeholder={[t("fromDate"), t("toDate")]}
                  className="input-field"
                />
              </div>

              {/* Column 3 */}
              <div className="col2-filter">
                <div style={{ display: "flex", gap: 12, width: "100%" }}>
                <CInputLabel label={`${t("workerTeam")}`} />
                <div>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "12px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      float: "right",
                      backgroundColor: "white",
                      color: "#EFB008",
                      height: "36px",
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("query")}
                  </Button>
                </div>
                </div>
                
                <div style={{ display: "flex", gap: 12, width: "100%" }} className="">
                  <div style={{ width: "50%" }}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <Cselect
                        label={t("bay")}
                        className="childSelect-field"
                      />
                    </Form.Item>
                  </div>
                  <div style={{ width: "50%" }}>
                    <Form.Item name="oprCD" style={{ margin: 0 }}>
                      <CoperatorSelect
                        isOpr
                        label={t("opr")}
                        className="childSelect-field"
                        style={{ height: "36px" }}
                      />
                    </Form.Item>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12, width: "100%" }} className="">
                  <div style={{ width: "50%" }}>
                    <Form.Item name="pod" style={{ margin: 0 }}>
                      <CPodSelect
                        label={t("pod")}
                        className="childSelect-field"
                      />
                    </Form.Item>
                  </div>
                  <div style={{ width: "50%" }}>
                    <Form.Item name="fpod" style={{ margin: 0 }}>
                      <CportFpodSelect
                        label={t("fpod")}
                        className="childSelect-field"
                      />
                    </Form.Item>
                  </div>
                </div>
              </div>

              
{/*
              <div className="col3-filter">
                 <div style={{ display: "flex", width: "100%", gap: "12px" }}>
                  <div className="filter-with-title">
                    <h3 className="title-filter">{t("status")}</h3>
                    <div className="checkbox-filter">
                      <CcheckBox
                        checked={fullEmptyChecks.full}
                        onChange={() => handleFullEmptyChange("full")}
                      >
                        {t("full")}
                      </CcheckBox>
                      <CcheckBox
                        checked={fullEmptyChecks.empty}
                        onChange={() => handleFullEmptyChange("empty")}
                      >
                        {t("empty")}
                      </CcheckBox>
                    </div>
                  </div>
                  <div className="filter-with-title" >
                    <h3 className="title-filter">{t("size")}</h3>
                    <div>
                      <Form.Item name="is20" style={{ margin: 0 }}>
                        <Radio.Group className="checkbox-filter">
                          <CRadio value="true">20</CRadio>
                          <CRadio value="false">40</CRadio>
                        </Radio.Group>
                      </Form.Item>
                    </div>
                  </div>
                </div>
                
              </div> */}
            </div>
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
              <InputSearch placeholder={t("search")} />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefsIM}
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

export default CMC;
