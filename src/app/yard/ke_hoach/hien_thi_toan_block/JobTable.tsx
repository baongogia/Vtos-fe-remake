/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useMemo, useState } from "react";
import Draggable from "react-draggable";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import AgGridComponent from "@/components/basicUI/cTableAG";
import "./index.scss";
import SearchContainer from "@/components/SearchContainer";
import Cbutton from "@/components/basicUI/Cbutton";
import { useTranslations } from "next-intl";
import { IoIosCloseCircleOutline } from "react-icons/io";

interface JobTableProps {
  mode?: string;
  jobList?: any[];
  onSelectJob?: (job: any) => void;
  selectedJobIndex?: number | null;
  setMode?: (mode: string) => void;
}

// Cột bảng trên
const topTableBaseColumns = [
  { headerName: "Size", field: "size", editable: false },
  { headerName: "Total", field: "total", editable: false },
  { headerName: "Plan Qty", field: "planQty", editable: false },
  { headerName: "Stack Qty", field: "stackQty", editable: false },
  { headerName: "Remain Qty", field: "remainQty", editable: false },
  { headerName: "Available Qty", field: "availableQty", editable: false },
];

const extraColumnsByMode: Record<string, any[]> = {
  imf: [
    { headerName: "Hi-Cubic", field: "hiCubic", editable: false },
    { headerName: "G/C No", field: "gcNo", editable: false },
    { headerName: "G/C Seq", field: "gcSeq", editable: false },
    { headerName: "OPR", field: "opr", editable: false },
    { headerName: "Destination", field: "destination", editable: false },
    { headerName: "Cont Type", field: "contType", editable: false },
    { headerName: "Cargo Type", field: "cargoType", editable: false },
    { headerName: "B/L No", field: "blNo", editable: false },
    { headerName: "Trans Type", field: "transType", editable: false },
  ],
  ime: [
    { headerName: "Hi-Cubic", field: "hiCubic", editable: false },
    { headerName: "G/C No", field: "gcNo", editable: false },
    { headerName: "G/C Seq", field: "gcSeq", editable: false },
    { headerName: "OPR", field: "opr", editable: false },
    { headerName: "Destination", field: "destination", editable: false },
    { headerName: "Cont Type", field: "contType", editable: false },
    { headerName: "B/L No", field: "blNo", editable: false },
    { headerName: "Trans Type", field: "transType", editable: false },
  ],
  emf: [],
  eme: [],
};

// Cột bảng dưới
const bottomTableColumns = [
  { headerName: "check", field: "check", editable: false },
  { headerName: "Vị trí tàu", field: "viTriTau", editable: false },
  { headerName: "Số Container", field: "containerNo", editable: false },
  { headerName: "Hãng khai thác", field: "hangKhaiThac", editable: false },
  { headerName: "Kích cỡ", field: "kichCo", editable: false },
  { headerName: "Kích cỡ Iso", field: "kichCoIso", editable: false },
  { headerName: "F/E", field: "fe", editable: false },
  { headerName: "Cảng xếp", field: "cangXep", editable: false },
  { headerName: "Cảng dỡ", field: "cangDo", editable: false },
  { headerName: "Cảng đích", field: "cangDich", editable: false },
  { headerName: "Vị trí trên bãi", field: "viTriTrenBai", editable: false },
];

// Dữ liệu mẫu
const bottomData = [
  {
    check: "",
    viTriTau: "",
    containerNo: "",
    hangKhaiThac: "",
    kichCo: "",
    kichCoIso: "",
    fe: "",
    cangXep: "",
    cangDo: "",
    cangDich: "",
    viTriTrenBai: "",
  },
];

export default function JobTable({
  mode,
  jobList,
  onSelectJob,
  selectedJobIndex,
  setMode,
}: JobTableProps) {
  const topGridRef = useRef(null);
  const bottomGridRef = useRef(null);
  const mes = useTranslations("HandleNotion");
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [visible, setVisible] = useState(true);
  const handleClose = () => {
    setVisible(false);
    setTimeout(() => {
      setMode?.("");
    }, 300);
  };

  const topTableColumns = useMemo(() => {
    if (mode && extraColumnsByMode[mode]) {
      return [
        topTableBaseColumns[0],
        ...extraColumnsByMode[mode],
        ...topTableBaseColumns.slice(1),
      ];
    }
    return topTableBaseColumns;
  }, [mode]);

  return (
    <>
      <Draggable defaultPosition={{ x: 0, y: 0 }}>
        <div
          className={`job-table-container fade-anim ${
            visible ? "fade-in" : "fade-out"
          }`}
          style={{ pointerEvents: visible ? "auto" : "none", cursor: "move" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                fontWeight: "bold",
                textTransform: "uppercase",
                fontSize: 20,
              }}
            >
              {mode === "imf" ? "Import (Full)" : ""}
              {mode === "ime" ? "Import (Empty)" : ""}
              {mode === "emf" ? "Export (Full)" : ""}
              {mode === "eme" ? "Export (Empty)" : ""}
            </div>
            <div className="close-button" onClick={handleClose}>
              <IoIosCloseCircleOutline size={30} />
            </div>
          </div>
          {/* Bảng trên */}
          <AgGridComponent
            rowData={(jobList || []).filter(
              (job) => !mode || job.type === mode
            )}
            columnDefs={topTableColumns}
            gridRef={topGridRef}
            columnFlex={0}
            onRowClicked={(params: any) => {
              if (
                typeof params.node.rowIndex === "number" &&
                typeof onSelectJob === "function"
              ) {
                // Lấy index thực trong jobList gốc
                const filteredJobs = (jobList || []).filter(
                  (job) => !mode || job.type === mode
                );
                const realIndex = jobList?.findIndex(
                  (j) => j === filteredJobs[params.node.rowIndex]
                );
                onSelectJob(realIndex);
              }
            }}
            getRowClass={(params: any) =>
              params.node.rowIndex === selectedJobIndex ? "ag-row-selected" : ""
            }
          />
          <div style={{ display: "flex", gap: "12px" }}>
            <Cbutton
              className="btn-add"
              origin={{
                bgcolor: "#FFF",
                color: "#5DC9EF",
                hoverBgColor: "#5DC9EF",
                hoverColor: "#fff",
                border: "1px solid gray",
              }}
              onClick={() => setIsSearchContainerOpen(true)}
            >
              {mes("searchCont")}
            </Cbutton>
            <SearchContainer
              isOpen={isSearchContainerOpen}
              onClose={() => setIsSearchContainerOpen(false)}
              onSubmit={(data) => {
                setCntrNo(data);
                setIsSearchContainerOpen(false);
              }}
            />
            <span
              style={{
                paddingTop: "7px",
                paddingLeft: "4px",
                paddingRight: "12px",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                color: "black",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              ({cntrNo.length} cont)
            </span>
          </div>
          {/* Bảng dưới */}
          <AgGridComponent
            rowData={bottomData}
            columnDefs={bottomTableColumns}
            gridRef={bottomGridRef}
            columnFlex={0}
          />
        </div>
      </Draggable>
    </>
  );
}
