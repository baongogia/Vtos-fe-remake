// /* eslint-disable @typescript-eslint/no-explicit-any */

// interface OptionsManagerReturn {
//   fe: { label: string; value: string }[];
//   hangNoiNgoaiOptions: { value: string; label: string }[];
//   modeOptions: { value: string; label: string }[];
//   cntrClassOptions: { value: string | null; label: string }[];
//   dmgOptions: { label: string; value: string }[];
//   cargoOptions: { label: string; value: string }[];
//   methodOptions: { label: string; value: string }[];
//   transitMode: { label: string; value: string }[];
//   commodity: { label: string; value: string }[];
// }

// interface ForeignKeyMapping {
//   field: string;
//   options: { label: string; value: string | null }[];
// }

// export const createForeignKeyMappings = (
//   options: OptionsManagerReturn,
//   oprOptions: string[],
//   portCDOptions: string[],
//   fPodOptions: string[]
// ): ForeignKeyMapping[] => {
//   return [
//     {
//       field: "oprCD",
//       options: oprOptions.map((value) =>
//         typeof value === "string" ? { label: value, value: value } : value
//       ),
//     },
//     {
//       field: "status",
//       options: options.fe,
//     },
//     {
//       field: "cCangXD",
//       options: portCDOptions.map((value) =>
//         typeof value === "string" ? { label: value, value: value } : value
//       ),
//     },
//     {
//       field: "pod",
//       options: [{ label: "VNCMY", value: "VNCMY" }],
//     },
//     {
//       field: "fpod",
//       options: fPodOptions.map((value) =>
//         typeof value === "string" ? { label: value, value: value } : value
//       ),
//     },
//     {
//       field: "cjModeCD",
//       options: options.modeOptions,
//     },
//     {
//       field: "dMethodCD",
//       options: options.methodOptions,
//     },
//     {
//       field: "cargoTypeCD",
//       options: options.cargoOptions,
//     },
//     {
//       field: "cmdCD",
//       options: options.commodity,
//     },
//     {
//       field: "cntrClass",
//       options: options.cntrClassOptions,
//     },
//     {
//       field: "isLocal",
//       options: options.hangNoiNgoaiOptions,
//     },
//     {
//       field: "transistCD",
//       options: options.transitMode,
//     },
//     {
//       field: "terminalCD",
//       options: options.dmgOptions,
//     },
//   ];
// };
