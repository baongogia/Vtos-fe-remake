/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dtoVermassInfoCommand } from "@/model/om/container/vermassInfoCommand";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, Radio } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { RadioChangeEvent } from "antd/lib";
import moment from "moment";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";


const MainScreen: React.FC = () => {
    const t = useTranslations("MainScreen");
    const [form] = Form.useForm();
    const [isClient, setIsClient] = useState(false);
    const gridRef = useRef<AgGridReact>(null);
    const [rowData] = useState<dtoVermassInfoCommand[]>([]);
    const [value, setValue] = useState<string | undefined>();

    const [position, setPosition] = useState<'start' | 'end'>('end');


    const onChangeRadio = (e: RadioChangeEvent) => {
        setValue(e.target.value);
    };

    const columnDefs: ColDef[] = useMemo(
        () => [
            {
                field: "updatedAt",
                headerName: t("updateTime"),
                editable: false,
                valueFormatter: (params) => {
                    const date = moment(params.value);
                    return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
                },
            },
            { field: "cntrNo", headerName: t("containerNo"), editable: false },
            { field: "shipKey", headerName: t("shipKey"), editable: false },
            { field: "masterRowguid", headerName: t("line"), editable: false },
            { field: "cntrClass", headerName: t("booking"), editable: false },
            { field: "country", headerName: t("country"), editable: false },
            { field: "city", headerName: t("city"), editable: false },
            { field: "cmdWeight", headerName: t("cmdWeight"), editable: false },
            { field: "refNo", headerName: t("referenceNum"), editable: false },
            { field: "companyName", headerName: t("companyName"), editable: false },
            { field: "address", headerName: t("address"), editable: false },
            { field: "workerName", headerName: t("workerName"), editable: false },
            {
                field: "weighDate",
                headerName: t("weightDate"),
                editable: false,
                valueFormatter: (params) => {
                    const date = moment(params.value);
                    return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
                },
            },
            { field: "weighMethod", headerName: t("weightMethod"), editable: false },
            { field: "remark", headerName: t("remarks"), editable: false },
        ],
        [t]
    );

    useEffect(() => {
        setIsClient(true);
      }, []);

    if (!isClient) {
        return null;
    }

    return (
        <div className="mainScreen-area">
            <div style={{ width: "25%" }}>
                <Form form={form} layout="vertical">
                    <div className="filter-container">
                        <div className="setting-form">
                            <h4>Setting</h4>
                            <div className="row-group">
                                <Form.Item name="vesselCode" style={{ width: "50%" }}>
                                <Cselect
                                    label={t("vesselCode")} 
                                    style={{ height: "36px" }}
                                    showSearch
                                    options={[
                                        { value: "all", label: "*" },
                                        { value: "1", label: "SLLE" }, 
                                    ]}
                                />
                                </Form.Item>
                                <Form.Item name="oprCD" style={{ width: "50%" }}>
                                    <CoperatorSelect
                                        style={{ width: "100%", height: "36px" }}
                                        placeholder={`${t("operator")}`}
                                        />
                                </Form.Item>
                            </div>
                            <div className="row-group">
                                <Form.Item name="blNo" style={{ width: "50%" }}>
                                    <Cselect
                                    label={t("blNo")} 
                                    style={{ height: "36px" }}
                                    showSearch
                                    options={[
                                        { value: "all", label: "*" },
                                    ]}
                                />
                                </Form.Item>
                                <Form.Item name="type" style={{ width: "50%" }}>
                                <Cselect
                                    label={t("type")} 
                                    style={{ height: "36px" }}
                                    showSearch
                                    options={[
                                    { value: "all", label: "*" },
                                    { value: "dry", label: t("dry") }, 
                                    { value: "reefer", label: t("reefer") }, 
                                    { value: "openTop", label: t("openTop") }, 
                                    { value: "tank", label: t("tank") }, 
                                    { value: "flatRack", label: t("flatRack") }, 
                                    ]}
                                />
                                </Form.Item>
                            </div>
                            <div className="row-group">
                                <Form.Item name="cargo" style={{ width: "50%" }}>
                                    <Cselect
                                    label={t("cargo")} 
                                    style={{ height: "36px" }}
                                    showSearch
                                    options={[
                                        { value: "all", label: "*" },
                                    ]}
                                />
                                </Form.Item>
                                <Form.Item name="classMode" style={{ width: "50%" }}>
                                    <CntrClassSelect
                                        style={{ width: "100%", height: "36px" }}
                                        placeholder={`${t("enterdirection")}`}
                                        />
                                </Form.Item>
                            </div>
                            <div className="row-group">
                                <Form.Item name="status" style={{ width: "50%" }}>
                                <CFESelect
                                    style={{ width: "100%", height: "36px" }}
                                    placeholder={`${t("feType")}`}
                                    />
                                </Form.Item>
                                <Form.Item name="wgtGroup" style={{ width: "50%" }}>
                                <Cselect
                                    label={t("type")} 
                                    style={{ height: "36px" }}
                                    showSearch
                                    options={[
                                    { value: "all", label: "*" },
                                    ]}
                                />
                                </Form.Item>
                            </div>
                            <div className="row-group">
                                <Form.Item name="pod" style={{ width: "50%" }}>
                                <CPodSelect
                                    style={{ width: "100%", height: "36px" }}
                                    placeholder={`${t("portOfLoading")}`}
                                    />
                                </Form.Item>
                                <Form.Item name="fPod" style={{ width: "50%" }}>
                                    <CportFpodSelect
                                        style={{ width: "100%", height: "36px" }}
                                        placeholder={`${t("destinationPort")}`}
                                        />
                                </Form.Item>
                            </div>
                            <div className="row-group">
                                <Form.Item name="laneCode" style={{ width: "50%" }}>
                                <Cselect
                                    label={t("laneCode")} 
                                    style={{ height: "36px" }}
                                    showSearch
                                    options={[
                                        { value: "all", label: "*" },
                                    ]}
                                    />
                                </Form.Item>
                                <Form.Item name="fPod" style={{ width: "50%" }}>
                                <Cselect
                                    label={t("type")} 
                                    style={{ height: "36px" }}
                                    showSearch
                                    options={[
                                    { value: "all", label: "*" },
                                    { value: "A", label: "A" }, 
                                    { value: "B", label: "B" }, 
                                    { value: "C", label: "C" }, 
                                    { value: "D", label: "D" }, 
                                    { value: "T", label: "T" }, 
                                    ]}
                                />
                                </Form.Item>
                            </div>
                            <div style={{ width: "100%" }}>
                            <Button
                                    className="btn-query"
                                    htmlType="submit"
                                    style={{
                                        height: "36px",
                                        border: "1px solid #b9e7f8",
                                        borderRadius: "4px",
                                        fontWeight: "bold",
                                        backgroundColor: "#b9e7f8",
                                        color: "black",
                                        opacity: "1",
                                        width: "100%"
                                    }}
                                >
                                    <AiOutlineLoading3Quarters size={20} />
                                    {t("statitic")}
                                </Button>
                            </div>
                            <div style={{ width: "100%" }}>
                            <Form.Item name="qty">
                                <CInputLabel label={t("qty")} />
                            </Form.Item>  
                            <span>(VESSEL CODE, FE, SIZE, CLASS)</span>                          
                            </div>
                            
                            <div style={{ display: "flex", justifyContent: "end" }}>
                                <Button
                                    className="btn-query"
                                    htmlType="submit"
                                    style={{
                                        height: "36px",
                                        border: "1px solid #EFB008",
                                        borderRadius: "4px",
                                        fontWeight: "bold",
                                        backgroundColor: "white",
                                        color: "#EFB008",
                                        opacity: "1",
                                    }}
                                >
                                    <AiOutlineLoading3Quarters size={20} />
                                    {t("query")}
                                </Button>
                            </div>
                        </div>
                        <div className="setting-form">
                            <h4>{t("size")}</h4>
                            <div>
                            <Radio.Group value={position} onChange={(e) => setPosition(e.target.value)}>
                                <Radio.Button value="start">start</Radio.Button>
                                <Radio.Button value="end">end</Radio.Button>
                            </Radio.Group>
                            </div>
                            <div >
                                <Form.Item name="timeRadio">
                                    <Radio.Group onChange={onChangeRadio} value={value} className="radioGroup" defaultValue={null}>
                                        <CRadio value={"updatedAt"}>{t("updateTime")}</CRadio>
                                        <CRadio value={"weightDate"}>{t("weightDate")}</CRadio>
                                    </Radio.Group>
                                </Form.Item>
                            </div>
                            </div>
                    </div>
                </Form>
            </div>

            <div style={{ width: "75%" }}>
                <AgGridComponent rowData={rowData} columnDefs={columnDefs} gridRef={gridRef} maxRowsVisible={12} />
            </div>
        </div>
    );
};

export default MainScreen;

