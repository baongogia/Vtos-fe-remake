/* eslint-disable @typescript-eslint/no-explicit-any */
import React, {
    forwardRef,
    useImperativeHandle,
    useRef,
    useState,
  } from "react";
  import { TimePicker } from "antd";
  import dayjs, { Dayjs } from "dayjs";
  import { ICellEditorParams } from "@ag-grid-community/core";
  
  interface TimePickerCellEditorProps extends ICellEditorParams {
    format?: string;
  }
  
  const AntdTimePickerCellEditor = forwardRef(
    (props: TimePickerCellEditorProps, ref) => {
      const format = props.format || "HH:mm:ss";
  
      let initialValue: Dayjs | null = null;
  
      console.log("Cell editor props.value:", props.value); // Debug here
  
      if (props.value) {
        if (typeof props.value === "string") {
          initialValue = dayjs(props.value, format);
        } else if (props.value instanceof Date) {
          initialValue = dayjs(props.value);
        } else if ((props.value as any)._isAMomentObject) {
          initialValue = dayjs((props.value as any).format(format), format);
        }
      }
  
      const [value, setValue] = useState<Dayjs>(
        initialValue ?? dayjs("00:00:00", format)
      );
            const timePickerRef = useRef<any>(null);
  
      useImperativeHandle(ref, () => ({
        getValue: () => value?.format(format),
        isCancelBeforeStart: () => false,
        isCancelAfterEnd: () => false,
        afterGuiAttached: () => {
          setTimeout(() => {
            timePickerRef.current?.focus?.();
          });
        },
      }));
  
      const handleChange = (newValue: Dayjs | null) => {
        setValue(newValue ?? dayjs("00:00:00", format));
        setTimeout(() => {
          props.stopEditing();
        }, 0);
      };
  
      return (
        <div style={{ width: "100%", height: "100%" }}>
          <TimePicker
            ref={timePickerRef}
            value={value}
            onChange={handleChange}
            format={format}
            style={{ width: "100%" }}
            minuteStep={5}
          />
        </div>
      );
    }
  );
  
  
  AntdTimePickerCellEditor.displayName = "AntdTimePickerCellEditor";
  
  export default AntdTimePickerCellEditor;
  