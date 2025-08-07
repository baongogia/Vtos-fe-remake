interface ContainerData {
  id: string;
  cntrNo: string;
  bookingNo: string;
  oprCD: string;
  localSztp: string;
  isoSztp: string;
  status: string;
  pod: string;
  fpod: string;
  cargoTypeCD: string;
  goods?: string;
  vgm?: number;
  cmdWeight?: number | null;
  sealNo?: string;
  sealNo1?: string;
  isLocal: string;
  terminalCD?: string;
}
export interface ContainerListProps {
  selectedShipKey: string;
  rowData: ContainerData[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
}

export interface FeeCalculationProps {
  selectedShipKey: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rowData?: any[];
}
