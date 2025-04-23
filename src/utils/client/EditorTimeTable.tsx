// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, {
//     forwardRef,
//     useImperativeHandle,
//     useRef,
//     useState,
//   } from "react";
//   import { TimePicker } from "antd";
//   import dayjs, { Dayjs } from "dayjs";
//   import { ICellEditorParams } from "@ag-grid-community/core";
  
//   interface TimePickerCellEditorProps extends ICellEditorParams {
//     format?: string;
//   }
  
//   const AntdTimePickerCellEditor = forwardRef(
//     (props: TimePickerCellEditorProps, ref) => {
//       const format = props.format || "HH:mm:ss";
  
//       let initialValue: Dayjs | null = null;
  
//       console.log("Cell editor props.value:", props.value); // Debug here
  
//       if (props.value) {
//         if (typeof props.value === "string") {
//           initialValue = dayjs(props.value, format);
//         } else if (props.value instanceof Date) {
//           initialValue = dayjs(props.value);
//         } else if ((props.value as any)._isAMomentObject) {
//           initialValue = dayjs((props.value as any).format(format), format);
//         }
//       }
  
//       const [value, setValue] = useState<Dayjs>(
//         initialValue ?? dayjs("00:00:00", format)        
//       );
//             const timePickerRef = useRef<any>(null);
  
//       useImperativeHandle(ref, () => ({
//         getValue: () => value?.format(format),
//         isCancelBeforeStart: () => false,
//         isCancelAfterEnd: () => false,
//         afterGuiAttached: () => {
//           setTimeout(() => {
//             timePickerRef.current?.focus?.();
//           });
//         },
//       }));
  
//       // const handleChange = (newValue: Dayjs | null) => {
//       //   console.log("New Time Value Selected:", newValue?.format(format));

//       //   setValue(newValue ?? dayjs("00:00:00", format));
//       //   setTimeout(() => {
//       //     props.stopEditing();
//       //   }, 0);
//       // };
  
//       return (
//         <div style={{ width: "100%", height: "100%" }}>
//           <TimePicker
//   ref={timePickerRef}
//   value={value}
//   onChange={(newValue) => {
//     setValue(newValue ?? dayjs("00:00:00", format));
//     // setTimeout để đảm bảo TimePicker không bị đóng trước khi chọn xong
//     setTimeout(() => {
//       props.stopEditing();
//     }, 150); // để nhỏ delay cũng được
//   }}
//   format={format}
//   style={{ width: "100%" }}
//   open // giữ panel mở
// />
//         </div>
//       );
//     }
//   );
  
  
//   AntdTimePickerCellEditor.displayName = "AntdTimePickerCellEditor";
  
//   export default AntdTimePickerCellEditor;
  




// TimePickerCellEditor.ts
import { ICellEditorComp } from "ag-grid-community";
import "./style.scss";

export class TimePickerCellEditor implements ICellEditorComp {
  private eInput: HTMLInputElement;

  constructor() {
    this.eInput = document.createElement("input");
    this.eInput.type = "time"; // ✅ CHỈ chọn giờ
    this.eInput.step = "1"; // ✅ Cho phép chọn giây (HH:mm:ss)
    this.eInput.style.width = "100%";
    this.eInput.style.height = "100%";
    this.eInput.style.padding = "12px";
  }

  init(params: { value: string }): void {
    const value = params.value || "";

    // Nếu là ISO hoặc định dạng có thể parse được
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const seconds = String(date.getSeconds()).padStart(2, "0");
      this.eInput.value = `${hours}:${minutes}:${seconds}`;
    } else if (/^\d{2}:\d{2}(:\d{2})?$/.test(value)) {
      // Nếu value đã đúng định dạng HH:mm hoặc HH:mm:ss
      this.eInput.value = value;
    } else {
      this.eInput.value = "00:00:00";
    }
  }

  getGui(): HTMLInputElement {
    return this.eInput;
  }

  getValue(): string {
    return this.eInput.value || "00:00:00"; // Trả về HH:mm:ss
  }

  afterGuiAttached(): void {
    this.eInput.focus();
  }

  destroy(): void {
    // Clean up nếu cần
  }

  isPopup(): boolean {
    return true;
  }
}
