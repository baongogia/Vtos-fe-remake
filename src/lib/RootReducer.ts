import { combineReducers } from "@reduxjs/toolkit";
import counterReducer from "./store/slices/counterSlice";
import bayDataGCReducer from "./store/slices/bayDataGCSlice";
import dtoCntrDetailsReducer from "./store/slices/cntrDetailsSlice";
import authReducer from "./store/slices/loginSlice";
import permissionsReducer from "./store/slices/permissions";
import siderReducer from "./store/slices/breadcrumb";
import shipReducer from "./store/slices/shipDataSlice";
import darkModeReducer from "./store/slices/darkModeSlice";

const rootReducer = combineReducers({
  counter: counterReducer,
  bayDataGC: bayDataGCReducer,
  dtoCntrDetails: dtoCntrDetailsReducer,
  auth: authReducer,
  permissions: permissionsReducer,
  darkMode: darkModeReducer,
  sider: siderReducer,
  ship: shipReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
