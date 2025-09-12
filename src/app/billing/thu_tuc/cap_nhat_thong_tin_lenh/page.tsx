"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useMemo, useState } from "react";
import Filter from "./filter";
import ContainerList from "./containerList";
import "./index.scss";
import { showSuccess } from "@/hooks/useNotification";

type Order = {
  orderNo: string;
  orderDate: string;
  dueDate: string;
  shipYearVoy: string;
  blNo: string;
  owner: string;
  payerType: string;
  payMethod: string;
  plan: string;
  contractNo: string;
  ptcNo: string;
};

type Container = Record<string, unknown>;

function Page() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [containers, setContainers] = useState<Container[]>([]);
  const [editedContainers, setEditedContainers] = useState<
    { id: string; data: Container }[]
  >([]);

  // Mock: data source used when searching until API integration
  const allOrders: Order[] = useMemo(
    () => [
      {
        orderNo: "OD2409001",
        orderDate: "2025-09-10",
        dueDate: "2025-09-20",
        shipYearVoy: "EVERGREEN/2025/V001",
        blNo: "BL123456789",
        owner: "ABC Logistics",
        payerType: "CTY",
        payMethod: "TM",
        plan: "Giao nhập",
        contractNo: "HD-2025-001",
        ptcNo: "PTC-0001",
      },
      {
        orderNo: "OD2409002",
        orderDate: "2025-09-11",
        dueDate: "2025-09-22",
        shipYearVoy: "MAERSK/2025/V145",
        blNo: "BL987654321",
        owner: "XYZ Trading",
        payerType: "CN",
        payMethod: "CK",
        plan: "Giao xuất",
        contractNo: "HD-2025-045",
        ptcNo: "PTC-0002",
      },
      {
        orderNo: "OD2409003",
        orderDate: "2025-09-11",
        dueDate: "2025-09-25",
        shipYearVoy: "CMA CGM/2025/V012",
        blNo: "BL555666777",
        owner: "Delta Co.",
        payerType: "CTY",
        payMethod: "TT",
        plan: "Lưu bãi",
        contractNo: "HD-2025-078",
        ptcNo: "PTC-0003",
      },
    ],
    []
  );

  const allContainersByOrder: Record<string, Container[]> = useMemo(
    () => ({
      OD2409001: [
        {
          bookingNo: "BK2409001",
          edoNo: "EDO-001",
          contNo: "TEMU1234567",
          size: "20GP",
          isoSize: "22G1",
          operator: "EMC",
          shipYearVoy: "EVERGREEN/2025/V001",
          pod: "HCM",
          fpod: "LAX",
          cargoType: "Hàng khô",
          commodity: "Thiết bị điện",
          sealNo: "SE12345",
          sealNo1: "SE67890",
          domesticForeign: "Ngoại",
          completed: "No",
          transship: "Không",
          deliveryPort: "Cát Lái",
          consigneeName: "Nguyễn Văn A",
          idPhone: "0123456789",
          email: "a@example.com",
          bargeYearVoy: "SL-01/2025/V01",
          note: "Hẹn 14h",
          weightTons: 18.5,
          temperature: -5,
          ventilation: 5,
          ventilationUnit: "CBM/H",
          imdgClass: "3",
          unno: "1203",
          emptyReturnPlace: "ICD Tân Cảng",
          storageFree: "3 ngày",
        },
      ],
      OD2409002: [
        {
          bookingNo: "BK2409002",
          edoNo: "EDO-002",
          contNo: "TRHU7654321",
          size: "40HC",
          isoSize: "45G1",
          operator: "MAE",
          shipYearVoy: "MAERSK/2025/V145",
          pod: "HCM",
          fpod: "SIN",
          cargoType: "Lạnh",
          commodity: "Thực phẩm đông lạnh",
          sealNo: "SE54321",
          sealNo1: "SE09876",
          domesticForeign: "Ngoại",
          completed: "Yes",
          transship: "Có",
          deliveryPort: "Hiệp Phước",
          consigneeName: "Trần Thị B",
          idPhone: "0987123456",
          email: "b@example.com",
          bargeYearVoy: "SL-03/2025/V02",
          note: "Ưu tiên",
          weightTons: 23.2,
          temperature: -18,
          ventilation: 0,
          ventilationUnit: "CBM/H",
          imdgClass: "",
          unno: "",
          emptyReturnPlace: "ICD Long Bình",
          storageFree: "5 ngày",
        },
      ],
      OD2409003: [],
    }),
    []
  );

  const handleSearch = (values: Record<string, unknown>) => {
    const filtered = allOrders.filter((o) => {
      const orderNo = (values.orderNo as string) || "";
      const contNo = (values.contNo as string) || "";
      const pinNo = (values.pinNo as string) || "";
      const matchesOrderNo = orderNo ? o.orderNo.includes(orderNo) : true;
      const matchesContNo = contNo ? true : true;
      const matchesPinNo = pinNo ? true : true;
      return matchesOrderNo && matchesContNo && matchesPinNo;
    });
    setOrders(filtered);
    setContainers([]);
  };

  const handleSelectOrder = (params: unknown) => {
    const p = params as { data?: { orderNo?: string } };
    const ordNo = p?.data?.orderNo || "";
    const rows = allContainersByOrder[ordNo] || [];
    setContainers(rows);
    setEditedContainers([]);
  };

  const handleContainerCellChanged = (params: unknown) => {
    const p = params as { data?: Record<string, unknown> } & {
      colDef?: { field?: string };
      newValue?: unknown;
      oldValue?: unknown;
    };
    const row = p?.data || {};
    const rowId =
      (row as { contNo?: string; id?: string })?.contNo ||
      (row as { id?: string })?.id ||
      JSON.stringify(row);
    setEditedContainers((prev: { id: string; data: Container }[]) => {
      const idx = prev.findIndex((x: { id: string }) => x.id === rowId);
      const updated: { id: string; data: Container } = { id: rowId, data: row };
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [...prev, updated];
    });
  };

  const handleSave = () => {
    showSuccess("Lưu dữ liệu thành công");
    console.log("updateOrder payload:", editedContainers);
  };

  return (
    <div className="update-order-page">
      <LayoutContent
        layoutType={3}
        option={{
          sizeAdjust: [3, 7],
          floatButton: false,
        }}
        content1={
          <Filter
            orders={orders}
            onSearch={handleSearch}
            onSelectOrder={handleSelectOrder}
            onSave={handleSave}
          />
        }
        content2={
          <ContainerList
            rowData={containers}
            onCellValueChanged={handleContainerCellChanged}
          />
        }
      />
    </div>
  );
}

export default Page;
