/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import TemplateOrder from "./TemplateOrder";

const PrintAllTemplates = React.forwardRef<
  HTMLDivElement,
  {
    orderData: any;
  }
>(({ orderData }, ref) => {
  return (
    <div ref={ref}>
      <TemplateOrder {...orderData} />
    </div>
  );
});

PrintAllTemplates.displayName = "PrintAllTemplates";

export { PrintAllTemplates };
