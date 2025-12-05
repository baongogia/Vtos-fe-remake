import { useCallback } from "react";

export const useValidation = () => {
  const checkFieldEquality = useCallback(
    (rowData: any, field1: string, field2: string): boolean => {
      const value1 = rowData[field1];
      const value2 = rowData[field2];
      return value1 === value2;
    },
    []
  );

  const applyTextColor = useCallback(
    (
      params: any,
      field1: string,
      field2: string,
      matchOption: string,
      option: string
    ) => {
      const rowData = params.node.data;
      const isMatched = checkFieldEquality(rowData, field1, field2);

      if (matchOption === "all_match" && option === "all_list") {
        return { color: isMatched ? "green" : "red" };
      } else if (matchOption === "matched" && option === "all_list") {
        return isMatched ? { color: "green" } : { color: "red" };
      } else if (matchOption === "unmatched" && option === "all_list") {
        return !isMatched ? { color: "red" } : { color: "green" };
      } else if (
        matchOption === "all_match" &&
        (option === "loadingList" || option === "inYard")
      ) {
        const hasValidCntrNo = rowData.mCntrNo || rowData.cCntrNo;
        if (hasValidCntrNo) {
          return { color: isMatched ? "green" : "red" };
        }
        return null;
      } else if (
        (matchOption === "matched" || matchOption === "unmatched") &&
        (option === "loadingList" || option === "inYard")
      ) {
        const hasValidCntrNo = rowData.mCntrNo || rowData.cCntrNo;
        if (hasValidCntrNo) {
          return { color: isMatched ? "green" : "red" };
        }
        return null;
      }

      return null;
    },
    [checkFieldEquality]
  );

  const isRowValid = (row: any): boolean => {
    const fieldPairs: [string, string][] = [
      ["mCntrNo", "cCntrNo"],
      ["mShipCd", "cShipID"],
      ["mShipYear", "cShipYear"],
      ["mShipVoy", "cCShipVoy"],
      ["mOprCd", "cOprCd"],
      ["mLocalSzpt", "cLocalSzpt"],
      ["mIsoSztp", "cIsoSztp"],
      ["mStatus", "cStatus"],
      ["mCmdWeight", "cCmdWeight"],
      ["mVgm", "cVgm"],
      ["mcCangXd", "cPortCd"],
      ["mPod", "cPod"],
      ["mFpod", "cFpod"],
      ["mCntrClass", "cCntrClass"],
      ["mCjModeCd", "cCjModeCd"],
      ["mDMethodCd", "cDMethodCd"],
      ["mCargoTypeCD", "cCargoTypeCD"],
      ["mIsLocal", "cIsLocal"],
      ["mClass", "cClass"],
      ["mUnno", "cUnno"],
      ["mTemperature", "cTemperature"],
      ["mTerminalCd", "cTerminalCd"],
      ["mTransist", "cTransist"],
    ];

    return fieldPairs.every(([mField, cField]) => row[mField] === row[cField]);
  };

  return {
    checkFieldEquality,
    applyTextColor,
    isRowValid,
  };
};
