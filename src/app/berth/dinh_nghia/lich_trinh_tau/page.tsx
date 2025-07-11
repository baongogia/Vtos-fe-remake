/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CSelectLaneCode from "@/components/basicUI/CapiSelect/cSelectLaneCode";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import useDebounce from "@/hooks/useDebounce";
import {
  addLaneShipSchedule,
  addNewShipSchedule,
  deleteLane,
  getFpodByLane,
  getLaneDtl,
  getOpr,
  updateLaneSchedule,
} from "@/services/berth/api";
import { getTerminal } from "@/services/ca/api";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Modal, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { BiTrash } from "react-icons/bi";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { GrNext } from "react-icons/gr";
// import { IoMdSave } from "react-icons/io";
import "./vessel.scss";
import VesselBlock from "./VesselBlock";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
interface Opr {
  unitKey?: string;
  select: boolean;
  cusCD: string;
  cusName: string;
}
interface VesselBlock {
  id?: string;
  laneCD?: string;
  portSeq: number;
  portCD: string;
  shortP: string;
  backColor: string;
  foreColor: string;
}
function TrainSchedule() {
  // Data
  // let newAdd: string | null | undefined;
  const [newAdd, setNewAdd] = useState<string | null | undefined>(null);
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("TrainSchedule");
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [oprData, setOprData] = useState<Opr[]>([]);
  // const [rowSelected, setRowSelected] = useState<number>(0);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [laneCD, setLaneCD] = useState<string>("");
  const [laneId, setLaneId] = useState<string>("");
  // Dữ liệu cho các VesselBlock
  const [vesselData, setVesselData] = useState<VesselBlock[]>([]);
  const [updatedBlocks, setUpdatedBlocks] = useState<VesselBlock[]>([]);
  const [addedBlocks, setAddedBlocks] = useState<VesselBlock[]>([]);
  // Thêm states mới để quản lý ports
  const [availablePorts, setAvailablePorts] = useState<string[]>([]);
  // Thêm state để lưu trữ danh sách ports gốc và từ khóa tìm kiếm
  const [originalPorts, setOriginalPorts] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [refetchLaneTrigger, setRefetchLaneTrigger] = useState(0);

  const [selectedPorts, setSelectedPorts] = useState<string[]>([]);
  const [selectedAvailablePorts, setSelectedAvailablePorts] = useState<
    string[]
  >([]);
  const [selectedChosenPorts, setSelectedChosenPorts] = useState<string[]>([]);
  // Thêm 2 state mới
  const [addedOpr, setAddedOpr] = useState<
    { select: string; laneCD: string; cusCD: string }[]
  >([]);
  const [updatedOpr, setUpdatedOpr] = useState<
    { select: string; laneCD: string; cusCD: string }[]
  >([]);
  // Thêm state mới để lưu trữ dữ liệu gốc
  const [originalOprData, setOriginalOprData] = useState<Opr[]>([]);

  // Add new states for FPOD tracking
  const [originalFpodData, setOriginalFpodData] = useState<string[]>([]);
  const [addedFpod, setAddedFpod] = useState<string[]>([]);
  const [updatedFpod, setUpdatedFpod] = useState<string[]>([]);

  // Add new state for tracking service name changes
  const [serviceName, setServiceName] = useState<string>("");
  const [serviceNameTmp, setServiceNameTmp] = useState<string>("");
  // Lấy laneCD
  const debouncedValue = useDebounce(laneCD, 500);
  // lấy dữ liệu từ laneCD

  const fetchLaneDetails = async (serviceCode?: string) => {
    try {
      const laneResponse = await getLaneDtl(serviceCode);
      //kiểm tra xem laneResponse có dữ liệu hay không nếu không có thì trả về null
      setNewAdd(laneResponse.data.data.laneName);

      const oprResponse = await getOpr(serviceCode);
      const fpodResponse = await getFpodByLane(serviceCode);
      if (laneResponse?.data?.data && oprResponse?.data?.data) {
        // Tạo deep copy của dữ liệu gốc
        const originalData = JSON.parse(JSON.stringify(oprResponse.data.data));
        setOriginalOprData(originalData);
        setAddedBlocks([]);
        setUpdatedBlocks([]);
        setAddedOpr([]);
        setUpdatedOpr([]);
        setAddedFpod([]);
        setUpdatedFpod([]);
        setVesselData(laneResponse.data.data.rotation);
        setOprData(oprResponse.data.data);
        setSelectedPorts(fpodResponse?.data || []);
        setServiceName(laneResponse.data.data.laneName || "");
        setServiceNameTmp(laneResponse.data.data.laneName || "");
      }
      if (fpodResponse?.data) {
        // Store original FPOD data
        const originalFpod = [...fpodResponse.data];
        setOriginalFpodData(originalFpod);
        setSelectedPorts(originalFpod);

        // Reset tracking arrays when loading new data
        setAddedFpod([]);
        setUpdatedFpod([]);
      }
    } catch (error) {
      console.error("Error fetching lane details:", error);
    }
  };
  useEffect(() => {
    fetchLaneDetails(debouncedValue);
  }, [debouncedValue]);

  const handleClear = () => {
    setLaneCD("");
    setLaneId("");
    setServiceName("");
    setServiceNameTmp("");
    fetchLaneDetails("");
  };
  const fetchData = async () => {
    try {
      const res = await getOpr();
      const resTerminal = await getTerminal();
      setOprData(res?.data.data);

      // Convert port data format
      const formattedPorts = resTerminal?.data.data.map(
        (port: any) =>
          `${port.nationCode} : ${port.terminalCode} : ${port.terminalVi}`
      );
      setOriginalPorts(formattedPorts); // Lưu danh sách gốc
      setAvailablePorts(formattedPorts);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  // Hàm xử lý tìm kiếm
  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (!value.trim()) {
      setAvailablePorts(originalPorts);
      return;
    }

    const filtered = originalPorts.filter((port) =>
      port.toLowerCase().includes(value.toLowerCase())
    );
    setAvailablePorts(filtered);
  };

  useEffect(() => {
    fetchData();
  }, []);
  // const onSelectionChanged = useCallback(() => {
  //   const selectedNodes = gridRef.current?.api.getSelectedNodes();
  //   setRowSelected(selectedNodes ? selectedNodes.length : 0);
  // }, []);
  // Table data
  const columnDefs = [
    {
      headerName: "Chọn",
      field: "select",
      sortable: true,

      filter: true,
    },
    {
      headerName: "Code",
      field: "cusCD",
      sortable: true,
      filter: true,
      editable: false,
    },
    {
      headerName: "Name",
      field: "cusName",
      sortable: true,
      filter: true,
      editable: false,
    },
  ];

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { data, newValue } = event;

      const newItem = {
        select: newValue,
        laneCD: laneCD,
        cusCD: data.cusCD,
      };
      // Tìm item trong dữ liệu ban đầu từ API
      const originalItem = originalOprData.find(
        (item) => item.cusCD === data.cusCD
      );
      if (originalItem) {
        if (originalItem.select === false && newValue === true) {
          // Nếu ban đầu là false và chuyển thành true -> thêm vào addedOpr
          setAddedOpr((prev) => {
            // Xóa khỏi updatedOpr nếu tồn tại
            setUpdatedOpr((updatedItems) =>
              updatedItems.filter(
                (item) => !(item.cusCD === data.cusCD && item.laneCD === laneCD)
              )
            );

            // Kiểm tra xem item đã tồn tại trong addedOpr chưa
            const existingIndex = prev.findIndex(
              (item) => item.cusCD === data.cusCD && item.laneCD === laneCD
            );
            if (existingIndex >= 0) return prev;

            // Cập nhật oprData
            setOprData((prevOprData) =>
              prevOprData.map((item) =>
                item.cusCD === data.cusCD ? { ...item, select: newValue } : item
              )
            );

            return [...prev, newItem];
          });
        } else if (originalItem.select === true && newValue === false) {
          // Nếu ban đầu là true và chuyển thành false -> thêm vào updatedOpr
          setUpdatedOpr((prev) => {
            // Xóa khỏi addedOpr nếu tồn tại
            setAddedOpr((addedItems) =>
              addedItems.filter(
                (item) => !(item.cusCD === data.cusCD && item.laneCD === laneCD)
              )
            );

            // Kiểm tra xem item đã tồn tại trong updatedOpr chưa
            const existingIndex = prev.findIndex(
              (item) => item.cusCD === data.cusCD && item.laneCD === laneCD
            );
            if (existingIndex >= 0) return prev;

            // Cập nhật oprData
            setOprData((prevOprData) =>
              prevOprData.map((item) =>
                item.cusCD === data.cusCD ? { ...item, select: newValue } : item
              )
            );

            return [...prev, newItem];
          });
        }
      }
    },
    [laneCD, originalOprData]
  );

  // interface UpdatedBlock {
  //   portCD?: string;
  //   shortP?: string;
  //   backColor?: string;
  // }

  const updateBlock = useCallback(
    (portSeq: number, updatedBlock: Partial<VesselBlock>) => {
      setVesselData((prevData) => {
        // Tìm block hiện tại trong vesselData
        const existingIndex = prevData.findIndex(
          (block) => block.portSeq === portSeq && block.laneCD === laneCD
        );
        console.log(updatedBlock);
        console.log(existingIndex);

        if (existingIndex !== -1) {
          const existingBlock = prevData[existingIndex];
          console.log(existingBlock);

          if (existingBlock.id) {
            // Block có ID -> Cập nhật updatedBlocks
            setUpdatedBlocks((prevUpdated) => {
              const isAlreadyUpdated = prevUpdated.some(
                (block) => block.id === existingBlock.id
              );

              if (!isAlreadyUpdated) {
                return [...prevUpdated, { ...existingBlock, ...updatedBlock }];
              }

              return prevUpdated.map((block) =>
                block.id === existingBlock.id
                  ? { ...block, ...updatedBlock }
                  : block
              );
            });
          } else {
            // Nếu block không có ID, xử lý addedBlocks
            // Nếu block không có `id`, xử lý trong `addedBlocks`
            setAddedBlocks((prevAdded) => {
              const addedIndex = prevAdded.findIndex(
                (block) =>
                  block.portSeq === portSeq &&
                  block.laneCD === existingBlock.laneCD
              );
              console.log(addedIndex);

              if (addedIndex !== -1) {
                // Cập nhật block trong `addedBlocks`
                return prevAdded.map((block, index) =>
                  index === addedIndex ? { ...block, ...updatedBlock } : block
                );
              }
              console.log(existingBlock);

              // Nếu chưa có trong `addedBlocks`, thêm block mới
              return [...prevAdded, { ...existingBlock, ...updatedBlock }];
            });
          }

          // Cập nhật dữ liệu trong vesselData
          return prevData.map((block, index) =>
            index === existingIndex ? { ...block, ...updatedBlock } : block
          );
        }

        // Nếu block chưa tồn tại trong vesselData, thêm mới
        const newBlock: VesselBlock = {
          laneCD,
          portSeq,
          portCD: updatedBlock.portCD || "",
          shortP: updatedBlock.shortP || "",
          backColor: updatedBlock.backColor || "#FFFFFF",
          foreColor: updatedBlock.foreColor || "#000000",
        };

        setAddedBlocks((prevAdded) => {
          // Kiểm tra trùng lặp trước khi thêm vào addedBlocks
          const alreadyExists = prevAdded.some(
            (block) => block.portSeq === portSeq && block.laneCD === laneCD
          );

          if (!alreadyExists) {
            return [...prevAdded, newBlock];
          }
          return prevAdded;
        });

        return [...prevData, newBlock];
      });
    },
    [laneCD]
  );

  // Function to fetch block data dynamically
  const getBlockData = useCallback(
    (portSeq: number) => {
      return (
        vesselData.find((block) => block.portSeq === portSeq) || {
          laneCD,
          portSeq,
          portCD: "",
          shortP: "",
          backColor: "#FFFFFF",
          foreColor: "#000000",
        }
      );
    },
    [vesselData, laneCD]
  );

  const handleSave = async (newAdd: string | null | undefined) => {
    // console.log("Updated OPR:", updatedOpr);
    // console.log("Added OPR:", addedOpr);
    // console.log("Updated Blocks:", updatedBlocks);
    // console.log("Added Blocks:", addedBlocks);
    // console.log("Added FPOD:", addedFpod);
    // console.log("Removed FPOD:", updatedFpod);
    // console.log("newAdd:", newAdd);
    // console.log("serviceName:", serviceName);
    // console.log("serviceNameTMP:", serviceNameTmp);

    // Prepare oprs data from addedOpr and updatedOpr
    // Validate required fields
    if (!laneCD) {
      showWarning(t("selectServiceCode"));
      return;
    }

    if (!serviceNameTmp) {
      showWarning(t("enterServiceName"));
      return;
    }
    const oprs = addedOpr.map((opr) => opr.cusCD);
    const oprsUpdate = updatedOpr.map((opr) => opr.cusCD);
    const dataAdd = {
      laneCD: laneCD,
      laneName: serviceNameTmp,
      laneDtl: addedBlocks,
      oprs: oprs,
      fpods: addedFpod,
    };
    const dataAddByLane = {
      laneCD: laneCD,
      laneDtl: addedBlocks,
      oprs: oprs,
      fpods: addedFpod,
    };
    const dataUpdate = {
      laneCD: laneCD,
      laneName: serviceNameTmp,
      laneDtl: updatedBlocks,
      oprs: oprsUpdate,
      fpods: updatedFpod,
    };

    try {
      if (newAdd === null || newAdd === undefined) {
        await addNewShipSchedule(dataAdd);
        showSuccess(mes("success.saveData"));
        setRefetchLaneTrigger((prev) => prev + 1);
      } else if (
        addedBlocks.length > 0 ||
        addedFpod.length > 0 ||
        oprs.length > 0
      ) {
        await addLaneShipSchedule(dataAddByLane);
        showSuccess(mes("success.saveData"));
      }
      if (
        updatedBlocks.length > 0 ||
        updatedFpod.length > 0 ||
        oprsUpdate.length > 0 ||
        (serviceNameTmp !== serviceName && newAdd !== null)
      ) {
        await updateLaneSchedule(laneId, dataUpdate);
        showSuccess(mes("success.saveData"));
      }
      setAddedBlocks([]);
      setUpdatedBlocks([]);
      setAddedOpr([]);
      setUpdatedOpr([]);
      setAddedFpod([]);
      setUpdatedFpod([]);
      fetchLaneDetails(laneCD);
    } catch (error: any) {
      showError(error.response.data.message);
    }
  };

  // Thêm handlers cho việc chọn và di chuyển ports
  const handleAvailablePortSelect = (port: string) => {
    if (selectedAvailablePorts.includes(port)) {
      setSelectedAvailablePorts(
        selectedAvailablePorts.filter((p) => p !== port)
      );
    } else {
      setSelectedAvailablePorts([...selectedAvailablePorts, port]);
    }
  };

  const handleSelectedPortSelect = (port: string) => {
    if (selectedChosenPorts.includes(port)) {
      setSelectedChosenPorts(selectedChosenPorts.filter((p) => p !== port));
    } else {
      setSelectedChosenPorts([...selectedChosenPorts, port]);
    }
  };

  const handleMoveDown = () => {
    if (selectedAvailablePorts.length > 0) {
      const convertedPorts = selectedAvailablePorts.map((port) => {
        const [nationCode, terminalCode] = port.split(" : ");
        return `${nationCode}${terminalCode}`.trim();
      });

      // Compare with original data and update tracking arrays
      convertedPorts.forEach((port) => {
        if (!originalFpodData.includes(port)) {
          // If port wasn't in original data, add to addedFpod
          setAddedFpod((prev) => {
            console.log("Adding port to addedFpod:", port);
            console.log("Previous addedFpod:", prev);
            if (!prev.includes(port)) {
              return [...prev, port];
            }
            return prev;
          });
        }
      });

      setSelectedPorts((prev) => [...prev, ...convertedPorts]);
      setSelectedAvailablePorts([]);
    }
  };

  const handleMoveUp = () => {
    if (selectedChosenPorts.length > 0) {
      selectedChosenPorts.forEach((port) => {
        if (originalFpodData.includes(port)) {
          // If removing a port that was in original data, track in updatedFpod
          setUpdatedFpod((prev) => {
            if (!prev.includes(port)) {
              return [...prev, port];
            }
            return prev;
          });
        } else {
          // If removing a newly added port, remove from addedFpod
          setAddedFpod((prev) => prev.filter((p) => p !== port));
        }
      });

      setSelectedPorts((prev) =>
        prev.filter((port) => !selectedChosenPorts.includes(port))
      );
      setSelectedChosenPorts([]);
    }
  };

  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  // Handle event
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Opr[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          unitKey: `${Date.now()}_${i}`,
          select: false,
          cusCD: "",
          cusName: "",
        });
      }
      setOprData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      showError(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  const deleteRow = useCallback(async () => {
    if (!laneId) {
      showWarning(t("selectServiceCode"));
      return;
    }
    try {
      await deleteLane(laneId);
      setRefetchLaneTrigger((prev) => prev + 1);
      setLaneCD(""); // Đặt giá trị của CSelectLaneCode về rỗng
      setLaneId(""); // Đặt ID liên quan về rỗng
      setServiceName(""); // Đặt Service Name về rỗng
      setServiceNameTmp(""); // Đặt Service Name tạm về rỗng
      fetchLaneDetails(""); // Reset các dữ liệu liên quan
      showSuccess(mes("success.dataDeleted"));
    } catch (error: any) {
      console.log(error);
      showError(mes("error.deletingDatas", { error: error }));
    }
  }, [laneId, mes]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Add handler for service name changes
  const handleServiceNameChange = (value: string) => {
    setServiceNameTmp(value);
  };

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <>
      {/* Modal */}
      <Modal
        title={t("title")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
        <input
          type="number"
          id="newRowsCountt"
          value={newRowsCount}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onChange={(e: any) => {
            setNewRowsCount(e.target.value);
          }}
          onBlur={(e) => {
            const value = Number(e.target.value);
            setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
          }}
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      {/* Content */}
      <LayoutContent
        layoutType={11}
        content1={
          <div className="form-container">
            <Row
              gutter={[12, 12]}
              className="form-row"
              style={{ width: "100%" }}
            >
              <Col style={{ width: "50%" }}>
                <CSelectLaneCode
                  style={{ width: "100%", height: 36 }}
                  label="Service Code"
                  value={laneCD}
                  onChange={(val) => {
                    setLaneCD(val); // Update the raw value
                  }}
                  onSelectLane={(lane) => setLaneId(lane?.id)}
                  refetchTrigger={refetchLaneTrigger}
                />
              </Col>

              <Col style={{ width: "50%" }}>
                <CInputLabel
                  label="Service Name"
                  value={serviceName}
                  onChange={(e) => handleServiceNameChange(e.target.value)}
                />
              </Col>

              <Col
                style={{
                  display: "flex",
                  gap: 12,
                  width: "100%",
                  justifyContent: "flex-end",
                }}
                // span={6}
                className="button-group"
              >
                <Button
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: 16,
                    width: "max-content",
                    height: 36,
                    color: "white",
                    backgroundColor: "#D83232",
                  }}
                  className="clear-btn"
                  onClick={handleClear}
                >
                  <BiTrash size={20} />
                  CLear
                </Button>
                <ActionButtons
                  style={{ marginBottom: "0px !important" }}
                  hideAdd
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={() => handleSave(newAdd)}
                  rowSelected={t("thisLane")}
                />
              </Col>
            </Row>
          </div>
        }
        content2={
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Vessel schedule */}
            <div style={{ height: 400, position: "relative" }}>
              {/* Top */}
              <Row>
                {[1, 2, 3, 4, 5, 6].map((portSeq) => (
                  <Col key={portSeq} span={4}>
                    <VesselBlock
                      {...getBlockData(portSeq)}
                      laneCD={getBlockData(portSeq).laneCD || ""}
                      onUpdate={updateBlock}
                    />
                  </Col>
                ))}
              </Row>

              {/* Right */}
              <Col
                style={{
                  float: "right",
                  display: "flex",
                  flexDirection: "column",
                  height: "65%",
                  width: "16.7%",
                  position: "absolute",
                  right: 0,
                  top: 70,
                  justifyContent: "space-between",
                }}
              >
                {[7, 8, 9, 10].map((portSeq) => (
                  <div key={portSeq} style={{ marginBottom: "10px" }}>
                    <VesselBlock
                      {...getBlockData(portSeq)}
                      laneCD={getBlockData(portSeq).laneCD || ""}
                      onUpdate={updateBlock}
                    />
                  </div>
                ))}
              </Col>

              {/* Bottom */}
              <Row
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "flex-end",
                  position: "absolute",
                  width: "100%",
                  bottom: 4,
                }}
              >
                {[11, 12, 13, 14, 15].map((portSeq) => (
                  <Col key={portSeq} span={4}>
                    <VesselBlock
                      {...getBlockData(portSeq)}
                      laneCD={getBlockData(portSeq).laneCD || ""}
                      onUpdate={updateBlock}
                    />
                  </Col>
                ))}
              </Row>

              {/* Left */}
              <Col
                style={{
                  float: "right",
                  display: "flex",
                  flexDirection: "column",
                  height: "10%",
                  width: "16.7%",
                  position: "absolute",
                  left: 0,
                  bottom: 245,
                  gap: 10,
                  justifyContent: "space-between",
                }}
              >
                {[16, 17, 18, 19, 20].map((portSeq) => (
                  <div key={portSeq} style={{ marginBottom: "10px" }}>
                    <VesselBlock
                      {...getBlockData(portSeq)}
                      laneCD={getBlockData(portSeq).laneCD || ""}
                      onUpdate={updateBlock}
                    />
                  </div>
                ))}
              </Col>

              {/* VESSEL */}
              <div
                style={{
                  width: "55%",
                  height: 210,
                  position: "absolute",
                  top: "25%",
                  left: "22.5%",
                  border: "1px dashed black",
                }}
                className=""
              >
                <div style={{ zIndex: 1 }} className="container">
                  <div className="ship">
                    <svg
                      width="145"
                      height="47"
                      viewBox="0 0 145 47"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      xmlnsXlink="http://www.w3.org/1999/xlink"
                    >
                      <rect
                        x="0.046875"
                        width="144.254"
                        height="47"
                        fill="url(#pattern0_1465_59929)"
                      />
                      <defs>
                        <pattern
                          id="pattern0_1465_59929"
                          patternContentUnits="objectBoundingBox"
                          width="1"
                          height="1"
                        >
                          <use
                            xlinkHref="#image0_1465_59929"
                            transform="matrix(0.012987 0 0 0.0398602 0 -0.0381123)"
                          />
                        </pattern>
                        <image
                          id="image0_1465_59929"
                          width="77"
                          height="27"
                          xlinkHref="data:image/png;base64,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"
                        />
                      </defs>
                    </svg>
                  </div>
                  {/* Border */}
                  <div className="hide-border"></div>
                  <div className="arrow-top">
                    <GrNext />
                    <GrNext />
                  </div>
                  <div className="arrow-top-2">
                    <GrNext />
                    <GrNext />
                  </div>
                  <div className="arrow-bottom">
                    <GrNext />
                    <GrNext />
                  </div>
                </div>
              </div>
            </div>
            {/* Table */}
            <>
              <div
                style={{ display: "flex", justifyContent: "space-between" }}
              ></div>
              <AgGridComponent
                rowData={oprData}
                columnDefs={columnDefs}
                maxRowsVisible={9}
                columnFlex={1}
                gridRef={gridRef}
                onCellValueChanged={onCellValueChanged} // Truyền hàm đã định nghĩa // Truyền laneCD vào hàm
                showSearch={true}
                inputSearchProps={{
                  id: "filter-text-box",
                  placeholder: "Tìm kiếm...",
                  onInput: onFilterTextBoxChanged,
                }}
                // onSelectionChanged={onSelectionChanged}
              />
            </>
          </div>
        }
        content3={
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <CInputLabel
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ width: "100%", height: 36 }}
              label="Cảng đích"
            />
            <div
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "10px",
                height: 400,
                overflowY: "scroll",
                fontFamily: "Arial, sans-serif",
                lineHeight: "1.8",
              }}
            >
              {availablePorts.map((port, index) => (
                <div
                  key={index}
                  style={{
                    whiteSpace: "nowrap",
                    padding: "4px",
                    cursor: "pointer",
                    backgroundColor: selectedAvailablePorts.includes(port)
                      ? "#e6f7ff"
                      : "transparent",
                  }}
                  onClick={() => handleAvailablePortSelect(port)}
                >
                  {port}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "center",
              }}
            >
              <Button
                type="primary"
                icon={<FaChevronDown size={20} />}
                onClick={handleMoveDown}
                style={{
                  width: "60px",
                  height: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
              <Button
                type="primary"
                icon={<FaChevronUp size={20} />}
                onClick={handleMoveUp}
                style={{
                  width: "60px",
                  height: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
            </div>

            <div
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "10px",
                height: 500,
                overflowY: "scroll",
                fontFamily: "Arial, sans-serif",
                lineHeight: "1.8",
              }}
            >
              {selectedPorts.map((port, index) => (
                <div
                  key={index}
                  style={{
                    whiteSpace: "nowrap",
                    padding: "4px",
                    cursor: "pointer",
                    backgroundColor: selectedChosenPorts.includes(port)
                      ? "#e6f7ff"
                      : "transparent",
                  }}
                  onClick={() => handleSelectedPortSelect(port)}
                >
                  {port}
                </div>
              ))}
            </div>
          </div>
        }
      />
    </>
  );
}

export default TrainSchedule;
