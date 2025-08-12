/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useMemo, useRef, useState, useEffect } from "react";
import { Modal } from "antd";
import { ColDef, RowDoubleClickedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import AgGridComponent from "../basicUI/cTableAG";
import "./index.scss";
import { useTranslations } from "next-intl";
import { IoSearchOutline } from "react-icons/io5";
import CInputLabel from "../basicUI/CInputLabel";
import Cbutton from "../basicUI/Cbutton";
import { getBarges } from "@/services/billing/apti";
import { showError } from "@/hooks/useNotification";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";

export type Barge = {
    id:string;
    bargeCd: string;
    bargeName: string;
    bargeYear: string;
    bargeVoy: string;
    createdAt?: Date;
    updatedAt?: Date;
};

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
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const defaultPageSize = 15;
    const [pageSize, setPageSize] = useState(defaultPageSize);
    const [total, setTotal] = useState(0);
    const [params, setParams] = useState<string | undefined>(undefined);
    const [rowData, setRowData] = useState<Barge[]>([]);
    // const mes = useTranslations("HandleNotion");
    const t = useTranslations("InputBarge");

    const fetchDataBarges = useCallback(
        async (currentPage: number, pageSize: number, params?: string) => {
            setLoading(true);
            let offset = currentPage - 1;
            if (offset <= 0) {
                offset = 0;
            } else {
                offset = (currentPage - 1) * pageSize;
            }
            try {
                const searchFilter: any = [
                    { key: "limit", type: "=", value: pageSize },
                    { key: "offset", type: "=", value: offset },
                ];

                const res = await getBarges(searchFilter, params);
                const allData = res.data.data;
                setTotal(res.data.count);
                setRowData(allData);
            } catch (error: any) {
                showError(error.response?.data || "Failed to fetch barges");
            } finally {
                setLoading(false);
            }
        },
        []
    );

    useEffect(() => {
        fetchDataBarges(currentPage, defaultPageSize, params);
    }, [fetchDataBarges, currentPage, params]);

    const columnDefs = useMemo<ColDef[]>(
        () => [
            { headerName: t("bargeCode"), field: "bargeCd", width: 160, editable: false },
            { headerName: t("bargeName"), field: "bargeName", flex: 1, editable: false },
            { headerName: t("bargeYear"), field: "bargeYear", width: 160, editable: false },
            { headerName: t("bargeVoy"), field: "bargeVoy", width: 160, editable: false },
        ],
        []
    );
    const handleQuicksearch = useCallback(
        (
            searchText: string | "",
            selectedFilterColumns: any[],
            filterValues: string | "",
            paginationSize: number
        ) => {
            if (!searchText && !filterValues) {
                setParams(undefined);
                fetchDataBarges(currentPage, paginationSize, undefined);
                return;
            }
            const params = buildQuicksearchParams(
                searchText,
                selectedFilterColumns,
                filterValues,
                columnDefs
            );
            setParams(params);
            fetchDataBarges(currentPage, paginationSize, params);
        },
        [columnDefs, currentPage, fetchDataBarges]
    );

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
                    rowData={rowData}
                    loading={loading}
                    columnDefs={columnDefs}
                    gridRef={gridRef}
                    maxRowsVisible={10}
                    rowSelection="single"
                    onRowSelected={handleRowSelected}
                    onRowClicked={handleRowDoubleClicked}
                    gridOptions={{
                        suppressRowClickSelection: true,
                        suppressCellFocus: false,
                        allowRowSelectionWithKeyboard: false,
                        suppressRowDeselection: false,
                    }}
                    pagination={true}
                    total={total}
                    paginationPageSize={pageSize}
                    paginationCurrentPage={currentPage}
                    onChangePage={(currentPage, pageSize) => {
                        setCurrentPage(currentPage);
                        setPageSize(pageSize);
                        fetchDataBarges(currentPage, pageSize, params);
                    }}
                    onQuicksearch={handleQuicksearch}
                    showSearch={true}
                    showActionButtons={false}
                />
            </Modal>
        </div>
    );
};

export default InputBarge;
