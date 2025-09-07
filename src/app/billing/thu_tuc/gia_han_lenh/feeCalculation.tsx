/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputPayer from "@/components/choosePayer";
import { showSuccess } from "@/hooks/useNotification";
import { ContainerDataGIAHAN } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { getFindAttachServices } from "@/services/ca/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FolderOpenOutlined, MessageOutlined } from "@ant-design/icons";
import { Card, Col, Divider, Form, Select } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GiMoneyStack } from "react-icons/gi";
import { PiUserSwitchDuotone } from "react-icons/pi";
import { FilterRef } from "./filter";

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
  containerListData?: ContainerDataGIAHAN[];
  filterRef?: React.Ref<FilterRef>;
  selectedPayerCode?: string;
  onPayerSelected?: (payer: PayerData) => void;
  onPayloadCreated?: (payload: any) => void;
  onPaymentTypeChanged?: (paymentType: string) => void;
}

export default function FeeCalculation({
  containerListData = [],
  onPayerSelected,
  onPayloadCreated,
  onPaymentTypeChanged,
  filterRef,
}: FeeCalculationProps) {
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [showFeeGrid, setShowFeeGrid] = useState(false);
  // const mes = useTranslations("HandleNotion");
  const [selectedPayer, setSelectedPayer] = useState<PayerData | null>(null);
  const [paymentType, setPaymentType] = useState<string>("");

  const [feeData, setFeeData] = useState<any[]>([]);

  const t = useTranslations("UnloadCont");
  const f = useTranslations("FeeCalculationDeliveryOrder");

  // Hàm tạo payload với thông tin feeContainerMapping được thêm vào containerListData
  const createPayload = useCallback(() => {
    const filterFormValues =
      filterRef && typeof filterRef !== "function"
        ? filterRef.current?.getFormValues()
        : {};

    const updatedContainerListData = containerListData.map((container) => {
      return {
        ...container,
      };
    });
    const payerType = selectedPayer?.isOwner
      ? "CNS"
      : selectedPayer?.isAgency
      ? "SHA"
      : selectedPayer?.isOpr
      ? "SHP"
      : selectedPayer?.isLogis
      ? "FWD"
      : selectedPayer?.isTrans
      ? "TRK"
      : selectedPayer?.isOther
      ? "DIF"
      : "";

    const payload = {
      shipperName: filterFormValues.cargoOwner || "",
      personalCd: filterFormValues.idNumber || "",
      nameDD: filterFormValues.representativeName || "",
      mail: filterFormValues.email || "",
      note: filterFormValues.note || "",
      transit: filterFormValues.transshipment || "",
      cusCode: selectedPayer?.cusCD || "",
      taxCode: selectedPayer?.vatCode || "",
      payerType: payerType,
      paymentType: paymentType,
      listCont: updatedContainerListData, // Sử dụng containerListData đã được cập nhật
    };
    console.log("Payload created:", payload);

    // Truyền payload ra ngoài qua callback
    if (onPayloadCreated) {
      onPayloadCreated(payload);
    }

    return payload;
  }, [selectedPayer, paymentType, filterRef]);

  // Hàm gọi API tính cước
  const fetchFeeCalculation = useCallback(async () => {
    try {
      const response = await getFindAttachServices("CAPR");
      setFeeData((prev) => {
        const newData = response.data?.data || [];
        // Giữ lại trạng thái checkbox/quantity nếu có
        return newData.map((item: any) => {
          const old = prev.find((f) => f.id === item.id);
          return {
            ...item,
            checkbox: old?.checkbox || false,
            quantity: old?.quantity || 0,
          };
        });
      });
    } catch (error) {
      console.error("Error calculating fees:", error);
    }
  }, []);

  // Effect để tự động gọi API khi selectedPayer thay đổi
  useEffect(() => {
    if (selectedPayer && containerListData.length > 0) {
      createPayload();
      fetchFeeCalculation();
    }
  }, [
    selectedPayer,
    containerListData,
    paymentType,
    createPayload,
    fetchFeeCalculation,
  ]);

  const handleSelectPayer = (payer: PayerData) => {
    form.setFieldsValue({
      paymentObject: payer?.cusCD,
      paymentObjectName: payer?.cusName,
      address: payer?.address,
    });
    setPaymentType(payer?.paymentType === "Thu sau" ? "C" : "M");
    setSelectedPayer(payer);
    setShowFeeGrid(true);

    if (onPayerSelected) {
      onPayerSelected(payer);
      onPaymentTypeChanged?.(payer?.paymentType === "Thu sau" ? "C" : "M");
    }

    showSuccess(t("paymentObjectSelected"));
  };

  // Add a function to handle reopening the payer selection
  const handleReopenPayerSelection = () => {
    setSelectedPayer(null);
    setShowFeeGrid(false);
    form.resetFields();

    if (onPaymentTypeChanged) {
      onPaymentTypeChanged(paymentType);
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "",
        headerName: f("FreightChargeNote"),
        editable: true,
        filter: true,
      },
      {
        field: "unit",
        headerName: f("OrderNumber"),
        editable: true,
        filter: true,
      },
      {
        field: "quantity",
        headerName: f("ChargeCode"),
        editable: true,
        filter: true,
        type: "numericColumn",
      },
      {
        field: "unitPrice",
        headerName: f("ChargeName"),
        editable: true,
        filter: true,
        type: "numericColumn",
        valueFormatter: (params) => {
          return params.value ? params.value.toLocaleString() : "";
        },
      },
      {
        field: "totalAmount",
        headerName: f("Unit"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("JobType"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("PTGN"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("CargoType"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("ISOSize"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("FullEmpty"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("FullEmpty"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("DomesticForeign"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("Quantity"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("UnitPrice"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("DiscountPercent"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("DiscountUnitPrice"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("UnitPriceAfterDiscount"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("Amount"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("VATPercent"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("VATPercent"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("VATAmount"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("TotalAmount"),
        editable: false,
        filter: true,
      },
      {
        field: "totalAmount",
        headerName: f("Currency"),
        editable: false,
        filter: true,
      },
    ],
    [f]
  );

  // Khôi phục trạng thái selection khi modal mở
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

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
                Thông tin chủ hàng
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
                <span className="label">HTTT:</span>
                <Select
                  options={[
                    { value: "C", label: "Thu sau" },
                    { value: "M", label: "Thu ngay" },
                  ]}
                  onChange={(value) => {
                    setPaymentType(value);
                    if (onPaymentTypeChanged) {
                      onPaymentTypeChanged(value);
                    }
                  }}
                  defaultValue={
                    selectedPayer?.paymentType === "Thu sau" ? "C" : "M"
                  }
                />
              </div>

              <div className="info-item">
                <span className="label">{t("customer")}:</span>
                <span className="value">{selectedPayer?.cusName}</span>
              </div>

              <div className="info-item">
                <span className="label">{t("address")}:</span>
                <span className="value">{selectedPayer?.address}</span>
              </div>
              <div className="info-item">
                <span className="label">{t("Money")}:</span>
                <span className="value"></span>
              </div>
              <div className="info-item">
                <span className="label">{t("taxAmount")}:</span>
                <span className="value"></span>
              </div>
              <div className="info-item">
                <span
                  className="label"
                  style={{ fontWeight: "bold", fontSize: 16 }}
                >
                  {t("totalAmount")}:
                </span>
                <span className="value total"></span>
              </div>
              <div className="info-item">
                <span className="label">{t("Electronicdocuments")}:</span>
                <Select
                  options={[
                    { value: "H", label: "Hóa đơn điện tử" },
                    { value: "P", label: "Phiếu thu" },
                  ]}
                  defaultValue={"H"}
                />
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
                loading={false}
                rowData={feeData || []}
                columnDefs={columnDefs}
                maxRowsVisible={10}
                columnFlex={0}
                rowSelection="multiple"
                headerHeight={40}
                inputSearchProps={{
                  id: "filter-text-box",
                  placeholder: t("search"),
                  onInput: onFilterTextBoxChanged,
                }}
                defaultColDef={{
                  resizable: true,
                  sortable: true,
                  filter: true,
                  flex: 1,
                  minWidth: 100,
                }}
                showActionButtons={true}
                actionButtonsProps={{
                  hideAdd: true,
                  hideDivider: true,
                  hideDelete: true,
                  saveButtonContent: (
                    <>
                      <GiMoneyStack size={20} />
                      Tính cước
                    </>
                  ),
                  onSave: async () => {
                    // Implement save logic here
                    console.log("Save button clicked");
                  },
                }}
              />
            </Card>
          )}
        </>
      )}
    </div>
  );
}
