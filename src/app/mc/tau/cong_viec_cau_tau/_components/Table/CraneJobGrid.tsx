/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useState } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { dtoCraneJob } from "../../types";
import styles from "@/styles/utilities.module.scss";
import { AiOutlineDelete } from "react-icons/ai";
type Props = {
  rowData: dtoCraneJob[];
  columnDefs: ColDef[];
  gridRef: React.RefObject<AgGridReact>;
  onRowSelect?: () => void;
  t: (k: string) => string;
  loading?: boolean;
  buttonProps?: React.ReactNode;
  onSave?: (changedRows: Partial<dtoCraneJob>[]) => Promise<void> | void;
  onChangedRowsChange?: (changed: Partial<dtoCraneJob>[]) => void;
  onDeleteRow?: () => void;
};

const CraneJobGrid: React.FC<Props> = ({
  rowData,
  columnDefs,
  gridRef,
  onRowSelect,
  t,
  loading,
  buttonProps,
  onSave,
  onChangedRowsChange,
  onDeleteRow,
}) => {
  type ChangedRow = Partial<dtoCraneJob> & { __rowKey?: string };
  const [changedRows, setChangedRows] = useState<ChangedRow[]>([]);

  const handleCellValueChanged = useCallback(
    (event: any) => {
      try {
        const rowIndex = event?.node?.rowIndex ?? "";
        const field =
          event?.colDef?.field ??
          (event?.column?.getColId && event.column.getColId());
        const key = String(rowIndex);
        setChangedRows((prev) => {
          const idx = prev.findIndex((r) => (r as any).__rowKey === key);
          let next: ChangedRow[];
          if (idx >= 0) {
            const updated = { ...(prev[idx] as ChangedRow) } as ChangedRow;
            if (field) (updated as any)[field] = event.newValue;
            updated.__rowKey = key;
            const copy = prev.slice();
            copy[idx] = updated;
            next = copy;
          } else {
            const base: ChangedRow = { ...(event.data ?? {}), __rowKey: key };
            if (field) (base as any)[field] = event.newValue;
            next = [...prev, base];
          }
          if (typeof onChangedRowsChange === "function") {
            const payload = next.map((r) => {
              const copy = { ...(r as any) } as Partial<dtoCraneJob>;
              delete (copy as any).__rowKey;
              return copy;
            });
            try {
              onChangedRowsChange(payload);
            } catch {
              // swallow callback errors
            }
          }
          return next;
        });
      } catch {
        // swallow - non-critical tracking
      }
    },
    [onChangedRowsChange]
  );

  const handleSave = useCallback(async () => {
    const changed = changedRows.slice();
    if (changed.length === 0) return;
    try {
      const payload = changed.map((r) => {
        const copy = { ...(r as any) } as Partial<dtoCraneJob>;
        delete (copy as any).__rowKey;
        return copy;
      });
      if (onSave) {
        await onSave(payload as Partial<dtoCraneJob>[]);
      } else if (gridRef?.current?.api) {
        const updated = changed.map((r) => ({ ...(r as any), isSaved: true }));
        gridRef.current.api.applyTransaction({ update: updated });
      }
      setChangedRows([]);
      if (typeof onChangedRowsChange === "function") {
        try {
          onChangedRowsChange([]);
        } catch {
          // swallow callback errors
        }
      }
    } catch (error) {
      console.error("Save failed", error);
    }
  }, [changedRows, gridRef, onSave, onChangedRowsChange]);
  return (
    <>
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={gridRef}
        maxRowsVisible={15}
        columnFlex={0}
        rowSelection="multiple"
        // disableDragCopy
        onSelectionChanged={onRowSelect}
        onCellValueChanged={handleCellValueChanged}
        showSearch={true}
        inputSearchProps={{ id: "filter-text-box" }}
        showActionButtons={true}
        actionButtonsProps={{
          hideAdd: true,
          hideSave: true,
          hideDivider: true,
          buttonProps: buttonProps,
          rowSelected: gridRef.current
            ? gridRef.current.api.getSelectedRows().length
            : 0,
          onSave: handleSave,
          onDelete: onDeleteRow,
          saveButtonDelete: (
            <>
              <div className={styles.displayCenter}>
                <AiOutlineDelete />
                {t("deleteJob")}
              </div>
            </>
          ),
        }}
        loading={loading}
        getRowStyle={(params: { data?: Partial<dtoCraneJob> }) => {
          const data = params.data as any;
          if (data?.isError) {
            return {
              backgroundImage: "url('/assets/image/erro.jpg')",
              color: "#8a0000",
              fontWeight: "bold",
            };
          }
          return {};
        }}
      />
    </>
  );
};

export default CraneJobGrid;
