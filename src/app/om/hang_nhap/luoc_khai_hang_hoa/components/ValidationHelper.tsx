// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { useCallback } from "react";
// import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
// import { validateField } from "@/utils/client/validateTable/validateField ";
// import { getItemId } from "@/utils/client/validationHelpers";

// interface ValidationHelperProps {
//   t: (key: string) => string;
//   mes: (key: string) => string;
//   setRowData: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
// }

// export const useValidationHelper = ({
//   t,
//   mes,
//   setRowData,
// }: ValidationHelperProps) => {
//   const validateRowData = useCallback(
//     (data: dtoMnfLd): boolean => {
//       let isValid = true;
//       const itemId = getItemId(data);
//       const errorMessages: string[] = [];

//       const requiredFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
//         { field: "cntrNo", label: t("containerNumber") },
//         { field: "isLocal", label: t("isLocal") },
//         { field: "cargoTypeCD", label: t("cargoTypeCD") },
//         { field: "oprCD", label: t("operator") },
//         { field: "localSztp", label: t("size") },
//         { field: "dMethodCD", label: t("dMethodCD") },
//         { field: "transistCD", label: t("transistCD") },
//         { field: "status", label: t("feType") },
//         { field: "cjModeCD", label: t("cjModeCD") },
//         { field: "cmdWeight", label: t("cargoWeight") },
//       ];

//       requiredFields.forEach(({ field, label }) => {
//         if (
//           !validateField(label, data[field], true, field, "string", itemId, mes)
//         ) {
//           isValid = false;
//         }
//       });

//       if (data.status === "F") {
//         const requiredFields: Array<{ field: keyof dtoMnfLd; label: string }> =
//           [
//             { field: "sealNo", label: t("sealNumber") },
//             { field: "blNo", label: t("blNumber") },
//             { field: "cmdWeight", label: t("cargoWeight") },
//           ];
//         requiredFields.forEach(({ field, label }) => {
//           if (
//             !validateField(
//               label,
//               data[field],
//               true,
//               field,
//               "string",
//               itemId,
//               mes
//             )
//           ) {
//             isValid = false;
//           }
//         });
//       }

//       if (data.cargoTypeCD === "DG") {
//         const dangerousFields: Array<{ field: keyof dtoMnfLd; label: string }> =
//           [
//             { field: "class", label: t("class") },
//             { field: "unno", label: t("unno") },
//           ];

//         dangerousFields.forEach(({ field, label }) => {
//           if (
//             !validateField(
//               label,
//               data[field],
//               true,
//               field,
//               "string",
//               itemId,
//               mes
//             )
//           ) {
//             isValid = false;
//           }
//         });
//       } else if (data.cargoTypeCD === "DR") {
//         const dangerousFields: Array<{ field: keyof dtoMnfLd; label: string }> =
//           [
//             { field: "class", label: t("class") },
//             { field: "unno", label: t("unno") },
//             { field: "temperature", label: t("temperature") },
//           ];

//         dangerousFields.forEach(({ field, label }) => {
//           if (
//             !validateField(
//               label,
//               data[field],
//               true,
//               field,
//               "string",
//               itemId,
//               mes
//             )
//           ) {
//             isValid = false;
//           }
//         });
//       } else {
//         ["class", "unno", "temperature"].forEach((field) => {
//           validateField(
//             t(field),
//             data[field as keyof dtoMnfLd],
//             false,
//             field,
//             "string",
//             itemId,
//             mes
//           );
//         });
//       }

//       if (
//         data.cargoTypeCD?.includes("OG") ||
//         data.cargoTypeCD?.includes("OO")
//       ) {
//         const oogFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
//           { field: "oogLeft", label: t("oogLeft") },
//           { field: "oogTop", label: t("oogTop") },
//           { field: "oogRight", label: t("oogRight") },
//           { field: "oogBack", label: t("oogBack") },
//           { field: "oogFront", label: t("oogFront") },
//         ];
//         oogFields.forEach(({ field, label }) => {
//           if (
//             !validateField(
//               label,
//               data[field],
//               true,
//               field,
//               "string",
//               itemId,
//               mes
//             )
//           ) {
//             isValid = false;
//           }
//         });
//       } else {
//         ["oogLeft", "oogTop", "oogRight", "oogBack", "oogFront"].forEach(
//           (field) => {
//             validateField(
//               t(field),
//               data[field as keyof dtoMnfLd],
//               false,
//               field,
//               "string",
//               itemId,
//               mes
//             );
//           }
//         );
//       }

//       if (data.cargoTypeCD === "OD") {
//         const odFields: Array<{ field: keyof dtoMnfLd; label: string }> = [
//           { field: "class", label: t("class") },
//           { field: "unno", label: t("unno") },
//           { field: "oogLeft", label: t("oogLeft") },
//           { field: "oogTop", label: t("oogTop") },
//           { field: "oogRight", label: t("oogRight") },
//           { field: "oogBack", label: t("oogBack") },
//           { field: "oogFront", label: t("oogFront") },
//         ];

//         odFields.forEach(({ field, label }) => {
//           if (
//             !validateField(
//               label,
//               data[field],
//               true,
//               field,
//               "string",
//               itemId,
//               mes
//             )
//           ) {
//             isValid = false;
//           }
//         });
//       }

//       setRowData((prevRowData) =>
//         prevRowData.map((row) =>
//           getItemId(row) === itemId
//             ? {
//                 ...row,
//                 isError: !isValid,
//                 isSaved: isValid,
//                 errorMessages: errorMessages.join("\n"),
//               }
//             : row
//         )
//       );

//       return isValid;
//     },
//     [t, mes, setRowData]
//   );

//   return { validateRowData };
// };
