/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Form, Modal, Radio, Switch } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineLineChart } from "react-icons/ai";
import "./index.scss";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import CPodSelect from "@/components/basicUI/CapiSelect/PodSelect";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import Image from "next/image";
import { GrView } from "react-icons/gr";
import { RiArrowGoBackFill } from "react-icons/ri";
import { FaSortAmountDown } from "react-icons/fa";

export interface BlockPreplanView {
    seq: number; // Thứ tự
    block: string; // Block
    cBay: string; // Bay
    cRow: string; // Row
    color: string; // Màu
    size: string; // Kích cỡ
    hcCHK: string;
    type: string;
    fullEmpty: string;
    shipID: string;
    cargoType: string;
    blNo: string; // Số vận đơn
    ctnCondition: string;
    ptnrCode: string;
    slotStacking: string;
    planed: string;
}

export interface Sequence {
    cBay: string;
    seq: number;
}

export interface SelectBarge {
    bargeCode: string;
    bargeYear: number;
    bargeVoy: string;
    serviceIn: string;
    shippingLine: string;
    atb: string;
    atd: string;
}

const MainScreen: React.FC = () => {
    const t = useTranslations("MainScreen");
    const [form] = Form.useForm();
    const [isClient, setIsClient] = useState(false);
    const gridRef = useRef<AgGridReact>(null);
    // const [value, setValue] = useState<string | undefined>();
    // const [selectedAction, setSelectedAction] = useState<string | null>(null);
    const [isModalVisibleSetupSEQ, setIsModalVisibleSetupSEQ] = useState(false); // Hiển thị Modal SetupSEQ
    const [isModalVisibleSelectBarge, setIsModalVisibleSelectBarge] = useState(false); // Hiển thị Modal Chọn Sà lan
    const [size, setSize] = useState<'20' | '40' | '45' | '48'>('20');
    const [isOverlayVisible, setIsOverlayVisible] = useState(false); // Trạng thái hiển thị overlay

    const [rowDataBlockPreplan] = useState<BlockPreplanView[]>(
        Array.from({ length: 10 }, (_, index) => ({
            seq: index + 1,
            block: `A${index + 1}`, // Block định dạng A1, A2...
            cBay: `(01 ,07 ,09 ,05 ,03 ,11 )`, // Giá trị cố định như mẫu
            cRow: `(01 ,02 ,03 ,04 ,05 )`, // Giá trị cố định như mẫu
            color: `#FF80FF80`, // Màu sắc cố định
            size: `${index % 2 === 0 ? 20 : 40}`, // Xen kẽ 20 và 40
            hcCHK: `${index % 2 === 0 ? "FALSE" : "TRUE"}`, // Xen kẽ TRUE và FALSE
            type: `DRY`, // Cố định là DRY
            fullEmpty: `FULL`, // Cố định là FULL
            shipID: `DH/2023/${String(index + 1).padStart(4, "0")}`, // Mã tàu định dạng DH/2023/000X
            cargoType: `GENERAL`, // Cố định là GENERAL
            blNo: `*`, // Cố định là *
            ctnCondition: `*`, // Cố định là *
            ptnrCode: `MSK`, // Cố định là MSK
            slotStacking: `${index}`, // Giá trị index
            planed: `0`, // Giá trị cố định
        }))
    );

    const [rowDataSequence] = useState<Sequence[]>(
        Array.from({ length: 10 }, (_, index) => ({
            cBay: `(01 ,07 ,09 ,05 ,03 ,11 )`, // Giá trị cố định như mẫu
            seq: index + 1,
        }))
    );

    const [rowDataBarge] = useState<SelectBarge[]>(
        Array.from({ length: 10 }, (_, index) => ({
            bargeCode: `SLLE`, // Giá trị cố định như mẫu
            bargeYear: 2023, // Giá trị cố định như mẫu
            bargeVoy: `000${index + 1}`, // Tạo giá trị biến đổi theo index
            serviceIn: `HAAL`, // Giá trị cố định như mẫu
            shippingLine: `SOC`, // Giá trị cố định như mẫu
            atb: `05-11-2023 09:50:59`, // Giá trị cố định như mẫu
            atd: `05-11-2023 09:50:59`, // Giá trị cố định như mẫu
        }))
    );
    
    const [columnDefsBlockPreplan] = useState<ColDef[]>([
        { field: "seq", headerName: t("seq"), editable: false },
        { field: "block", headerName: t("block"), editable: false },
        { field: "cBay", headerName: t("cBay"), editable: false },
        { field: "cRow", headerName: t("cRow"), editable: false },
        // { field: "color", headerName: t("color"), editable: false },
        {
            headerName: t("color"),
            field: "color",
            cellStyle: (params: { value: string }) => ({
                backgroundColor: params.value,
                color: params.value,
            }),
        },
        { field: "size", headerName: t("size"), editable: false },
        { field: "hcCHK", headerName: t("hcCHK"), editable: false },
        { field: "type", headerName: t("type"), editable: false },
        { field: "fullEmpty", headerName: t("fullEmpty"), editable: false },
        { field: "shipID", headerName: t("shipID"), editable: false },
        { field: "cargoType", headerName: t("cargoType"), editable: false },
        { field: "blNo", headerName: t("blNo"), editable: false },
        { field: "ctnCondition", headerName: t("ctnCondition"), editable: false },
        { field: "ptnrCode", headerName: t("ptnrCode"), editable: false },
        { field: "slotStacking", headerName: t("slotStacking"), editable: false },
        { field: "planed", headerName: t("planed"), editable: false },
    ]);

    const [columnDefsSequence] = useState<ColDef[]>([
        { field: "cBay", headerName: t("cBay"), editable: false },
        { field: "seq", headerName: t("seq"), editable: false },
    ]);

    const [columnDefsBarge] = useState<ColDef[]>([
        { field: "bargeCode", headerName: t("bargeCode"), editable: false },
        { field: "bargeYear", headerName: t("bargeYear"), editable: false },
        { field: "bargeVoy", headerName: t("bargeVoy"), editable: false },
        { field: "serviceIn", headerName: t("serviceIn"), editable: false },
        { field: "shippingLine", headerName: t("shippingLine"), editable: false },
        { field: "atb", headerName: "ATB", editable: false },
        { field: "atd", headerName: "ATD", editable: false },
    ]);

    // const onChangeRadio = (e: RadioChangeEvent) => {
    //     setValue(e.target.value);
    // };

    const onChange = (checked: boolean) => {
        console.log(`switch to ${checked}`);
    };

    // Modal Setup SEQ
    const showModalSetupSEQ = useCallback(() => {
        setIsModalVisibleSetupSEQ(true);
    }, []);

    const handleModalCancelSetupSEQ = useCallback(() => {     // Xử lý khi nhấn Cancel trên Modal
        setIsModalVisibleSetupSEQ(false); // Đóng modal
    }, []);

    // Modal Setup SEQ
    const showModalSelectBarge = useCallback(() => {
        setIsModalVisibleSelectBarge(true);
    }, []);

    const handleModalCancelSelectBarge = useCallback(() => {     // Xử lý khi nhấn Cancel trên Modal
        setIsModalVisibleSelectBarge(false); // Đóng modal
    }, []);

    const blocks = [
        { name: "A0", rows: 5, tiers: 3 },
        { name: "A1", rows: 3, tiers: 3 },
        { name: "A2", rows: 4, tiers: 4 },
        { name: "A3", rows: 4, tiers: 5 },
    ];

    const renderBlock = (block: any) => {
        return (
            <div key={block.name} style={{ margin: "20px 0", display: "flex", gap: "12px" }}>
                {/* Tên Block */}
                <div style={{ fontWeight: "bold", textAlign: "center", marginBottom: "10px" }}>
                    <h1>{block.name}</h1>
                </div>
    
                {/* Container tổng */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                    {/* Lưới chính và Trục Y */}
                    <div style={{ display: "flex" }}>
                        {/* Trục Y (Tier) */}
                        <div style={{ display: "flex", flexDirection: "column", marginRight: "5px", gap: "2px" }}>
                            {Array.from({ length: block.tiers }).map((_, tierIndex) => (
                                <div
                                    key={`tier-${tierIndex}`}
                                    style={{
                                        height: "40px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontWeight: "bold",
                                    }}
                                >
                                    {tierIndex + 1} {/* Số thứ tự của Tier */}
                                </div>
                            ))}
                        </div>
    
                        {/* Lưới chính */}
                        <div>
                            {/* Lưới (rows x tiers) */}
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: `repeat(${block.rows}, 40px)`,
                                    gridTemplateRows: `repeat(${block.tiers}, 40px)`,
                                    gap: "2px",
                                }}
                            >
                                {Array.from({ length: block.tiers }).map(() =>
                                    Array.from({ length: block.rows }).map((_, index) => (
                                        <div
                                            key={`cell-${index}`}
                                            style={{
                                                width: "40px",
                                                height: "40px",
                                                border: "1px solid black",
                                                backgroundColor: "lightgray",
                                            }}
                                        ></div>
                                    ))
                                )}
                            </div>
    
                            {/* Trục X (Row) nằm dưới */}
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: `repeat(${block.rows}, 40px)`,
                                    marginTop: "5px",
                                }}
                            >
                                {Array.from({ length: block.rows }).map((_, rowIndex) => (
                                    <div
                                        key={`row-label-${rowIndex}`}
                                        style={{
                                            width: "40px",
                                            height: "20px",
                                            textAlign: "center",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        {rowIndex + 1} {/* Số thứ tự của Row */}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return null;
    }

    return (
        <>
            <div className="mainScreen-area">
                <Modal
                    title={t("selectBarge")}
                    visible={isModalVisibleSelectBarge}
                    // onOk={handleModalOk}
                    onCancel={handleModalCancelSelectBarge}
                >
                    <AgGridComponent rowData={rowDataBarge} columnDefs={columnDefsBarge} gridRef={gridRef} maxRowsVisible={5} />
                </Modal>
                <div style={{ width: "20%", gap: "12px" }}>
                    <Form form={form} layout="vertical">
                        <div className="filter-container">
                            <div className="setting-form" style={{ padding: "10px 12px" }}>
                                <div className="row-action">
                                    <div className="design-area">
                                        <div style={{ padding: "0px" }}>
                                            <Form.Item name="profile">
                                                <Image quality={100} width={20} height={20} src="/assets/image/action/tsContextHelp.png" alt="qq" />
                                            </Form.Item>
                                        </div>
                                        <div style={{ padding: "0px" }}>
                                            <Form.Item name="color">
                                                <Image quality={100} width={20} height={20} src="/assets/image/action/tsColor.png" alt="qq" />
                                            </Form.Item>
                                        </div>
                                    </div>

                                    <div>
                                        <Button
                                            onClick={showModalSelectBarge}
                                            className="btn-query"
                                            htmlType="submit"
                                            style={{
                                                height: "36px",
                                                border: "1px solid #5dc9ef",
                                                borderRadius: "4px",
                                                fontWeight: "bold",
                                                backgroundColor: "white",
                                                color: "#5dc9ef",
                                                opacity: "1",
                                                // width: "100%"
                                            }}
                                        >
                                            {/* <FaSortAmountDown size={20} /> */}
                                            {t("selectBarge")} {/* Statistics */}
                                        </Button>
                                    </div>
                                </div>

                            </div>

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
                                            label={`${t("enterdirection")}`}
                                        />
                                    </Form.Item>
                                </div>
                                <div className="row-group">
                                    <Form.Item name="status" style={{ width: "50%" }}>
                                        <CFESelect
                                            style={{ width: "100%", height: "36px" }}
                                            label={`${t("feType")}`}
                                        />
                                    </Form.Item>
                                    <Form.Item name="wgtGroup" style={{ width: "50%" }}>
                                        <Cselect
                                            label={t("weightGroup")}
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
                                            label={`${t("portOfLoading")}`}
                                        />
                                    </Form.Item>
                                    <Form.Item name="fPod" style={{ width: "50%" }}>
                                        <CportFpodSelect
                                            style={{ width: "100%", height: "36px" }}
                                            label={`${t("destinationPort")}`}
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
                                    <Form.Item name="soundGrade" style={{ width: "50%" }}>
                                        <Cselect
                                            label={t("soundGrade")}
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
                                        <AiOutlineLineChart size={20} />
                                        {t("statitic")} {/* Statistics */}
                                    </Button>
                                </div>
                                <div style={{ width: "100%" }} className="qty-note">
                                    <Form.Item name="qty">
                                        <CInputLabel label={t("qty")} />
                                    </Form.Item>
                                    <span>(VESSEL CODE, FE, SIZE, CLASS)</span>
                                </div>
                            </div>
                            <div className="setting-form">
                                <h4>{t("size")}</h4>
                                <div style={{ display: "flex" }}>
                                    <Form.Item name="size">
                                        <Radio.Group value={size} onChange={(e) => setSize(e.target.value)}>
                                            <Radio.Button value="20">{"20'"}</Radio.Button>
                                            <Radio.Button value="40">{"40'"}</Radio.Button>
                                            <Radio.Button value="45">{"45'"}</Radio.Button>
                                            <Radio.Button value="48">{"48'"}</Radio.Button>
                                        </Radio.Group>
                                    </Form.Item>

                                    <div className="hc-switch">
                                        <span>HC</span>
                                        <Form.Item name="hc">
                                            <Switch defaultChecked onChange={onChange} />
                                        </Form.Item>
                                    </div>

                                </div>
                                <div style={{ width: "100%" }}>
                                    <Button
                                        onClick={() => setIsOverlayVisible(true)}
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
                                        <GrView size={20} />
                                        {t("blockPreplanView")}
                                    </Button>


                                </div>
                                {/* <div >
                                <Form.Item name="timeRadio">
                                    <Radio.Group onChange={onChangeRadio} value={value} className="radioGroup" defaultValue={null}>
                                        <CRadio value={"updatedAt"}>{t("updateTime")}</CRadio>
                                        <CRadio value={"weightDate"}>{t("weightDate")}</CRadio>
                                    </Radio.Group>
                                </Form.Item>
                            </div> */}
                            </div>
                        </div>
                    </Form>
                </div>

                <div style={{ width: "80%", paddingLeft: "100px" }}>
                    {/* <Image quality={100} width={1000} height={700} src="/assets/image/block.png" alt="qq" /> */}
                    {blocks
                .filter((block) => block.rows > 0 && block.tiers > 0)
                .map((block) => renderBlock(block))}
                </div>

                {isOverlayVisible && (
                    <div className="mainScreen-area2">
                        <Modal
                            title={t("setupSEQ")}
                            visible={isModalVisibleSetupSEQ}
                            // onOk={handleModalOk}
                            onCancel={handleModalCancelSetupSEQ}
                        >
                            <AgGridComponent rowData={rowDataSequence} columnDefs={columnDefsSequence} gridRef={gridRef} maxRowsVisible={5} columnFlex={1}
                            />
                        </Modal>
                        <div className="overlay-header">
                            <Button
                                onClick={() => setIsOverlayVisible(false)}
                                className="btn-query"
                                style={{
                                    height: "36px",
                                    border: "1px solid #5dc9ef",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    backgroundColor: "white",
                                    color: "#5dc9ef",
                                    opacity: "1",
                                    // width: "100%"
                                }}
                            >
                                <RiArrowGoBackFill size={20} />

                                {t("back")} {/* Nút Đóng */}
                            </Button>

                            <Button
                                onClick={showModalSetupSEQ}
                                className="btn-query"
                                htmlType="submit"
                                style={{
                                    height: "36px",
                                    border: "1px solid #5dc9ef",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    backgroundColor: "white",
                                    color: "#5dc9ef",
                                    opacity: "1",
                                    // width: "100%"
                                }}
                            >
                                <FaSortAmountDown size={20} />
                                {t("setupSEQ")} {/* Statistics */}
                            </Button>
                        </div>
                        <Form form={form} layout="vertical">
                            <div className="filter2-container">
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

                                <Form.Item name="classMode" style={{ width: "50%" }}>
                                    <CntrClassSelect
                                        style={{ width: "100%", height: "36px" }}
                                        label={`${t("enterdirection")}`}
                                    />
                                </Form.Item>

                                <div >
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
                                            width: "100%"
                                        }}
                                    >
                                        <AiOutlineLineChart size={20} />
                                        {t("query")} {/* Statistics */}
                                    </Button>
                                </div>
                            </div>
                        </Form>

                        <AgGridComponent
                            rowData={rowDataBlockPreplan}
                            columnDefs={columnDefsBlockPreplan}
                            gridRef={gridRef}
                            maxRowsVisible={12}
                        />
                    </div>
                )}
            </div >

        </>
    );
};

export default MainScreen;

