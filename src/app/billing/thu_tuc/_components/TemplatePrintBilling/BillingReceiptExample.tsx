// import React, { useRef } from "react";
// import { Button } from "antd";
// import TemporaryReceipt from "./TemporaryReceipt";
// import { BillingData } from "./types";

// // Sample billing data based on your JSON structure
// const sampleBillingData: BillingData = {
//   drNo: "DR/2025/0000102",
//   drDay: "16",
//   drMonth: "09",
//   drYear: "2025",
//   rowDetail: [
//     {
//       draftInvNo: "DR/2025/0000102",
//       draftInvDate: "2025-09-16 14:58:48.000",
//       trfDesc: "Hạ container rỗng 20E",
//       invUnit: "BOX",
//       qty: "1.00",
//       standardRate: "220000.00000",
//       unitRate: "220,000.00",
//       vat: "17,600",
//       tAmount: "237,600",
//       remark: "HAAU1231312",
//       sz: "20",
//       fe: "E",
//       taxCode: "0302094276",
//       payerName: " DIEN CONG NGHIEP THANH VINH",
//       payerAddress: "71A CALMETTE P.NGUYEN THAI BINH -Q.1",
//       currencyId: "VND",
//       userName: "PHONGTQ",
//       soThuTu: 1,
//       remarkNote: "HAAU1231312",
//     },
//   ],
//   totalAmount: "237,600",
//   inWords: "Hai trăm ba mươi bảy nghìn sáu trăm đồng",
//   payerName: " DIEN CONG NGHIEP THANH VINH",
//   taxCode: "0302094276",
//   payerAddress: "71A CALMETTE P.NGUYEN THAI BINH -Q.1",
//   userName: "PHONGTQ",
// };

// const BillingReceiptExample: React.FC = () => {
//   const printRef = useRef<HTMLDivElement>(null);

//   const handlePrint = () => {
//     if (printRef.current) {
//       const printContent = printRef.current.innerHTML;
//       const printWindow = window.open("", "_blank");
//       if (printWindow) {
//         printWindow.document.write(`
//           <html>
//             <head>
//               <title>Phiếu Tạm Thu</title>
//               <style>
//                 /* Add your print styles here */
//                 body {
//                   font-family: Arial, sans-serif;
//                   margin: 0;
//                   padding: 20px;
//                 }
//                 @media print {
//                   body {
//                     -webkit-print-color-adjust: exact;
//                     print-color-adjust: exact;
//                   }
//                 }
//               </style>
//             </head>
//             <body>
//               ${printContent}
//             </body>
//           </html>
//         `);
//         printWindow.document.close();
//         printWindow.print();
//       }
//     }
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <div style={{ marginBottom: "20px" }}>
//         <Button type="primary" onClick={handlePrint}>
//           In Phiếu
//         </Button>
//       </div>

//       <TemporaryReceipt ref={printRef} billingData={sampleBillingData} />
//     </div>
//   );
// };

// export default BillingReceiptExample;
