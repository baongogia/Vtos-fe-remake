/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useMemo, useState, useCallback, memo } from "react";
import Draggable from "react-draggable";
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";
import AgGridComponent from "@/components/basicUI/cTableAG";
import "./index.scss";
import SearchContainer from "@/components/SearchContainer";
import Cbutton from "@/components/basicUI/Cbutton";
import { useTranslations } from "next-intl";
import { AiOutlineCloseCircle, AiOutlineMinusCircle } from "react-icons/ai";
import { MdChromeReaderMode } from "react-icons/md";

interface JobTableProps {
  mode?: string;
  setMode?: (mode: string) => void;
  jobList?: any[];
  contList: any[];
  onSelectJob?: (job: any) => void;
  selectedJobIndex?: number | null;
  selectedContainer?: any[];
  onSelectContainer?: (container: any[]) => void;
}

// Cột bảng trên - Memoize columns to prevent recreation
const jobTableColumnsDef = [
  { headerName: "Size", field: "size", editable: false },
  { headerName: "Total", field: "total", editable: false },
  { headerName: "Plan Qty", field: "planQty", editable: false },
  { headerName: "Stack Qty", field: "stackQty", editable: false },
  { headerName: "Remain Qty", field: "remainQty", editable: false },
  { headerName: "Available Qty", field: "availableQty", editable: false },
];
// const header = [
//   "slotPosition",
//   "fe",
//   "sz",
//   "hcChk",
//   "tp",
//   "ptnrCode",
//   "pod",
//   "fpod",
//   "fdest",
//   "pol",
//   "cargoType",
//   "wgtGrp",
//   "delv",
//   "fireCode",
//   "transType",
//   "equNo",
//   "equSeq",
//   "blNo"
//   ];

const addColumnsByMode: Record<string, any[]> = {
  imf: [
    { headerName: "Hi-Cubic", field: "hcChk", editable: false },
    { headerName: "G/C No", field: "equNo", editable: false },
    { headerName: "G/C Seq", field: "equSeq", editable: false },
    { headerName: "OPR", field: "ptnrCode", editable: false },
    { headerName: "Destination", field: "fdest", editable: false },
    { headerName: "Cont Type", field: "tp", editable: false },
    { headerName: "Cargo Type", field: "cargoType", editable: false },
    { headerName: "B/L No", field: "blNo", editable: false },
    { headerName: "Trans Type", field: "transType", editable: false },
  ],
  ime: [
    { headerName: "Hi-Cubic", field: "hcChk", editable: false },
    { headerName: "G/C No", field: "equNo", editable: false },
    { headerName: "G/C Seq", field: "equSeq", editable: false },
    { headerName: "OPR", field: "opr", editable: false },
    { headerName: "Destination", field: "fdest", editable: false },
    { headerName: "Cont Type", field: "tp", editable: false },
    { headerName: "B/L No", field: "blNo", editable: false },
    { headerName: "Trans Type", field: "transType", editable: false },
  ],
  emf: [],
  eme: [],
};

// Cột bảng dưới - Memoize columns
const contListTableColumnsDef = [
  {
    headerName: "check",
    field: "check",
    editable: false,
    checkboxSelection: true,
    cellStyle: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    width: 150,
  },
  { headerName: "Vị trí tàu", field: "position", editable: false },
  { headerName: "Số Container", field: "cntrNo", editable: false },
  { headerName: "Hãng khai thác", field: "oprCd", editable: false },
  { headerName: "Kích cỡ", field: "isoSztp", editable: false },
  { headerName: "Kích cỡ Iso", field: "isoSztp", editable: false },
  { headerName: "F/E", field: "fe", editable: false },
  { headerName: "Cảng xếp", field: "portCd", editable: false },
  { headerName: "Cảng dỡ", field: "pod", editable: false },
  { headerName: "Cảng đích", field: "fpod", editable: false },
  { headerName: "Vị trí trên bãi", field: "vesselInfo", editable: false },
];

