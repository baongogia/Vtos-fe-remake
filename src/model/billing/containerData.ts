export interface ContainerData {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  cntrNo: string;
  cntrClass: string;
  bookingNo?: string;
  oprCd: string; // changed from oprCD
  localSztp: string;
  isoSztp: string;
  status: string;
  pod?: string;
  fpod?: string;
  cargoType: string; // changed from cargoTypeCD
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
  // New fields from the data
  viTriBai?: string;
  cTlhq?: string;
  blNo?: string;
}
