/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";

interface Allocation {
    choose: boolean;
    ctnSEQ: string;
    orderNum: string;
    ship: string;
    shipYear: number;
    shipVoyage: string;
    salanCode: string;
    salanYear: number;
    salanVoyage: string;
    ctnNum: string;
    direction: string;
    opr: string;
    internalCode: string;
    isoCode: string;
    status: string;
    imVoy: string;
    outVoy: string;
    arrivalDate: Date;
    cargoWeight: number;
    bookingNumber: string;
    loadingPort: string;
    pol: string;
    pod: string;
    cargoType: string;
    cargoOwner: string;
    temperature: string;
    ventilation: string;
    ventilationUnit: string;
    solution: string;
    deliveryMethod: string;
    unno: number;
    class: string;
    oogTop: number;
    oogLeft: number;
    oogRight: number;
    oogBack: number;
    oogFront: number;
    orderNote: string;
}

const Allocation: React.FC = () => {
    const t = useTranslations("Allocation");
    const [isClient, setIsClient] = useState(false);
    const [rowData] = useState<Allocation[]>(
        Array.from({ length: 20 }, (_, index) => ({
            choose: false,
            ctnSEQ: `CTN_SEQ_${index + 1}`,
            orderNum: `Order_${index + 1}`,
            ship: `Ship ${String.fromCharCode(65 + index)}`,
            shipYear: 2000 + index,
            shipVoyage: `Voyage ${index + 1}`,
            salanCode: `Salan ${index + 1}`,
            salanYear: 2020 + index,
            salanVoyage: `Voyage Salan ${index + 1}`,
            ctnNum: `Container ${index + 1}`,
            direction: "Inbound",
            opr: `Operator ${String.fromCharCode(65 + index)}`,
            internalCode: `Internal ${index + 1}`,
            isoCode: `ISO ${100 + index}`,
            status: "Active",
            imVoy: `IM ${index + 1}`,
            outVoy: `OUT ${index + 1}`,
            arrivalDate: new Date(),
            cargoWeight: 1000 + index,
            bookingNumber: `Booking ${1000 + index}`,
            loadingPort: `LoadingPort ${String.fromCharCode(65 + index)}`,
            pol: `POL ${String.fromCharCode(65 + index)}`,
            pod: `POD ${String.fromCharCode(65 + index)}`,
            cargoType: `Type ${String.fromCharCode(65 + index)}`,
            cargoOwner: `Owner ${String.fromCharCode(65 + index)}`,
            temperature: "Cool",
            ventilation: "Low",
            ventilationUnit: "m³/h",
            solution: "Standard",
            deliveryMethod: "Truck",
            unno: 1000 + index,
            class: `Class ${String.fromCharCode(65 + index)}`,
            oogTop: 5,
            oogLeft: 2,
            oogRight: 2,
            oogBack: 3,
            oogFront: 4,
            orderNote: `Note ${index + 1}`,
        }))
    );


    const gridRef = useRef<AgGridReact>(null);

    const columnDefs: ColDef[] = useMemo(() => [
        { field: "choose", headerName: t("choose"), editable: true },
        { field: "ctnSEQ", headerName: t("ctnSEQ"), editable: true },
        { field: "orderNum", headerName: t("orderNum"), editable: true },
        { field: "ship", headerName: t("ship"), editable: true },
        { field: "shipYear", headerName: t("shipYear"), editable: true },
        { field: "shipVoyage", headerName: t("shipVoyage"), editable: true },
        { field: "salanCode", headerName: t("salanCode"), editable: true },
        { field: "salanYear", headerName: t("salanYear"), editable: true },
        { field: "salanVoyage", headerName: t("salanVoyage"), editable: true },
        { field: "ctnNum", headerName: t("ctnNum"), editable: true },
        { field: "direction", headerName: t("direction"), editable: true },
        { field: "opr", headerName: t("opr"), editable: true },
        { field: "internalCode", headerName: t("internalCode"), editable: true },
        { field: "isoCode", headerName: t("isoCode"), editable: true },
        { field: "status", headerName: t("status"), editable: true },
        { field: "imVoy", headerName: t("imVoy"), editable: true },
        { field: "outVoy", headerName: t("outVoy"), editable: true },
        { field: "arrivalDate", headerName: t("arrivalDate"), editable: true },
        { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
        { field: "bookingNumber", headerName: t("bookingNumber"), editable: true },
        { field: "loadingPort", headerName: t("loadingPort"), editable: true },
        { field: "pol", headerName: t("pol"), editable: true },
        { field: "pod", headerName: t("pod"), editable: true },
        { field: "cargoType", headerName: t("cargoType"), editable: true },
        { field: "cargoOwner", headerName: t("cargoOwner"), editable: true },
        { field: "temperature", headerName: t("temperature"), editable: true },
        { field: "ventilation", headerName: t("ventilation"), editable: true },
        { field: "ventilationUnit", headerName: t("ventilationUnit"), editable: true },
        { field: "solution", headerName: t("solution"), editable: true },
        { field: "deliveryMethod", headerName: t("deliveryMethod"), editable: true },
        { field: "unno", headerName: t("unno"), editable: true },
        { field: "class", headerName: t("class"), editable: true },
        { field: "oogTop", headerName: t("oogTop"), editable: true },
        { field: "oogLeft", headerName: t("oogLeft"), editable: true },
        { field: "oogRight", headerName: t("oogRight"), editable: true },
        { field: "oogBack", headerName: t("oogBack"), editable: true },
        { field: "oogFront", headerName: t("oogFront"), editable: true },
        { field: "orderNote", headerName: t("orderNote"), editable: true },
    ], [t]);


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
                layoutType={1}
                content1={
                    <>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                            <InputSearch placeholder={t("search")} />
                            {/* <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              /> */}
                        </div>
                        <AgGridComponent
                            rowData={rowData}
                            columnDefs={columnDefs}
                            // onCellValueChanged={onCellValueChanged}
                            gridRef={gridRef}
                            maxRowsVisible={10}
                        // columnFlex={1}
                        />
                    </>
                }
            />
        </div>
    );
};

export default Allocation;
