import { createSlice } from "@reduxjs/toolkit";
import { RootState } from "@/lib/store";
import { dtoShipSchedule } from "@/model/ship/ship-schedule/shipSchedule";

// Initial state with the provided object
const initialState: { shipData: dtoShipSchedule | null } = {
  shipData: null,
};

const shipSlice = createSlice({
  name: "ship",
  initialState,
  reducers: {
    updateShipData(state, action) {
      state.shipData = action.payload;
    },
    clearShipData(state) {
      state.shipData = null;
    },
  },
});

export const { updateShipData, clearShipData } = shipSlice.actions;
export const selectShipData = (state: RootState) => state.ship;

export default shipSlice.reducer;
