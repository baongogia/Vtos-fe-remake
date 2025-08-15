/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputPayer from "@/components/choosePayer";
import { showSuccess } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { calculatePayment } from "@/services/billing/apti";
import { ColDef, NewValueParams } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  EditOutlined,
  FolderOpenOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import { Card, Checkbox, Col, Divider, Form, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PiUserSwitchDuotone } from "react-icons/pi";
import { FilterRef } from "../lenh_ha_cont_rong/filter";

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

export interface LocalContainerData {
  id: string;
  containerNo: string;
  checkbox?: boolean;
}

interface FeeCalculationProps {
  containerListData?: ContainerData[];
  filterRef?: React.Ref<FilterRef>;
  selectedPayerCode?: string;
  onPayerSelected?: (payer: PayerData) => void;
}

export default function FeeCalculation({
  containerListData = [],
  onPayerSelected,
  filterRef,
}: FeeCalculationProps) {
  const gridRef = useRef<AgGridReact>(null);
  const containerGridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [showFeeGrid, setShowFeeGrid] = useState(false);
  const mes = useTranslations("HandleNotion");
  const [selectedPayer, setSelectedPayer] = useState<PayerData | null>(null);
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
      quantity: 0,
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
      feeName:
        "Phí cắt seal tại bãi trung tâm (Cutting Seal at container yard)",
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
      feeName:
        "Cước lắp thiết bị container treo - 01 lớp (Installing hanging platform into container - 01 platform)",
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

  console.log("rowdata", containerListData);
  console.log("payer", selectedPayer);
  if (filterRef && typeof filterRef !== "function") {
    console.log(filterRef.current?.getFormValues());
  }

  const [feeContainerMapping, setFeeContainerMapping] = useState<
    Record<string, string[]>
  >({});

  // Thay đổi containerData để lấy từ containerListData
  const containerData: LocalContainerData[] = useMemo(() => {
    return containerListData.map((container) => ({
      id: container.unitKey || container.cntrNo, // Sử dụng unitkey làm id, fallback về cntrNo
      containerNo: container.cntrNo,
    }));
  }, [containerListData]);

  const t = useTranslations("UnloadCont");

  // API tính cước sẽ được gọi từ nút "Xác nhận thanh toán" ở page.tsx

  // Hàm tính toán amount và totalAmount
  const calculateAmounts = (fee: FeeData) => {
    const amount = fee.quantity * fee.unitPrice;
    const taxAmount = amount * (fee.taxPercent / 100);
    const totalAmount = amount + taxAmount;

    return {
      amount,
      taxAmount,
      totalAmount,
    };
  };

  // Sửa lại useEffect khởi tạo
  useEffect(() => {
    setFeeData((prev) =>
      prev.map((item) => {
        const { amount, taxAmount, totalAmount } = calculateAmounts({
          ...item,
          quantity: 0,
        });
        return {
          ...item,
          checkbox: false,
          quantity: 0,
          amount,
          taxAmount,
          totalAmount,
        };
      })
    );
  }, []);

  // Hàm xử lý checkbox thay đổi
  const handleCheckboxChange = useCallback(
    (feeId: string, checked: boolean) => {
      if (checked) {
        // Nếu check và chỉ có 1 container, tự động tính luôn
        if (containerData.length === 1) {
          const singleContainer = containerData[0];

          // Cập nhật mapping
          setFeeContainerMapping((prev) => ({
            ...prev,
            [feeId]: [singleContainer.id],
          }));

          // Cập nhật feeData với quantity = containerData.length và tính toán amounts
          setFeeData((prev) =>
            prev.map((fee) => {
              if (fee.id === feeId) {
                const updatedFee = {
                  ...fee,
                  checkbox: true,
                  quantity: containerData.length,
                };
                const { amount, taxAmount, totalAmount } =
                  calculateAmounts(updatedFee);
                return {
                  ...updatedFee,
                  amount,
                  taxAmount,
                  totalAmount,
                };
              }
              return fee;
            })
          );
        } else if (containerData.length > 1) {
          // Nếu có nhiều hơn 1 container, chỉ cập nhật checkbox state và mở modal
          setFeeData((prev) =>
            prev.map((fee) => {
              if (fee.id === feeId) {
                return {
                  ...fee,
                  checkbox: true,
                };
              }
              return fee;
            })
          );

          // Mở modal để chọn
          handleOpenContainerModal(feeId);
        } else {
          // Nếu không có container nào, chỉ cập nhật checkbox
          setFeeData((prev) =>
            prev.map((fee) => {
              if (fee.id === feeId) {
                return {
                  ...fee,
                  checkbox: true,
                  quantity: 0,
                };
              }
              return fee;
            })
          );
        }
      } else {
        // Nếu uncheck, reset về 0 và xóa mapping
        setFeeData((prev) =>
          prev.map((fee) => {
            if (fee.id === feeId) {
              const updatedFee = { ...fee, checkbox: false, quantity: 0 };
              const { amount, taxAmount, totalAmount } =
                calculateAmounts(updatedFee);
              return {
                ...updatedFee,
                amount,
                taxAmount,
                totalAmount,
              };
            }
            return fee;
          })
        );

        // Xóa mapping
        setFeeContainerMapping((prev) => {
          const newMapping = { ...prev };
          delete newMapping[feeId];
          return newMapping;
        });
      }
    },
    [containerData]
  );

  // Hàm tạo payload
  const createPayload = useCallback(() => {
    const filterFormValues =
      filterRef && typeof filterRef !== "function"
        ? filterRef.current?.getFormValues()
        : {};
    const hasBargeInfo =
      filterFormValues.bargeInfo && filterFormValues.bargeInfo.trim() !== "";

    const payload = {
      cjModeCD: filterFormValues.phuongan.split("/")[1] || "",
      ...(hasBargeInfo
        ? { dMethodCDSalan: filterFormValues.phuongan?.split("/")[3] || "" }
        : { dMethodCD: filterFormValues.phuongan?.split("/")[2] || "" }),
      cntrClass: filterFormValues.phuongan.split("/")[0],

      listCont: containerListData,
    };

    return payload;
  }, [containerListData, filterRef]);

  // Hàm gọi API tính cước
  const fetchFeeCalculation = useCallback(async (payload: any) => {
    try {
      console.log("Calling fee calculation API with payload:", payload);
      const res = await calculatePayment(payload);
      console.log("Fee calculation response:", res.data);
    } catch (error) {
      console.error("Error calculating fees:", error);
    }
  }, []);

  // Effect để tự động gọi API khi selectedPayer thay đổi
  useEffect(() => {
    if (selectedPayer && containerListData.length > 0) {
      const payload = createPayload();
      fetchFeeCalculation(payload);
    }
  }, [selectedPayer, containerListData, createPayload, fetchFeeCalculation]);

  const handleSelectPayer = (payer: PayerData) => {
    form.setFieldsValue({
      paymentObject: payer?.cusCD,
      paymentObjectName: payer?.cusName,
      address: payer?.address,
      paymentMethod: "THU_NGAY",
    });

    setSelectedPayer(payer);
    setShowFeeGrid(true);

    if (onPayerSelected) {
      onPayerSelected(payer);
    }

    showSuccess(t("paymentObjectSelected"));
  };

  // Add a function to handle reopening the payer selection
  const handleReopenPayerSelection = () => {
    setSelectedPayer(null);
    setShowFeeGrid(false);
    form.resetFields();
  };

  // Sửa lại columnDefs với dependencies đầy đủ
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "checkbox",
        headerName: "",
        width: 50,
        filter: false,
        pinned: "left",
        cellRenderer: (params: { value: boolean; data: FeeData }) => (
          <Checkbox
            checked={params.value || false}
            onChange={(e) => {
              handleCheckboxChange(params.data.id, e.target.checked);
            }}
          />
        ),
      },
      {
        field: "feeName",
        headerName: t("description"),
        editable: true,
        cellStyle: { textDecoration: "underline" },
        cellRenderer: (params: { value: string; data: FeeData }) => (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <EditOutlined
              style={{ color: "#1890ff", cursor: "pointer" }}
              onClick={() => handleOpenContainerModal(params.data.id)}
            />
            <span>{params.value}</span>
          </div>
        ),
      },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      {
        field: "quantity",
        headerName: t("quantity"),
        editable: true,
        onCellValueChanged: (params: NewValueParams<FeeData>) => {
          const { amount, taxAmount, totalAmount } = calculateAmounts(
            params.data
          );
          params.node?.setDataValue("amount", amount);
          params.node?.setDataValue("taxAmount", taxAmount);
          params.node?.setDataValue("totalAmount", totalAmount);
        },
      },
      {
        field: "unitPrice",
        headerName: t("unitPrice"),
        editable: true,
        onCellValueChanged: (params: NewValueParams<FeeData>) => {
          const { amount, taxAmount, totalAmount } = calculateAmounts(
            params.data
          );
          params.node?.setDataValue("amount", amount);
          params.node?.setDataValue("taxAmount", taxAmount);
          params.node?.setDataValue("totalAmount", totalAmount);
        },
      },
      {
        field: "amount",
        headerName: t("amount"),
        editable: false,
      },
      {
        field: "taxPercent",
        headerName: "VAT(%)",
        editable: true,
        onCellValueChanged: (params: NewValueParams<FeeData>) => {
          const { taxAmount, totalAmount } = calculateAmounts(params.data);
          params.node?.setDataValue("taxAmount", taxAmount);
          params.node?.setDataValue("totalAmount", totalAmount);
        },
      },
      {
        field: "taxAmount",
        headerName: t("taxAmount"),
        editable: false,
      },
      {
        field: "totalAmount",
        headerName: t("totalAmount"),
        editable: false,
      },
    ],
    [t, handleCheckboxChange] // Thêm dependencies
  );

  const containerColumnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: "",
        field: "checkbox",
        width: 90,
        checkboxSelection: true,
        headerCheckboxSelection: true,
        pinned: "left",
      },
      {
        field: "containerNo",
        headerName: t("containerNumber"),
        width: 200,
      },
    ],
    []
  );

  // Tính tổng các giá trị
  const totalAmount = feeData.reduce((sum, item) => sum + item.amount, 0);
  const totalTax = feeData.reduce((sum, item) => sum + item.taxAmount, 0);

  const handleConfirmSelection = () => {
    if (containerGridRef.current && selectedFeeId) {
      const selectedRows = containerGridRef.current.api.getSelectedRows();
      const containerIds = selectedRows
        .map((container: LocalContainerData) => container.id)
        .filter((id): id is string => id !== undefined);
      const containerCount = selectedRows.length;

      if (containerCount > 0) {
        // Cập nhật mapping
        setFeeContainerMapping((prev) => ({
          ...prev,
          [selectedFeeId]: containerIds,
        }));

        // Cập nhật feeData với quantity = containerCount
        setFeeData((prev) =>
          prev.map((fee) => {
            if (fee.id === selectedFeeId) {
              const updatedFee = {
                ...fee,
                checkbox: true,
                quantity: containerCount, // Quantity = số container được chọn
              };
              const { amount, taxAmount, totalAmount } =
                calculateAmounts(updatedFee);
              return {
                ...updatedFee,
                amount,
                taxAmount,
                totalAmount,
              };
            }
            return fee;
          })
        );
      } else {
        // Nếu không chọn container nào, uncheck và reset
        setFeeData((prev) =>
          prev.map((fee) => {
            if (fee.id === selectedFeeId) {
              const updatedFee = {
                ...fee,
                checkbox: false,
                quantity: 0,
              };
              const { amount, taxAmount, totalAmount } =
                calculateAmounts(updatedFee);
              return {
                ...updatedFee,
                amount,
                taxAmount,
                totalAmount,
              };
            }
            return fee;
          })
        );

        // Xóa mapping
        setFeeContainerMapping((prev) => {
          const newMapping = { ...prev };
          delete newMapping[selectedFeeId];
          return newMapping;
        });
      }
    }
    handleCloseModal();
  };

  const handleCloseModal = () => {
    setIsContainerModalVisible(false);
  };

  const handleOpenContainerModal = useCallback((feeId: string) => {
    setSelectedFeeId(feeId);
    setIsContainerModalVisible(true);
  }, []);

  // Khôi phục trạng thái selection khi modal mở
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (isContainerModalVisible && selectedFeeId && containerGridRef.current) {
      const selectedContainerIds = feeContainerMapping[selectedFeeId];

      if (selectedContainerIds && selectedContainerIds.length > 0) {
        setTimeout(() => {
          const api = containerGridRef.current?.api;
          if (api) {
            api.deselectAll();
            api.forEachNode((node) => {
              if (selectedContainerIds.includes(node.data.id)) {
                node.setSelected(true);
              }
            });
          }
        }, 100);
      }
    }
  }, [isContainerModalVisible, selectedFeeId, feeContainerMapping]);

  return (
    <div>
      {!selectedPayer ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            textAlign: "center",
          }}
        >
          {/* Icon */}
          <div
            style={{
              fontSize: "64px",
              color: "#d9d9d9",
              position: "relative",
            }}
          >
            <FolderOpenOutlined
              style={{ fontSize: "64px", color: "#d9d9d9" }}
            />
            <div
              style={{
                position: "absolute",
                top: "-8px",
                right: "-8px",
                fontSize: "16px",
                color: "#bfbfbf",
              }}
            >
              <MessageOutlined style={{ fontSize: "16px", color: "#bfbfbf" }} />
            </div>
          </div>

          {/* Message */}
          <div
            style={{
              fontSize: "16px",
              color: "#666",
              marginBottom: "12px",
              maxWidth: "400px",
            }}
          >
            {t("pleaseSelectPaymentObject")}
          </div>

          {/* Search Input */}
          <div style={{ width: "100%", maxWidth: "400px" }}>
            <Form.Item
              name="paymentObject"
              rules={[{ required: true, message: t("paymentObjectRequired") }]}
            >
              <InputPayer
                onSelectPayer={handleSelectPayer}
                value={
                  selectedPayer ? (selectedPayer as PayerData).cusCD || "" : ""
                }
              />
            </Form.Item>
          </div>
        </div>
      ) : (
        <>
          <Form form={form}>
            <Col span={24}>
              <Divider
                style={{
                  color: "orange",
                  fontWeight: "bold",
                  borderColor: "orange",
                }}
              >
                Thông tin chủ hàng và cước phí
              </Divider>
            </Col>
            <div className="info-grid">
              <div className="info-item">
                <span className="label">{t("taxCode")}:</span>
                <span className="value">{selectedPayer?.vatCode}</span>
                <PiUserSwitchDuotone
                  style={{
                    marginLeft: "8px",
                    color: "#e28f0aff",
                    cursor: "pointer",
                    textAlign: "right",
                  }}
                  size={20}
                  onClick={handleReopenPayerSelection}
                  title={t("changePaymentObject")}
                />
              </div>
              <div className="info-item">
                <span className="label">{t("Amount")}:</span>
                <span className="value">
                  {totalAmount.toLocaleString("vi-VN")}
                </span>
              </div>

              <div className="info-item">
                <span className="label">{t("customer")}:</span>
                <span className="value">{selectedPayer?.cusName}</span>
              </div>
              <div className="info-item">
                <span className="label">{t("taxAmount")}:</span>
                <span className="value">
                  {totalTax.toLocaleString("vi-VN")}
                </span>
              </div>

              <div className="info-item">
                <span className="label">{t("address")}:</span>
                <span className="value">{selectedPayer?.address}</span>
              </div>
              <div className="info-item">
                <span className="label">{t("totalAmount")}:</span>
                <span className="value total">
                  {(totalAmount + totalTax).toLocaleString("vi-VN")}
                </span>
              </div>
            </div>
          </Form>
          {showFeeGrid && (
            <Card className="table-card">
              <Divider
                style={{
                  color: "orange",
                  fontWeight: "bold",
                  borderColor: "orange",
                  margin: "0 0 16px 0",
                }}
              >
                Tính cước
              </Divider>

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
            title={t("selectContainer")}
            open={isContainerModalVisible}
            onCancel={handleCloseModal}
            onOk={handleConfirmSelection}
            okText={t("confirm")}
            cancelText={t("cancel")}
            width={400}
          >
            <AgGridComponent
              gridRef={containerGridRef}
              rowData={containerData}
              columnDefs={containerColumnDefs}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: mes("search"),
                onInput: onFilterTextBoxChanged,
              }}
              maxRowsVisible={5}
              columnFlex={0}
              rowSelection="multiple"
              showActionButtons={false}
            />
          </Modal>
        </>
      )}
    </div>
  );
}
