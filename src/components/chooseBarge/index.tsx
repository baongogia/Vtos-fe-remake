import React, { useCallback, useMemo, useRef, useState } from "react";
import { Modal, Button } from "antd";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import AgGridComponent from "../basicUI/cTableAG";
import "./index.scss";
import { useTranslations } from "next-intl";
import { IoSearchOutline } from "react-icons/io5";
import CInputLabel from "../basicUI/CInputLabel";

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
    value?: string;
    disabled?: boolean;
};

const InputBarge: React.FC<InputBargeProps> = ({ onSelectBarge, value, disabled }) => {
    const gridRef = useRef<AgGridReact>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState<Barge | null>(null);
    const mes = useTranslations("HandleNotion");
    const columnDefs = useMemo<ColDef[]>(
        () => [
            { headerName: "Mã sà lan", field: "code", width: 160, editable: false },
            { headerName: "Tên sà lan", field: "name", flex: 1, editable: false },
            { headerName: "Năm", field: "year", width: 160, editable: false },
            { headerName: "Chuyến", field: "trip", width: 160, editable: false },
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

    const handleRowClicked = (event: { data: Barge; column?: { getColId: () => string } }) => {
        const barge = event.data;
        if (barge.code && !barge.code.startsWith('NEW')) {
            if (onSelectBarge) {
                onSelectBarge(barge);
            }
            setIsModalOpen(false);
        }
    };

    const handleModalOk = (count: number) => {
        const newBarges: Barge[] = [];

        for (let i = 0; i < count; i++) {
            const newBarge: Barge = {
                code: `NEW${Date.now()}_${i}`, // Tạo mã tạm thời
                name: "", // Tên sà lan
                year: "", // Năm
                trip: "", // Chuyến
            };
            newBarges.push(newBarge);
        }

        mockData.unshift(...newBarges);

        if (gridRef.current?.api) {
            gridRef.current.api.applyTransaction({ add: newBarges });
        }
    };

    const handleOpenModal = () => {
        if (disabled) return;
        setIsModalOpen(true);
    };

    return (
        <div className="modalChooseShip">
            <CInputLabel
                style={{ width: "100%", height: 36 }}
                label="Sà lan"
                placeholder="Chọn sà lan"
                value={value}
                className="input-container"
                onClick={handleOpenModal}
                allowClear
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
                title="Chọn sà lan"
                open={isModalOpen}
                width={1200}
                onCancel={handleCancel}
                onOk={handleOk}
                className="modal-barge-container"
                footer={[
                    <Button key="submit" type="primary" onClick={handleOk} disabled={!selectedRow}>
                        Chọn
                    </Button>,
                    <Button onClick={handleCancel} danger key="back">
                        Đóng
                    </Button>,
                ]}
            >
                <AgGridComponent
                    rowData={mockData}
                    columnDefs={columnDefs}
                    gridRef={gridRef}
                    maxRowsVisible={10}
                    rowSelection="single"
                    onRowSelected={handleRowSelected}
                    onRowClicked={handleRowClicked}
                    gridOptions={{
                        suppressRowClickSelection: true,
                        suppressCellFocus: false,
                        allowRowSelectionWithKeyboard: false,
                        suppressRowDeselection: false
                    }}
                    loading={false}
                    showSearch={true}
                    showActionButtons={true}
                    actionButtonsProps={{
                        hideDelete: true,
                        hideAdd: true,
                        showAddRowsModal: true,
                        modalInitialCount: 1,
                        onModalOk: handleModalOk,
                    }}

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
