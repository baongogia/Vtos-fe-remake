/* eslint-disable @typescript-eslint/no-explicit-any */
import { showError } from "@/hooks/useNotification";
import { getDTTT } from "@/services/billing/apti";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IoSearchOutline } from "react-icons/io5";
import CInputLabel from "../basicUI/CInputLabel";
import AgGridComponent from "../basicUI/cTableAG";
import "./index.scss";

export type Payer = {
  unitKey: string;
  cusCD: string;
  cusName: string;
  vatCode: string;
  address: string;
  paymentType: string;
};

type InputPayerProps = {
  onSelectPayer?: (payer: Payer) => void;
  onClear?: () => void;
  value?: string | undefined;
  disabled?: boolean;
};

const InputPayer: React.FC<InputPayerProps> = ({
  onSelectPayer,
  onClear,
  value,
}) => {
  const gridRef = useRef<AgGridReact>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = 15;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [total, setTotal] = useState(0);
  const [params, setParams] = useState<string | undefined>(undefined);
  const [selectedRow, setSelectedRow] = useState<Payer | null>(null);
  const [rowData, setRowData] = useState<Payer[]>([]);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("InputPayer");
  const fetchDataCus = useCallback(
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

        const res = await getDTTT(searchFilter, params);
        const allData = res.data.data;
        setTotal(res.data.count);
        setRowData(allData);
      } catch (error: any) {
        showError(error.response.data || "Failed to fetch dataaa");
      } finally {
        setLoading(false);
      }
    },
    [mes]
  );
  useEffect(() => {
    fetchDataCus(currentPage, defaultPageSize, params);
  }, []);

  const columnDefs = useMemo<ColDef[]>(
    () => [
      { headerName: t("payerCode"), field: "cusCD", flex: 1, editable: false },
      { headerName: t("payerTaxCode"), field: "vatCode", flex: 1 },
      { headerName: t("payerName"), field: "cusName", flex: 1 },
      { headerName: t("payerAddress"), field: "address", flex: 1 },
      {
        headerName: t("payerPaymentType"),
        field: "paymentType",
        flex: 1,
        editable: false,
      },
    ],
    [t]
  );

  // const onFilterTextBoxChanged = useCallback(() => {
  //   gridRef.current!.api.setGridOption(
  //     "quickFilterText",
  //     (document.getElementById("filter-text-box") as HTMLInputElement).value
  //   );
  // }, []);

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

  const handleRowClicked = (event: {
    data: Payer;
    column?: { getColId: () => string };
  }) => {
    const payer = event.data;
    if (payer.cusCD && !payer.cusCD.startsWith("NEW")) {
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
        unitKey: `${Date.now()}_${i}`,
        cusCD: "", // Tạo mã tạm thời,
        vatCode: "", // MST
        cusName: "", // Tên
        address: "", // Địa chỉ
        paymentType: "Thu ngay",
      };
      newPayers.push(newPayer);
    }

    if (gridRef.current?.api) {
      gridRef.current.api.applyTransaction({ add: newPayers });
    }
  };
  const handleQuicksearch = useCallback(
    (
      searchText: string | "",
      selectedFilterColumns: any[],
      filterValues: string | "",
      paginationSize: number
    ) => {
      if (!searchText && !filterValues) {
        setParams(undefined);
        fetchDataCus(currentPage, paginationSize, undefined);
        return;
      }
      const params = buildQuicksearchParams(
        searchText,
        selectedFilterColumns,
        filterValues,
        columnDefs
      );
      setParams(params);
      fetchDataCus(currentPage, paginationSize, params);
    },
    []
  );

  return (
    <div className="modalChooseShip">
      <CInputLabel
        style={{ width: "100%", height: 36 }}
        label={t("payer")}
        placeholder={t("choosePayer")}
        value={value}
        allowClear
        onClear={onClear}
        onClick={() => setIsModalOpen(true)}
        suffix={
          <IoSearchOutline
            size={20}
            style={{ color: "#EFB008" }}
            onClick={() => setIsModalOpen(true)}
          />
        }
      />
      <Modal
        title="Chọn đối tượng thanh toán"
        open={isModalOpen}
        width={1200}
        onCancel={handleCancel}
        onOk={handleOk}
        className="modal-payer-container"
        footer={[
          <Button
            key="submit"
            type="primary"
            onClick={handleOk}
            disabled={!selectedRow}
          >
            Chọn
          </Button>,
          <Button onClick={handleCancel} danger key="back">
            Đóng
          </Button>,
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
          onRowClicked={handleRowClicked}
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
            fetchDataCus(currentPage, pageSize, params);
          }}
          onQuicksearch={handleQuicksearch}
          showSearch={true}
          showActionButtons={true}
          actionButtonsProps={{
            hideDelete: true,
            showAddRowsModal: true,
            modalInitialCount: 1,
            onModalOk: handleModalOk,
          }}
          // inputSearchProps={{
          //   id: "filter-text-box",
          //   placeholder: mes("search"),
          //   onInput: onFilterTextBoxChanged,
          // }}
        />
      </Modal>
    </div>
  );
};

export default InputPayer;
