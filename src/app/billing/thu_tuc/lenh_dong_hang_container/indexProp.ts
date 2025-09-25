/* eslint-disable @typescript-eslint/no-explicit-any */
import { ContainerData } from "@/model/billing/containerData";
import { dtoFeeCalculation } from "@/model/billing/TariffResult";
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  handleCreateNewOrder: () => void;
  getPayerInfo: () => any;
}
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
  setContainerListData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
  onPaymentTypeChange?: (type: string) => void;
  excludedIds?: string[];
  disabled?: boolean;
  setSelectedShipKey: React.Dispatch<React.SetStateAction<string>>;
  onAddToExcludedIds?: (ids: string[]) => void;
}

export interface FeeCalculationProps {
  onDataFeeChange?: (newDataFee: dtoFeeCalculation) => void;
}

export interface FeeCalculationRef {
  calculateFee: (payload: any) => Promise<void>;
}
