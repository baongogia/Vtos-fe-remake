import { ContainerData } from "@/model/billing/containerData";
import { dtoFeeCalculation } from "@/model/billing/TariffResult";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ContainerListProps {
  selectedOwner?: string;
  rowData: ContainerData[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
  selectedPayer?: string;
  onPaymentComplete?: (generatedOrderCode: string) => void;
  onUpdateExcludedIds?: (ids: string[]) => void;
}

export interface FilterProps {
  onPaymentTypeChange?: (type: string) => void;
  disabled?: boolean;
}

export interface FeeCalculationProps {
  onDataFeeChange?: (newDataFee: dtoFeeCalculation) => void;
}

export interface FeeCalculationRef {
  calculateFee: (payload: any) => Promise<void>;
}
