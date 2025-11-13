/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AiOutlineDelete } from "react-icons/ai";
import { GateJobProps } from "./prop";
import styles from "@/styles/utilities.module.scss";

export default function GateJobGrid({
  rowData,
  loading,
  columnDefs,
  gridRef,
  onSelectionChanged,
  onCancelGateJob,
  rowSelected,
  t,
}: GateJobProps) {
  return (
    <>
      <AgGridComponent
        loading={loading}
        rowData={rowData}
        columnDefs={columnDefs}
        onSelectionChanged={onSelectionChanged}
        gridRef={gridRef}
        maxRowsVisible={15}
        showExportExcel={true}
        exportFileName="Mẫu-công-việc-cổng.xlsx"
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
        }}
        showActionButtons
        disableDragCopy
        actionButtonsProps={{
          hideAdd: true,
          hideDivider: true,
          hideSave: true,
          onDelete: onCancelGateJob,
          rowSelected: rowSelected,
          saveButtonDelete: (
            <>
              <div className={styles.displayCenter}>
                <AiOutlineDelete />
                {t("cancelJob")}
              </div>
            </>
          ),
        }}
      />
    </>
  );
}
