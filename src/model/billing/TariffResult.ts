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

export interface dtoFeeCalculation {
  sumAmt: number;
  sumVatAmt: number;
  sumSubAmt: number;
  paymentMethod: string;
  receiptType: string;
  shipKey: string;
  cusTaxCode: string;
  data: TariffResult[];
}
