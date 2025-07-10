/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  getGroupingCriteria,
  SaveGroupingCriteriaByType,
} from "@/services/yard/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Checkbox } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import "./style.scss";
import { showSuccess } from "@/hooks/useNotification";

type GroupingCriteriaItem = {
  gfName: string;
  priority: number | null;
  mandatory: string;
  selected?: boolean;
};

export default function StorageImport() {
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("GroupingCriteria");
  const [fullContData, setFullContData] = useState<GroupingCriteriaItem[]>([]);
  const [emptyContData, setEmptyContData] = useState<GroupingCriteriaItem[]>(
    []
  );
  const [loading, setLoading] = useState<boolean>(false);

  // Lấy dữ liệu từ API

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getGroupingCriteria("STORAGEIMPORT");
      setFullContData(res.data.groupFactorFull || []);
      setEmptyContData(res.data.groupFactorEmpty || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  // Xử lý sự kiện thay đổi checkbox
  const handleCheckboxChange = (
    params: any,
    containerType: "Full" | "Empty"
  ) => {
    // Determine if we're selecting (currently has no priority) or deselecting
    const isSelecting = params.priority === null;

    const setData =
      containerType === "Full" ? setFullContData : setEmptyContData;

    // Cập nhật dữ liệu bảng để phản ánh trạng thái disable
    setData((prevData) => {
      // Find max priority value
      const maxPriority = Math.max(
        ...prevData
          .map((item) => Number(item.priority))
          .filter((p) => !isNaN(p) && p !== null),
        -1
      );

      if (isSelecting) {
        // CASE: Selecting - set priority to max+1
        return prevData.map((item) => {
          if (item.gfName === params.gfName) {
            return {
              ...item,
              priority: maxPriority + 1,
              mandatory: "N",
            };
          }
          return item;
        });
      } else {
        // CASE: Deselecting - remove priority and adjust others
        const currentPriority = Number(params.priority);

        return prevData.map((item) => {
          if (item.gfName === params.gfName) {
            // Reset the current item
            return {
              ...item,
              priority: null,
              mandatory: "N",
            };
          } else if (
            item.priority !== null &&
            Number(item.priority) > currentPriority
          ) {
            // Decrement priority for items with higher priority
            return {
              ...item,
              priority: Number(item.priority) - 1,
            };
          }
          return item;
        });
      }
    });

    setTimeout(() => {
      gridRef.current?.api.refreshCells({
        force: true,
      });
    }, 0);
  };

  // Xử lý sự kiện thay đổi checkbox cho mandatory
  const handleRequiredChange = (
    params: any,
    containerType: "Full" | "Empty"
  ) => {
    const currentItem = params;
    const currentPriority = Number(currentItem.priority);
    const isChecking = currentItem.mandatory !== "Y";

    const setData =
      containerType === "Full" ? setFullContData : setEmptyContData;

    setData((prevData: any) => {
      return prevData.map((item: any) => {
        if (item.gfName === currentItem.gfName) {
          return {
            ...item,
            mandatory: isChecking ? "Y" : "N",
            priority: isChecking ? 0 : null, // Set to 0 when checking, null when unchecking
          };
        } else if (
          isChecking &&
          item.priority !== null &&
          Number(item.priority) > currentPriority
        ) {
          // When unchecking, decrement priorities of ALL items with higher priority
          return {
            ...item,
            priority: Number(item.priority) - 1,
          };
        }
        return item;
      });
    });

    setTimeout(() => {
      gridRef.current?.api.refreshCells({
        force: true,
      });
    }, 0);
  };

  // Cấu hình cột Full Container
  const columnDefs = [
    {
      headerName: t("selected"),
      field: "gfName",
      width: 120,
      editable: false,
      cellRenderer: (params: any) => {
        return (
          <Checkbox
            checked={params.data.priority !== null ? true : false}
            onChange={() => handleCheckboxChange(params.data, "Full")}
            disabled={params.data.gfName === "SZ" ? true : false}
          />
        );
      },
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    {
      headerName: t("item"),
      field: "name",
      sortable: true,
      editable: false,
      flex: 6,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "" },
    },
    {
      headerName: t("priority"),
      field: "priority",
      sortable: true,
      flex: 4,
      editable: false,
      cellStyle: (params: any) => ({
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: params.data.priority !== null ? "white" : "#f0f0f0",
        cursor: params.data.priority !== null ? "pointer" : "not-allowed",
      }),
    },
    {
      headerName: t("required"),
      field: "mandatory",
      flex: 4,
      editable: false,
      cellRenderer: (params: any) => {
        return (
          <Checkbox
            checked={params.data.mandatory === "Y" ? true : false}
            onChange={() => handleRequiredChange(params.data, "Full")}
            disabled={
              params.data.priority === null || params.data.gfName === "SZ"
            }
          />
        );
      },
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
  ];

  // Cấu hình cột Empty Container
  const columnDefsEmpty = [
    {
      headerName: t("selected"),
      field: "gfName",
      width: 120,
      editable: false,
      cellRenderer: (params: any) => {
        return (
          <Checkbox
            checked={params.data.priority !== null ? true : false}
            onChange={() => handleCheckboxChange(params.data, "Empty")}
            disabled={params.data.gfName === "SZ" ? true : false}
          />
        );
      },
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    {
      headerName: t("item"),
      field: "name",
      sortable: true,
      editable: false,
      flex: 6,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "" },
    },
    {
      headerName: t("priority"),
      field: "priority",
      sortable: true,
      flex: 4,
      editable: false,
      cellStyle: (params: any) => ({
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: params.data.priority !== null ? "white" : "#f0f0f0",
        cursor: params.data.priority !== null ? "pointer" : "not-allowed",
      }),
    },
    {
      headerName: t("required"),
      field: "mandatory",
      flex: 4,
      editable: false,
      cellRenderer: (params: any) => {
        return (
          <Checkbox
            checked={params.data.mandatory === "Y" ? true : false}
            onChange={() => handleRequiredChange(params.data, "Empty")}
            disabled={
              params.data.priority === null || params.data.gfName === "SZ"
            }
          />
        );
      },
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
  ];
  // Xử lý sự kiện thay đổi giá trị của cell
  const handleCellValueChanged = async (event: any) => {
    console.log("Cell value changed:", event);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Add type attribute to each item and combine into one array
      // tôi muốn priority chuyên tất cả về String
      const fullContDataMain = fullContData.map((item) => ({
        ...item,
        priority: item.priority !== null ? String(item.priority) : null,
      }));
      const emptyContDataMain = emptyContData.map((item) => ({
        ...item,
        priority: item.priority !== null ? String(item.priority) : null,
      }));
      const combinedData = [
        ...fullContDataMain.map((item) => ({ ...item, fe: "F" })),
        ...emptyContDataMain.map((item) => ({ ...item, fe: "E" })),
      ];
      // Create the prtyItems object with the combined data
      const prtyItems = { prtyItems: combinedData };
      await SaveGroupingCriteriaByType(prtyItems);
      fetchData(); // Refresh data after saving
      showSuccess(t("save_success"));
    } catch (error) {
      console.error("Error saving data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={{ display: "flex", gap: 12 }} className="">
        <div
          className="ag-theme-alpine"
          style={{ width: "50%", position: "relative" }}
        >
          <div className="custom-header">{t("loaded_container")}</div>
          <div style={{ paddingTop: 35 }} className="">
            <AgGridComponent
              loading={loading}
              rowData={fullContData}
              columnDefs={columnDefs}
              onCellValueChanged={handleCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              rownumber={false}
            />
          </div>
        </div>
        <div
          className="ag-theme-alpine"
          style={{ width: "50%", position: "relative" }}
        >
          <div className="custom-header">{t("empty_container")}</div>
          <div style={{ paddingTop: 35 }} className="">
            <AgGridComponent
              loading={loading}
              rowData={emptyContData}
              columnDefs={columnDefsEmpty}
              onCellValueChanged={handleCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              rownumber={false}
            />
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          width: "100%",
          marginRight: 6,
          marginTop: 12,
          gap: 12,
        }}
        className=""
      >
        <Cbutton
          style={{
            textTransform: "uppercase",
            letterSpacing: "1px",
            padding: "0 24px",
          }}
          onClick={() => {
            handleSave();
          }}
          origin={{ bgcolor: "#5DC9EF", hoverBgColor: "#02b8fa" }}
        >
          {t("save")}
        </Cbutton>
        <Cbutton
          style={{
            textTransform: "uppercase",
            letterSpacing: "1px",
            padding: "0 24px",
          }}
          onClick={() => {
            fetchData();
          }}
          origin={{ bgcolor: "red", hoverBgColor: "#FC9595" }}
        >
          {t("reset")}
        </Cbutton>
      </div>
    </>
  );
}
