/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputPayer from "@/components/choosePayer";
import { showSuccess } from "@/hooks/useNotification";
import { ContainerData } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";
import { getFindAttachServices } from "@/services/ca/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import {
  EditOutlined,
  FolderOpenOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import { Card, Checkbox, Col, Divider, Form, Modal, Select } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PiUserSwitchDuotone } from "react-icons/pi";
import dayjs from "dayjs";
import { FilterRef } from "./Filterr";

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

interface ActachedServicesProps {
  containerListData?: ContainerData[];
  filterRef?: React.Ref<FilterRef>;
  selectedPayerCode?: string;
  onPayerSelected?: (payer: PayerData) => void;
  onPayloadCreated?: (payload: any) => void;
  onPaymentTypeChanged?: (paymentType: string) => void;
}

export default function ActachedServices({
  containerListData = [],
  onPayerSelected,
  onPayloadCreated,
  onPaymentTypeChanged,
  filterRef,
}: ActachedServicesProps) {
  const gridRef = useRef<AgGridReact>(null);
  const containerGridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [showFeeGrid, setShowFeeGrid] = useState(false);
  const mes = useTranslations("HandleNotion");
  const [selectedPayer, setSelectedPayer] = useState<PayerData | null>(null);
  const [paymentType, setPaymentType] = useState<string>("");
  const [isContainerModalVisible, setIsContainerModalVisible] = useState(false);
  const [selectedFeeId, setSelectedFeeId] = useState<string>("");
  const [feeData, setFeeData] = useState<any[]>([]);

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

  // Hàm xử lý checkbox thay đổi
  // const handleCheckboxChange = useCallback(
  //   (feeId: string, checked: boolean) => {
  //     if (checked) {
  //       // Nếu check và chỉ có 1 container, tự động tính luôn
  //       if (containerData.length === 1) {
  //         const singleContainer = containerData[0];

  //         // Cập nhật mapping
  //         setFeeContainerMapping((prev) => ({
  //           ...prev,
  //           [feeId]: [singleContainer.id],
  //         }));

  //         // Cập nhật feeData với quantity = containerData.length và tính toán amounts
  //         setFeeData((prev) =>
  //           prev.map((fee) => {
  //             if (fee.id === feeId) {
  //               const updatedFee = {
  //                 ...fee,
  //                 checkbox: true,
  //                 quantity: containerData.length,
  //               };

  //               return {
  //                 ...updatedFee,
  //               };
  //             }
  //             return fee;
  //           })
  //         );
  //       } else if (containerData.length > 1) {
  //         // Nếu có nhiều hơn 1 container, chỉ cập nhật checkbox state và mở modal
  //         setFeeData((prev) =>
  //           prev.map((fee) => {
  //             if (fee.id === feeId) {
  //               return {
  //                 ...fee,
  //                 checkbox: true,
  //               };
  //             }
  //             return fee;
  //           })
  //         );

  //         // Mở modal để chọn
  //         handleOpenContainerModal(feeId);
  //       } else {
  //         // Nếu không có container nào, chỉ cập nhật checkbox
  //         setFeeData((prev) =>
  //           prev.map((fee) => {
  //             if (fee.id === feeId) {
  //               return {
  //                 ...fee,
  //                 checkbox: true,
  //                 quantity: 0,
  //               };
  //             }
  //             return fee;
  //           })
  //         );
  //       }
  //     } else {
  //       // Nếu uncheck, reset về 0 và xóa mapping
  //       setFeeData((prev) =>
  //         prev.map((fee) => {
  //           if (fee.id === feeId) {
  //             const updatedFee = { ...fee, checkbox: false, quantity: 0 };
  //             return {
  //               ...updatedFee,
  //             };
  //           }
  //           return fee;
  //         })
  //       );

  //       // Xóa mapping
  //       setFeeContainerMapping((prev) => {
  //         const newMapping = { ...prev };
  //         delete newMapping[feeId];
  //         return newMapping;
  //       });
  //     }
  //   },
  //   [containerData]
  // );

  // Hàm tạo payload với thông tin feeContainerMapping được thêm vào containerListData
  const createPayload = useCallback(() => {
    const filterFormValues =
      filterRef && typeof filterRef !== "function"
        ? filterRef.current?.getFormValues()
        : {};
    const hasBargeInfo =
      filterFormValues.bargeInfo && filterFormValues.bargeInfo.trim() !== "";

    // Tạo mapping ngược: từ containerId -> feeIds
    const containerToFeesMapping: Record<string, string[]> = {};

    Object.entries(feeContainerMapping).forEach(([feeId, containerIds]) => {
      containerIds.forEach((containerId) => {
        if (!containerToFeesMapping[containerId]) {
          containerToFeesMapping[containerId] = [];
        }
        containerToFeesMapping[containerId].push(feeId);
      });
    });

    // Thêm thông tin attachedServices vào containerListData
    // ...existing code...
    const updatedContainerListData = containerListData.map((container) => {
      const containerId = container.unitKey || container.cntrNo;
      const attachedServices = (containerToFeesMapping[containerId] || []).map(
        (srvId) => ({
          srvMoreId: srvId,
        })
      );
      return {
        ...container,
        vgm: container.vgm ? 1 : 0,
        attachedServices: attachedServices, // [{ srvMoreId: "3" }]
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
      issueDate: dayjs().toISOString(),
      expDate: filterFormValues.cutoffTime || "",
      oprExpDate: filterFormValues.freeTimeForContainer || "",
      isReturnEmpty: filterFormValues.isEmptyReturn || false,
      retLocation: filterFormValues.emptyReturnLocation || "",
      retExpDate: filterFormValues.returnDeadline || "",
      do: filterFormValues.deliveryOrder || "",
      noteTrare: filterFormValues.emptyReturnNote || "",
      isTruckBarge: hasBargeInfo ? "B" : "T",
      ...(hasBargeInfo && {
        bargeCd: filterFormValues.bargeCd || "",
        bargeYear: filterFormValues.bargeYear || "",
        bargeCallSeq: filterFormValues.bargeTrip || "",
      }),
      shipperName: filterFormValues.cargoOwner || "",
      personalCd: filterFormValues.idNumber || "",
      nameDD: filterFormValues.representativeName || "",
      mail: filterFormValues.email || "",
      note: filterFormValues.note || "",
      transit: filterFormValues.transshipment || "",
      terminalCD: filterFormValues.port || "",
      cusCode: selectedPayer?.cusCD || "",
      taxCode: selectedPayer?.vatCode || "",
      payerType: payerType,
      paymentType: paymentType,
      cjModeCD: filterFormValues.phuongan.split("/")[1] || "",
      dMethodCD: hasBargeInfo
        ? filterFormValues.phuongan?.split("/")[3]
        : filterFormValues.phuongan?.split("/")[2],

      bargeCd: filterFormValues.bargeCode || "",
      cntrClass: filterFormValues.phuongan?.split("/")[0] || "",
      listCont: updatedContainerListData, // Sử dụng containerListData đã được cập nhật
    };
    console.log("Payload created:", payload);

    // Truyền payload ra ngoài qua callback
    if (onPayloadCreated) {
      onPayloadCreated(payload);
    }

    return payload;
  }, [selectedPayer, paymentType, filterRef, feeContainerMapping]);

  // Hàm gọi API tính cước
  const fetchFeeCalculation = useCallback(async (payload: any) => {
    try {
      const response = await getFindAttachServices(payload.cjModeCD);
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
      const payload = createPayload();
      fetchFeeCalculation(payload);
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
              // Thay đổi logic: checkbox giờ sẽ mở modal thay vì tự động tính
              if (e.target.checked) {
                setFeeData((prev) =>
                  prev.map((fee) => {
                    if (fee.id === params.data.id) {
                      return {
                        ...fee,
                        checkbox: true,
                      };
                    }
                    return fee;
                  })
                );
                // Mở modal để chọn container
                handleOpenContainerModal(params.data.id);
              } else {
                // Nếu uncheck, reset về 0 và xóa mapping
                setFeeData((prev) =>
                  prev.map((fee) => {
                    if (fee.id === params.data.id) {
                      const updatedFee = {
                        ...fee,
                        checkbox: false,
                        quantity: 0,
                      };
                      return {
                        ...updatedFee,
                      };
                    }
                    return fee;
                  })
                );

                // Xóa mapping
                setFeeContainerMapping((prev) => {
                  const newMapping = { ...prev };
                  delete newMapping[params.data.id];
                  return newMapping;
                });

                // Clear selection trong modal nếu đang mở
                if (
                  containerGridRef.current &&
                  selectedFeeId === params.data.id
                ) {
                  containerGridRef.current.api.deselectAll();
                }
              }
            }}
          />
        ),
      },
      {
        headerName: t("cjModeCode"),
        field: "cjModeCode",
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
        editable: false,
      },
      {
        field: "cjModeName",
        headerName: t("description"),
        editable: false,
      },
      {
        field: "quantity",
        headerName: t("quantity"),
        editable: false,
      },
    ],
    [t] // Thêm dependencies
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
  // const totalAmount = feeData.reduce((sum, item) => sum + item.amount, 0);
  // const totalTax = feeData.reduce((sum, item) => sum + item.taxAmount, 0);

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

              return {
                ...updatedFee,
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
              return {
                ...updatedFee,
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
      const currentFee = feeData.find((fee) => fee.id === selectedFeeId);

      // Chỉ select container nếu checkbox đang được check
      if (
        currentFee?.checkbox &&
        selectedContainerIds &&
        selectedContainerIds.length > 0
      ) {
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
      } else {
        // Nếu checkbox không được check, clear tất cả selection
        setTimeout(() => {
          const api = containerGridRef.current?.api;
          if (api) {
            api.deselectAll();
          }
        }, 100);
      }
    }
  }, [isContainerModalVisible, selectedFeeId, feeContainerMapping, feeData]);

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
              {/* <div className="info-item">
                <span className="label">{t("taxAmount")}:</span>
                <span className="value">
                  {totalTax.toLocaleString("vi-VN")}
                </span>
              </div> */}

              <div className="info-item">
                <span className="label">{t("address")}:</span>
                <span className="value">{selectedPayer?.address}</span>
              </div>
              {/* <div className="info-item">
                <span className="label">{t("totalAmount")}:</span>
                <span className="value total">
                  {(totalAmount + totalTax).toLocaleString("vi-VN")}
                </span>
              </div> */}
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
                Bảng dịch vụ
              </Divider>

              <AgGridComponent
                gridRef={gridRef}
                rowData={feeData}
                columnDefs={columnDefs}
                maxRowsVisible={1}
                columnFlex={1}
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
