import { ContainerData } from "./containerData";
import { PayerData } from "./payerData";
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface TariffResult {
  draftInvoice: string;
  tariffCode: string;
  tariffName: string;
  unit: string;
  jobMode: string;
  deliveryMethod: string;
  cargoType: string;
  isoSztp: string;
  fe: string;
  isLocal: string;
  quantity: number;
  standardTariff: number;
  discountTariff: number;
  discountedTariff: number;
  amount: number;
  vatRate: number;
  vatAmount: number;
  subAmount: number;
  currencyCode: string;
  size: string;
  cntrJobType: string;
  cntrClassCD: string;
  vatChk: string;
  remark: string;
  note: string;
}
export interface StackingAmount {
  [sizeType: string]: number; // Ví dụ: { "20GP": 3, "40HQ": 2 }
}
export interface DraftTotal {
  sumAmt: number;
  sumVatAmt: number;
  sumSubAmt: number;
  sumDisAmt: number;
  accCd: string;
  cusTaxCode: string;
  payerData?: PayerData;
}
export interface dtoFeeCalculation {
  pubType: "credit" | "m-inv" | "dft" | "e-inv";
  draftTotal: DraftTotal;
  draftDetails: TariffResult[];
}

export interface IndexProp {
  noTariff: string;
  noTariffEnd: string;
  results: TariffResult[];
  error: any[];
  sumAmt: number;
  sumVatAmt: number;
  sumSubAmt: number;
  sumDisAmt: number;
  renewedOrd: any[];
}

export interface EirOrderPayload {
  shipKey: string;
  cjModeCD: string;
  dMethodCD: string;
  issueDate: string;
  expDate: string;
  do: string;
  bookingNo: string;
  isTruckBarge: string;
  bargeCd?: string;
  bargeYear?: string;
  bargeCallSeq?: string;
  shipperName: string;
  personalCd: string;
  nameDD: string;
  mail: string;
  note: string;
  transit: string;
  cusCode: string;
  taxCode: string;
  payerType: string;
  paymentType: string;
  listCont: ContainerData[];
}
export interface saveOrderAndDftProps {
  pubType?: "credit" | "m-inv" | "dft" | "e-inv";
  stackingAmount?: StackingAmount;
  eir: EirOrderPayload;
  draftTotal?: DraftTotal;
  draftDetails?: TariffResult[];
}
export interface saveEInvoiceProps {
  cusTaxCode: string;
  paymentMethod: string;
  invType: string;
  invoiceDate: string;
  draftTotal?: DraftTotal;
  draftDetails?: TariffResult[];
}
