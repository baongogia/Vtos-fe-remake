/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Button, Row, Col, Space } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { MdGridView } from "react-icons/md";
import { BiSolidTrash } from "react-icons/bi";
import { FaRegSave } from "react-icons/fa";

// Định nghĩa interface MscStatusManagement
export interface MscStatusManagement {
  ChangeID: number; // ID
  containerNumber: string; // Số Container
  operator: string; // Hãng khai thác
  size: string; // Kích cỡ
  isoSize: string; // Kích cỡ ISO
  feType: string; // F/E (Full/Empty)
  inspectionStatus: string; // Tình trạng giám định
  inspectionTime: Date; // Thời gian giám định
  notes?: string; // Ghi chú (optional)
  postRepairStatus?: string; // Tình trạng sau sửa chữa (optional)
  postRepairCompletionTime?: Date; // Thời gian hoàn tất sửa chữa (optional)
  postRepairNotes?: string; // Ghi chú sau sửa chữa (optional)
  inYardDate: Date; // Ngày vào bãi
  outYardDate?: Date; // Ngày ra bãi (optional)
}

const MscStatusManagement: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<MscStatusManagement[]>([]); // Track các dòng đã được chỉnh sửa
  const [checkedAll, setCheckedAll] = useState(false);
  const [checked20, setChecked20] = useState(false);
  const [checked40, setChecked40] = useState(false);
  const [checked45, setChecked45] = useState(false);
  const [postRepairChecked, setPostRepairChecked] = useState(false);
  const [isSearchModalVisible, setIsSearchModalVisible] = useState(false);
  const [rowCount, setRowCount] = useState(0);

  const handleAllChange = () => {
    const newValue = !checkedAll;
    setCheckedAll(newValue);
    setChecked20(newValue);
    setChecked40(newValue);
    setChecked45(newValue);
  };

  const handleIndividualChange = (size: "20" | "40" | "45") => {
    if (size === "20") setChecked20((prev) => !prev);
    if (size === "40") setChecked40((prev) => !prev);
    if (size === "45") setChecked45((prev) => !prev);
    setCheckedAll(checked20 && checked40 && checked45);
  };
  const handlePostRepairChange = () => {
    setPostRepairChecked(!postRepairChecked); // Toggle postRepair checkbox
  };
  const handleSearchClick = () => {
    setIsSearchModalVisible(true);
  };
  const handleSearchModalCancel = () => {
    setIsSearchModalVisible(false);
  };

  const [rowData, setRowData] = useState<MscStatusManagement[]>([
    {
      ChangeID: 1,
      containerNumber: "C001",
      operator: "Operator A",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Full",
      inspectionStatus: "Passed",
      inspectionTime: new Date("2024-10-01T10:00:00"),
      notes: "Initial inspection complete",
      postRepairStatus: "Completed",
      postRepairCompletionTime: new Date("2024-10-05T15:00:00"),
      postRepairNotes: "Minor repairs completed",
      inYardDate: new Date("2024-10-01T08:00:00"),
      outYardDate: new Date("2024-10-10T08:00:00"),
    },
    {
      ChangeID: 2,
      containerNumber: "C002",
      operator: "Operator B",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Empty",
      inspectionStatus: "Pending",
      inspectionTime: new Date("2024-10-02T11:00:00"),
      inYardDate: new Date("2024-10-02T09:00:00"),
    },
    {
      ChangeID: 3,
      containerNumber: "C003",
      operator: "Operator C",
      size: "45ft",
      isoSize: "ISO45",
      feType: "Full",
      inspectionStatus: "Passed",
      inspectionTime: new Date("2024-10-03T13:30:00"),
      notes: "Inspection was thorough",
      postRepairStatus: "In Progress",
      inYardDate: new Date("2024-10-03T07:30:00"),
    },
    {
      ChangeID: 4,
      containerNumber: "C004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      inspectionStatus: "Failed",
      inspectionTime: new Date("2024-10-04T12:45:00"),
      notes: "Requires repair",
      inYardDate: new Date("2024-10-04T10:15:00"),
    },
    {
      ChangeID: 5,
      containerNumber: "C005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Full",
      inspectionStatus: "Passed",
      inspectionTime: new Date("2024-10-05T14:20:00"),
      postRepairStatus: "Completed",
      postRepairCompletionTime: new Date("2024-10-06T16:00:00"),
      postRepairNotes: "Paint touch-up",
      inYardDate: new Date("2024-10-05T08:45:00"),
      outYardDate: new Date("2024-10-12T08:00:00"),
    },
    {
      ChangeID: 6,
      containerNumber: "C006",
      operator: "Operator F",
      size: "45ft",
      isoSize: "ISO45",
      feType: "Empty",
      inspectionStatus: "In Progress",
      inspectionTime: new Date("2024-10-06T09:00:00"),
      inYardDate: new Date("2024-10-06T07:00:00"),
    },
    {
      ChangeID: 7,
      containerNumber: "C007",
      operator: "Operator G",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Full",
      inspectionStatus: "Passed",
      inspectionTime: new Date("2024-10-07T13:00:00"),
      notes: "All clear",
      postRepairStatus: "Scheduled",
      inYardDate: new Date("2024-10-07T11:00:00"),
    },
    {
      ChangeID: 8,
      containerNumber: "C008",
      operator: "Operator H",
      size: "40ft",
      isoSize: "ISO40",
      feType: "Empty",
      inspectionStatus: "Failed",
      inspectionTime: new Date("2024-10-08T10:45:00"),
      notes: "Damaged door",
      inYardDate: new Date("2024-10-08T08:30:00"),
    },
    {
      ChangeID: 9,
      containerNumber: "C009",
      operator: "Operator I",
      size: "45ft",
      isoSize: "ISO45",
      feType: "Full",
      inspectionStatus: "Passed",
      inspectionTime: new Date("2024-10-09T09:30:00"),
      postRepairStatus: "Completed",

      postRepairNotes: "Seal replaced",
      inYardDate: new Date("2024-10-09T07:30:00"),
    },
    {
      ChangeID: 10,
      containerNumber: "C010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO20",
      feType: "Empty",
      inspectionStatus: "Pending",
      inspectionTime: new Date("2024-10-10T14:15:00"),
      inYardDate: new Date("2024-10-10T08:00:00"),
      outYardDate: new Date("2024-10-15T10:30:00"),
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("MscStatusManagement");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      {
        field: "inspectionStatus",
        headerName: t("inspectionStatus"),
        editable: true,
      },
      {
        field: "inspectionTime",
        headerName: t("inspectionTime"),
        editable: true,
      },
      { field: "notes", headerName: t("notes"), editable: true },
      {
        field: "postRepairStatus",
        headerName: t("postRepairStatus"),
        editable: true,
      },
      {
        field: "postRepairCompletionTime",
        headerName: t("postRepairCompletionTime"),
        editable: true,
      },
      {
        field: "postRepairNotes",
        headerName: t("postRepairNotes"),
        editable: true,
      },
      { field: "inYardDate", headerName: t("inYardDate"), editable: true },
      { field: "outYardDate", headerName: t("outYardDate"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.containerNumber === event.data.containerNumber
      );
      if (existingRow) {
        return prev.map((row) =>
          row.containerNumber === event.data.containerNumber
            ? { ...event.data }
            : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("datasave"));
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: MscStatusManagement[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          containerNumber: "",
          operator: "",
          size: "",
          isoSize: "",
          feType: "",
          inspectionStatus: "",
          inspectionTime: new Date(),
          notes: "",
          postRepairStatus: "",
          postRepairCompletionTime: new Date(),
          postRepairNotes: "",
          inYardDate: new Date(),
          outYardDate: new Date(),
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ${t("addrow")}`);
    } else {
      message.error(t("plsvalid"));
    }
  }, [newRowsCount, rowData, t]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(t("selectrowdel"));
    } else {
      message.warning(t("norowdel"));
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Add Modal */}
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      {/* Filter modal */}
      <Modal
        // title={t("contfilter")}
        visible={isSearchModalVisible}
        onCancel={handleSearchModalCancel}
        footer={null}
      >
        <div
          style={{
            textAlign: "center",
            fontSize: "30px",
            fontWeight: "500",
            color: "#128DBA",
          }}
          className=""
        >
          {t("contfilter")}
          <div
            style={{
              display: "flex",
              gap: "20px",
              alignItems: "center",
            }}
          >
            <div
              style={{
                height: "256px",
                overflow: "hidden",
              }}
              className=""
            >
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={4.5}
                columnFlex={0}
              />
            </div>

            <div style={{ marginLeft: "16px" }}>
              <div>
                <label style={{ marginRight: "10px", fontSize: "16px" }}>
                  Thêm dòng
                </label>
                <InputNumber
                  min={0}
                  value={rowCount}
                  onChange={(value) => setRowCount(value || 0)}
                />
              </div>

              <Button
                type="primary"
                danger
                style={{
                  width: "100%",
                }}
              >
                {t("delete")}
              </Button>

              <Space style={{ display: "flex", gap: "25px" }}>
                <Button
                  icon={<FaRegSave />}
                  style={{
                    backgroundColor: "#B9E7F8",
                    color: "white",
                    border: "1px solid #d3eafd",
                    fontWeight: "bold",
                    flex: 1,
                  }}
                >
                  {t("save")}
                </Button>
                <Button
                  icon={<BiSolidTrash />}
                  type="primary"
                  danger
                  style={{ flex: 1 }}
                >
                  {t("cancel")}
                </Button>
              </Space>
            </div>
          </div>
        </div>
      </Modal>
      {/* Content */}
      <LayoutContent
        layoutType={3}
        content1={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            className=""
          >
            <Row gutter={12} align="middle">
              <Col className="gutter-row" span={5}>
                <CdatePicker
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("fromday")}`}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <CdatePicker
                  style={{ width: "100%", height: "36px" }}
                  placeholder={t("today")}
                />
              </Col>

              <Col className="gutter-row" span={7}>
                <CcheckBox
                  checked={postRepairChecked}
                  onChange={handlePostRepairChange}
                >
                  {t("postRepairCompletionTime")}
                </CcheckBox>
              </Col>

              <Col className="gutter-row" span={6}>
                <div className="">{t("size")}</div>
                <Row gutter={12} align="middle">
                  <Col className="gutter-row" span={6}>
                    <CcheckBox checked={checkedAll} onChange={handleAllChange}>
                      {t("all")}
                    </CcheckBox>
                  </Col>
                  <Col className="gutter-row" span={6}>
                    <CcheckBox
                      checked={checked20}
                      onChange={() => handleIndividualChange("20")}
                    >
                      {"20'"}
                    </CcheckBox>
                  </Col>
                  <Col className="gutter-row" span={6}>
                    <CcheckBox
                      checked={checked40}
                      onChange={() => handleIndividualChange("40")}
                    >
                      {"40'"}
                    </CcheckBox>
                  </Col>
                  <Col className="gutter-row" span={6}>
                    <CcheckBox
                      checked={checked45}
                      onChange={() => handleIndividualChange("45")}
                    >
                      {"45'"}
                    </CcheckBox>
                  </Col>
                </Row>
              </Col>
            </Row>

            <Row gutter={12} align="middle">
              <Col className="gutter-row" span={5}>
                <CInputLabel label={t("contnumber")} />
              </Col>
              <Col className="gutter-row" span={5}>
                <CInputLabel label={t("contstatus")} />
              </Col>
              <Col className="gutter-row" span={7}>
                <CInputLabel label={t("operator")} />
              </Col>

              <Col className="gutter-row" span={3}>
                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "#5DC9EF",
                    color: "white",
                  }}
                  onClick={handleSearchClick}
                >
                  <MdGridView size={20} /> {t("searchcont")}
                </Button>
              </Col>

              <Col className="gutter-row" span={1}>
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    textAlign: "center",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default MscStatusManagement;
