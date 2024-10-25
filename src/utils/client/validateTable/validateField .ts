/* eslint-disable @typescript-eslint/no-explicit-any */
import { message } from "antd";

export const validateField = (
  field: string,
  value: any,
  maxLength: number,
  required: boolean,
  type: string = "string"
): boolean => {
  if (required && (!value || value.trim() === "")) {
    message.error(`${field} should not be empty`);
    return false;
  }

  if (value && value.length > maxLength) {
    message.error(
      `${field} must be shorter than or equal to ${maxLength} characters`
    );
    return false;
  }

  if (type === "boolean" && typeof value !== "boolean") {
    message.error(`${field} must be a boolean value`);
    return false;
  }

  if (type === "number" && typeof value !== "number") {
    message.error(
      `${field} must be a number conforming to the specified constraints`
    );
    return false;
  }

  return true;
};
