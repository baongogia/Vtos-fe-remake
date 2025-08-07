import React, { useCallback, useMemo, useRef, useState } from "react";
import { Modal, Button, Input } from "antd";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import AgGridComponent from "../basicUI/cTableAG";
import "./index.scss";
import { useTranslations } from "next-intl";
import { IoSearchOutline } from "react-icons/io5";

export type Payer = {
    code: string;
    taxCode: string;
    name: string;
    address: string;
    paymentType: string;
};

const mockData: Payer[] = [
    { code: "0400101683", taxCode: "0400101683", name: "CONG TY XANG DAU KV 5", address: "01 Trần Phú, HP", paymentType: "Thu ngay" },
    { code: "030419930", taxCode: "030419930", name: "CTY CP CONG NGHIEP CAO SU MIEN NAM", address: "180 NG.T.M.Khai Q3", paymentType: "Thu ngay" },
    { code: "0301484227", taxCode: "0301484227", name: "CTY TNHH HUNG TUNG", address: "13, Đường số 18, P.11, QUAN 7", paymentType: "Thu ngay" },
    { code: "3700549827", taxCode: "3700549827", name: "CTY TNHH URC VIETNAM CO.LTD", address: "26 duong 6 , kcn VN-SINGAPORE , Binh Duong", paymentType: "Thu ngay" },
    { code: "0302094276", taxCode: "0302094276", name: "DIEN CONG NGHIEP THANH VINH", address: "71A CALMETTE P.NGUYEN THAI BINH -Q.1", paymentType: "Thu ngay" },
    { code: "0302597054", taxCode: "0302597054", name: "DOANH NGHIEP TU NHAN HOANG NGAN", address: "B6/153 ấp 2, Xã Phong Phú, Huyện Bình Chánh, TP Hồ Chí Minh", paymentType: "Thu ngay" },
    { code: "0308809234", taxCode: "0308809234", name: "Công Ty TNHH Quản Hằng", address: "90A Cà Vạn Thịnh - Phường 11 - Quận Tân Bình - TP Hồ Chí Minh", paymentType: "Thu ngay" },
    { code: "0301482759", taxCode: "0301482759", name: "Công Ty TNHH Sản Xuất Thương Mại Dịch Vụ Kỹ Nghệ Gas Và Máy Công Nghiệp", address: "310 Đào Duy Lân - Phường 3 - Quận 8 - TP Hồ Chí Minh", paymentType: "Thu ngay" },
    { code: "0303988621", taxCode: "0303988621", name: "Công Ty TNHH Thương Mại Dịch Vụ Sản Xuất Vũ Gia Trang", address: "5/40A đường Lê Văn Phiên, Khu phố 2 - Thị Trấn Hóc Môn - Huyện Hóc Môn - TP Hồ Chí Minh", paymentType: "Thu ngay" },
    { code: "1101789079", taxCode: "1101789079", name: "Công Ty TNHH Thương Mại Và Xuất Nhập Khẩu An Long Minh", address: "Số 88, đường Bờ Kênh Tám Chiều, ấp Bình Tiên 2 - Xã Đức Hòa Hạ - Huyện Đức Hòa - Long An", paymentType: "Thu ngay" },
];

type InputPayerProps = {
    onSelectPayer?: (payer: Payer) => void;
    value?: string;
    disabled?: boolean;
};

const InputPayer: React.FC<InputPayerProps> = ({ onSelectPayer, value, disabled }) => {
    const gridRef = useRef<AgGridReact>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState<Payer | null>(null);
    const mes = useTranslations("HandleNotion");
    const columnDefs = useMemo<ColDef[]>(
        () => [
            { headerName: "Mã ĐT", field: "code", width: 120 , editable:false},
            { headerName: "MST", field: "taxCode", width: 120},
            { headerName: "Tên", field: "name", flex: 1 },
            { headerName: "Địa chỉ", field: "address", flex: 1 },
            { headerName: "HTTT", field: "paymentType", width: 120, editable:false  },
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
            setSelectedRow(selected.length > 0 ? (selected[0].data as Payer) : null);
        }
    };

    const handleOk = () => {
        if (selectedRow && onSelectPayer) {
            onSelectPayer(selectedRow);
        }
        setIsModalOpen(false);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const handleRowClicked = (event: { data: Payer; column?: { getColId: () => string } }) => {
        const payer = event.data;
            if (payer.code && !payer.code.startsWith('NEW')) {
                if (onSelectPayer) {
                    onSelectPayer(payer);
                }
                setIsModalOpen(false);
            }
    };

    const handleModalOk = (count: number) => {
        const newPayers: Payer[] = [];
        
        for (let i = 0; i < count; i++) {
            const newPayer: Payer = {
                code: `NEW${Date.now()}_${i}`, // Tạo mã tạm thời
                taxCode: "", // MST
                name: "", // Tên
                address: "", // Địa chỉ
                paymentType: "Thu ngay" 
            };
            newPayers.push(newPayer);
        }

        mockData.unshift(...newPayers);

        if (gridRef.current?.api) {
            gridRef.current.api.applyTransaction({ add: newPayers });
        }
    };

    return (
        <div className="modalChooseShip">
            <Input
                placeholder="Chọn đối tượng thanh toán"
                value={value}
                className="input-container"
                onClick={() => setIsModalOpen(true)}
                suffix={
                    <IoSearchOutline
                        size={20}
                        style={{ color: "#EFB008" }}
                        onClick={() => setIsModalOpen(true)}
                    />
                }
                disabled={disabled}
                readOnly
            />
            <Modal
                title="Chọn đối tượng thanh toán"
                open={isModalOpen}
                width={1200}
                onCancel={handleCancel}
                onOk={handleOk}
                className="modal-payer-container"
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

export default InputPayer;
