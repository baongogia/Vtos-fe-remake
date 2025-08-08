export interface ContainerData {
  id: string;
  cntrNo: string;
  cntrClass: string;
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
  cmdWeight?: string;
  sealNo?: string;
  sealNo1?: string;
  isLocal: string;
  temperature?: string;
  classUnno?: string;
  note?: string;
  tlhq?: string;
  terminalCD?: string;
}
