export interface ContainerData {
  id?: string;
  unitKey: string;
  shipKey?: string;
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
  viTriBai?: string;
  cTlhq?: string;
  blNo?: string; // changed from blNo
  berthDate?: Date | null;
  issueDate?: Date | null;
  nameDd?: string;
  isTruckBarge?: string;
  bargeCD?: string;
  bargeYear?: string;
  bargeCallSeq?: string;
  dMethodCd?: string;
  personalCd?: string;
  shipperName?: string;
  mail?: string;
  payerType?: string;
  cusCd?: string;
  paymentType?: string;
  cjModeCd?: string;
  cjModeName?: string;
  cmdCd?: string;
  transist?: string;
  terminalCd?: string;
}
