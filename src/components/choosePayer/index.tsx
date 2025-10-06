/* eslint-disable @typescript-eslint/no-explicit-any */
import { showError, showInfo, showSuccess } from "@/hooks/useNotification";
import { CreatePayerRequest, PayerData } from "@/model/billing/payerData";
import { ChangedValue } from "@/model/dtoUpdate";
import { createPayers, getDTTT } from "@/services/billing/api";
import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
import usePasteHandler from "@/utils/client/usePasteHandler";
import { getItemId } from "@/utils/client/validationHelpers";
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

export type Payer = PayerData;

type InputPayerProps = {
  onSelectPayer?: (payer: Payer) => void;
  onClear?: () => void;
  value?: string | undefined;
  disabled?: boolean;
  showAsIcon?: boolean; // true: hiển thị icon, false: hiển thị input
  label?: string; // Custom label text, defaults to "Mã số thuế"
  showActionButtons?: boolean; // Whether to show action buttons in the grid
};

const InputPayer: React.FC<InputPayerProps> = ({
  onSelectPayer,
  onClear,
  value,
  disabled = false,
  showAsIcon = false,
  label = "Mã số thuế",
  showActionButtons = true,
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
  const [editedRows, setEditedRows] = useState<Payer[]>([]);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("InputPayer");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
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
    []
  );
  useEffect(() => {
    fetchDataCus(currentPage, defaultPageSize, params);
  }, [fetchDataCus, currentPage, params]);

  const columnDefs = useMemo<ColDef[]>(
    () => [
      { headerName: t("payerCode"), field: "cusCD", flex: 1, editable: false },
      {
        headerName: t("payerTaxCode"),
        field: "vatCode",
        flex: 1,
        editable: true,
      },
      { headerName: t("payerName"), field: "cusName", flex: 1, editable: true },
      {
        headerName: t("payerAddress"),
        field: "address",
        flex: 1,
        editable: true,
      },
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

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newPayers: Payer[] = [];
        for (let i = 0; i < count; i++) {
          const newPayer: Payer = {
            unitKey: `${Date.now()}_${i}`,
            cusCD: "",
            vatCode: "",
            cusName: "",
            address: "",
            paymentType: "",
          };
          newPayers.push(newPayer);
        }

        // Thêm dòng mới lên đầu danh sách
        setRowData((prev) => [...newPayers, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const newRows = editedRows.filter((row) => row.unitKey !== undefined);
      try {
        if (newRows.length > 0) {
          // Lọc ra các row có đủ thông tin bắt buộc
          const validPayers: CreatePayerRequest[] = newRows
            .filter(
              (payer) =>
                payer.unitKey?.trim() &&
                payer.cusName?.trim() &&
                payer.vatCode?.trim() &&
                payer.address?.trim()
            )
            .map((payer) => ({
              unitKey: payer.unitKey!.trim(),
              cusName: payer.cusName!.trim(),
              vatCode: payer.vatCode!.trim(),
              address: payer.address!.trim(),
            }));

          if (validPayers.length === 0) {
            showError(mes("error.noValidData"));
            return;
          }

          // Gọi API tạo payers
          await createPayers({ payers: validPayers });

          showSuccess(mes("success.rowsAdded", { count: validPayers.length }));
        }

        // Sau khi lưu thành công, cập nhật trạng thái rowData
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some((editedRow) => editedRow.unitKey === row.unitKey)
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );

        // Xóa các bản ghi đã chỉnh sửa
        setEditedRows([]);

        // Refresh data để lấy dữ liệu mới từ server
        fetchDataCus(currentPage, pageSize, params);
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    editedRows,
    setRowData,
    mes,
    currentPage,
    pageSize,
    params,
    fetchDataCus,
  ]);

  const onCellValueChanged = useCallback((event: any) => {
    const { data, newValue, oldValue, colDef } = event;
    if (newValue !== oldValue) {
      const fieldName = colDef.field;

      setEditedRows((prev) => {
        const existingRowIndex = prev.findIndex(
          (row) => row.unitKey === data.unitKey
        );

        if (existingRowIndex !== -1) {
          const updatedRows = [...prev];
          updatedRows[existingRowIndex] = {
            ...updatedRows[existingRowIndex],
            [fieldName]: newValue,
          };
          return updatedRows;
        }

        // Nếu chưa có trong editedRows, thêm mới
        return [...prev, { ...data, [fieldName]: newValue }];
      });

      // Cập nhật rowData
      setRowData((prev) =>
        prev.map((row) =>
          row.unitKey === data.unitKey ? { ...row, [fieldName]: newValue } : row
        )
      );
    }
  }, []);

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
    [columnDefs, currentPage, fetchDataCus]
  );
  const { handleFillChanges: fillChangesHandler } = usePasteHandler(
    () => rowData,
    (newData) => {
      // Convert string boolean values to actual booleans
      const processedData = newData.map((item) => {
        const processedItem = { ...item };

        // Check for boolean fields based on columnDefs
        columnDefs.forEach((col) => {
          const field = col.field as string;
          if (field && processedItem[field] !== undefined) {
            // Handle known boolean fields explicitly
            // if (field === "vgm") {
            //   if (typeof processedItem[field] === "string") {
            //     processedItem[field] =
            //       processedItem[field]?.toString().toLowerCase() === "true" ||
            //       processedItem[field] === "1";
            //   }
            // }
          }
        });

        return processedItem;
      });

      setRowData(processedData);
      setEditedRows((prevEditedRows) => {
        const updatedEditedRows = [...prevEditedRows];

        processedData.forEach((newItem) => {
          const existingIndex = updatedEditedRows.findIndex(
            (editedItem) => getItemId(editedItem) === getItemId(newItem)
          );

          if (existingIndex !== -1) {
            updatedEditedRows[existingIndex] = {
              ...updatedEditedRows[existingIndex],
              ...newItem,
            };
          } else {
            updatedEditedRows.push(newItem);
          }
        });

        return updatedEditedRows;
      });
    },
    gridRef,
    (changes) => {
      // Apply the same boolean conversion to changes
      const processedChanges = changes.map((change) => {
        if (!change.id || !change.data) return change;

        const processedData = { ...change.data };
        // Handle known boolean fields
        // if ("vgm" in processedData && typeof processedData.vgm === "string") {
        //   processedData.vgm =
        //     processedData.vgm?.toString().toLowerCase() === "true" ||
        //     processedData.vgm === "1";
        // }

        return { ...change, data: processedData };
      });

      setChangedValues((prevChangedValues) => {
        const updatedChanges = [...prevChangedValues];

        processedChanges.forEach((newChange) => {
          if (!newChange.id) return;
          const existingIndex = updatedChanges.findIndex(
            (change) => change.id === newChange.id
          );

          if (existingIndex !== -1) {
            updatedChanges[existingIndex] = {
              ...updatedChanges[existingIndex],
              data: {
                ...updatedChanges[existingIndex].data,
                ...newChange.data,
              },
            };
          } else {
            updatedChanges.push(newChange);
          }
        });

        return updatedChanges;
      });
    }
  );

  return (
    <div className="modalChooseShip">
      {showAsIcon ? (
        <Button
          style={{
            background: "#1890ff",
            cursor: disabled ? "not-allowed" : "pointer",
            color: "white",
          }}
          onClick={disabled ? undefined : () => setIsModalOpen(true)}
          disabled={disabled}
        >
          Thay đổi
        </Button>
      ) : (
        <CInputLabel
          style={{ width: "100%", height: 36 }}
          label={
            <>
              {/* {t("payer")} */}
              {label}
              <span style={{ color: "red", marginLeft: "4px" }}>*</span>
            </>
          }
          placeholder={t("choosePayer")}
          value={value}
          // allowClear
          onClear={onClear}
          onClick={disabled ? undefined : () => setIsModalOpen(true)}
          disabled={disabled}
          suffix={
            <IoSearchOutline
              size={20}
              style={{
                color: disabled ? "#bfbfbf" : "#EFB008",
                cursor: disabled ? "not-allowed" : "pointer",
              }}
              onClick={disabled ? undefined : () => setIsModalOpen(true)}
              aria-disabled={disabled}
              tabIndex={disabled ? -1 : 0}
              role="button"
            />
          }
        />
      )}
      <Modal
        title={t("choosePayer")}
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
            {t("choose")}
          </Button>,
          <Button onClick={handleCancel} danger key="back">
            {t("close")}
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
          onCellValueChanged={onCellValueChanged}
          gridOptions={{
            suppressRowClickSelection: true,
            suppressCellFocus: false,
            allowRowSelectionWithKeyboard: false,
            suppressRowDeselection: false,
          }}
          onFillChanges={fillChangesHandler}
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
          showActionButtons={showActionButtons}
          actionButtonsProps={{
            hideDelete: true,
            showAddRowsModal: true,
            modalInitialCount: 1,
            onModalOk: handleModalOk,
            onSave: onSave,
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
