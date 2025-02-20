import React from 'react'
interface TemplateProp {
    text: string;
  }
const TemplatePrint = React.forwardRef<HTMLDivElement, TemplateProp>(
  ({ text }, ref) => {
    console.log(text);
    
  return (
    <div ref={ref} className="print-container">TemplatePrint {text}</div>
  )
}
);

export default TemplatePrint

TemplatePrint.displayName = "TemplatePrint";