/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import TemplateBay from "./templateBay";
interface BlockData {
  portCD: string;
  backColor: string;
  foreColor?: string;
}
const PrintAllTemplates = React.forwardRef<
  HTMLDivElement,
  {
    selectedOptions: string[];
    blockData: BlockData[];
    selectedColor: boolean;
    data: string[];
  }
>(({ selectedOptions, blockData, selectedColor, data }, ref) => {
  return (
    <div ref={ref}>
      {selectedOptions?.map((portType) => (
        <div key={portType}>
          <TemplateBay
            blockData={blockData}
            pod={portType}
            selectedColor={selectedColor}
            dataPrint={data}
          />
        </div>
      ))}
    </div>
  );
});

PrintAllTemplates.displayName = "PrintAllTemplates";

export { PrintAllTemplates };
