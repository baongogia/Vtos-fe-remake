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
import { dtoCMC } from "@/model/ship/ke-hoach/CMC";
import { getBay, getCMC, getCrane, getPrintCMC } from "@/services/ship-planning/api";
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
import "./index.scss";
import { useSelector } from "react-redux";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { useReactToPrint } from "react-to-print";
import { IoMdSave } from "react-icons/io";
import { PrintAllTemplates } from "./PrintAllTemplates";
import { showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  isImport?: boolean;
  isFull?: boolean;
  is20?: boolean;
  oprCD?: string;
  cVBay?: string;
  fpod?: string;
  pod?: string;
  cntrNo?: string;
}

const CMC: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("CMC");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<dtoCMC[]>([]);
  const [form] = Form.useForm();
  const { shipData } = useSelector(selectShipData);
  const [bayFilter, setBayFilter] = useState<any[]>([]);
  const [craneFilter, setCraneFilter] = useState<any[]>([]);
  const componentRef = React.useRef(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dataPrint, setDataPrint] = useState<any[]>([]);
  // const [printOption, setPrintOption] = useState<any[]>([]);

  const handleAfterPrint = React.useCallback(() => {
    console.log("`onAfterPrint` called");
    // Reset any changes made during printing
    document.body.style.overflow = "";
  }, []);

  const handleBeforePrint = React.useCallback(() => {
    console.log("`onBeforePrint` called");
    // Add any pre-print preparation if needed
    document.body.style.overflow = "visible";
    return Promise.resolve();
  }, []);

  const printFn = useReactToPrint({
    contentRef: componentRef,
    documentTitle: "Ship Bay Plan",
    onBeforePrint: handleBeforePrint,
    onAfterPrint: handleAfterPrint,
    pageStyle: `
    @media print {
      body {
        zoom: ${"300%"
      }; /* Điều chỉnh tỷ lệ */
      }
      @page {
        size:  "641mm 678mm" };
        margin: 10mm;
      }
  `,
  });

  const fetchDataFilter = async () => {
    try {
      const isImport = activeSelects.import ?? undefined;

      if (!shipData?.shipCD) return;
      const resBay = await getBay(shipData.shipCD);
      setBayFilter(resBay.data);

      const resCrane = await getCrane(isImport);
      setCraneFilter(resCrane.data);
    } catch (error) {
      console.error("Error fetching destination pod:", error);
    }
  };
  useEffect(() => {
    fetchDataFilter();
  }, [shipData?.shipKey]);

  const fetchData = useCallback(
    async (
      isImport?: boolean,
      isFull?: boolean,
      is20?: boolean,
      oprCD?: string,
      cVBay?: string,
      fpod?: string,
      pod?: string,
      cntrNo?: string
    ) => {
      try {
        const searchFilter: any = [];
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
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
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setRowData(data);
      } catch (error) {
        console.log(error);
      }
    },
    []
  );

  // Hàm lấy dữ liệu in từ API
  const fetchPrintData = async (ids: string[]) => {
    try {
      if (ids.length === 0) {
        setDataPrint([]);
        return;
      }
      const res = await getPrintCMC(ids); // Gọi API lấy dữ liệu theo danh sách ID
      console.log("DataPrint", res.data);

      setDataPrint(res.data);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu in:", error);
    }
  };

  const onFinish = (values: FormValues) => {
    const isImport = activeSelects.import ?? undefined;
    const isFull = fullEmptyChecks.full ?? undefined;

    fetchData(
      isImport,
      isFull,
      values.is20,
      values.oprCD,
      values.cVBay,
      values.fpod,
      values.pod,
      values.cntrNo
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

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cVBay", headerName: "V-Bay", editable: false },
      { field: "cVRow", headerName: "V-Row", editable: false },
      { field: "cVTier", headerName: "V-Tier", editable: false },
      {
        field: "checkPrint",
        headerName: t("checkPrint"),
        editable: false,
        value: false,
        checkboxSelection: true,
      },
      { field: "seq", headerName: t("operationSequence"), editable: false }, // khong biet truong
      { field: "cntrNo", headerName: t("ctnNum"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
      { field: "poLoading", headerName: t("loadingPort"), editable: false },
      {
        field: "fpoDischarge",
        headerName: t("destinationPort"),
        editable: false,
      },
      { field: "nTlCnt", headerName: t("weight"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: false },
      { field: "class", headerName: t("hazardCode"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "cntrSeq", headerName: t("ctnSEQ"), editable: false },
      { field: "equCode", headerName: t("deviceCode"), editable: false },
      { field: "hatchSeq", headerName: t("bayTTNum"), editable: false },
      { field: "equSeq", headerName: t("ttDevice"), editable: false },
      { field: "sealNo", headerName: t("sealNo"), editable: false },
      { field: "jobTypeRF", headerName: t("workType"), editable: false },
      { field: "note", headerName: t("note"), editable: false },
    ],
    [t, activeSelects]
  );

  const columnDefs1: ColDef[] = useMemo(
    () => [
      {
        field: "checkPrint",
        headerName: t("checkPrint"),
        editable: false,
        value: false,
        checkboxSelection: true,
      },
      { field: "seq", headerName: t("operationSequence"), editable: false }, // khong biet truong
      { field: "cntrNo", headerName: t("ctnNum"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "cVBay", headerName: "V-Bay", editable: false },
      { field: "cVRow", headerName: "V-Row", editable: false },
      { field: "cVTier", headerName: "V-Tier", editable: false },
      { field: "cBlock", headerName: "Block", editable: false },
      { field: "cBay", headerName: "Bay", editable: false },
      { field: "cRow", headerName: "Row", editable: false },
      { field: "cTier", headerName: "Tier", editable: false },
      { field: "cArea", headerName: t("area"), editable: false },
      { field: "status", headerName: t("status"), editable: false },
      { field: "poLoading", headerName: t("loadingPort"), editable: false },
      {
        field: "fpoDischarge",
        headerName: t("destinationPort"),
        editable: false,
      },
      { field: "nTlCnt", headerName: t("weight"), editable: false },
      { field: "temperature", headerName: t("temperature"), editable: false },
      { field: "class", headerName: t("hazardCode"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "cntrSeq", headerName: t("ctnSEQ"), editable: false },
      { field: "equCode", headerName: t("deviceCode"), editable: false },
      { field: "hatchSeq", headerName: t("bayTTNum"), editable: false },
      { field: "equSeq", headerName: t("ttDevice"), editable: false },
      { field: "jobTypeRF", headerName: t("workType"), editable: false },
      { field: "note", headerName: t("note"), editable: false },
    ],
    [t, activeSelects]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  // Hàm cập nhật danh sách ID khi chọn hàng
  const onSelectionChanged = useCallback(() => {
    if (gridRef.current) {
      const selectedRows = gridRef.current.api.getSelectedRows();
      const ids = selectedRows.map((row) => row.id); // Lấy danh sách ID (cntrNo)

      setSelectedIds(ids);
    }
  }, []);

  // Sửa AgGridComponent để truyền onSelectionChanged và bật checkboxSelection cho cột checkPrint
  const currentColumnDefs = activeSelects.import ? columnDefs : columnDefs1;

  useEffect(() => {
    if (selectedIds.length > 0) {
      fetchPrintData(selectedIds); // Gọi API để lấy dữ liệu chi tiết
    }
  }, [selectedIds])

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <>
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
                        }}
                      >
                        <Radio.Group className="checkbox-filter">
                          <CRadio
                            value="import"
                            checked={activeSelects.import}
                            onChange={() => handleSelectChange("import")}
                          >
                            {t("importCargo")}
                          </CRadio>
                          <CRadio
                            value="export"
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
                        <Form.Item name="isFull">
                          <div className="checkbox-filter">
                            <CcheckBox
                              value={fullEmptyChecks.full}
                              checked={fullEmptyChecks.full}
                              onChange={() => handleFullEmptyChange("full")}
                            >
                              {t("full")}
                            </CcheckBox>
                            <CcheckBox
                              value={fullEmptyChecks.empty}
                              checked={fullEmptyChecks.empty}
                              onChange={() => handleFullEmptyChange("empty")}
                            >
                              {t("empty")}
                            </CcheckBox>
                          </div>
                        </Form.Item>
                      </div>
                    </div>
                    <div className="filter-with-title">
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
                  <Form.Item name="cntrNo">
                    <CInputLabel label={`${t("ctnNum")}`} />
                  </Form.Item>
                </div>

                {/* Column 2 */}
                <div className="col2-filter">
                  <Cselect
                    label={`${t("print")}`}
                    className="childSelect-field"
                    options={[
                      { value: "CMC", label: "CMC" },
                    ]}
                  // onChange={(value: any) => setPrintOption(value)}
                  />
                  <Form.Item name="equCode">
                    <Cselect
                      label={`${t("crane")}`}
                      className="childSelect-field"
                      options={craneFilter.map((item) => ({
                        label: item.cBay,
                        value: item.cBay,
                      }))}
                    />
                  </Form.Item>
                  <CRangePicker
                    placeholder={[t("fromDate"), t("toDate")]}
                    className="input-field"
                  />
                </div>

                {/* Column 3 */}
                <div className="col2-filter">
                  <div style={{ display: "flex", gap: 12, width: "100%" }}>
                    <Form.Item name="workerTeam" style={{ width: "50%" }}>
                      <CInputLabel label={`${t("workerTeam")}`} />
                    </Form.Item>
                    <div style={{ width: "50%", display: "flex", gap: "12px" }}>
                      <Button
                        // htmlType="submit"
                        className="btn-query"
                        // type="default"
                        style={{
                          padding: "12px",
                          border: "1px solid #5DC9EF",
                          borderRadius: "4px",
                          fontWeight: "bold",
                          float: "right",
                          backgroundColor: "white",
                          color: "#5DC9EF",
                          height: "36px",
                          width: "45%",
                        }}
                        onClick={() => printFn()}
                      >
                        <IoMdSave size={18} />
                        {t("print")}
                      </Button>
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
                          width: "55%",
                        }}
                      >
                        <AiOutlineLoading3Quarters size={20} /> {t("query")}
                      </Button>
                    </div>
                  </div>

                  <div
                    style={{ display: "flex", gap: 12, width: "100%" }}
                    className=""
                  >
                    <div style={{ width: "50%" }}>
                      <Form.Item name="cVBay" style={{ margin: 0 }}>
                        <Cselect
                          label={t("bay")}
                          className="childSelect-field"
                          options={bayFilter.map((item) => ({
                            label: item.cBay,
                            value: item.cBay,
                          }))}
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
                  <div
                    style={{ display: "flex", gap: 12, width: "100%" }}
                    className=""
                  >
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
                <InputSearch
                  placeholder={t("search")}
                  id="filter-text-box"
                  onInput={onFilterTextBoxChanged}
                />
              </div>

              <AgGridComponent
                rowData={rowData}
                columnDefs={currentColumnDefs}
                gridRef={gridRef}
                maxRowsVisible={12}
                columnFlex={0}
                rowSelection="multiple"
                onSelectionChanged={onSelectionChanged}
              />
            </>
          }
        />
      </div>
      <div className="displayNone">
        <PrintAllTemplates
          ref={componentRef}
          blockData={dataPrint}
        />
      </div>
    </>

  );
};

export default CMC;
