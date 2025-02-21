import React from "react";
import TemplatePrint, { PrintData } from "./templatePrint";

interface PrintAllTemplatesProps {
  // selectedOptions: string[]; // Nếu cần dùng để lọc hoặc nhóm theo option nào đó
  blockData: PrintData[]; // Dữ liệu của tất cả các container
  // selectedColor: boolean; // Nếu có logic hiển thị theo màu (có thể sử dụng tùy ý)
}

const PrintAllTemplates = React.forwardRef<
  HTMLDivElement,
  PrintAllTemplatesProps
>(({ blockData }, ref) => {
  return (
    <div ref={ref}>
      {blockData.length === 0 ? (
        <p>Không có dữ liệu nào để in</p>
      ) : (
        blockData.map((data, idx) => (
          <div key={idx} style={{ pageBreakAfter: "always" }}>
            <TemplatePrint
              dataPrint={data}
              text={`Trang ${idx + 1}`}
            />
          </div>
        ))
      )}
    </div>
  );
});

PrintAllTemplates.displayName = "PrintAllTemplates";
export { PrintAllTemplates };
