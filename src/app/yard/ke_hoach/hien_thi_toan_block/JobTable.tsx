/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import Draggable from "react-draggable";
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import {
  dtoBlockTopBayPlan,
  dtoContainerAssign,
} from "@/model/yard/ke-hoach/DisplayBlock";
import { getContainerData, ModeType } from "@/services/yard/api";
import { AgGridReact } from "@ag-grid-community/react";
import { Spin, Modal } from "antd";
import { useTranslations } from "next-intl";
import { AiOutlineMinusCircle } from "react-icons/ai";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { MdChromeReaderMode } from "react-icons/md";
import { useSelector } from "react-redux";
import "./index.scss";
import { showError } from "@/hooks/useNotification";

export interface JobTableRef {
  refreshContainerData: () => void;
  updateContainerData: (data: dtoContainerAssign[]) => void;
  fetchContainerAssignPos: (data?: dtoBlockTopBayPlan) => void;
}

interface JobTableProps {
  mode?: ModeType;
  header: string[];
  setMode?: (mode: ModeType) => void;
  onModeChange?: (mode: ModeType) => void;
  jobList: dtoBlockTopBayPlan[];
  onSelectJob?: (job: any) => void;
  selectedJobIndex?: number | null;
  selectedContainer?: any[];
  onSelectContainer?: (container: any[]) => void;
  onClose?: () => void; // Callback để đóng từ parent
  isLoadingJobData?: boolean; // Loading state cho job data
  setSelectedJob?: (job: dtoBlockTopBayPlan | null) => void; // Function để set selectedJob
  selectedJob?: dtoBlockTopBayPlan | null; // Để lưu job được chọn
  // Callback để chuyển sang bayDetail mode và tìm container
  onNavigateToContainer?: (cntrNo: string, block: string, bay?: string) => void;
}
// Memoized component for better performance
const JobTable = memo(
  forwardRef<JobTableRef, JobTableProps>(function JobTable(
    {
      mode,
      header,
      jobList,
      onSelectJob,
      selectedJobIndex,
      onModeChange,
      onSelectContainer,
      isLoadingJobData,
      setSelectedJob,
      selectedJob,
      onNavigateToContainer,
    }: JobTableProps,
    ref
  ) {
    const topGridRef = useRef<AgGridReact>(null);
    const bottomGridRef = useRef<AgGridReact>(null);
    const mes = useTranslations("HandleNotion");
    const containerRef = useRef<HTMLDivElement>(null);
    const t = useTranslations("DisplayEntireBlock");
    const [isMinimized, setIsMinimized] = useState(false);
    // const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
    const [isBottomSectionVisible, setIsBottomSectionVisible] = useState(false);
    const [isTopSectionCollapsed, setIsTopSectionCollapsed] = useState(false);
    const [isBottomSectionCollapsed, setIsBottomSectionCollapsed] =
      useState(false);
    const { shipData } = useSelector(selectShipData);
    // State để lưu trữ container data từ API
    const [containerAssignData, setContainerAssignData] = useState<
      dtoContainerAssign[]
    >([]);
    const [isLoadingContainerData, setIsLoadingContainerData] = useState(false);
    const [gridKey, setGridKey] = useState(0); // Key để force re-render AgGrid
    // Memoize top table columns to prevent recreation
    const jobTableColumnsDef = [
      {
        headerName: t("size"),
        field: "sz",
        editable: false,
        pinned: "left",
        width: 160,
      },
      { headerName: t("total"), field: "qty", editable: false, width: 160 },
      {
        headerName: t("planQty"),
        field: "planQty",
        editable: false,
        width: 200,
      },
      {
        headerName: t("stackQty"),
        field: "stackQty",
        editable: false,
        width: 200,
      },
      {
        headerName: t("remainQty"),
        field: "remainQty",
        editable: false,
        width: 200,
      },
      {
        headerName: t("availableQty"),
        field: "availableQty",
        editable: false,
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
        {
          headerName: t("slotPosition"),
          field: "slotPosition",
          editable: false,
        },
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
        filter: false,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
        width: 120,
      },
      { headerName: t("position"), field: "vPos", editable: false, width: 160 },
      { headerName: t("vesselInfo"), field: "viTriBai", editable: false },
      { headerName: t("cntrNo"), field: "cntrNo", editable: false },
      { headerName: t("oprCd"), field: "oprCD", editable: false },
      { headerName: t("isoSztp"), field: "localSztp", editable: false },
      { headerName: t("fullEmpty"), field: "status", editable: false },
      { headerName: t("portCd"), field: "pol", editable: false },
      { headerName: t("pod"), field: "pod", editable: false },
      { headerName: t("fPod"), field: "fpod", editable: false },
    ];

    // Expose refreshContainerData function through ref
    useImperativeHandle(ref, () => ({
      refreshContainerData: () => {
        if (selectedJob) {
          setIsBottomSectionVisible(true);
          fetchContainerAssignPos(selectedJob);
        } else if (jobList && jobList.length > 0) {
          setIsBottomSectionVisible(true);
          fetchContainerAssignPos(jobList[0]);
        }
      },
      updateContainerData: (data: dtoContainerAssign[]) => {
        setContainerAssignData(data);
        if (data && data.length > 0) {
          setIsBottomSectionVisible(true);
        }
        setGridKey((prev) => prev + 1);
        setTimeout(() => {
          if (bottomGridRef.current) {
            const gridApi = (bottomGridRef.current as any).api;
            if (gridApi) {
              gridApi.setRowData(data);
            }
          }
        }, 100);
      },
      fetchContainerAssignPos: (data?: dtoBlockTopBayPlan) => {
        if (data) {
          fetchContainerAssignPos(data);
        } else if (selectedJob) {
          fetchContainerAssignPos(selectedJob);
        } else if (jobList && jobList.length > 0) {
          fetchContainerAssignPos(jobList[0]);
        }
      },
    }));

    // Log khi component mount
    useEffect(() => {
      console.log("🔄 JobTable component mounted");
    }, []);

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
    // Reset bottom section visibility when no job is selected
    useEffect(() => {
      if (selectedJobIndex === null || selectedJobIndex === undefined) {
        setIsBottomSectionVisible(false);
        setIsBottomSectionCollapsed(false);
      }
    }, [selectedJobIndex]);

    const fetchContainerAssignPos = async (data: dtoBlockTopBayPlan) => {
      console.log("Fetching container assign position for job:", data);
      if (!data || !shipData) return;

      setIsLoadingContainerData(true);
      // Map data từ selectedJob thành query parameters
      const paramsObj = {
        shipKey: shipData.shipKey!,
        modeType: mode || "",
        ...data, // map toàn bộ key-value từ data
      };

      const queryParams = new URLSearchParams(
        Object.entries(paramsObj).reduce((acc, [key, value]) => {
          acc[key] = value != null ? String(value) : "";
          return acc;
        }, {} as Record<string, string>)
      );

      try {
        const res = await getContainerData(queryParams.toString());
        // Lưu container data vào state
        if (res.data && Array.isArray(res.data)) {
          setContainerAssignData(res.data);
        } else {
          setContainerAssignData([]);
        }
      } catch (error) {
        console.error("Error fetching container data:", error);
        showError(t("errorFetchingContainerData"));
        setContainerAssignData([]);
      } finally {
        setIsLoadingContainerData(false);
      }
    };

    // Use useCallback for event handlers to prevent recreation
    const handleRowJobClicked = useCallback(
      (params: any) => {
        if (
          typeof params.node.rowIndex === "number" &&
          typeof onSelectJob === "function"
        ) {
          const realIndex = jobList?.findIndex(
            (j) => j === jobList[params.node.rowIndex]
          );

          // Lưu job được chọn vào state - Updated to safely use prop
          if (
            realIndex !== -1 &&
            jobList &&
            jobList[realIndex] &&
            setSelectedJob
          ) {
            setSelectedJob(jobList[realIndex]);
          }

          onSelectJob(realIndex);
        }
      },
      [onSelectJob, jobList, setSelectedJob]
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

        // Kiểm tra nếu có container được chọn có viTriBai
        const containersWithPosition = selectedRows.filter(
          (container: any) =>
            container.viTriBai && container.viTriBai.trim() !== ""
        );

        if (containersWithPosition.length > 0) {
          // Hiển thị modal xác nhận cho container đầu tiên có vị trí
          const containerWithPos = containersWithPosition[0];
          const cntrNo = containerWithPos.cntrNo || "";
          const viTriBai = containerWithPos.viTriBai || "";

          Modal.confirm({
            title: t("containerAlreadyPlanned"),
            content: `Container ${cntrNo} đã được lập kế hoạch tại vị trí: ${viTriBai}. Bạn có muốn xem chi tiết không?`,
            okText: "OK",
            cancelText: t("cancel"),
            onOk: () => {
              // Parse viTriBai để lấy block và bay (format thường là "BLOCK-BAY-ROW-TIER" hoặc tương tự)
              const parts = viTriBai.split("-");
              const block = parts[0] || viTriBai.substring(0, 3);
              const bay = parts[1] || "01"; // Default bay nếu không parse được
              console.log(
                `🧭 JobTable Navigation - viTriBai: ${viTriBai}, parsed parts:`,
                parts,
                `-> block: ${block}, bay: ${bay}`
              );

              if (onNavigateToContainer) {
                onNavigateToContainer(cntrNo, block, bay);
              }
            },
            onCancel: () => {
              // Bỏ chọn container
              gridApi.deselectAll();
            },
          });

          return; // Không gọi onSelectContainer nếu có container đã có vị trí
        }

        // Chỉ gọi onSelectContainer nếu không có container nào có vị trí
        onSelectContainer(selectedRows.length > 0 ? selectedRows : []);
      }
    }, [onSelectContainer, onNavigateToContainer, t]);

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

    // Set selectedJob mặc định là phần tử đầu tiên khi jobList thay đổi
    useEffect(() => {
      if (jobList && jobList.length > 0 && !selectedJob && setSelectedJob) {
        setSelectedJob(jobList[0]);
      }
    }, [jobList, selectedJob, setSelectedJob]);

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
            }}
            onDoubleClick={isMinimized ? handleRestore : undefined}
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
                          onClick={() => {
                            setIsBottomSectionVisible(true);
                            if (selectedJob) {
                              fetchContainerAssignPos(selectedJob);
                            }
                          }}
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
                            <Spin
                              spinning={isLoadingContainerData}
                              tip={t("loadingContainerData")}
                            >
                              <AgGridComponent
                                key={`container-grid-${gridKey}`}
                                rowData={containerAssignData || []}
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
                            </Spin>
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
  })
);

export default JobTable;
