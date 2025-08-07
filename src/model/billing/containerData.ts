export interface ContainerData {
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

  