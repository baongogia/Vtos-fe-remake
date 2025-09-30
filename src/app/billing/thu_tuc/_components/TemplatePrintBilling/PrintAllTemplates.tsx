/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback } from "react";
import dayjs from "dayjs";
import TemplateOrderLift from "./TemplateOrderLift";
import TemplateOrder from "./TemplateOrder";

interface PrintAllTemplatesProps {
  orderData?: any;
  orderDataList?: any;
  templateType?: "order" | "lift";
  rawPrintData?: any; // Add this to pass raw print data
}

const PrintAllTemplates = React.forwardRef<
  HTMLDivElement,
  PrintAllTemplatesProps
>(({ orderData, orderDataList, templateType = "order", rawPrintData }, ref) => {
  const mapPrintItemsToOrderData = useCallback((items: any[]) => {
    if (!items || items.length === 0) return null;
    const f = items[0];
    const etaEtd = [
      dayjs(f.eta).format("DD/MM/YYYY HH:mm"),
      dayjs(f.etd).format("DD/MM/YYYY HH:mm"),
    ]
      .filter(Boolean)
      .join(" - ");
    return {
      orderCode: f.orderNo || "",
      issueDate: dayjs(f.issueDate).format("DD/MM/YYYY HH:mm"),
      expiryDate: f.expDate ? dayjs(f.expDate).format("DD/MM/YYYY HH:mm") : "",
      deliverTo: f.cusName || f.shipperName || "",
      billBookingNo: f.bookingNo ? f.bookingNo : f.blBkNo || "",
      validTo: dayjs(f.expDate).format("DD/MM/YYYY HH:mm"),
      vesselName: f.shipName || "",
      voyageNo: f.imExVoy || "",
      etaEtd,
      operator: f.oprCode || "",
      invoiceNo: f.invNo || f.draftInvNo || "",
      receivingMethod: f.dMethodCd || "",
      placeStopOff: f.retLocation || "",
      localForeign: f.isLocal === "L" ? "Nội" : "Ngoại",
      freeFreeTime: f.freeDay || "",
      signaturePersonName: f.nameDd || "",
      containers: items.map((it) => ({
        cntrNo: it.cntrNo || "",
        size: it.isoSztp || "",
        location: it.yardPosition || "",
        sealNumber: it.sealNo || "",
        weight: it.cmdWeight || "",
        commodityType: it.cargoTypeName || it.cargoType || "",
        remark: it.remark || "",
        cjModeName: it.cjModeName || "",
      })),
    };
  }, []);

  const mapPrintItemsToLiftData = useCallback((items: any) => {
    if (!items || items.orders.length === 0) return null;
    const f = items.orders[0];

    const paymentLabel =
      (f.paymentType ?? "").toUpperCase() === "C" ? "CREDIT" : "CASH";
    const transportLabel =
      (f.isTruckBarge ?? "").toUpperCase() === "T" ? "XE" : "SÀ LAN";

    return {
      soLenhGiaoNhan: f.orderNo || f.pinCode || "",
      soBillBooking: f.bookingNo ? f.bookingNo : f.blBkNo || "",
      phuongAn: f.dMethodCd || "",
      kieuThanhToan: paymentLabel,
      hangKhaiThac: f.oprCode || "",
      ngay: dayjs(f.issueDate).format("DD/MM/YYYY HH:mm") || "",
      hieuUocDen: dayjs(f.expDate).format("DD/MM/YYYY HH:mm") || "",
      phuongXa: transportLabel,
      phuocGiaoNhan: f.dMethodCd || "",
      phatHanhBoi: f.nameDd || "",
      noiDongRoi: f.retLocation || "",
      chiTietChuHang: {
        chuHang: f.shipperName || "",
        daiDienBoi: f.nameDd || "",
        soCMND: f.personalId || "",
        diaChi: f.address || "",
        ghiChu: f.note || "",
      },
      chiTietTau: {
        tenTau: f.shipName || "",
        chuyenBayDau: f.imExVoy || "",
        ngayKetThuc: dayjs(f.berthDate).format("DD/MM/YYYY HH:mm") || "",
      },
      thongTinContainer: items.containerCount,
      containers: items.orders.map((it: any) => ({
        container: it.cntrNo || "",
        szTp: it.isoSztp || "",
        fe: (it.status || "").toUpperCase(),
        hangHoa: it.cargoTypeName || "",
        trongLuong: it.cmdWeight || "",
        temperature: it.temperature || "",
        class: it.class || "",
        unno: it.unno || "",
        note: it.remark || "",
        seal: it.sealNo || "",
        position: it.yardPosition || "",
        cjModeName: it.cjModeName || "",
      })),
      nguoiPhatHanh: f.nameDd || "",
    };
  }, []);

  // Process data if rawPrintData is provided
  const processedOrderData =
    rawPrintData && templateType === "order"
      ? mapPrintItemsToOrderData(rawPrintData.orders)
      : orderData;

  const processedLiftData =
    rawPrintData && templateType === "lift"
      ? mapPrintItemsToLiftData(rawPrintData)
      : orderDataList;

  return (
    <div ref={ref}>
      {templateType === "order" &&
        processedOrderData &&
        processedOrderData.containers && (
          <>
            {processedOrderData.containers.map(
              (container: any, index: number) => (
                <div
                  key={index}
                  style={{
                    pageBreakAfter:
                      index < processedOrderData.containers.length - 1
                        ? "always"
                        : "auto",
                  }}
                >
                  <TemplateOrder
                    data={{
                      ...processedOrderData,
                      containers: [container], // Chỉ truyền 1 container cho mỗi trang
                    }}
                  />
                </div>
              )
            )}
          </>
        )}

      {templateType === "lift" && processedLiftData && (
        <TemplateOrderLift data={processedLiftData} />
      )}
    </div>
  );
});

PrintAllTemplates.displayName = "PrintAllTemplates";

export { PrintAllTemplates };
