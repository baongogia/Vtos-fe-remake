/* eslint-disable @typescript-eslint/no-explicit-any */
// import { toast } from "react-toastify";

// import { toast } from "react-toastify";

export const validateField = (
  field: string,
  value: any,
  // maxLength: number,
  required: boolean,
  type: "string" | "number" | "boolean" = "string"
): boolean => {
  if (required && (!value || value.trim() === "")) {
    // toast.error(`${field} should not be empty`);
    console.log(field);

    return false;
  }

  // if (value && value.length > maxLength) {
  //   toast.error(
  //     `${field} must be shorter than or equal to ${maxLength} characters`
  //   );
  //   return false;
  // }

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
