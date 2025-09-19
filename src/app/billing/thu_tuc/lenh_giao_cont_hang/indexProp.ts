/* eslint-disable @typescript-eslint/no-explicit-any */
import { ContainerData } from "@/model/billing/containerData";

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
  rowData: ContainerData[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
  onUpdateExcludedIds?: (ids: string[]) => void;
  filterRef: React.RefObject<FilterRef>;
}

export interface FilterProps {
  setContainerListData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
  onPaymentTypeChange?: (type: string) => void;
  excludedIds?: string[];
  disabled?: boolean;
  onAddToExcludedIds?: (ids: string[]) => void;
}

export interface FeeCalculationProps {
  rowData?: any[];
}
