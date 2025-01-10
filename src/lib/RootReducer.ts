import { combineReducers } from "@reduxjs/toolkit";
import counterReducer from "./store/slices/counterSlice";
import bayDataGCReducer from "./store/slices/bayDataGCSlice";
import dtoCntrDetailsReducer from "./store/slices/cntrDetailsSlice";
import authReducer from "./store/slices/loginSlice";
import permissionsReducer from "./store/slices/permissions";
import siderReducer from "./store/slices/breadcrumb";
import shipReducer from "./store/slices/shipDataSlice";
import darkModeReducer from "./store/slices/darkModeSlice";
import persistReducer from "redux-persist/es/persistReducer";
import storage from "redux-persist/lib/storage";

const darkModePersistConfig = {
  key: "darkMode",
  storage,
};

const persistedDarkModeReducer = persistReducer(
  darkModePersistConfig,
  darkModeReducer
);

const rootReducer = combineReducers({
  counter: counterReducer,
  bayDataGC: bayDataGCReducer,
  dtoCntrDetails: dtoCntrDetailsReducer,
  auth: authReducer,
  permissions: permissionsReducer,
  sider: siderReducer,
  ship: shipReducer,
  darkMode: persistedDarkModeReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
