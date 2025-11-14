/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import SearchContainer from "@/components/SearchContainer";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";

import useEmptyManagement from "./_hooks/useEmptyManagement";
import getEmptyManagementColumns from "./_components/Table/EmptyManagementColumns";
import { useSelectData } from "@/hooks/useSelectData";

const EmptyManagement: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("EmptyManagement");
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const { dmgOptions } = useSelectData({ fetchDmgStatus: true });
  console.log({ dmgOptions });

  const { rowData, setCntrNo, fetchData, onCellValueChanged, onSave, loading } =
    useEmptyManagement();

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

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const columnDefs = useMemo(
    () => getEmptyManagementColumns(t, dmgOptions),
    [t, dmgOptions]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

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
              showAddRowsModal: false,
              modalInitialCount: 1,
            }}
          />
        </div>
      }
    />
  );
};

export default EmptyManagement;
