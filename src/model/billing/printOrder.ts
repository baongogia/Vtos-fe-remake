/* eslint-disable @typescript-eslint/no-explicit-any */

export interface PrintOrderItem {
  pinCode: string | null;
  orderNo: string | null;
  blBkNo: string | null;
  bookingNo: string | null;
  shipperName: string | null;
  personalId: string | null;
  nameDd: string | null;
  cjModeCd: string | null;
  cjModeName: string | null;
  issueDate: string | null;
  expDate: string | null;
  note: string | null;
  shipCode: string | null;
  shipName: string | null;
  imExVoy: string | null;
  berthDate: string | null;
  oprCode: string | null;
  sealNo1: string | null;
  isLocal: string | null;
  dMethodCd: string | null;
  invNo: string | null;
  cusName: string | null;
  portCode: string | null;
  expPluginDate: string | null;
  vent: string | null;
  ventUnit: string | null;
  unno: string | null;
  class: string | null;
  oogTop: string | null;
  oogLeft: string | null;
  oogRight: string | null;
  cTlhq: string | null;
  draftInvNo: string | null;
  oprExpDate: string | null;
  eta: string | null;
  etd: string | null;
  orderType: string | null;
  yardClose: string | null;
  isTruckBarge: string | null;
  paymentType: string | null;
  address: string | null;
  dateIn: string | null;
  cntrNo: string | null;
  isoSztp: string | null;
  status: string | null;
  freeDay: string | null;
  cmdCode: string | null;
  temperature: string | null;
  cmdWeight: string | null;
  cargoType: string | null;
  cargoTypeName?: string | null;
  retLocation: string | null;
  sealNo: string | null;
  pol: string | null;
  pod: string | null;
  fpod: string | null;
  yardPosition: string | null;
  remark: string | null;
}

export interface PrintOrderContainerCount {
  c20E: number;
  c20F: number;
  c20HCE: number;
  c20HCF: number;
  c40E: number;
  c40F: number;
  c40HCE: number;
  c40HCF: number;
  c45E: number;
  c45F: number;
  c48E: number;
  c48F: number;
}

export interface PrintOrderResponse {
  containerCount: PrintOrderContainerCount;
  orders: PrintOrderItem[];
}
