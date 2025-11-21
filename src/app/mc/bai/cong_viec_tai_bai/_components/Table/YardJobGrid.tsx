/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import styles from "@/styles/utilities.module.scss";
import { Space } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { YardJobGridProps } from "./props";
import Cbutton from "@/components/basicUI/Cbutton";
import { IoEyeOutline, IoSettingsOutline } from "react-icons/io5";
import { MdOutlineDoneOutline } from "react-icons/md";
import { dtoYardJob } from "../../types";

export default function YardJobGrid({
  rowData,
  loading,
  columnDefs,
  gridRef,
  onRowSelect,
  onShowBayMap,
  onYardEdit,
  onDeleteRow,
  onSuccess,
  rowSelected,
  t,
}: YardJobGridProps) {
  const buttonProps = {
    return: (
      <Space>
        <Cbutton
          onClick={onShowBayMap}
          icon={
            <>
              <IoEyeOutline />
            </>
          }
          origin={{
            bgcolor: "white",
            color: "rgb(13, 71, 161)",
            hoverBgColor: "rgb(13, 71, 161)",
            hoverColor: "#fff",
            border: "1px solid rgb(13, 71, 161)",
          }}
        >
          {t("yardmap")}
        </Cbutton>
        <Cbutton
          onClick={onYardEdit}
          icon={
            <>
              <IoSettingsOutline />
            </>
          }
          origin={{
            bgcolor: "white",
            color: "#faad14",
            hoverBgColor: "#faad14",
            hoverColor: "#fff",
            border: "1px solid #faad14",
          }}
        >
          {t("yardedit")}
        </Cbutton>
        <Cbutton
          onClick={onSuccess}
          icon={
            <>
              <MdOutlineDoneOutline />
            </>
          }
          origin={{
            bgcolor: "white",
            color: "#198803ff",
            hoverBgColor: "#198803ff",
            hoverColor: "#fff",
            border: "1px solid #198803ff",
          }}
        >
          {t("success")}
        </Cbutton>
      </Space>
    ),
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Grid */}
      <div style={{ flex: 1 }}>
        <AgGridComponent
          loading={loading}
          rowData={rowData}
          columnDefs={columnDefs}
          onSelectionChanged={onRowSelect}
          gridRef={gridRef}
          maxRowsVisible={15}
          showExportExcel={true}
          exportFileName="Mẫu-công-việc-bãi.xlsx"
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
            onDelete: onDeleteRow,
            rowSelected: rowSelected,
            buttonProps: buttonProps,
            saveButtonDelete: (
              <>
                <div className={styles.displayCenter}>
                  <AiOutlineDelete />
                  {t("canceljob")}
                </div>
              </>
            ),
          }}
          getRowStyle={(params: { data?: Partial<dtoYardJob> }) => {
            const data = params.data as any;
            if (data?.isError) {
              return {
                backgroundImage: "url('/assets/image/erro.jpg')",
                color: "#8a0000",
                fontWeight: "bold",
              };
            }
            if (data?.new) {
              return {
                backgroundImage: "url('/assets/image/new.jpg')",
                color: "#0b2202ff",
                fontWeight: "bold",
              };
            }
            return {};
          }}
        />
      </div>
    </div>
  );
}
