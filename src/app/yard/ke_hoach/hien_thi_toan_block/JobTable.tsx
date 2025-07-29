/* eslint-disable @typescript-eslint/no-explicit-any */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Draggable from "react-draggable";
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import { dtoBlockTopBayPlan } from "@/model/yard/ke-hoach/DisplayBlock";
import { ModeType } from "@/services/yard/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Spin } from "antd";
import { useTranslations } from "next-intl";
import { AiOutlineMinusCircle } from "react-icons/ai";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { MdChromeReaderMode } from "react-icons/md";
import { useSelector } from "react-redux";
import "./index.scss";

interface JobTableProps {
  mode?: ModeType;
  header: string[];
  setMode?: (mode: ModeType) => void;
  onModeChange?: (mode: ModeType) => void;
  jobList: dtoBlockTopBayPlan[];
  contList: any[];
  onSelectJob?: (job: any) => void;
  selectedJobIndex?: number | null;
  selectedContainer?: any[];
  onSelectContainer?: (container: any[]) => void;
  onClose?: () => void; // Callback để đóng từ parent
  isLoadingJobData?: boolean; // Loading state cho job data
}


// Cột bảng dưới - Memoize columns

// Memoized component for better performance
const JobTable = memo(function JobTable({
  mode,
  header,
  jobList,
  contList,
  onSelectJob,
  selectedJobIndex,
  onModeChange,
  onSelectContainer,
  isLoadingJobData,
}: JobTableProps) {
  const topGridRef = useRef<AgGridReact>(null);
  const bottomGridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const containerRef = useRef<HTMLDivElement>(null);
  // const [cntrNo, setCntrNo] = useState<string[]>([]);
  // console.log("cntrNo", cntrNo);
  const t = useTranslations("DisplayEntireBlock");
  const [isMinimized, setIsMinimized] = useState(false);
  // const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [isBottomSectionVisible, setIsBottomSectionVisible] = useState(false);
  const [isTopSectionCollapsed, setIsTopSectionCollapsed] = useState(false);
  const [isBottomSectionCollapsed, setIsBottomSectionCollapsed] =
    useState(false);
  
  // State để lưu trữ job đang được chọn
  const [selectedJob, setSelectedJob] = useState<dtoBlockTopBayPlan | null>(null);
  
  const { shipData } = useSelector(selectShipData);
  // Memoize top table columns to prevent recreation
  const jobTableColumnsDef = [
    {
      headerName: t("size"),
      field: "sz",
      editable: false,
      pinned: "left",
      width: 120,
    },
    { headerName: t("total"), field: "qty", editable: false, width: 120 },
    { headerName: t("planQty"), field: "planQty", editable: false, width: 150 },
    { headerName: t("stackQty"), field: "stackQty", editable: false, width: 150 },
    { headerName: t("remainQty"), field: "remainQty", editable: false, width: 150 },
    {
      headerName: t("availableQty"),
      field: "availableQty",
      editable: false,
      width: 200,
    },
  ];
  const addColumnsByMode: Record<string, any[]> = {
    import_full: [
      { headerName: "Hi-Cubic", field: "hcChk", editable: false },
      { headerName: t("gcNo"), field: "equNo", editable: false },
      { headerName: t("gcSeq"), field: "equSeq", editable: false },
      { headerName: t("opr"), field: "ptnrCode", editable: false },
      { headerName: t("destination"), field: "fdest", editable: false },
      { headerName: t("contType"), field: "tp", editable: false },
      { headerName: t("cargoType"), field: "cargoType", editable: false },
      { headerName: t("blNo"), field: "blNo", editable: false },
      { headerName: t("transType"), field: "transType", editable: false },
      { headerName: t("slotPosition"), field: "slotPosition", editable: false },
      { headerName: t("fullEmpty"), field: "fe", editable: false },
      { headerName: t("wgtGrp"), field: "wgtGrp", editable: false },
      { headerName: t("delv"), field: "delv", editable: false },
      { headerName: t("fireCode"), field: "fireCode", editable: false },
      { headerName: t("pol"), field: "pol", editable: false },
      { headerName: t("pod"), field: "pod", editable: false },
      { headerName: t("fPod"), field: "fpod", editable: false },
    ],
    import_empty: [
      { headerName: "Hi-Cubic", field: "hcChk", editable: false },
      { headerName: t("gcNo"), field: "equNo", editable: false },
      { headerName: t("gcSeq"), field: "equSeq", editable: false },
      { headerName: t("opr"), field: "ptnrCode", editable: false },
      { headerName: t("destination"), field: "fdest", editable: false },
      { headerName: t("contType"), field: "tp", editable: false },
      { headerName: t("blNo"), field: "blNo", editable: false },
      { headerName: t("transType"), field: "transType", editable: false },
    ],
    export_full: [],
    export_empty: [],
  };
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
    { headerName: t("position"), field: "position", editable: false },
    { headerName: t("cntrNo"), field: "cntrNo", editable: false },
    { headerName: t("oprCd"), field: "oprCd", editable: false },
    { headerName: t("isoSztp"), field: "isoSztp", editable: false },
    { headerName: t("fullEmpty"), field: "fe", editable: false },
    { headerName: t("portCd"), field: "portCd", editable: false },
    { headerName: t("pod"), field: "pod", editable: false },
    { headerName: t("fPod"), field: "fpod", editable: false },
    { headerName: t("vesselInfo"), field: "vesselInfo", editable: false },
  ];
  

  const topTableColumns = useMemo(() => {
    if (mode && addColumnsByMode[mode] && header.length > 0) {
      // Lọc chỉ những cột có field tồn tại trong header
      const filteredColumns = addColumnsByMode[mode].filter((col) =>
        header.includes(col.field)
      );
      return [
        jobTableColumnsDef[0],
        ...filteredColumns,
        ...jobTableColumnsDef.slice(1),
      ];
    }
    return jobTableColumnsDef;
  }, [mode, header, t]); // Thêm header vào dependencies
  
  // Debug: Log khi columns thay đổi (can be removed in production)
  // useEffect(() => {
  //   console.log('Columns changed:', {
  //     mode,
  //     headerLength: header.length,
  //     columnsCount: topTableColumns.length,
  //     columnFields: topTableColumns.map(col => col.field)
  //   });
  // }, [topTableColumns, mode, header]);

  // Reset bottom section visibility when no job is selected
  useEffect(() => {
    if (selectedJobIndex === null || selectedJobIndex === undefined) {
      setIsBottomSectionVisible(false);
      setIsBottomSectionCollapsed(false);
    }
  }, [selectedJobIndex]);

  // Đồng bộ selectedJob với selectedJobIndex
  useEffect(() => {
    if (selectedJobIndex !== null && selectedJobIndex !== undefined && jobList && jobList[selectedJobIndex]) {
      setSelectedJob(jobList[selectedJobIndex]);
    } else {
      setSelectedJob(null);
    }
  }, [selectedJobIndex, jobList]);

  // // Memoize mode title to prevent recalculation
  // const modeTitle = useMemo(() => {
  //   const modeMap = {
  //     import_full: mes("importFull"),
  //     import_empty: mes("importEmpty"),
  //     export_full: mes("exportFull"),
  //     export_empty: mes("exportEmpty"),
  //   };
  //   return mode ? modeMap[mode as keyof typeof modeMap] : "";
  // }, [mode, mes]);

  // Use useCallback for event handlers to prevent recreation
  const handleRowJobClicked = useCallback(
    (params: any) => {
      console.log("params", params);
      if (
        typeof params.node.rowIndex === "number" &&
        typeof onSelectJob === "function"
      ) {
        const realIndex = jobList?.findIndex(
          (j) => j === jobList[params.node.rowIndex]
        );
        
        // Lưu job được chọn vào state
        if (realIndex !== -1 && jobList && jobList[realIndex]) {
          setSelectedJob(jobList[realIndex]);
        }
        
        onSelectJob(realIndex);
      }
    },
    [onSelectJob, jobList]
  );
  console.log("jobList", jobList);
  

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

  // const handleClose = useCallback(() => {
  //   if (containerRef.current) {
  //     const container = containerRef.current;
  //     container.style.transition = "opacity 0.3s ease-out";
  //     container.style.opacity = "0";

  //     setTimeout(() => {
  //       setVisible(false);
  //       if (onClose) {
  //         onClose(); // Notify parent component
  //       }
  //     }, 300); // Wait for fade animation to complete
  //   } else {
  //     setVisible(false);
  //     if (onClose) {
  //       onClose(); // Notify parent component
  //     }
  //   }
  // }, [onClose]);

  // Handle mode change - sync với page component
  const handleModeChange = useCallback(
    (newMode: ModeType) => {
      if (onModeChange) {
        onModeChange(newMode); // This will handle both setMode and fetchJobData
      }
    },
    [onModeChange]
  );

  // Memoize row class getter to prevent recreation
  const getRowClass = useCallback(
    (params: any) => {
      return selectedJobIndex !== null &&
        selectedJobIndex !== undefined &&
        params.data.uniqueKey === jobList?.[selectedJobIndex]?.uniqueKey
        ? "ag-row-selected"
        : "";
    },
    [selectedJobIndex, jobList]
  );

  // const handleSearchContainerSubmit = useCallback((data: string[]) => {
  //   setCntrNo(data);
  //   setIsSearchContainerOpen(false);
  // }, []);

  // Toggle collapse/expand handlers
  const handleToggleTopSection = useCallback(() => {
    setIsTopSectionCollapsed((prev) => !prev);
  }, []);

  const handleToggleBottomSection = useCallback(() => {
    setIsBottomSectionCollapsed((prev) => !prev);
  }, []);

  // Handle drag start - remove transitions
  const handleDragStart = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.style.transition = "none";
    }
  }, []);

  // Handle drag stop - restore transitions
  const handleDragStop = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.style.transition = "";
    }
  }, []);

  //tìm kiếm all col
  const onFilterTextBoxChanged = useCallback(() => {
    topGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const onFilterTextBoxChanged2 = useCallback(() => {
    bottomGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  console.log("selectedJob", selectedJob);

  // const buttonPropsContainer = {
  //   return: (
  //     <>
  //       <div
  //         className="button-container"
  //         style={{
  //           display: "flex",
  //           justifyContent: "flex-end",
  //           alignItems: "center",
  //           gap: "12px",
  //           flexWrap: "wrap",
  //         }}
  //       >
  //         <Cbutton
  //           className="btn-add"
  //           origin={{
  //             bgcolor: "#FFF",
  //             color: "#5DC9EF",
  //             hoverBgColor: "#5DC9EF",
  //             hoverColor: "#fff",
  //             border: "1px solid gray",
  //           }}
  //           onClick={() => setIsSearchContainerOpen(true)}
  //         >
  //           {mes("searchCont")}
  //         </Cbutton>
  //         <SearchContainer
  //           isOpen={isSearchContainerOpen}
  //           onClose={() => setIsSearchContainerOpen(false)}
  //           onSubmit={handleSearchContainerSubmit}
  //         />

  //         {/* Removed collapse button from here */}
  //       </div>
  //     </>
  //   ),
  // };

  return (
    <>
      <Draggable
        defaultPosition={{ x: 0, y: 0 }}
        onStart={handleDragStart}
        onStop={handleDragStop}
      >
        <div
          ref={containerRef}
          className={`job-table-container fade-anim ${
            isMinimized ? "minimized-icon" : ""
          }`}
          style={{
            cursor: "move",
            border: "2px solid #04c2c2",
          }}
          onClick={isMinimized ? handleRestore : undefined}
        >
          {isMinimized ? (
            <div className="minimized-icon-content">
              <MdChromeReaderMode size={30} style={{ marginTop: "30px" }} />
            </div>
          ) : (
            <Spin spinning={isLoadingJobData} tip={t("loadingData")}>
              <>
                <div className="window-header">
                  <div className="window-title-container">
                    {/* <div className="window-title">{modeTitle}</div> */}

                    <div className="mode-selector">
                      <Cselect
                        value={mode}
                        style={{
                          width: "220px",
                          borderRadius: 6,
                          height: "36px",
                        }}
                        placeholder="Chọn Mode"
                        allowClear
                        showSearch
                        options={
                          shipData?.shipCD
                            ? [
                                {
                                  label: mes("importFull"),
                                  value: "import_full",
                                },
                                {
                                  label: mes("importEmpty"),
                                  value: "import_empty",
                                },
                                {
                                  label: mes("exportFull"),
                                  value: "export_full",
                                },
                                {
                                  label: mes("exportEmpty"),
                                  value: "export_empty",
                                },
                              ]
                            : []
                        }
                        onChange={handleModeChange}
                      />
                    </div>
                    <div>
                      <Cbutton
                        onClick={() => setIsBottomSectionVisible(true)}
                        disabled={selectedJobIndex === null}
                        origin={{
                          bgcolor:
                            selectedJobIndex !== null ? "#04c2c2" : "#ccc",
                          color: selectedJobIndex !== null ? "#fff" : "#666",
                          hoverBgColor:
                            selectedJobIndex !== null ? "#039999" : "#ccc",
                          hoverColor: "#fff",
                          border: "1px solid #ccc",
                        }}
                        style={{
                          cursor:
                            selectedJobIndex !== null
                              ? "pointer"
                              : "not-allowed",
                          opacity: selectedJobIndex !== null ? 1 : 0.6,
                        }}
                      >
                        {t("assignPort")}
                      </Cbutton>
                    </div>
                  </div>
                  <div className="window-controls">
                    <AiOutlineMinusCircle
                      onClick={handleMinimize}
                      style={{ cursor: "pointer" }}
                      className="minimize-icon"
                      size={32}
                    />
                    {/* <AiOutlineCloseCircle
                      size={32}
                      style={{ cursor: "pointer" }}
                      className="close-icon"
                      onClick={handleClose}
                      title="Close"
                    /> */}
                  </div>
                </div>

                {/* Collapse Controls - Fixed position on the right */}
                <div className="collapse-controls-vertical">
                  {/* Top Section Collapse Button */}
                  <div
                    className="collapse-button vertical"
                    onClick={handleToggleTopSection}
                    title={
                      isTopSectionCollapsed
                        ? "Expand top section"
                        : "Collapse top section"
                    }
                  >
                    {isTopSectionCollapsed ? (
                      <FiChevronDown />
                    ) : (
                      <FiChevronUp />
                    )}
                  </div>

                  {/* Bottom Section Collapse Button - Only show when bottom section is visible */}
                  {isBottomSectionVisible && (
                    <>
                      <div
                        className="collapse-button vertical"
                        onClick={handleToggleBottomSection}
                        title={
                          isBottomSectionCollapsed
                            ? "Expand bottom section"
                            : "Collapse bottom section"
                        }
                      >
                        {isBottomSectionCollapsed ? (
                          <FiChevronDown />
                        ) : (
                          <FiChevronUp />
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="window-content">
                  <div
                    className={`collapsible-section ${
                      isTopSectionCollapsed ? "collapsed" : "expanded"
                    }`}
                    style={{
                      maxHeight: isTopSectionCollapsed ? "0px" : "2000px",
                    }}
                  >
                    <AgGridComponent
                      rowData={jobList}
                      columnDefs={topTableColumns}
                      gridRef={topGridRef}
                      columnFlex={0}
                      onRowClicked={handleRowJobClicked}
                      getRowClass={getRowClass}
                      showSearch
                      inputSearchProps={{
                        id: "filter-text-box",
                        placeholder: mes("search"),
                        onInput: onFilterTextBoxChanged,
                      }}
                    />
                  </div>

                  {/* Bottom section - only show when job is selected and Assign Port is clicked */}
                  {isBottomSectionVisible && (
                    <div style={{ marginTop: "16px" }}>
                      <div
                        className={`collapsible-section ${
                          isBottomSectionCollapsed ? "collapsed" : "expanded"
                        }`}
                        style={{
                          maxHeight: isBottomSectionCollapsed
                            ? "0px"
                            : "1500px",
                        }}
                      >
                        <>
                          {/* Search section with memoized components */}

                          {/* Bottom table */}
                          <AgGridComponent
                            rowData={contList}
                            columnDefs={contListTableColumnsDef}
                            gridRef={bottomGridRef}
                            columnFlex={0}
                            maxRowsVisible={2}
                            rowSelection="multiple"
                            onSelectionChanged={handleSelectionChanged}
                            onRowClicked={handleRowContClicked}
                            showSearch
                            inputSearchProps={{
                              id: "filter-text-box",
                              placeholder: mes("search"),
                              onInput: onFilterTextBoxChanged2,
                            }}
                          />
                        </>
                      </div>
                    </div>
                  )}
                </div>
              </>
            </Spin>
          )}
        </div>
      </Draggable>
    </>
  );
});

export default JobTable;
