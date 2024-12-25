/* eslint-disable @typescript-eslint/no-explicit-any */
// import { toast } from "react-toastify";

import { toast } from "react-toastify";
export const validateField = (
  field: string,
  value: any,
  // maxLength: number,
  required: boolean,
  cntrNo?: string | undefined,
  type: "string" | "number" | "boolean" = "string"
): boolean => {
  console.log(value);

  if (required && (!value || value.trim() === "")) {
    toast.error(`${field} không được để trống `);
    return false;
  }

  // if (value && value.length > maxLength) {
  //   toast.error(
  //     `${field} must be shorter than or equal to ${maxLength} characters`
  //   );
  //   return false;
  // }
  // Kiểm tra điều kiện cntrNo phải có 4 chữ cái và 7 số

  const cntrNoRegex = /^[A-Za-z]{4}\d{7}$/; // Biểu thức regex cho 4 chữ cái và 7 số
  if (cntrNo === "cntrNo" && !cntrNoRegex.test(value)) {
    toast.error(`${field} phải có định dạng 4 chữ cái và 7 số`);
    return false;
  }

  if (type === "boolean" && typeof value !== "boolean") {
    // toast.error(`${field} must be a boolean value`);
    return false;
  }

  if (type === "number" && typeof value !== "number") {
    // toast.error(
    //   `${field} must be a number conforming to the specified constraints`
    // );
    return false;
  }

  return true;
};
