import {
  ContainerData,
  ContainerDataGIAHAN,
} from "@/model/billing/containerData";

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
  setContainerListData: React.Dispatch<
    React.SetStateAction<ContainerDataGIAHAN[]>
  >;
  disabled?: boolean;
}
