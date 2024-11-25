import { combineReducers } from "@reduxjs/toolkit";
import counterReducer from "./store/slices/counterSlice";
import bayDataGCReducer from "./store/slices/bayDataGCSlice";
import dtoCntrDetailsReducer from "./store/slices/cntrDetailsSlice";
const rootReducer = combineReducers({
  counter: counterReducer,
  bayDataGC: bayDataGCReducer,
  dtoCntrDetails: dtoCntrDetailsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
