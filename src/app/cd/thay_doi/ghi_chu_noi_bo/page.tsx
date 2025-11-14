/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import SearchContainer from "@/components/SearchContainer";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import useInternalNote from "./_hooks/useInternalNote";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
// data/filter logic moved into hook
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import getInternalNoteColumns from "./_components/Table/InternalNoteColumn";

const InternalNote: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const t = useTranslations("InternalNote");
  const gridRef = useRef<AgGridReact>(null);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const { rowData, setCntrNo, fetchData, onCellValueChanged, onSave, loading } =
    useInternalNote();
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const toggleModal = () => {
    if (isSearchContainerOpen) {
      setIsSearchContainerOpen(true);
      setTimeout(() => {
        setIsSearchContainerOpen(false);
      }, 500);
    } else {
      setIsSearchContainerOpen(true);
    }
  };
  // console.log(cntrNo);
  // data logic extracted into `useInternalNote` hook
  // column definitions moved to `_components/Table/InternalNoteColumn`
  const columnDefs: ColDef[] = useMemo(() => getInternalNoteColumns(t), [t]);
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // onCellValueChanged, onSave and data state are handled by the hook

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              position: "absolute",
              top: 0,
              left: 0,
            }}
          >
            <Cbutton
              origin={{
                bgcolor: "#FFF",
                color: "#5DC9EF",
                hoverBgColor: "#5DC9EF",
                hoverColor: "#fff",
                border: "1px solid gray",
              }}
              onClick={toggleModal}
            >
              {t("searchCont")}
            </Cbutton>
            <SearchContainer
              label={t("searchCont")}
              isOpen={isSearchContainerOpen}
              onClose={() => setIsSearchContainerOpen(false)}
              onSubmit={(data) => {
                setCntrNo(data);
                setIsSearchContainerOpen(false);
                fetchData(data);
              }}
            />
          </div>

          <AgGridComponent
            loading={loading}
            rowData={rowData}
            columnDefs={columnDefs}
            onCellValueChanged={onCellValueChanged}
            gridRef={gridRef}
            maxRowsVisible={15}
            columnFlex={0}
            showSearch={false}
            showActionButtons={true}
            actionButtonsProps={{
              onSave: onSave,
              hideAdd: true,
              hideDelete: true,
              hideDivider: true,
              // onDelete: deleteRow,
              // onModalOk: handleModalOk,
              // rowSelected,
              showAddRowsModal: false,
              modalInitialCount: 1,
            }}
          />
        </div>
      }
    />
  );
};

export default InternalNote;
