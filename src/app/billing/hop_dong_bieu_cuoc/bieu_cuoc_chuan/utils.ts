/* eslint-disable @typescript-eslint/no-explicit-any */
import { dtoBieuCuoc } from "@/model/billing/BieuCuoc";

export const normalizeDataTypes = (item: Partial<dtoBieuCuoc>) => {
  // Danh sách các fields là string hoặc undefined
  const stringFields = [
    "tariffCode",
    "tariffName",
    "cntrClassCD",
    "cargoType",
    "jobCode",
    "cntrJobType",
    "dMethodCD",
    "transitCode",
    "isLocal",
    "currencyCode",
    "f20",
    "f40",
    "f45",
    "e20",
    "e40",
    "e45",
    "nonContainer",
    "vat",
  ];

  const normalizedData: Partial<dtoBieuCuoc> = { ...item };
  stringFields.forEach((field) => {
    const value = item[field as keyof dtoBieuCuoc];
    if (value === undefined || value === null || value === "") {
      normalizedData[field as keyof dtoBieuCuoc] = undefined;
    } else {
      normalizedData[field as keyof dtoBieuCuoc] = String(value) as any;
    }
  });
  return normalizedData;
};
