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

export const sampleBillingData: BillingData = {
  drNo: "DR/2025/0000102",
  drDay: 16,
  drMonth: 9,
  drYear: 2025,
  rowDetail: [
    {
      draftInvNo: "DR/2025/0000102",
      draftInvoiceDate: "2025-09-16T14:58:48.000Z",
      trfDesc: "Hạ container rỗng 20E",
      invUnit: "BOX",
      qty: "1.00",
      standardRate: "220000.00000",
      unitRate: "220,000.00",
      vat: "17,600",
      tAmount: "237,600",
      remark: "HAAU1231312",
      sz: "20",
      fe: "E",
      currencyCode: "VND",
      stt: 1,
    },
  ],
  totalAmount: "237,600",
  inWords: "Hai trăm ba mươi bảy nghìn sáu trăm đồng",
  payerName: " DIEN CONG NGHIEP THANH VINH",
  taxCode: "0302094276",
  payerAddress: "71A CALMETTE P.NGUYEN THAI BINH -Q.1",
  userName: "PHONGTQ",
};
