/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import CPortSelect from "@/components/basicUI/CapiSelect/CangXepSelect";
import CcargoTypeSelect from "@/components/basicUI/CapiSelect/CargoTypeSelect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CportDtlSelect from "@/components/basicUI/CapiSelect/PortDtlSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import CStateModeSelect from "@/components/basicUI/CapiSelect/StateModeSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoTkhq } from "@/model/om/hang_xuat/tkhq";
import { getTKHQ } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Checkbox, Form } from "antd";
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

interface FormValues {
  shipKeyFromForm?: string;
  cntrSize?: string[];
  cntrProperty?: string[];
  portCD?: string;
  pod?: string;
  fPod?: string;
  cntrNo?: string;
  cBlock?: string;
  class?: string;
  oprCD?: string;
  isLocal?: string;
  cmStatus?: string;
  status?: string;
  cArea?: string;
  cargoTypeCD?: string;
}

const CustomsDeclarationUpdate: React.FC = () => {
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoTkhq[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("CustomsDeclarationUpdate");
  const options = ["20", "40", "45"];
  const options2 = ["dry", "reefer", "other"];
  const defaultCheckedValues = ["All", ...options];
  const defaultCheckedValues2 = ["All", ...options2];
  const [checkedValues, setCheckedValues] =
    useState<string[]>(defaultCheckedValues);
  const [checkedValues2, setCheckedValues2] = useState<string[]>(
    defaultCheckedValues2
  );
  const [form] = Form.useForm();
  const handleCheckboxChange = (values: string[]) => {
    if (values.includes("All")) {
      setCheckedValues(["All", ...options]);
    } else {
      setCheckedValues(values);
    }
  };
  const handleCheckboxChange2 = (values: string[]) => {
    if (values.includes("All")) {
      setCheckedValues2(["All", ...options]);
    } else {
      setCheckedValues2(values);
    }
  };

  const fetchData = useCallback(
    async (
      shipKeyFromForm?: string,
      cntrSize?: string[],
      cntrProperty?: string[],
      portCD?: string,
      pod?: string,
      fPod?: string,
      cntrNo?: string,
      cBlock?: string,
      direction?: string,
      oprCD?: string,
      isLocal?: string,
      cmStatus?: string,
      status?: string,
      cArea?: string,
      cargoTypeCD?: string
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (portCD)
          searchFilter.push({
            key: "portCD",
            type: FilterOperationType.IContains,
            value: portCD,
          });
        if (pod)
          searchFilter.push({
            key: "pod",
            type: FilterOperationType.IContains,
            value: pod,
          });
        if (fPod)
          searchFilter.push({
            key: "fPod",
            type: FilterOperationType.IContains,
            value: fPod,
          });
        if (cntrNo) {
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        }
        if (cBlock)
          searchFilter.push({
            key: "cBlock",
            type: FilterOperationType.IContains,
            value: cBlock,
          });
        if (direction)
          searchFilter.push({
            key: "class",
            type: FilterOperationType.IContains,
            value: direction,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (isLocal)
          searchFilter.push({
            key: "isLocal",
            type: FilterOperationType.IContains,
            value: isLocal,
          });
        if (cmStatus)
          searchFilter.push({
            key: "cmStatus",
            type: FilterOperationType.IContains,
            value: cmStatus,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (cArea)
          searchFilter.push({
            key: "cArea",
            type: FilterOperationType.IContains,
            value: cArea,
          });
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });

        const res = await getTKHQ(searchFilter, cntrSize, cntrProperty);
        const data = res.data.data;
        setRowData(data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const cntrSize = form.getFieldValue("cntrSize");
    fetchData(
      shipKeyFromForm,
      cntrSize,
      values.cntrProperty,
      values.portCD,
      values.pod,
      values.fPod,
      values.cntrNo,
      values.cBlock,
      values.class,
      values.oprCD,
      values.isLocal,
      values.cmStatus,
      values.status,
      values.cArea,
      values.cargoTypeCD
    );
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "tkhxNo",
        headerName: t("hqDeclaration"),
        editable: true,
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "class", headerName: t("direction"), editable: true },
      { field: "status", headerName: t("feType"), editable: true },
      { field: "localSZPT", headerName: t("size"), editable: true },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true },
      {
        field: "cmStatus",
        headerName: t("containerStatus"),
        editable: true,
      },
      { field: "cBlock", headerName: t("block"), editable: true },
      { field: "cBay", headerName: t("bay"), editable: true },
      { field: "cRow", headerName: t("row"), editable: true },
      { field: "cTier", headerName: t("tier"), editable: true },
      { field: "cArea", headerName: t("region"), editable: true },
      {
        field: "portCD",
        headerName: t("portOfLoading"),
        editable: true,
      },
      {
        field: "pod",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "fPod",
        headerName: t("destinationPort"),
        editable: true,
      },
      { field: "dateIn", headerName: t("entryDate"), editable: true },
      { field: "dateOut", headerName: t("exitDate"), editable: true },
      { field: "cmdWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      {
        field: "bookingNo",
        headerName: t("bookingNumber"),
        editable: true,
      },
      { field: "billOfLading", headerName: t("billOfLading"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      {
        field: "sealNo2",
        headerName: t("secondarySealNumber"),
        editable: true,
      },
      { field: "dMethodCD", headerName: t("planCode"), editable: true },
      { field: "cusCD", headerName: t("owner"), editable: true },
      { field: "cargoTypeCD", headerName: t("cargoType"), editable: true },
      {
        field: "cargoType.description",
        headerName: t("goodsDescription"),
        editable: true,
      },
      { field: "class", headerName: t("class"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "isLocal",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "note", headerName: t("notes"), editable: true },
      { field: "transistCD", headerName: t("transitPort"), editable: true },
      { field: "terminalCD", headerName: t("deliveryPort"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <div>
            <Form
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
              }}
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              <div style={{ flexGrow: 0.4 }} className="">
                <Form.Item style={{ width: "100%" }} name="shipKey">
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
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <Form.Item name="cntrSize">
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                      }}
                    >
                      <Checkbox.Group
                        value={checkedValues}
                        defaultValue={defaultCheckedValues}
                        onChange={handleCheckboxChange}
                      >
                        <Checkbox value="All" style={{ marginRight: "20px" }}>
                          Tất cả
                        </Checkbox>
                        {options.map((option) => (
                          <Checkbox
                            key={option}
                            value={option}
                            disabled={checkedValues.includes("All")}
                            style={{ marginRight: "20px" }}
                          >
                            {option}
                          </Checkbox>
                        ))}
                      </Checkbox.Group>
                    </div>
                  </Form.Item>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>
                      {t("Characteristics")}
                    </div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <Form.Item name="cntrProperty">
                        <div
                          style={{
                            display: "flex",
                            gap: "12px",
                          }}
                        >
                          <Checkbox.Group
                            value={checkedValues2}
                            defaultValue={defaultCheckedValues2}
                            onChange={handleCheckboxChange2}
                          >
                            <Checkbox
                              value="All"
                              style={{ marginRight: "20px" }}
                            >
                              Tất cả
                            </Checkbox>
                            {options2.map((option) => (
                              <Checkbox
                                key={option}
                                value={option}
                                disabled={checkedValues2.includes("All")}
                                style={{ marginRight: "20px" }}
                              >
                                {option}
                              </Checkbox>
                            ))}
                          </Checkbox.Group>
                        </div>
                      </Form.Item>
                    </div>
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
                <Form.Item name="portCD" style={{ width: "100%" }}>
                  <CPortSelect label={`${t("portOfLoading")}`} />
                </Form.Item>
                <Form.Item
                  name="pod"
                  style={{
                    width: "100%",
                  }}
                >
                  <CportDtlSelect label={t("dischargePort")} />
                </Form.Item>
                <Form.Item name="fPod" style={{ width: "100%" }}>
                  <CportFpodSelect label={`${t("destinationPort")}`} />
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
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item name="cntrNo">
                    <CInputLabel label={`${t("entercon")}`} />
                  </Form.Item>
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                      isOpr
                      label={t("operator")}
                      style={{
                        width: "100%",
                        height: "36px",
                      }}
                    />
                  </Form.Item>
                  <Form.Item name="status">
                    <Cselect
                      label={`${t("feType")}`}
                      options={[
                        { value: "F", label: "Full" },
                        { value: "E", label: "Empty" },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item name="cBlock">
                    <CblockSelect label={`${t("enterblock")}`} />
                  </Form.Item>
                  <Form.Item name="isLocal">
                    <Cselect
                      label={`${t("domesticOrForeign")}`}
                      options={[
                        { value: "L", label: "Hàng nội" },
                        { value: "F", label: "Hàng ngoại" },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item name="cArea">
                    <CareaSelect label={`${t("Region")}`} />
                  </Form.Item>
                  <Form.Item name="cntrClassCD">
                    <CntrClassSelect label={`${t("enterdirection")}`} />
                  </Form.Item>
                  <Form.Item name="cmStatus">
                    <CStateModeSelect label={`${t("status")}`} />
                  </Form.Item>
                  <Form.Item name="cargoTypeCD">
                    <CcargoTypeSelect label={`${t("cargoType")}`} />
                  </Form.Item>
                </div>
              </div>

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
                  marginTop: "12px",
                  marginRight: "14px",
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Form>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
              <ActionButtons />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              maxRowsVisible={8.5}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default CustomsDeclarationUpdate;
