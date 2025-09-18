/* eslint-disable @typescript-eslint/no-explicit-any */
import { ContainerData } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { dtoFeeCalculation } from "@/model/billing/TariffResult";

export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  handleCreateNewOrder: () => void;
  getPayerInfo: () => { payer: PayerData | null; paymentType: string };
}
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ContainerListProps {
  selectedShipKey: string;
  rowData: ContainerData[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
  filterRef: React.RefObject<FilterRef>;
}

export interface FilterProps {
  setSelectedShipKey: (key: string) => void;
  onPaymentTypeChange?: (type: string) => void;
  disabled?: boolean;
}

export interface FeeCalculationProps {
  onDataFeeChange?: (newDataFee: dtoFeeCalculation) => void;
}

export interface FeeCalculationRef {
  calculateFee: (payload: any) => Promise<void>;
}

export interface ActachedServicesProps {
  containerListData?: ContainerData[];
  filterRef: React.Ref<FilterRef>;
  onPayloadCreated?: (payload: any) => void;
}
