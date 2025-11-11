/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./index.scss";
import DraggableBayMap from "./_components/DraggableBayMap/DraggableBayMap";
import YardEditModal from "./_components/YardEditModal";
import YardJobFilter from "./_components/Filter/Filter";
import YardJobGrid from "./_components/Table/YardJobGrid";
import { getTableYardJobColumns } from "./_components/Table/YardJobColumn";
import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { useSelector } from "react-redux";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { getItemId } from "@/utils/client/validationHelpers";
import useSocket from "@/hooks/useSocket";
import useYardJobSocket from "./_hooks/useYardJobSocket";
import { useTableData } from "./_hooks/useTableData";
import { useBayMap } from "./_hooks/useBayMap";
import { useYardEdit } from "./_hooks/useYardEdit";
import { dtoYardJob, FormValues, YardEditFormValues } from "./types";

const YardJob: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("YardJob");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoYardJob[]>([]);
  const [filterTableForm] = Form.useForm<FormValues>();
  const [filterModalForm] = Form.useForm<YardEditFormValues>();
  const socket = useSocket();

  // Socket subscription
  useYardJobSocket(socket, rowData, setRowData);

  // Table data hook
  const {
    loading,
    fetchData,
    onSelectionChanged,
    rowSelected,
    deleteRow,
    handleSuccess,
  } = useTableData(filterTableForm, mes, setRowData, gridRef);

  // Bay map hook
  const {
    bayData,
    containerData,
    showBayMap,
    handleShowBayMap,
    handleCloseBayMap,
  } = useBayMap(gridRef, mes);

  // Yard edit modal hook
  const {
    isYardEditModalVisible,
    applyToAll,
    blockSelect,
    selectedSztp,
    handleYardEdit,
    handleCheckboxChange,
    handleBlockChange,
    handleLocationFieldChange,
    handleAreaChange,
    handleSave,
    handleModalCancel,
  } = useYardEdit(gridRef, filterModalForm, mes, t, fetchData, filterTableForm);

  // Redux validation errors
  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessagesString = collectErrorMessagesForItem(itemId);
        const hasErrors = errorMessagesString.length > 0;
        return {
          ...row,
          errorMessages: errorMessagesString ? [errorMessagesString] : [], // Convert string to array
          isError: hasErrors,
          isSaved: !hasErrors,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  // Column definitions
  const columnDefs: ColDef[] = useMemo(() => getTableYardJobColumns(t), [t]);

  // Handle form submission
  const handleFormFinish = () => {
    const values = filterTableForm.getFieldsValue();
    fetchData(values.cntrNo, values.cYardJob);
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  if (!isClient) {
    return null;
  }

  const { row = "", tier = "" } = bayData || {};
  const { cBay = "" } = rowData[0] || {};

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Yard edit modal */}
      <YardEditModal
        visible={isYardEditModalVisible}
        onCancel={handleModalCancel}
        filterModalForm={filterModalForm}
        blockSelect={blockSelect}
        selectedSztp={selectedSztp}
        applyToAll={applyToAll}
        onBlockChange={handleBlockChange}
        onLocationFieldChange={handleLocationFieldChange}
        onAreaChange={handleAreaChange}
        onCheckboxChange={handleCheckboxChange}
        onSave={handleSave}
      />

      <LayoutContent
        layoutType={3}
        content1={
          <YardJobFilter
            form={filterTableForm}
            onFinish={handleFormFinish}
            t={t}
          />
        }
        content2={
          <YardJobGrid
            loading={loading}
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            onRowSelect={onSelectionChanged}
            onShowBayMap={handleShowBayMap}
            onYardEdit={handleYardEdit}
            onDeleteRow={deleteRow}
            onSuccess={handleSuccess}
            rowSelected={rowSelected.length}
            t={t}
          />
        }
      />

      {/* Draggable Bay Map */}
      <DraggableBayMap
        visible={showBayMap}
        onClose={handleCloseBayMap}
        containerData={containerData}
        bayData={{ tier: tier, row: row, bay: cBay ?? "" }}
      />
    </div>
  );
};

export default YardJob;
