/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { ContainerData } from "@/model/billing/containerData";
import { getFindAttachServices } from "@/services/ca/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { EditOutlined } from "@ant-design/icons";
import { Card, Checkbox, Divider, Modal } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

interface ActachedServicesProps {
  containerListData?: ContainerData[];
  filterRef?: React.Ref<FilterRef>;
  onPayloadCreated?: (payload: any) => void;
}

export default function ActachedServices({
  containerListData = [],
  onPayloadCreated,
  filterRef,
}: ActachedServicesProps) {
  const gridRef = useRef<AgGridReact>(null);
  const containerGridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");

  // Sử dụng ref để lưu trữ callbacks không ổn định
  const filterRefRef = useRef(filterRef);
  const onPayloadCreatedRef = useRef(onPayloadCreated);

  // Cập nhật refs khi props thay đổi
  useEffect(() => {
    filterRefRef.current = filterRef;
    onPayloadCreatedRef.current = onPayloadCreated;
  });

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

  // Effect để tự động gọi API khi containerListData thay đổi
  useEffect(() => {
    if (containerListData.length > 0) {
      fetchFeeCalculation();
    }
  }, [containerListData.length, fetchFeeCalculation]);

  // Effect riêng để tạo payload khi feeContainerMapping hoặc containerListData thay đổi
  useEffect(() => {
    if (containerListData.length > 0) {
      // Tạo payload trực tiếp
      const currentFilterRef = filterRefRef.current;
      const filterFormValues =
        currentFilterRef &&
        typeof currentFilterRef !== "function" &&
        "current" in currentFilterRef &&
        currentFilterRef.current
          ? currentFilterRef.current.getFormValues()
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
      const updatedContainerListData = containerListData.map((container) => {
        const containerId = container.unitKey || container.cntrNo;
        const attachedServices = (
          containerToFeesMapping[containerId] || []
        ).map((srvId) => ({
          srvMoreId: srvId,
        }));
        return {
          ...container,
          vgm: container.vgm ? 1 : 0,
          oldStackingAmount: container.stackingAmount || 0,
          attachedServices: attachedServices,
        };
      });

      // Get payer information from filter form values
      const selectedPayerCode = filterFormValues.paymentObject || "";
      const paymentType = filterFormValues.paymentType || "M";
      const payerType = filterFormValues.payerType || "CNS";
      const taxCode = filterFormValues.taxCode || "";

      const payload = {
        cjModeCD: "CAPR",
        dMethodCD: hasBargeInfo ? "BAI-SALAN" : "BAI-XE",
        issueDate: dayjs().toISOString(),
        expDate: filterFormValues.cutoffTime?.toISOString() || "",
        do: filterFormValues.deliveryOrder || "",
        bookingNo: filterFormValues.bookingNumber || "",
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
        cusCode: selectedPayerCode,
        taxCode: taxCode,
        payerType: payerType,
        paymentType: paymentType,
        listCont: updatedContainerListData,
      };

      console.log("Payload created in effect:", payload);

      // Gọi callback nếu có
      if (onPayloadCreatedRef.current) {
        onPayloadCreatedRef.current(payload);
      }
    }
  }, [feeContainerMapping, containerListData]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t] // handleOpenContainerModal and selectedFeeId are used but defined later, safe to ignore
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
        editTable: false,
      },
    ],
    [t]
  );

  // Tính tổng các giá trị
  // const totalAmount = feeData.reduce((sum, item) => sum + item.amount, 0);
  // const totalTax = feeData.reduce((sum, item) => sum + item.taxAmount, 0);
  console.log("feeContainerMapping:", feeContainerMapping);

  const handleConfirmSelection = () => {
    if (containerGridRef.current && selectedFeeId) {
      const selectedRows = containerGridRef.current.api.getSelectedRows();
      console.log("Selected containers:", selectedRows);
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
      <>
        {/* <Row gutter={16}>
          <Col span={24}> */}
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
            maxRowsVisible={3}
            columnFlex={1}
            rowSelection="multiple"
            showActionButtons={false}
          />
        </Card>
        {/* </Col> */}
        {/* <Col span={8}>
            {" "}
            <Card className="table-card">
              <Divider
                style={{
                  color: "orange",
                  fontWeight: "bold",
                  borderColor: "orange",
                  margin: "0 0 16px 0",
                }}
              >
                Chọn Container cho dịch vụ
              </Divider>
              <AgGridComponent
                gridRef={containerGridRef}
                rowData={containerData}
                columnDefs={containerColumnDefs}
                maxRowsVisible={5}
                columnFlex={1}
                rowSelection="multiple"
                showActionButtons={false}
              />
            </Card>
          </Col> */}
        {/* </Row> */}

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
    </div>
  );
}
