/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Card, Typography, Form, Modal, Checkbox } from "antd";
import { FolderOpenOutlined, MessageOutlined, EditOutlined } from "@ant-design/icons";
import { useMemo, useRef, useState, useEffect } from "react";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { showSuccess } from "@/hooks/useNotification";
import { useTranslations } from "next-intl";
import InputPayer from "@/components/choosePayer";
import { PayerData } from "@/model/billing/payerData";


export interface FeeData {
  id: string;
  checkbox?: boolean;
  feeTicketNo: string;
  orderNo: string;
  feeCode: string;
  feeName: string;
  unit: string;
  jobType: string;
  transportType: string;
  cargoType: string;
  isoSize: string;
  emptyFull: string;
  domesticForeign: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  discountPrice: number;
  priceAfterDiscount: number;
  amount: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  notes?: string;
}

export interface ContainerData {
  id: string;
  containerNo: string;
}

export interface ContainerData {
  id: string;
  containerNo: string;
}

interface FeeCalculationProps {
  onPaymentTypeChange?: (paymentType: string) => void;
}

export default function FeeCalculation({
  onPaymentTypeChange
}: FeeCalculationProps) {
  const gridRef = useRef<AgGridReact>(null);
  const containerGridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [showFeeGrid, setShowFeeGrid] = useState(true);
  const [selectedPayer, setSelectedPayer] = useState<PayerData | null>({
    cusCD: "1234567890",
    cusName: "Nguyen Van A",
    address: "123 Nguyen Van Linh, Q9, TP.HCM",
    vatCode: "1234567890",
    paymentType: "THU_NGAY",
  });
  const [isContainerModalVisible, setIsContainerModalVisible] = useState(false);
  const [selectedFeeId, setSelectedFeeId] = useState<string>("");
  const [feeData, setFeeData] = useState<FeeData[]>([
    {
      id: "1",
      checkbox: false,
      feeTicketNo: "",
      orderNo: "",
      feeCode: "18ICDTT",
      feeName: "Cước hạ hàng cont tại bãi (Lift off cont at yard)",
      unit: "BOX",
      jobType: "Lower container",
      transportType: "BAI-SALAN",
      cargoType: "GP",
      isoSize: "22G0",
      emptyFull: "F",
      domesticForeign: "*",
      quantity: 1,
      unitPrice: 365000,
      discountPercent: 0,
      discountPrice: 0,
      priceAfterDiscount: 365000,
      amount: 365000,
      taxPercent: 8,
      taxAmount: 29200,
      totalAmount: 394200,
      currency: "VND",
      notes: "",
    },
    {
      id: "2",
      checkbox: false,
      feeTicketNo: "",
      orderNo: "",
      feeCode: "18ICDTT",
      feeName: "Phí cắt seal tại bãi trung tâm (Cutting Seal at container yard)",
      unit: "BOX",
      jobType: "Lower container",
      transportType: "BAI-SALAN",
      cargoType: "*",
      isoSize: "22G0",
      emptyFull: "F",
      domesticForeign: "*",
      quantity: 0,
      unitPrice: 45000,
      discountPercent: 0,
      discountPrice: 0,
      priceAfterDiscount: 45000,
      amount: 0,
      taxPercent: 8,
      taxAmount: 0,
      totalAmount: 0,
      currency: "VND",
      notes: "",
    },
    {
      id: "3",
      checkbox: false,
      feeTicketNo: "",
      orderNo: "",
      feeCode: "18ICDTT",
      feeName: "Phí hạ bãi hun trùng",
      unit: "BOX",
      jobType: "Lower container",
      transportType: "BAI-SALAN",
      cargoType: "GP",
      isoSize: "22G0",
      emptyFull: "F",
      domesticForeign: "*",
      quantity: 0,
      unitPrice: 290000,
      discountPercent: 0,
      discountPrice: 0,
      priceAfterDiscount: 290000,
      amount: 0,
      taxPercent: 8,
      taxAmount: 0,
      totalAmount: 0,
      currency: "VND",
      notes: "",
    },
    {
      id: "4",
      checkbox: false,
      feeTicketNo: "",
      orderNo: "",
      feeCode: "18ICDTT",
      feeName: "Cước lắp thiết bị container treo - 01 lớp (Installing hanging platform into container - 01 platform)",
      unit: "BOX",
      jobType: "Lower container",
      transportType: "BAI-SALAN",
      cargoType: "*",
      isoSize: "22G0",
      emptyFull: "F",
      domesticForeign: "*",
      quantity: 0,
      unitPrice: 10000,
      discountPercent: 0,
      discountPrice: 0,
      priceAfterDiscount: 10000,
      amount: 0,
      taxPercent: 8,
      taxAmount: 0,
      totalAmount: 0,
      currency: "VND",
      notes: "",
    },
  ]);
  const [feeContainerMapping, setFeeContainerMapping] = useState<Record<string, string[]>>({});

  console.log(
    "abc",feeContainerMapping
  );
  
  const t = useTranslations("UnloadCont");

  useEffect(() => {
    const paymentMethodValue = form.getFieldValue('paymentMethod');
    if (paymentMethodValue === "TRA_SAU") {
      onPaymentTypeChange?.("THU_SAU");
    } else {
      onPaymentTypeChange?.("");
    }
  }, [form, onPaymentTypeChange]);


  // Khởi tạo feeData
  useEffect(() => {
    setFeeData((prev)=>{
      return prev.map((item)=>{
        return {
          ...item,
          checkbox: false
        }
      })
    });
  }, []);

  const handleSelectPayer = (payer: PayerData) => {
    const paymentMethodValue = payer?.paymentType === "Thu sau" ? "TRA_SAU" : "THU_NGAY";

    form.setFieldsValue({
      paymentObject: payer?.cusCD,
      paymentObjectName: payer?.cusName,
      address: payer?.address,
      paymentMethod: paymentMethodValue
    });

    setSelectedPayer(payer);
    setShowFeeGrid(true);

    if (onPaymentTypeChange) {
      onPaymentTypeChange(paymentMethodValue === "TRA_SAU" ? "THU_SAU" : "");
    }

    showSuccess("Đã chọn đối tượng thanh toán thành công!");
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "checkbox" ,
        headerName: "",
        width: 50,
        filter:false,
        pinned: "left",
        cellRendererFramework: (params: any) => (
          <Checkbox
            checked={params.value || false}
            onChange={(e) => {
              params.node.setDataValue("checkbox", e.target.checked); // Update cell value
            }}
          />
        ),
        
      },
      {
        field: "feeName",
        headerName: "Diễn giải",
        editable: true,
        cellStyle: { textDecoration: 'underline' },
        cellRenderer: (params: any) => (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

            <EditOutlined
              style={{ color: '#1890ff', cursor: 'pointer' }}
              onClick={() => handleOpenContainerModal(params.data.id)}
            />
            <span>{params.value}</span>
          </div>
        )
      },
      { field: "isoSize", headerName: "Kích cỡ ISO", editable: true },
      { field: "cargoType", headerName: "Loại hàng", editable: true },
      {
        field: "quantity",
        headerName: "Số lượng",
        editable: true,
      },
      {
        field: "unitPrice",
        headerName: "Đơn giá",
        editable: true,
      },
      {
        field: "amount",
        headerName: "Thành tiền",
        editable: false,
      },
      {
        field: "taxPercent",
        headerName: "VAT(%)",
        editable: true,
      },
      {
        field: "taxAmount",
        headerName: "Tiền thuế",
        editable: false,
      },
      {
        field: "totalAmount",
        headerName: "Tổng tiền",
        editable: false,
      },
    ],
    []
  );

  // Dữ liệu container giả
  const mockContainerData: ContainerData[] = [
    { id: "1", containerNo: "ABCD1234567" },
    { id: "2", containerNo: "EFGH7890123" },
    { id: "3", containerNo: "IJKL4567890" },
  ];

  const containerColumnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: "",
        field:"checkboxx",
        width: 90,
        checkboxSelection: true,
        headerCheckboxSelection: true,
        pinned: "left",
      },
      {
        field: "containerNo",
        headerName: "Số Container",
        width: 200,
      },
    ],
    []
  );

  // Tính tổng các giá trị
  const totalAmount = feeData.reduce((sum, item) => sum + item.amount, 0);
  const totalTax = feeData.reduce((sum, item) => sum + item.taxAmount, 0);

  const handleContainerSelection = () => {
    if (containerGridRef.current && selectedFeeId) {
      const selectedRows = containerGridRef.current.api.getSelectedRows();
      console.log('Selected containers:', selectedRows);
    }
  };

  const handleConfirmSelection = () => {
    if (containerGridRef.current && selectedFeeId) {
      const selectedRows = containerGridRef.current.api.getSelectedRows();
      const containerIds = selectedRows.map((container: ContainerData) => container.id);
      const containerCount = selectedRows.length;

      // Lấy các fee được chọn từ grid
      const selectedFees = gridRef.current?.api.getSelectedRows() || [];
      const selectedFeeIds = selectedFees.map((fee: FeeData) => fee.id);

      // Cập nhật mapping
      const updatedMapping = { ...feeContainerMapping };
      selectedFeeIds.forEach(feeId => {
        updatedMapping[feeId] = containerIds;
      });
      setFeeContainerMapping(updatedMapping);

      const updatedFeeData = feeData.map(fee => {
        if (selectedFeeIds.includes(fee.id)) {
          return {
            ...fee,
            checkbox: true,
            quantity: containerCount
          };
        }
        return fee;
      });
      setFeeData(updatedFeeData);
    }
    handleCloseModal();
  };

  // Hàm đóng modal
  const handleCloseModal = () => {
    setIsContainerModalVisible(false);
    setSelectedFeeId("");
  };

  // Hàm mở modal với container đã chọn
  const handleOpenContainerModal = (feeId: string) => {
    setSelectedFeeId(feeId);
    setIsContainerModalVisible(true);
    
    // Tìm và bật chọn checkbox cho dòng tương ứng trong fee grid
    if (gridRef.current) {
      const rowNode = gridRef.current.api.getRowNode(feeId);
      if (rowNode) {
        // Cập nhật giá trị checkbox thành true
        rowNode.setDataValue("checkbox", true);
      }
    }
    
    // Đặt timeout để đảm bảo modal đã render trước khi set selection
    setTimeout(() => {
      if (containerGridRef.current && feeContainerMapping[feeId]) {
        const containerIds = feeContainerMapping[feeId];
        containerIds.forEach(containerId => {
          const rowNode = containerGridRef.current?.api.getRowNode(containerId);
          if (rowNode) {
            rowNode.setSelected(true);
          }
        });
      }
    }, 100);
  };

  return (
    <div style={{ padding: "20px" }}>
      {!selectedPayer ? (
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "400px",
          textAlign: "center"
        }}>
          {/* Icon */}
          <div style={{
            fontSize: "64px",
            color: "#d9d9d9",
            marginBottom: "16px",
            position: "relative"
          }}>
            <FolderOpenOutlined style={{ fontSize: "64px", color: "#d9d9d9" }} />
            <div style={{
              position: "absolute",
              top: "-8px",
              right: "-8px",
              fontSize: "16px",
              color: "#bfbfbf"
            }}>
              <MessageOutlined style={{ fontSize: "16px", color: "#bfbfbf" }} />
            </div>
          </div>

          {/* Message */}
          <div style={{
            fontSize: "16px",
            color: "#666",
            marginBottom: "12px",
            maxWidth: "400px"
          }}>
            Vui lòng chọn đối tượng thanh toán để nạp dữ liệu!
          </div>

          {/* Search Input */}
          <div style={{ width: "100%", maxWidth: "400px" }}>
            <Form.Item
              name="paymentObject"
              rules={[
                { required: true, message: t("paymentObjectRequired") },
              ]}
            >
              <InputPayer
                onSelectPayer={handleSelectPayer}
                value={selectedPayer ? (selectedPayer as PayerData).cusCD || "" : ""}
              />
            </Form.Item>
          </div>
        </div>
      ) : (
        <>
          <Form form={form}>
            <Card
              style={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                borderRadius: 8,
                marginBottom: "20px"
              }}
            >
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Mã số thuế:</span>
                  <span className="value">{selectedPayer?.vatCode}</span>
                </div>
                <div className="info-item">
                  <span className="label">Thành tiền:</span>
                  <span className="value">{totalAmount.toLocaleString('vi-VN')}</span>
                </div>

                <div className="info-item">
                  <span className="label">Khách hàng:</span>
                  <span className="value">{selectedPayer?.cusName}</span>
                </div>
                <div className="info-item">
                  <span className="label">Tiền thuế:</span>
                  <span className="value">{totalTax.toLocaleString('vi-VN')}</span>
                </div>

                <div className="info-item">
                  <span className="label">Địa chỉ:</span>
                  <span className="value">{selectedPayer?.address}</span>
                </div>
                <div className="info-item">
                  <span className="label">Tổng tiền:</span>
                  <span className="value total">{(totalAmount + totalTax).toLocaleString('vi-VN')}</span>
                </div>
              </div>
            </Card>
          </Form>
          {showFeeGrid && (
            <Card className="table-card">
              <Typography.Title level={4}>
                Bảng tính cước
              </Typography.Title>
              <AgGridComponent
                gridRef={gridRef}
                rowData={feeData}
                columnDefs={columnDefs}
                maxRowsVisible={1}
                columnFlex={0}
                rowSelection="multiple"
                showActionButtons={false}
              />
            </Card>
          )}

          <Modal
            title="Chọn Container"
            open={isContainerModalVisible}
            onCancel={handleCloseModal}
            onOk={handleConfirmSelection}
            okText="Xác nhận"
            cancelText="Hủy"
            width={400}
          >
            <AgGridComponent
              gridRef={containerGridRef}
              rowData={mockContainerData}
              columnDefs={containerColumnDefs}
              maxRowsVisible={5}
              columnFlex={0}
              rowSelection="multiple"
              showActionButtons={false}
              onSelectionChanged={handleContainerSelection}
            />
          </Modal>
        </>
      )}
    </div>
  );
}
