/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import LayoutContent from "@/components/layoutContent";
import { showSuccess } from "@/hooks/useNotification";
import { AgGridReact } from "@ag-grid-community/react";
import { Form } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FilterForm from "./_components/Filter/FilterForm";
import { TableReconcile } from "./_components/Table/TableReconcile";
import { getReconcileColumns } from "./_components/Table/TableReconcileColumn";
import {
  useCellEditor,
  useSaveData,
  useSelectOptions,
  useTableData,
  useValidation,
} from "./_hooks";
import { FormValues } from "./_types";
import styles from "./page.module.scss";

const OMReconcile: React.FC = () => {
  const t = useTranslations("OMReconcile");
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [isClient, setIsClient] = useState(false);
  const [cntrNo, setCntrNo] = useState<string[]>([]);

  const {
    fe,
    hangNoiNgoaiOptions,
    modeOptions,
    oprOptions,
    portCDOptions,
    podOptions,
    fPodOptions,
    cargoOptions,
    deliveryMethodOptions,
    cntrClassOptions,
    transitModeOptions,
    terminalOptions,
    fetchInitialLocalSztp,
    fetchFilteredLocalSZPTOptions,
    updateShipRelatedOptions,
  } = useSelectOptions();

  const {
    rowData,
    setRowData,
    loading,
    currentPage,
    pageSize,
    total,
    params,
    isActionRef,
    fetchDataCus,
    handleQuicksearch,
  } = useTableData(updateShipRelatedOptions);

  const { rowOptions, setRowOptions } = useCellEditor(
    rowData,
    fetchFilteredLocalSZPTOptions
  );

  const { onCellValueChanged, onSave } = useSaveData({
    form,
    setRowData,
    fetchFilteredLocalSZPTOptions,
    setRowOptions,
    fetchDataCus,
    currentPage,
    pageSize,
    params,
    isActionRef,
  });

  const { applyTextColor, isRowValid } = useValidation();

  useEffect(() => {
    const initData = async () => {
      await fetchInitialLocalSztp();
    };
    initData();
  }, [ fetchInitialLocalSztp]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const onFinish = (values: FormValues) => {
    isActionRef.current = "";
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const oprFromForm = form.getFieldValue("oprCD");
    fetchDataCus({
      currentPage,
      pageSize,
      params,
      shipKey: shipKeyFromForm,
      opr: oprFromForm,
      status: values.status,
      cntrNo,
      matchOption: values.matchOption,
      option: values.option,
    });
  };

  const handleCheckAll = useCallback(() => {
    if (gridRef.current) {
      gridRef.current.api.forEachNode((node) => {
        node.setSelected(true);
      });
      showSuccess(t("allChecked"));
    }
  }, [t]);

  const handleCheckAllVGM = useCallback(() => {
    if (gridRef.current) {
      gridRef.current.api.forEachNode((node) => {
        node.setDataValue("mVgm", true);
      });
      showSuccess(t("allVGMsChecked"));
    }
  }, [t]);

  const matchOption = form.getFieldValue("matchOption");
  const option = form.getFieldValue("option");

  const columnDefs = useMemo(
    () =>
      getReconcileColumns({
        t,
        isRowValid,
        applyTextColor,
        matchOption,
        option,
        oprOptions,
        rowOptions,
        fe,
        portCDOptions,
        podOptions,
        fPodOptions,
        cntrClassOptions,
        modeOptions,
        deliveryMethodOptions,
        cargoOptions,
        terminalOptions,
        transitModeOptions,
        hangNoiNgoaiOptions,
      }),
    [
      t,
      isRowValid,
      applyTextColor,
      matchOption,
      option,
      oprOptions,
      rowOptions,
      fe,
      portCDOptions,
      podOptions,
      fPodOptions,
      cntrClassOptions,
      modeOptions,
      deliveryMethodOptions,
      cargoOptions,
      hangNoiNgoaiOptions,
      terminalOptions,
      transitModeOptions,
    ]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const columnDefsRef = useRef(columnDefs);
  useEffect(() => {
    columnDefsRef.current = columnDefs;
  }, [columnDefs]);

  const handleQuickSearchWrapper = useCallback(
    (
      searchText: string,
      selectedFilterColumns: any[],
      filterValues: string,
      paginationSize: number
    ) => {
      handleQuicksearch(
        searchText,
        selectedFilterColumns,
        filterValues,
        paginationSize,
        columnDefsRef.current,
        form.getFieldsValue(),
        cntrNo
      );
    },
    [handleQuicksearch, form, cntrNo]
  );

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <LayoutContent
        layoutType={3}
        content1={
          <FilterForm
            form={form}
            onFinish={onFinish}
            cntrNo={cntrNo}
            setCntrNo={setCntrNo}
            handleCheckAll={handleCheckAll}
            handleCheckAllVGM={handleCheckAllVGM}
          />
        }
        content2={
          <>
            <TableReconcile
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              handleQuicksearch={handleQuickSearchWrapper}
              onSave={onSave}
              loading={loading}
              total={total}
              currentPage={currentPage}
              pageSize={pageSize}
              setPageSize={(size) => {
                fetchDataCus({
                  currentPage: 1,
                  pageSize: size,
                  params,
                  shipKey: form.getFieldValue("shipKey"),
                  opr: form.getFieldValue("oprCD"),
                  status: form.getFieldValue("status"),
                  cntrNo,
                  matchOption: form.getFieldValue("matchOption"),
                  option: form.getFieldValue("option"),
                });
              }}
              onPageChange={(page) => {
                fetchDataCus({
                  currentPage: page,
                  pageSize,
                  params,
                  shipKey: form.getFieldValue("shipKey"),
                  opr: form.getFieldValue("oprCD"),
                  status: form.getFieldValue("status"),
                  cntrNo,
                  matchOption: form.getFieldValue("matchOption"),
                  option: form.getFieldValue("option"),
                });
              }}
            />
            <div className={styles.noteContainer}>
              <div>
                <span className={styles.noteLabel}>Note:</span>
              </div>
              <div className={styles.legendItem}>
                <div className={styles.colorBoxLoading}></div>
                <span>Loading List</span>
              </div>
              <div className={styles.legendItem}>
                <div className={styles.colorBoxInYard}></div>
                <span>In Yard</span>
              </div>
            </div>
          </>
        }
      />
    </div>
  );
};

export default OMReconcile;
