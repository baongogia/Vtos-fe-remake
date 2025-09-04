// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React from "react";
// import { Button } from "antd";
// import { ColDef } from "@ag-grid-community/core";
// import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
// import { MesError } from "@/model/error";
// import { generateExcelTemplate } from "@/utils/client/importExport/generateExcelTemplate";
// import { ImportExcel } from "@/utils/client/importExport/importUtils";

// interface ExcelOperationsProps {
//   columnDefs: ColDef[];
//   foreignKeyMappings: any[];
//   onImport: (data: Partial<dtoMnfLd>[]) => Promise<MesError[]>;
// }

// const ExcelOperations: React.FC<ExcelOperationsProps> = ({
//   columnDefs,
//   foreignKeyMappings,
//   onImport,
// }) => {
//   const handleGenerateTemplate = () => {
//     generateExcelTemplate(
//       columnDefs,
//       "luoc-khai-hang-hoa-template",
//       foreignKeyMappings
//     );
//   };

//   return (
//     <div
//       style={{
//         display: "flex",
//         flexDirection: "column",
//         gap: "8px",
//         minWidth: "120px",
//       }}
//     >
//       <ImportExcel<dtoMnfLd>
//         columns={columnDefs}
//         onImport={onImport}
//         buttonText="Nhập Excel"
//         uniqueFields={["cntrNo"]}
//         foreignKeyMappings={foreignKeyMappings}
//       />
//       <Button onClick={handleGenerateTemplate} style={{ width: "100%" }}>
//         Tải mẫu Excel
//       </Button>
//     </div>
//   );
// };

// export default ExcelOperations;
