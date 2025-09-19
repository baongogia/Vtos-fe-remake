/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputPayer from "@/components/choosePayer";
import { showWarning } from "@/hooks/useNotification";
import { dtoFeeCalculation, IndexProp } from "@/model/billing/TariffResult";
import { PayerData } from "@/model/billing/payerData";
import { fe, hangNoiNgoaiOptions } from "@/model/enumDropdown";
import { getTinhCuc } from "@/services/billing/api";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { formatVND } from "@/utils/client/formatString/formatString";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Radio, Space } from "antd";
import { useTranslations } from "next-intl";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import "./feeCalculationSummary.scss";
interface FeeCalculationProps {
  onDataFeeChange?: (newDataFee: dtoFeeCalculation) => void;
}

interface FeeCalculationRef {
  calculateFee: (payload: any) => Promise<void>;
}

const FeeCalculation = forwardRef<FeeCalculationRef, FeeCalculationProps>(
  ({ onDataFeeChange }, ref) => {
    const t = useTranslations("FeeCalculationDeliveryOrder");
    const gridRef = useRef<AgGridReact>(null);
    const [cargoOptions, setCargoOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const [payloadFree, setPayloadFree] = useState<dtoFeeCalculation>();
    const [payerValue, setPayerValue] = useState<string>("");
    const [currentDataFee, setCurrentDataFee] = useState<IndexProp>({
      noTariff: "",
      noTariffEnd: "",
      results: [],
      error: [],
      sumAmt: 0,
      sumVatAmt: 0,
      sumSubAmt: 0,
      sumDisAmt: 0,
      renewedOrd: [],
    });
    const offsetRef = useRef<number>(0);

    // States for the new form controls
    const [paymentMethod, setPaymentMethod] = useState<string>("TM"); // "cash" | "transfer"
    const [receiptType, setReceiptType] = useState<
      "credit" | "m-inv" | "dft" | "e-inv"
    >("dft");

    // Function to calculate fee (reusable)
    const calculateFeeInternal = useCallback(
      async (payload: any) => {
        try {
          setPayerValue(payload.taxCode || "");
          const res = await getTinhCuc(payload);
          const payloadFree: dtoFeeCalculation = {
            pubType: receiptType,
            draftTotal: {
              accCd: paymentMethod,
              sumAmt: res.data.sumAmt,
              sumSubAmt: res.data.sumSubAmt,
              sumVatAmt: res.data.sumVatAmt,
              sumDisAmt: res.data.sumDisAmt,
              cusTaxCode: payerValue || payload.taxCode || "",
            },
            draftDetails: res.data.results || [],
          };
          setCurrentDataFee(res.data);
          setPayloadFree(payloadFree);
          if (res.data.error && res.data.error.length > 0) {
            const errorMessage = res.data.error.join("\n");
            showWarning(errorMessage);
          }
          if (res.data.noTariffEnd !== "") {
            showWarning(res.data.noTariffEnd);
          }

          // Call the callback to update parent state
          if (onDataFeeChange) {
            onDataFeeChange(payloadFree);
          }
          return res.data;
        } catch (error: any) {
          showWarning(error.response?.data?.message || "Lỗi khi tính cước");
          throw error;
        }
      },
      [payerValue, paymentMethod, receiptType, onDataFeeChange]
    );

    useImperativeHandle(
      ref,
      () => ({
        calculateFee: calculateFeeInternal,
      }),
      [calculateFeeInternal]
    );
    const fetchAllOptions = useCallback(async () => {
      try {
        await fetchAllDropdownOptions(
          {
            setCargoOptions,
          },
          offsetRef,
          {
            terminal: true,
            cargo: true,
          }
        );
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    }, []);
    useEffect(() => {
      fetchAllOptions();
    }, [fetchAllOptions]);
    const handleSelectPayer = (payer: PayerData) => {
      setPayerValue(payer.vatCode || "");
      if (!payloadFree) {
        return;
      }
      setPayloadFree({
        ...payloadFree,
        draftTotal: {
          ...payloadFree.draftTotal,
          cusTaxCode: payer.vatCode || "",
          payerData: payer || "",
        },
      });
    };

    useEffect(() => {
      if (payloadFree && onDataFeeChange) {
        onDataFeeChange(payloadFree);
      }
    }, [payloadFree]);
    const columnDefs: ColDef[] = useMemo(
      () => [
        {
          field: "tariffCode",
          headerName: t("ChargeCode"),
          editable: false,
          filter: false,
        },
        {
          field: "tariffName",
          headerName: t("ChargeName"),
          editable: false,
          filter: false,
          valueFormatter: (params) => {
            return params.value ? params.value.toLocaleString() : "";
          },
        },
        {
          field: "unit",
          headerName: t("Unit"),
          editable: false,
          filter: false,
          width: 90,
        },
        {
          field: "jobMode",
          headerName: t("JobType"),
          editable: false,
          filter: false,
        },
        {
          field: "deliveryMethod",
          headerName: t("PTGN"),
          editable: false,
          filter: false,
          width: 100,
        },
        {
          field: "cargoType",
          headerName: t("CargoType"),
          editable: false,
          filter: false,
          width: 120,
          typeColumn: "Select",
          selectOptions: cargoOptions,
        },
        {
          field: "isoSztp",
          headerName: t("ISOSize"),
          editable: false,
          filter: false,
          width: 120,
        },
        {
          field: "fe",
          headerName: t("FullEmpty"),
          editable: false,
          filter: false,
          width: 140,
          typeColumn: "Select",
          selectOptions: fe,
        },
        {
          field: "isLocal",
          width: 140,
          headerName: t("DomesticForeign"),
          editable: false,
          filter: false,
          typeColumn: "Select",
          selectOptions: hangNoiNgoaiOptions,
        },
        {
          field: "quantity",
          headerName: t("Quantity"),
          editable: false,
          filter: false,
          width: 120,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "standardTariff",
          headerName: t("UnitPrice"),
          editable: false,
          filter: false,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "vatChk",
          headerName: t("DiscountPercent"),
          editable: false,
          filter: false,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "discountTariff",
          headerName: t("DiscountUnitPrice"),
          editable: false,
          filter: false,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "discountedTariff",
          headerName: t("UnitPriceAfterDiscount"),
          editable: false,
          filter: false,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "amount",
          headerName: t("Amount"),
          editable: false,
          filter: false,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "vatRate",
          headerName: t("VATPercent"),
          editable: false,
          filter: false,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "vatAmount",
          headerName: t("VATAmount"),
          editable: false,
          filter: false,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "subAmount",
          headerName: t("TotalAmount"),
          editable: false,
          filter: false,
          typeColumn: "Number", // Sử dụng Number type
        },
        {
          field: "currencyCode",
          headerName: t("Currency"),
          editable: false,
          filter: false,
        },
      ],
      [cargoOptions, t]
    );

    return (
      <>
        {/* Layout tổng tiền hiện đại */}
        <div className="fee-calculation-summary fee-calculation-summary--modern">
          <div className="fee-calculation-summary__item">
            <span className="fee-calculation-summary__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#e0f7fa" />
                <path d="M7 17V7h10v10H7zm2-2h6V9H9v6z" fill="#1890ff" />
              </svg>
            </span>
            <span className="fee-calculation-summary__label">Thành tiền</span>
            <span className="fee-calculation-summary__value">
              {formatVND(
                currentDataFee.sumAmt,
                currentDataFee.results?.[0]?.currencyCode
              )}
            </span>
          </div>
          <div className="fee-calculation-summary__item">
            <span className="fee-calculation-summary__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#fff3e0" />
                <path
                  d="M8 15h8v2H8v-2zm0-8h8v6H8V7zm2 2v2h4V9h-4z"
                  fill="#ff9800"
                />
              </svg>
            </span>
            <span className="fee-calculation-summary__label">Giảm giá</span>
            <span className="fee-calculation-summary__value">
              {formatVND(
                currentDataFee.sumDisAmt,
                currentDataFee.results?.[0]?.currencyCode
              )}
            </span>
          </div>
          <div className="fee-calculation-summary__item">
            <span className="fee-calculation-summary__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#fff3e0" />
                <path
                  d="M8 15h8v2H8v-2zm0-8h8v6H8V7zm2 2v2h4V9h-4z"
                  fill="#ff9800"
                />
              </svg>
            </span>
            <span className="fee-calculation-summary__label">Tiền thuế</span>
            <span className="fee-calculation-summary__value">
              {formatVND(
                currentDataFee.sumVatAmt,
                currentDataFee.results?.[0]?.currencyCode
              )}
            </span>
          </div>
          <div className="fee-calculation-summary__item fee-calculation-summary__item--total">
            <span className="fee-calculation-summary__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#e3fcec" />
                <path
                  d="M12 7v10m-5-5h10"
                  stroke="#52c41a"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="fee-calculation-summary__label">Tổng tiền</span>
            <span className="fee-calculation-summary__value">
              {formatVND(
                currentDataFee.sumSubAmt,
                currentDataFee.results?.[0]?.currencyCode
              )}
            </span>
          </div>
        </div>

        {/* Row thông tin bổ sung */}
        <div className="fee-calculation-summary fee-calculation-summary--modern fee-calculation-summary--grid3">
          {/* Cột 1: Thông tin khách hàng */}

          <div className="fee-calculation-summary__item">
            <span className="fee-calculation-summary__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#f0f8f0" />
                <path
                  d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                  fill="#52c41a"
                />
              </svg>
            </span>

            <span className="fee-calculation-summary__label">
              Mã số thuế: {payerValue}
            </span>

            <span className="fee-calculation-summary__value">
              <InputPayer showAsIcon onSelectPayer={handleSelectPayer} />
            </span>
          </div>

          {/* Cột 2: Hình thức thanh toán */}
          <div className="fee-calculation-summary__item">
            <span className="fee-calculation-summary__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#fff7e6" />
                <path
                  d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"
                  fill="#fa8c16"
                />
              </svg>
            </span>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              <span className="fee-calculation-summary__label">
                Hình thức thanh toán
              </span>
              <Radio.Group
                value={paymentMethod}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  if (!payloadFree) {
                    return;
                  }
                  setPayloadFree({
                    ...payloadFree,
                    draftTotal: {
                      ...payloadFree.draftTotal,
                      accCd: e.target.value,
                    },
                  });
                }}
                size="small"
              >
                <Space direction="horizontal" size="small">
                  <Radio value="TM">Tiền mặt</Radio>
                  <Radio value="CK">Chuyển khoản</Radio>
                </Space>
              </Radio.Group>
            </div>
          </div>

          {/* Cột 3: Loại phiếu */}
          <div className="fee-calculation-summary__item">
            <span className="fee-calculation-summary__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#f6ffed" />
                <path
                  d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 2 2h8c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"
                  fill="#389e0d"
                />
              </svg>
            </span>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              <span className="fee-calculation-summary__label">Loại phiếu</span>
              <Radio.Group
                value={receiptType}
                onChange={(e) => {
                  setReceiptType(e.target.value);
                  if (!payloadFree) {
                    return;
                  }
                  setPayloadFree({
                    ...payloadFree,
                    pubType: e.target.value,
                  });
                }}
                size="small"
              >
                <Space direction="horizontal" size="small">
                  <Radio value="dft">Phiếu tạm thu</Radio>
                  <Radio value="e-inv">Hóa đơn điện tử</Radio>
                </Space>
              </Radio.Group>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: "10px" }}>
          <AgGridComponent
            gridRef={gridRef}
            loading={false}
            rowData={currentDataFee.results || []}
            columnDefs={columnDefs}
            maxRowsVisible={10}
            columnFlex={0}
            rowSelection="multiple"
            headerHeight={40}
            defaultColDef={{
              resizable: false,
              sortable: false,
              filter: false,
              flex: 1,
              minWidth: 100,
            }}
            showActionButtons={true}
            actionButtonsProps={{
              hideAdd: true,
              hideDelete: true,
              hideSave: true,
              hideDivider: true,
            }}
          />
        </div>
        <hr />
      </>
    );
  }
);

FeeCalculation.displayName = "FeeCalculation";

export default FeeCalculation;
