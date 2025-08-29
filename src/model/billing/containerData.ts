export interface ContainerData {
  id?: string;
  unitKey: string;
  shipKey?: string;
  shipID?: string;
  imVoy?: string;
  exVoy?: string;
  shipYear?: string;
  shipVoy?: string;
  laneID?: string;
  createdAt?: string;
  updatedAt?: string;
  cntrNo: string;
  cntrClass?: string;
  bookingNo?: string;
  oprCd: string; // changed from oprCD
  localSztp: string;
  isoSztp: string;
  status: string;
  pod?: string;
  fpod?: string;
  cargoTypeCD: string; // changed from cargoTypeCD
  goods?: string;
  vgm?: boolean;
  cmdWeight?: string;
  sealNo?: string;
  sealNo1?: string;
  isLocal: string;
  temperature?: string;
  classUnno?: string;
  note?: string;
  tlhq?: string;
  terminalCode?: string;
  viTriBai?: string;
  cTlhq?: string;
  blNo?: string;
  berthDate?: Date | null;
  issueDate?: Date | null;
  nameDd?: string;
  isTruckBarge?: string;
  bargeCD?: string;
  bargeYear?: string;
  bargeCallSeq?: string;
  dMethodCd?: string;
  personalCd?: string;
  shipperName?: string | null;
  mail?: string;
  payerType?: string;
  cusCd?: string;
  paymentType?: string;
  cjModeCd?: string;
  cjModeName?: string;
  cmdCd?: string;
  transist?: string;
  terminalCd?: string;
  class?: string;
  unno?: string;
  oogTop?: string;
  oogLeft?: string;
  oogRight?: string;
  oogBack?: string;
  oogFront?: string;
  vent?: string;
  ventUnit?: string;
  stackingAmount?: number;
}
export interface CalculatePaymentRequest {
  cjModeCD: string;
  dMethodCD?: string;
  dMethodCDSalan?: string;
  cntrClass: string;
  customerCode: string;
  listCont: ContainerData[];
}

export interface AttachService {
  srvMoreId: string;
}

export interface ContainerAttachService {
  unitKey: string;
  cntrNo: string;
  oprCD: string;
  localSztp: string;
  isoSztp: string;
  cargoTypeCD: string;
  cmdWeight: number;
  isLocal: string;
  attachServices?: AttachService[];
}

export interface DeliveryOrderRequest {
  issueDate: string;
  expDate: string;
  isTruckBarge: string;
  bargeCD: string;
  bargeYear: string;
  bargeCallSeq: string;
  deliveryOrder: string;
  blNo: string;
  shipperName: string;
  personalId: string;
  nameDD: string;
  mail: string;
  note: string;
  cusCD: string;
  paymentType: string;
  listCont: ContainerAttachService[];
}
