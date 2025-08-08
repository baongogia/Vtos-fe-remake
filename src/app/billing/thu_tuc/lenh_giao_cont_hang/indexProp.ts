import { ContainerData } from "@/model/billing/containerData";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ContainerListProps {
  selectedShipKey: string;
  rowData: ContainerData[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
}
export interface FilterProps {
  setContainerListData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
}

export interface FeeCalculationProps {
  selectedShipKey: string;
  rowData?: any[];
}
