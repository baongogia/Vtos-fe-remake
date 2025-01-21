// import { createSlice } from "@reduxjs/toolkit";
// import {
//   enable as enableDarkMode,
//   disable as disableDarkMode,
// } from "darkreader";

// const isBrowser = typeof window !== "undefined";

// const initialState = {
//   isDarkMode: isBrowser
//     ? JSON.parse(localStorage.getItem("isDarkMode") || "false")
//     : false,
// };

// const darkModeSlice = createSlice({
//   name: "darkMode",
//   initialState,
//   reducers: {
//     toggleDarkMode: (state) => {
//       if (isBrowser) {
//         state.isDarkMode = !state.isDarkMode;
//         localStorage.setItem("isDarkMode", JSON.stringify(state.isDarkMode));

//         const moonShadow = document.querySelector(".moon-shadow");
//         if (state.isDarkMode) {
//           moonShadow?.removeAttribute("data-darkreader-inline-fill");
//           moonShadow?.setAttribute("fill", "rgb(0, 0, 0)");
//           enableDarkMode({
//             brightness: 100,
//             contrast: 95,
//             sepia: 10,
//             mode: 1,
//           });
//         } else {
//           disableDarkMode();
//           moonShadow?.setAttribute("fill", "rgb(234, 229, 221)");
//         }
//       }
//     },
//     initializeDarkMode: (state) => {
//       if (isBrowser) {
//         const savedDarkMode = JSON.parse(
//           localStorage.getItem("isDarkMode") || "false"
//         );
//         state.isDarkMode = savedDarkMode;

//         const moonShadow = document.querySelector(".moon-shadow");
//         if (savedDarkMode) {
//           moonShadow?.removeAttribute("data-darkreader-inline-fill");
//           moonShadow?.setAttribute("fill", "rgb(0, 0, 0)");
//           enableDarkMode({
//             brightness: 100,
//             contrast: 95,
//             sepia: 10,
//             mode: 1,
//           });
//         } else {
//           disableDarkMode();
//           moonShadow?.setAttribute("fill", "rgb(234, 229, 221)");
//         }
//       }
//     },
//   },
// });

// export const { toggleDarkMode, initializeDarkMode } = darkModeSlice.actions;
// export default darkModeSlice.reducer;
