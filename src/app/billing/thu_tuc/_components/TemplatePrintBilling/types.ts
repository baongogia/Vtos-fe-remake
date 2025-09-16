// Billing data interfaces
export interface BillingRowDetail {
  draftInvNo: string;
  draftInvoiceDate: string;
  trfDesc: string;
  invUnit: string | null;
  qty: string | null;
  standardRate: string;
  unitRate: string;
  vat: string;
  tAmount: string;
  remark: string | null;
  sz: string;
  fe: string | null;
  currencyCode: string;
  stt: number;
}

export interface BillingData {
  drNo: string;
  drDay: number;
  drMonth: number;
  drYear: number;
  rowDetail: BillingRowDetail[];
  totalAmount: string;
  inWords: string;
  payerName: string;
  taxCode: string;
  payerAddress: string;
  userName: string;
}

export interface TemporaryReceiptProps {
  billingData: BillingData;
}
