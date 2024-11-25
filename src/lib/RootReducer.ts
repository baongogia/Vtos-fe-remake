import { combineReducers } from "@reduxjs/toolkit";
import counterReducer from "./store/slices/counterSlice";
import bayDataGCReducer from "./store/slices/bayDataGCSlice";
const rootReducer = combineReducers({
  counter: counterReducer,
  bayDataGC: bayDataGCReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