// Memoized component for better performance
const JobTable = memo(function JobTable({
  mode,
  jobList,
  contList,
  onSelectJob,
  selectedJobIndex,
  setMode,
  onSelectContainer,
}: JobTableProps) {
  const topGridRef = useRef(null);
  const bottomGridRef = useRef(null);
  const mes = useTranslations("HandleNotion");
  const [visible, setVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cntrNo, setCntrNo] = useState<string[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);

  // Memoize filtered job data to prevent recalculation on every render
  const filteredJobData = useMemo(() => {
    if (!jobList || !mode) return [];
    return jobList.filter((job) => job.type === mode);
  }, [jobList, mode]);

  // Memoize top table columns to prevent recreation
  const topTableColumns = useMemo(() => {
    if (mode && addColumnsByMode[mode]) {
      return [
        jobTableColumnsDef[0],
        ...addColumnsByMode[mode],
        ...jobTableColumnsDef.slice(1),
      ];
    }
    return jobTableColumnsDef;
  }, [mode]);

  // Memoize mode title to prevent recalculation
  const modeTitle = useMemo(() => {
    const modeMap = {
      imf: mes("importFull"),
      ime: mes("importEmpty"),
      emf: mes("exportFull"),
      eme: mes("exportEmpty"),
    };
    return mode ? modeMap[mode as keyof typeof modeMap] : "";
  }, [mode, mes]);

  // Use useCallback for event handlers to prevent recreation
  const handleRowJobClicked = useCallback(
    (params: any) => {
      if (
        typeof params.node.rowIndex === "number" &&
        typeof onSelectJob === "function"
      ) {
        const realIndex = jobList?.findIndex(
          (j) => j === filteredJobData[params.node.rowIndex]
        );
        onSelectJob(realIndex);
      }
    },
    [onSelectJob, jobList, filteredJobData]
  );

  const handleRowContClicked = useCallback(
    (params: any) => {
      if (typeof onSelectContainer === "function") {
        const isCurrentlySelected = params.node.isSelected();
        params.node.setSelected(!isCurrentlySelected);
      }
    },
    [onSelectContainer]
  );

  const handleSelectionChanged = useCallback(() => {
    if (bottomGridRef.current && typeof onSelectContainer === "function") {
      const gridApi = (bottomGridRef.current as any).api;
      const selectedRows = gridApi.getSelectedRows();
      onSelectContainer(selectedRows.length > 0 ? selectedRows : []);
    }
  }, [onSelectContainer]);

  const handleMinimize = useCallback(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      container.style.transition = "opacity 0.2s ease-out";
      container.style.opacity = "0";

      setTimeout(() => {
        setIsMinimized(true);
        container.style.transition =
          "all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
        container.style.transform = "scale(0.5)";
        container.style.opacity = "0";
        container.style.width = "";
        container.style.borderRadius = "";

        setTimeout(() => {
          container.style.transform = "scale(1)";
          container.style.opacity = "1";
        }, 50);
      }, 200);
    }
  }, []);

  const handleRestore = useCallback(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      container.style.transition =
        "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
      container.style.transform = "scale(0)";
      container.style.opacity = "0";

      setTimeout(() => {
        setIsMinimized(false);
        container.style.transform = "scale(1)";
        container.style.opacity = "1";
      }, 100);
    }
  }, []);

  const handleClose = useCallback(() => {
    setVisible(false);
    setTimeout(() => {
      setMode?.("");
    }, 300);
  }, [setMode]);

  // Memoize row class getter to prevent recreation
  const getRowClass = useCallback(
    (params: any) => {
      return selectedJobIndex !== null &&
        selectedJobIndex !== undefined &&
        params.data.jobId === jobList?.[selectedJobIndex]?.jobId
        ? "ag-row-selected"
        : "";
    },
    [selectedJobIndex, jobList]
  );

  const handleSearchContainerSubmit = useCallback((data: string[]) => {
    setCntrNo(data);
    setIsSearchContainerOpen(false);
  }, []);

  return (
    <>
      <Draggable defaultPosition={{ x: 0, y: 0 }} disabled={isMinimized}>
        <div
          ref={containerRef}
          className={`job-table-container fade-anim ${
            visible ? "fade-in" : "fade-out"
          } ${isMinimized ? "minimized-icon" : ""}`}
          style={{
            pointerEvents: visible ? "auto" : "none",
            cursor: isMinimized ? "pointer" : "move",
          }}
          onClick={isMinimized ? handleRestore : undefined}
        >
          {isMinimized ? (
            <div className="minimized-icon-content">
              <MdChromeReaderMode size={35} />
            </div>
          ) : (
            <>
              <div className="window-header">
                <div className="window-title">{modeTitle}</div>
                <div className="window-controls">
                  <AiOutlineMinusCircle
                    onClick={handleMinimize}
                    style={{ cursor: "pointer" }}
                    className="minimize-icon"
                    size={32}
                  />
                  <AiOutlineCloseCircle
                    size={32}
                    style={{ cursor: "pointer" }}
                    className="close-icon"
                    onClick={handleClose}
                    title="Close"
                  />
                </div>
              </div>

              <div className="window-content">
                {/* Top table with optimized props */}
                <AgGridComponent
                  rowData={filteredJobData}
                  columnDefs={topTableColumns}
                  gridRef={topGridRef}
                  columnFlex={0}
                  onRowClicked={handleRowJobClicked}
                  getRowClass={getRowClass}
                />

                {/* Search section with memoized components */}
                <div
                  style={{ display: "flex", gap: "12px", marginBottom: "12px" }}
                >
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
                    onSubmit={handleSearchContainerSubmit}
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

                {/* Bottom table */}
                <AgGridComponent
                  rowData={contList}
                  columnDefs={contListTableColumnsDef}
                  gridRef={bottomGridRef}
                  columnFlex={0}
                  rowSelection="multiple"
                  onSelectionChanged={handleSelectionChanged}
                  onRowClicked={handleRowContClicked}
                />
              </div>
            </>
          )}
        </div>
      </Draggable>
    </>
  );
});

export default JobTable;
