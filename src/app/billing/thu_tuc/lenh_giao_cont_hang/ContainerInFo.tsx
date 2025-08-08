"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ContainerData } from "@/model/billing/containerData";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useRef } from "react";

interface ContainerGridProps {
  isVisible: boolean;
  onSelectRows?: (selectedRows: ContainerData[]) => void;
  excludedIds?: string[];
}

const ContainerGrid: React.FC<ContainerGridProps> = ({
  isVisible,
  onSelectRows,
  excludedIds = [],
}) => {
  const t = useTranslations("UnloadCont");
  const gridRef = useRef<AgGridReact>(null);

  const services = useMemo<ContainerData[]>(
    () => [
      {
        id: "1",
        cntrNo: "AVIU1055000",
        bookingNo: "BK2025001234",
        cntrClass: "20DV",
        oprCD: "HAL",
        localSztp: "22G0",
        isoSztp: "22G1",
        status: "F",
        sealNo: "SL001234567",
        isLocal: "L",
        cmdWeight: "15.50",
        cargoTypeCD: "CTG001",
        temperature: "25°C",
        classUnno: "UN1234",
        note: t("containerData.exportContainer"),
        tlhq: t("containerData.notSettled"),
        pod: "",
        fpod: "",
      },
      {
        id: "2",
        cntrNo: "AVIU3785778",
        bookingNo: "BK2025001235",
        cntrClass: "40HC",
        oprCD: "MSK",
        localSztp: "45G0",
        isoSztp: "45G1",
        status: "F",
        sealNo: "SL001234568",
        isLocal: "L",
        cmdWeight: "28.75",
        cargoTypeCD: "CTG002",
        temperature: "22°C",
        classUnno: "UN5678",
        note: t("containerData.importContainer"),
        tlhq: t("containerData.settled"),
        pod: "",
        fpod: "",
      },
      {
        id: "3",
        cntrNo: "AVIU4160866",
        bookingNo: "BK2025001236",
        cntrClass: "20RF",
        oprCD: "CMA",
        localSztp: "22R1",
        isoSztp: "22R2",
        status: "F",
        sealNo: "SL001234569",
        isLocal: "F",
        cmdWeight: "18.30",
        cargoTypeCD: "CTG003",
        temperature: "-18°C",
        classUnno: "UN9012",
        note: t("containerData.refrigeratedContainer"),
        tlhq: t("containerData.notSettled"),
        pod: "",
        fpod: "",
      },
      {
        id: "4",
        cntrNo: "AVIU4180918",
        bookingNo: "BK2025001237",
        cntrClass: "40DV",
        oprCD: "EVG",
        localSztp: "42G0",
        isoSztp: "42G1",
        status: "E",
        sealNo: "",
        isLocal: "L",
        cmdWeight: "0.00",
        cargoTypeCD: "",
        temperature: "",
        classUnno: "",
        note: t("containerData.emptyContainer"),
        tlhq: t("containerData.notApplicable"),
        pod: "",
        fpod: "",
      },
      {
        id: "5",
        cntrNo: "AVIU4181010",
        bookingNo: "BK2025001238",
        cntrClass: "20TK",
        oprCD: "HAC",
        localSztp: "22T0",
        isoSztp: "22T1",
        status: "F",
        sealNo: "SL001234570",
        isLocal: "F",
        cmdWeight: "22.45",
        cargoTypeCD: "CTG004",
        temperature: "Ambient",
        classUnno: "UN3456",
        note: t("containerData.tankContainer"),
        tlhq: t("containerData.processing"),
        pod: "",
        fpod: "",
      },
      {
        id: "6",
        cntrNo: "GESU6234567",
        bookingNo: "BK2025001239",
        cntrClass: "40HC",
        oprCD: "ONE",
        localSztp: "45G0",
        isoSztp: "45G1",
        status: "F",
        sealNo: "SL001234571",
        isLocal: "L",
        cmdWeight: "26.80",
        cargoTypeCD: "CTG005",
        temperature: "20°C",
        classUnno: "",
        note: t("containerData.electronics"),
        tlhq: t("containerData.notSettled"),
        pod: "",
        fpod: "",
      },
      {
        id: "7",
        cntrNo: "TRIU8901234",
        bookingNo: "BK2025001240",
        cntrClass: "20DV",
        oprCD: "YML",
        localSztp: "22G0",
        isoSztp: "22G1",
        status: "F",
        sealNo: "SL001234572",
        isLocal: "F",
        cmdWeight: "19.25",
        cargoTypeCD: "CTG006",
        temperature: "25°C",
        classUnno: "UN7890",
        note: t("containerData.textiles"),
        tlhq: t("containerData.settled"),
        pod: "",
        fpod: "",
      },
      {
        id: "8",
        cntrNo: "FCIU5678901",
        bookingNo: "BK2025001241",
        cntrClass: "40RF",
        oprCD: "ZIM",
        localSztp: "42R1",
        isoSztp: "42R2",
        status: "F",
        sealNo: "SL001234573",
        isLocal: "L",
        cmdWeight: "24.60",
        cargoTypeCD: "CTG007",
        temperature: "-15°C",
        classUnno: "",
        note: t("containerData.frozenFood"),
        tlhq: t("containerData.notSettled"),
        pod: "",
        fpod: "",
      },
      {
        id: "9",
        cntrNo: "HLBU2345678",
        bookingNo: "BK2025001242",
        cntrClass: "20OT",
        oprCD: "WHL",
        localSztp: "22U0",
        isoSztp: "22U1",
        status: "F",
        sealNo: "SL001234574",
        isLocal: "F",
        cmdWeight: "17.90",
        cargoTypeCD: "CTG008",
        temperature: "",
        classUnno: "UN1357",
        note: t("containerData.openTopContainer"),
        tlhq: t("containerData.processing"),
        pod: "",
        fpod: "",
      },
      {
        id: "10",
        cntrNo: "UACU9876543",
        bookingNo: "BK2025001243",
        cntrClass: "45HC",
        oprCD: "PIL",
        localSztp: "L5G0",
        isoSztp: "L5G1",
        status: "E",
        sealNo: "",
        isLocal: "L",
        cmdWeight: "0.00",
        cargoTypeCD: "",
        temperature: "",
        classUnno: "",
        note: t("containerData.emptyContainer45ft"),
        tlhq: t("containerData.notApplicable"),
        pod: "",
        fpod: "",
      },
    ],
    [t]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const onSelectionChanged = useCallback(() => {
    if (gridRef.current?.api && onSelectRows) {
      const selectedRows = gridRef.current.api.getSelectedRows();
      onSelectRows(selectedRows);
    }
  }, [onSelectRows]);

  const columnDefs: ColDef[] = [
    {
      field: "check",
      headerName: "",
      editable: false,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      headerClass: "ag-header-checkbox",
      filter: false,
      width: 60,
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      },
    },
    {
      headerName: t("containerGrid.containerNumber"),
      field: "cntrNo",
      width: 200,
      editable: false,
    },
    {
      headerName: t("containerGrid.operator"),
      field: "oprCD",
      width: 150,
      editable: false,
    },
    {
      headerName: t("containerGrid.size"),
      field: "localSztp",
      width: 150,
      editable: false,
    },
    {
      headerName: t("containerGrid.yardPosition"),
      field: "position",
      width: 160,
      editable: false,
    },
    {
      headerName: t("containerGrid.customsSettlement"),
      field: "tlhq",
      width: 200,
      editable: false,
    },
    {
      headerName: t("containerGrid.localForeign"),
      field: "isLocal",
      width: 160,
      editable: false,
      valueSetter: (params) => {
        const value = params.newValue.toUpperCase();
        if (value === "L") {
          params.data.isLocal = t("containerGrid.local");
        } else if (value === "F") {
          params.data.isLocal = t("containerGrid.foreign");
        } else {
          params.data.isLocal = "";
        }
        return true;
      },
    },
  ];

  useEffect(() => {
    if (isVisible && gridRef.current?.api && excludedIds.length > 0) {
      gridRef.current.api.forEachNode((node) => {
        if (excludedIds.includes(node.data.id)) {
          node.setSelected(false);
        }
      });

      if (onSelectRows) {
        const selectedRows = gridRef.current.api.getSelectedRows();
        onSelectRows(selectedRows);
      }
    }
  }, [excludedIds, isVisible, onSelectRows]);

  if (!isVisible) return null;

  return (
    <AgGridComponent
      gridRef={gridRef}
      loading={false}
      rowData={services}
      columnDefs={columnDefs}
      rowSelection="multiple"
      showActionButtons={false}
      maxRowsVisible={5}
      columnFlex={0}
      showSearch
      onSelectionChanged={onSelectionChanged}
      inputSearchProps={{
        id: "filter-text-box",
        onInput: onFilterTextBoxChanged,
      }}
    />
  );
};

export default ContainerGrid;
