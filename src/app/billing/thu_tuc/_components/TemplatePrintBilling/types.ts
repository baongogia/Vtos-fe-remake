// Billing data interfaces
export interface BillingRowDetail {
  draftInvNo: string;
  draftInvDate: string;
  trfDesc: string;
  invUnit: string;
  qty: string;
  standardRate: string;
  unitRate: string;
  vat: string;
  tAmount: string;
  remark: string;
  sz: string;
  fe: string;
  taxCode: string;
  payerName: string;
  payerAddress: string;
  currencyId: string;
  userName: string;
  soThuTu: number;
  remarkNote: string;
}

export interface BillingData {
  drNo: string;
  drDay: string;
  drMonth: string;
  drYear: string;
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
