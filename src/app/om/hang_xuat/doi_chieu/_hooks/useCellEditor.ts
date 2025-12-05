import { useState, useEffect } from "react";
import { dtoReconcile } from "@/model/om/hang_nhap/Reconcile";

export const useCellEditor = (
  rowData: dtoReconcile[],
  fetchFilteredLocalSZPTOptions: (oprCD: string) => string[]
) => {
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});

  useEffect(() => {
    const loadRowOptions = () => {
      const newRowOptions: Record<number, string[]> = {};
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.mOprCd) {
          const options = fetchFilteredLocalSZPTOptions(row.mOprCd);
          newRowOptions[i] = options;
        } else {
          newRowOptions[i] = [];
        }
      }
      setRowOptions(newRowOptions);
    };

    if (rowData.length > 0) {
      loadRowOptions();
    }
  }, [rowData, fetchFilteredLocalSZPTOptions]);

  return {
    rowOptions,
    setRowOptions,
  };
};
