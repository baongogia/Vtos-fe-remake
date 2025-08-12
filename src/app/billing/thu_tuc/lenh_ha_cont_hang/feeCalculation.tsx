/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Card } from "antd";
import { useMemo, useRef, useState } from "react";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { ContainerData } from "@/model/billing/containerData";
import { showSuccess, showWarning } from "@/hooks/useNotification";
import { useTranslations } from "next-intl";

export interface FeeData {
  id: string;
  feeTicketNo: string;
  orderNo: string;
  feeCode: string;
  feeName: string;
  unit: string;
  jobType: string;
  transportType: string;
  cargoType: string;
  isoSize: string;
  emptyFull: string;
  domesticForeign: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  discountPrice: number;
  priceAfterDiscount: number;
  amount: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  notes?: string;
}

interface FeeCalculationProps {
  selectedShipKey: string;
  selectedPayer?: string;
  selectedShipper?: string;
  rowData: FeeData[];
  onAddFeeRow?: React.Dispatch<React.SetStateAction<ContainerData[]>>;
}

export default function FeeCalculation({ selectedShipKey, selectedPayer, selectedShipper, onAddFeeRow }: FeeCalculationProps) {
  const gridRef = useRef<AgGridReact>(null);
  const [showMock, setShowMock] = useState(true);
  const mes = useTranslations("HandleNotion");
  // const t = useTranslations("UnloadCont");
  const mockFeeData: FeeData[] = showMock
    ? [
        {
          id: "1",
          feeTicketNo: "",
          orderNo: "",
          feeCode: "18ICDTT",
          feeName: "BX Tau - Sisu - SaLan",
          unit: "BOX",
          jobType: "Lower container",
          transportType: "BAI-SALAN",
          cargoType: "*",
          isoSize: "22T0",
          emptyFull: "F",
          domesticForeign: "*",
          quantity: 1,
          unitPrice: 583000,
          discountPercent: 0,
          discountPrice: 0,
          priceAfterDiscount: 583000,
          amount: 583000,
          taxPercent: 8,
          taxAmount: 46640,
          totalAmount: 629640,
          currency: "VND",
          notes: "",
        },
      ]
    : [];

  const handleModalOk = (count: number) => {
    if (!selectedShipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    if (!selectedPayer) {
      showWarning(mes("warning.selectPayerFirst"));
      return;
    }
    if (!selectedShipper) {
      showWarning(mes("warning.selectShipperFirst"));
      return;
    }

    if (count > 0 && onAddFeeRow) {
      const newContainerRows: ContainerData[] = [];
      for (let i = 0; i < count; i++) {
        newContainerRows.push({
          unitKey: `${Date.now()}_${i}`,
          shipKey: selectedShipKey,
          cntrNo: "",
          cntrClass: "0",
          bookingNo: "",
          oprCd: "",
          localSztp: "",
          isoSztp: "",
          status: "",
          pod: "",
          fpod: "",
          cargoType: "",
          goods: "",
          vgm: 0,
          cmdWeight: "",
          sealNo: "",
          sealNo1: "",
          isLocal: "",
          berthDate: new Date(),
          issueDate: new Date(),
          payerType: "",
          paymentType: "",
          cusCd: selectedPayer,
          shipperName: selectedShipper,
        });
      }
      onAddFeeRow((prev) => [...newContainerRows, ...prev]);
      showSuccess("Đã thêm thành công vào danh sách container!");
      setShowMock(false);
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "feeTicketNo", headerName: "Fee Ticket No", editable: true },
      { field: "orderNo", headerName: "Order No", editable: true },
      { field: "feeCode", headerName: "Fee Code", editable: true },
      { field: "feeName", headerName: "Fee Name", editable: true },
      { field: "unit", headerName: "Unit", editable: true },
      { field: "jobType", headerName: "Job Type", editable: true },
      { field: "transportType", headerName: "Transport Type", editable: true },
      { field: "cargoType", headerName: "Cargo Type", editable: true },
      { field: "isoSize", headerName: "ISO Size", editable: true },
      { field: "emptyFull", headerName: "Empty/Full (F/E)", editable: true },
      {
        field: "domesticForeign",
        headerName: "Domestic/Foreign (F/L)",
        editable: true,
      },
      {
        field: "quantity",
        headerName: "Quantity",
        editable: true,
        type: "numericColumn",
      },
      {
        field: "unitPrice",
        headerName: "Unit Price",
        editable: true,
        type: "numericColumn",
      },
      {
        field: "discountPercent",
        headerName: "Discount (%)",
        editable: true,
        type: "numericColumn",
      },
      {
        field: "discountPrice",
        headerName: "Discount Price",
        editable: true,
        type: "numericColumn",
      },
      {
        field: "priceAfterDiscount",
        headerName: "Price After Discount",
        editable: true,
        type: "numericColumn",
      },
      {
        field: "taxPercent",
        headerName: "Tax (%)",
        editable: true,
        type: "numericColumn",
      },
      {
        field: "taxAmount",
        headerName: "Tax Amount",
        editable: false,
        type: "numericColumn",
      },
      {
        field: "totalAmount",
        headerName: "Total Amount",
        editable: false,
        type: "numericColumn",
      },
      { field: "currency", headerName: "Currency", editable: true },
      { field: "notes", headerName: "Notes", editable: true },
    ],
    []
  );

  return (
    <Card className="table-card">
      <AgGridComponent
        gridRef={gridRef}
        loading={false}
        rowData={mockFeeData}
        columnDefs={columnDefs}
        maxRowsVisible={10}
        columnFlex={0}
        rowSelection="multiple"
        headerHeight={40}
        defaultColDef={{
          resizable: true,
          sortable: true,
          filter: true,
          flex: 1,
          minWidth: 100,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          showAddRowsModal: true,
          modalInitialCount: 1,
          onModalOk: handleModalOk,
        }}
      />
    </Card>
  );
}
