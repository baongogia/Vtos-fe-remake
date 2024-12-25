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
import { Form, Button, Col, Checkbox } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { dtoCntrDetails } from "@/model/om/hang_nhap/cntrDetail";
import { getContainerListQueryParams } from "@/services/om/api";
import { toast } from "react-toastify";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/TerminalSelect";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CLFSelect from "@/components/basicUI/CapiSelect/LocalForeignSelect";
import moment from "moment";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import { dtoVesselSchedule } from "@/model/om/chon_tau/vesselSchedule";

interface FormValues {
  // shipKeyFromForm?: string;
  pod?: string;
  portCD?: string;
  fPod?: string;
  cntrNo?: string;
  eirNo?: string;
  oprCD?: string;
  status?: string;
  cBlock?: string;
  blNo?: string;
  isLocal?: string;
  cArea?: string;
  classMode?: string;
  bookingNo?: string;
  cargoTypeCD?: string;
  stateMode?: string;
  localSZPT?: string[];
  isoSZTP?: string[];
}

const ContainerListQuery: React.FC = () => {
  const t = useTranslations("ContainerListQuery");
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoCntrDetails[]>([]);
  const gridRef = useRef<AgGridReact>(null);

  // const [localSZPT, setLocalSZPT] = useState<string[]>([]);
  // const [isoSZTP, setIsoSZTP] = useState<string[]>([]);

  const fetchDataCus = useCallback(
    async (
      shipKeyFromForm?: string,
      pod?: string,
      portCD?: string,
      fPod?: string,
      cntrNo?: string,
      eirNo?: string,
      oprCD?: string,
      status?: string,
      cBlock?: string,
      blNo?: string,
      isLocal?: string,
      cArea?: string,
      classMode?: string,
      bookingNo?: string,
      cargoTypeCD?: string,
      stateMode?: string,
      localSZPT?: string[],
      isoSZTP?: string[]
    ) => {
      if (!shipKeyFromForm) {
        if (!toast.isActive("selectShipFirst")) {
          toast.warning(mes("warning.selectShipFirst"), {
            toastId: "selectShipFirst",
          });
        }
        return;
      }
      try {
        // Tạo bộ lọc tìm kiếm dựa trên từ khóa
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (pod)
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: pod,
          });
        if (portCD)
          searchFilter.push({
            key: "portCD",
            type: FilterOperationType.IContains,
            value: portCD,
          });
        if (fPod)
          searchFilter.push({
            key: "fPod",
            type: FilterOperationType.IContains,
            value: fPod,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        if (eirNo)
          searchFilter.push({
            key: "eirNo",
            type: FilterOperationType.IContains,
            value: eirNo,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (cBlock)
          searchFilter.push({
            key: "cBlock",
            type: FilterOperationType.InStrings,
            value: cBlock,
          });
        if (blNo)
          searchFilter.push({
            key: "blNo",
            type: FilterOperationType.IContains,
            value: blNo,
          });
        if (isLocal)
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.IContains,
            value: isLocal,
          });
        if (cArea)
          searchFilter.push({
            key: "cArea",
            type: FilterOperationType.InStrings,
            value: cArea,
          });
        if (classMode)
          searchFilter.push({
            key: "cntrClassCD",
            type: FilterOperationType.IContains, // Dựa vào code
            value: classMode,
          });
        if (bookingNo)
          searchFilter.push({
            key: "bookingNo",
            type: FilterOperationType.IContains,
            value: bookingNo,
          });
        if (stateMode)
          searchFilter.push({
            key: "cmStatus",
            type: FilterOperationType.IContains, // Dựa vào mã trạng thái
            value: stateMode,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.InStrings,
            value: cargoTypeCD,
          });
        const responseContainers = await getContainerListQueryParams(
          searchFilter,
          localSZPT, isoSZTP
        );
        // Đảm bảo bạn truy cập đúng mảng dữ liệu
        setRowData(responseContainers.data.data);
        // console.log(responseContainers.data);
        // console.log(responseContainers.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching customer data");
      }
    },
    [mes]
  );

  const handleSelectShip = (selectedShip: dtoVesselSchedule) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    console.log("value", values.localSZPT);
    const isoSZTP = values.isoSZTP;
    const localSZPT = values.localSZPT;
    const shipKeyFromForm = form.getFieldValue("shipKey");

    fetchDataCus(
      shipKeyFromForm,
      values.pod,
      values.portCD,
      values.fPod,
      values.cntrNo,
      values.eirNo,
      values.oprCD,
      values.status,
      values.cBlock,
      values.blNo,
      values.isLocal,
      values.cArea,
      values.classMode,
      values.bookingNo,
      values.cargoTypeCD,
      values.stateMode,
      localSZPT,
      isoSZTP
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "shipCD", headerName: t("shipCode"), editable: false },
      { field: "shipYear", headerName: t("shipYear"), editable: false },
      { field: "shipVoy", headerName: t("shipVoy"), editable: false },
      // { field: "shipYear", headerName: t("shipYear"), editable: false },
      { field: "cntrNo", headerName: t("containerNumber"), editable: false },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "classMode.className", headerName: t("class"), editable: false },
      { field: "unno", headerName: "UNNO", editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      { field: "localSZPT", headerName: t("size"), editable: false },
      { field: "isoSZTP", headerName: t("isoSize"), editable: false },
      {
        field: "stateMode.stateName",
        headerName: t("status"),
        editable: false,
      },
      { field: "cBlock", headerName: "Block", editable: false },
      { field: "cBay", headerName: "Bay", editable: false },
      { field: "cRow", headerName: "Row", editable: false },
      { field: "cTier", headerName: "Tier", editable: false },
      { field: "cArea", headerName: t("Region"), editable: false },
      { field: "pod", headerName: t("portOfLoading"), editable: false },
      { field: "portCD", headerName: t("dischargePort"), editable: false },
      { field: "fPod", headerName: t("destinationPort"), editable: false },
      {
        field: "dateIn",
        headerName: t("enteredYardDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      {
        field: "dateOut",
        headerName: t("exitedYardDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      { field: "cWeight", headerName: t("shellWeight"), editable: false },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: false },
      { field: "cargoTypeCD", headerName: t("cargoType"), editable: false },
      { field: "dgCD", headerName: t("dangerousCD"), editable: false },
      { field: "customer.cusName", headerName: t("owner"), editable: false },
      { field: "bookingNo", headerName: t("bookingNo"), editable: false },
      { field: "blNo", headerName: t("billLandingNum"), editable: false },
      { field: "cmdCD", headerName: t("cargo"), editable: false },
      { field: "sealNo", headerName: t("sealNum"), editable: false },
      { field: "sealNo1", headerName: t("sealNum1"), editable: false },
      { field: "eirNo", headerName: t("commandNo"), editable: false },
      { field: "isLocal", headerName: t("domesticOrForeign"), editable: false },
      { field: "cjModeCD", headerName: t("solution"), editable: false },
      { field: "dMethodCD", headerName: t("method"), editable: false },
      {
        field: "cjModeOutCD",
        headerName: t("exportSolution"),
        editable: false,
      },
      { field: "dMethodOutCD", headerName: t("exportMethod"), editable: false },
      { field: "cTLHQ", headerName: "TLHQ", editable: false },
      { field: "cXBay", headerName: t("shipBay"), editable: false },
      { field: "cXRow", headerName: t("shipRow"), editable: false },
      { field: "cXTier", headerName: t("shipTier"), editable: false },
      { field: "note", headerName: t("notes"), editable: false },
      {
        field: "specialWarnMsg",
        headerName: t("internalNote"),
        editable: false,
      },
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

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Form
              form={form}
              onFinish={onFinish}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
              }}
              layout="inline"
            >
              <div
                style={{
                  flexGrow: 0.4,
                }}
                className=""
              >
                {/* Choose vessel */}
                <Form.Item name="shipKey" style={{ width: "100%" }}>
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    {[
                      {
                        // span: 5,
                        title: t("Characteristics"),
                        name: "isoSZTP",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "DRY", label: "Dry" },
                          { value: "REFFER", label: "Reffer" },
                          { value: "OTHER", label: "Other" },
                        ],
                      },
                      {
                        // span: 5,
                        title: t("size"),
                        name: "localSZPT",
                        options: [
                          { defaultValue: "all", label: "*" },
                          { value: "20", label: "20" },
                          { value: "40", label: "40" },
                          { value: "45", label: "45" },
                        ],
                      },
                    ].map((item, index) => (
                      <Col key={index} className="gutter-row">
                        <div
                          style={{
                            border: "1px solid #d9d9d9",
                            padding: "5px",
                            height: "70%",
                            borderRadius: "4px",
                          }}
                        >
                          <h4>{item.title}</h4>
                          <Form.Item name={item.name}>
                            <Checkbox.Group
                              style={{ display: "flex", gap: "12px" }}
                            >
                              {item.options.map((option, idx) => (
                                <CcheckBox key={idx} value={option.value}>
                                  {option.label}
                                </CcheckBox>
                              ))}
                            </Checkbox.Group>
                          </Form.Item>
                        </div>
                      </Col>
                    ))}
                  </div>
                </div>
              </div>

              <div className="vertical-divider"></div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 1,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("port")}</div>
                <Form.Item style={{ width: "100%" }} name="pod">
                  <CPortSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("portOfLoading")}`}
                  />
                </Form.Item>
                <Form.Item style={{ width: "100%" }} name="portCD">
                  <CPodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("dischargePort")}`}
                  />
                </Form.Item>
                <Form.Item style={{ width: "100%" }} name="fPod">
                  <CportFpodSelect
                    style={{ width: "100%", height: "36px" }}
                    label={`${t("destinationPort")}`}
                  />
                </Form.Item>
              </div>

              <div className="vertical-divider"></div>

              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("coninfor")}</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item name="cntrNo">
                    <CInputLabel label={`${t("entercon")}`} />
                  </Form.Item>
                  <Form.Item name="eirNo">
                    <CInputLabel label={`${t("command")}`} />
                  </Form.Item>
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("operator")}`}
                    />
                  </Form.Item>
                  <Form.Item name="status">
                    <CFESelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("feType")}`}
                    />
                  </Form.Item>
                  <Form.Item name="cBlock">
                    <CblockSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("enterblock")}`}
                    />
                  </Form.Item>
                  <Form.Item name="blNo">
                    <CInputLabel label={`${t("billLandingNum")}`} />
                  </Form.Item>
                  <Form.Item name="isLocal">
                    <CLFSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("domesticOrForeign")}`}
                    />
                  </Form.Item>
                  <Form.Item name="cArea">
                    <CareaSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("Region")}`}
                    />
                  </Form.Item>
                  <Form.Item name="classMode">
                    <CntrClassSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("enterdirection")}`}
                    />
                  </Form.Item>
                  <Form.Item name="bookingNo">
                    <CInputLabel label={`${t("bookingNo")}`} />
                  </Form.Item>
                  <Form.Item name="stateMode">
                    <CStateModeSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("status")}`}
                    />
                  </Form.Item>
                  <Form.Item name="cargoTypeCD">
                    <CcargoTypeSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("cargoType")}`}
                    />
                  </Form.Item>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "end" }}>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  type="default"
                  style={{
                    padding: "12px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    float: "right",
                    backgroundColor: "white",
                    color: "#EFB008",
                    marginRight: "14px",
                  }}
                // onClick={() => fetchDataCus(searchTerm)}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </div>
            </Form>
          </div>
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
              columnDefs={columnDefs}
              // onCellValueChanged={onCellValueChanged}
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

export default ContainerListQuery;
