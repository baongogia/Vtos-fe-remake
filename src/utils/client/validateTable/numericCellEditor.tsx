import {
  CustomCellEditorProps,
  useGridCellEditor,
} from "@ag-grid-community/react";
import React, { memo, useCallback, useEffect, useRef } from "react";

interface NumericCellEditorProps extends CustomCellEditorProps {
  value: number | null;
  onValueChange: (val: number | null) => void;
  eventKey: string | null;
  cellStartedEdit: boolean;
}

const NumericCellEditor: React.FC<NumericCellEditorProps> = memo(
  ({ value, onValueChange, eventKey, cellStartedEdit }) => {
    const refInput = useRef<HTMLInputElement>(null);

    const updateValue = (val: string) => {
      onValueChange(val === "" ? null : parseInt(val, 10));
    };

    useEffect(() => {
      updateValue(isCharNumeric(eventKey) ? eventKey! : String(value ?? ""));
      if (cellStartedEdit) {
        refInput.current?.focus();
        refInput.current?.select();
      }
    }, [eventKey, cellStartedEdit, value]);

    const isCharNumeric = (charStr: string | null) => {
      return charStr != null && /^\d+$/.test(charStr);
    };

    const isNumericKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
      const charStr = event.key;
      return isCharNumeric(charStr);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (!event.key || event.key.length !== 1 || isNumericKey(event)) {
        return;
      }
      refInput.current?.focus();
      event.preventDefault();
    };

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
        ref={refInput}
        value={value == null ? "" : value}
        onChange={(event) => updateValue(event.target.value)}
        onKeyDown={onKeyDown}
        className="ag-input-field-input"
      />
    );
  }
);

// Add a display name for easier debugging and development
NumericCellEditor.displayName = "NumericCellEditor";

export default NumericCellEditor;
