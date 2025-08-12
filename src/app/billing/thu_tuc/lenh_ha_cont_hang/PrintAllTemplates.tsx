/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import TemplateOrder from "./TemplateOrder";

interface ContainerInfo {
  cntrNo: string;
  size: string;
  location: string;
  sealNumber: string;
  weight: string;
  commodityType: string;
  remark: string;
}

interface OrderData {
  orderCode: string;
  issueDate: string;
  expiryDate: string;
  deliverTo: string;
  invoiceNo: string;
  voyage: string;
  receivingMethod: string;
  freeFreeTime: string;
  paymentObject: string;
  paymentObjectName: string;
  shipper: string;
  containers: ContainerInfo[];
  signaturePersonName: string;
}

const PrintAllTemplates = React.forwardRef<
  HTMLDivElement,
  {
    orderData: OrderData;
  }
>(({ orderData }, ref) => {
  return (
    <div ref={ref}>
      <TemplateOrder
        orderCode={orderData.orderCode}
        issueDate={orderData.issueDate}
        expiryDate={orderData.expiryDate}
        deliverTo={orderData.deliverTo}
        invoiceNo={orderData.invoiceNo}
        voyage={orderData.voyage}
        receivingMethod={orderData.receivingMethod}
        freeFreeTime={orderData.freeFreeTime}
        paymentObject={orderData.paymentObject}
        paymentObjectName={orderData.paymentObjectName}
        shipper={orderData.shipper}
        containers={orderData.containers}
        signaturePersonName={orderData.signaturePersonName}
      />
    </div>
  );
});

PrintAllTemplates.displayName = "PrintAllTemplates";

export { PrintAllTemplates };
