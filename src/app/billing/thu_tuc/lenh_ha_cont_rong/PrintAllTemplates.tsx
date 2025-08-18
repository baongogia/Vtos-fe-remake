/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import TemplateOrder from "./TemplateOrder";
import TemplateOrderLift from "./TemplateOrderLift";

interface PrintAllTemplatesProps {
  orderData?: any;
  orderDataList?: any;
  templateType?: "order" | "lift";
}

const PrintAllTemplates = React.forwardRef<
  HTMLDivElement,
  PrintAllTemplatesProps
>(({ orderData, orderDataList, templateType = "order" }, ref) => {
  return (
    <div ref={ref}>
      {templateType === "order" && orderData && orderData.containers && (
        <>
          {orderData.containers.map((container: any, index: number) => (
            <div
              key={index}
              style={{
                pageBreakAfter:
                  index < orderData.containers.length - 1 ? "always" : "auto",
              }}
            >
              <TemplateOrder
                data={{
                  ...orderData,
                  containers: [container], // Chỉ truyền 1 container cho mỗi trang
                }}
              />
            </div>
          ))}
        </>
      )}

      {templateType === "lift" && orderDataList && (
        <TemplateOrderLift data={orderDataList} />
      )}
    </div>
  );
});

PrintAllTemplates.displayName = "PrintAllTemplates";

export { PrintAllTemplates };
