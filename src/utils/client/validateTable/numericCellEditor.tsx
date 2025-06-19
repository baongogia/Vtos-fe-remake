import {
  CustomCellEditorProps,
  useGridCellEditor,
} from "@ag-grid-community/react";
import React, { memo, useCallback, useEffect, useRef, useState } from "react";

interface NumericCellEditorProps extends CustomCellEditorProps {
  value: string | null;
  onValueChange: (val: string | null) => void;
  eventKey: string | null;
  cellStartedEdit: boolean;
}

const NumericCellEditor: React.FC<NumericCellEditorProps> = memo(
  ({ value: initialValue, onValueChange, cellStartedEdit }) => {
    const refInput = useRef<HTMLInputElement>(null);
    const [value, setValue] = useState<string>(initialValue ?? "");

    const isCharNumeric = (charStr: string | null) => {
      return charStr != null && /^[0-9]$/.test(charStr ?? "");
    };

    const isNumericKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
      const charStr = event.key;
      return isCharNumeric(charStr);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (!event.key || event.key.length !== 1 || isNumericKey(event)) {
        return;
      }
      event.preventDefault();
    };

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      if (/^\d*$/.test(val)) {
        setValue(val);
        onValueChange(val === "" ? null : val);
      }
    };

    useEffect(() => {
      if (cellStartedEdit) {
        refInput.current?.focus();
        refInput.current?.select();
      }
    }, [cellStartedEdit]);

    const focusIn = useCallback(() => {
      refInput.current?.focus();
      refInput.current?.select();
      console.log("NumericCellEditor.focusIn()");
    }, []);

    const focusOut = useCallback(() => {
      console.log("NumericCellEditor.focusOut()");
    }, []);

    useGridCellEditor({
      focusIn,
      focusOut,
    });

    return (
      <input
        style={{ height: "100%" }}
        ref={refInput}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        className="ag-input-field-input"
      />
    );
  }
);

// Add a display name for easier debugging and development
NumericCellEditor.displayName = "NumericCellEditor";

export default NumericCellEditor;
