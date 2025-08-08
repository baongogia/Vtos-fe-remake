import React, { useCallback, useMemo, useRef, useState } from "react";
import { Modal } from "antd";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import AgGridComponent from "../basicUI/cTableAG";
import "./index.scss";
import { useTranslations } from "next-intl";
import { IoSearchOutline } from "react-icons/io5";
import CInputLabel from "../basicUI/CInputLabel";
import Cbutton from "../basicUI/Cbutton";

export type Barge = {
    code: string;
    name: string;
    year: string;
    trip: string;
};

const mockData: Barge[] = [
    { code: "AT09", name: "AN TAY 09", year: "2025", trip: "0001" },
    { code: "PL02", name: "PHUOC LONG 02", year: "2025", trip: "0001" },
    { code: "MT03", name: "SA LAN 03", year: "2024", trip: "0001" },
    { code: "SLMH", name: "SA LAN MING HAN 899", year: "2024", trip: "0001" },
    { code: "SL08", name: "SALAN08", year: "2025", trip: "0001" },
];

type InputBargeProps = {
    onSelectBarge?: (barge: Barge) => void;
    onClear?: () => void;
    value?: string;
    disabled?: boolean;
};

const InputBarge: React.FC<InputBargeProps> = ({ onSelectBarge, onClear, value, disabled }) => {
    const gridRef = useRef<AgGridReact>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState<Barge | null>(null);
    const mes = useTranslations("HandleNotion");
    const t = useTranslations("InputBarge")
    const columnDefs = useMemo<ColDef[]>(
        () => [
            { headerName: t("bargeCode"), field: "code", width: 160, editable: false },
            { headerName: t("bargeName"), field: "name", flex: 1, editable: false },
            { headerName: t("bargeYear"), field: "year", width: 160, editable: false },
            { headerName: t("bargeVoy"), field: "voy", width: 160, editable: false },
        ],
        []
    );

    const onFilterTextBoxChanged = useCallback(() => {
        gridRef.current!.api.setGridOption(
            "quickFilterText",
            (document.getElementById("filter-text-box") as HTMLInputElement).value
        );
    }, []);

    const handleRowSelected = () => {
        const api = gridRef.current?.api;
        if (api) {
            const selected = api.getSelectedNodes();
            setSelectedRow(selected.length > 0 ? (selected[0].data as Barge) : null);
        }
    };

    const handleOk = () => {
        if (selectedRow && onSelectBarge) {
            onSelectBarge(selectedRow);
        }
        setIsModalOpen(false);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const handleRowDoubleClicked = (event: RowDoubleClickedEvent) => {
        const barge = event.data;
            if (onSelectBarge) {
                onSelectBarge(barge);
            }
            setIsModalOpen(false);
    };

    const handleOpenModal = () => {
        if (disabled) return;
        setIsModalOpen(true);
    };

    return (
        <div className="modalChooseBarge">
            <CInputLabel
                style={{ width: "100%", height: 36 }}
                label={t("barge")}
                placeholder={t("chooseBarge")}
                value={value}
                className="input-container"
                onClick={handleOpenModal}
                allowClear
                onClear={onClear}
                suffix={
                    <IoSearchOutline
                        size={20}
                        style={{ color: disabled ? "#bfbfbf" : "#EFB008", cursor: disabled ? "not-allowed" : "pointer" }}
                        onClick={handleOpenModal}
                    />
                }
                disabled={disabled}
                readOnly
            />
            <Modal
                title={t("chooseBarge")}
                open={isModalOpen}
                width={1000}
                onCancel={handleCancel}
                onOk={handleOk}
                className="modal-barge"
                footer={[
                    <Cbutton key="submit" onClick={handleOk}>
                        {t("choose")}
                    </Cbutton>,
                    <Cbutton
                        onClick={handleCancel}
                        origin={{ color: "white", bgcolor: "#D83232" }}
                        key="back"
                    >
                        {t("cancel")}
                    </Cbutton>,
                ]}
            >
                <AgGridComponent
                    rowData={mockData}
                    columnDefs={columnDefs}
                    gridRef={gridRef}
                    maxRowsVisible={10}
                    rowSelection="single"
                    onRowSelected={handleRowSelected}
                    onRowDoubleClicked={handleRowDoubleClicked}
                    loading={false}
                    showSearch={true}
                    inputSearchProps={{
                        id: "filter-text-box",
                        placeholder: mes("search"),
                        onInput: onFilterTextBoxChanged,
                    }}
                />
            </Modal>
        </div>
    );
};

export default InputBarge;
