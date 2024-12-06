import { combineReducers } from "@reduxjs/toolkit";
import counterReducer from "./store/slices/counterSlice";
import bayDataGCReducer from "./store/slices/bayDataGCSlice";
import dtoCntrDetailsReducer from "./store/slices/cntrDetailsSlice";
import authReducer from "./store/slices/loginSlice";
import permissionsReducer from "./store/slices/permissions";
const rootReducer = combineReducers({
  counter: counterReducer,
  bayDataGC: bayDataGCReducer,
  dtoCntrDetails: dtoCntrDetailsReducer,
  auth: authReducer,
  permissions: permissionsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
