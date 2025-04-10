import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "@/lib/store";

// Interface for error item
export interface ErrorItem {
  field: string;
  message: string;
}

// Interface for the state
interface ValidationErrorsState {
  errors: ErrorItem[];
}

// Initial state
const initialState: ValidationErrorsState = {
  errors: [],
};

const validationErrorsSlice = createSlice({
  name: "validationErrors",
  initialState,
  reducers: {
    // Add a new validation error
    addError: (state, action: PayloadAction<ErrorItem>) => {
      // Check if error already exists for this field
      const existingError = state.errors.findIndex(
        (item) => item.field === action.payload.field
      );

      if (existingError !== -1) {
        // Update existing error
        state.errors[existingError] = action.payload;
      } else {
        // Add new error
        state.errors.push(action.payload);
      }
    },

    // Remove a validation error by field name
    removeError: (state, action: PayloadAction<string>) => {
      state.errors = state.errors.filter(
        (item) => item.field !== action.payload
      );
    },

    // Clear all validation errors
    clearErrors: (state) => {
      state.errors = [];
    },
  },
});

export const { addError, removeError, clearErrors } =
  validationErrorsSlice.actions;

export const selectAllErrors = (state: RootState) =>
  state.validationErrors.errors;
export const selectErrorByField = (state: RootState, field: string) =>
  state.validationErrors.errors.find((item) => item.field === field);

export default validationErrorsSlice.reducer;
