/* eslint-disable @typescript-eslint/no-explicit-any */
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Select, Spin } from "antd";
import { ICellEditorParams } from "@ag-grid-community/core";
import type { SelectProps } from "antd";

interface AntdSelectCellEditorProps extends ICellEditorParams {
  values?: { label: string; value: string }[];
  onValueChange?: (newValue: string, oldValue: string) => any;
  onScroll?: (itemIndex: number) => void;
  allowAddOption?: boolean;
  openOutside?: boolean; // New prop to control dropdown opening
}

const AntdSelectCellEditor = forwardRef(
  (props: AntdSelectCellEditorProps, ref) => {
    // Make sure to handle the case where props.value might be undefined
    const [value, setValue] = useState<string | undefined>(props.value);
    const [options, setOptions] = useState<SelectProps["options"]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const selectRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Initialize options
    useEffect(() => {
      setOptions(props.values || []);
    }, [props.values]);

    // Handle change event
    const handleChange = (newValue: string) => {
      setValue(newValue);

      if (props.onValueChange) {
        const validatedValue = props.onValueChange(newValue, props.value);
        if (validatedValue !== undefined) {
          setValue(validatedValue);
        }
      }

      // This helps with AG-Grid auto-completion on selection
      setTimeout(() => {
        props.stopEditing();
      }, 0);
    };

    // Handle search filtering
    const handleSearch = (input: string) => {
      if (!input) {
        setOptions(props.values || []);
        return;
      }

      setLoading(true);

      // Simulate async search with timeout
      setTimeout(() => {
        const filtered = (props.values || []).filter(
          (option) =>
            option.label.toLowerCase().includes(input.toLowerCase()) ||
            option.value.toLowerCase().includes(input.toLowerCase())
        );
        setOptions(filtered);
        setLoading(false);
      }, 300);
    };

    // Handle dropdown scroll
    const handlePopupScroll = (e: React.UIEvent<HTMLDivElement>) => {
      if (!props.onScroll) return;

      const target = e.target as HTMLElement;
      const scrollTop = target.scrollTop;
      const itemHeight = 32; // Default height of antd select items

      // Calculate approximate item index
      const currentItemIndex = Math.floor(scrollTop / itemHeight);
      props.onScroll(currentItemIndex);
    };

    // Calculate dropdown position to avoid being cut off
    const calculatePosition = () => {
      if (!containerRef.current) return {};

      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      const spaceAbove = rect.top;

      // Check if there's more space above than below
      const placement =
        spaceBelow < 200 && spaceAbove > spaceBelow ? "top" : "bottom";

      return {
        placement,
      };
    };

    // AgGrid required interface
    useImperativeHandle(ref, () => {
      return {
        getValue() {
          return value;
        },
        isCancelBeforeStart() {
          return false;
        },
        isCancelAfterEnd() {
          return false;
        },
        // This ensures proper focus behavior in AG-Grid
        afterGuiAttached() {
          if (selectRef.current) {
            selectRef.current.focus();
            // Open dropdown immediately if openOutside is true or not specified
            if (props.openOutside !== false) {
              setTimeout(() => {
                if (selectRef.current?.select) {
                  selectRef.current.select.open = true;
                }
              }, 10);
            }
          }
        },
      };
    });

    // Focus the select when the editor is mounted
    useEffect(() => {
      window.setTimeout(() => {
        selectRef.current?.focus();
      }, 10);
    }, []);

    // Position dropdown based on available space
    const dropdownProps = calculatePosition();

    // Determine if the dropdown should be open initially
    // If openOutside is explicitly false, don't open automatically
    const initiallyOpen = props.openOutside !== false;

    return (
      <div ref={containerRef} style={{ width: "100%", height: "100%" }}>
        <Select
          ref={selectRef}
          showSearch
          value={value}
          placeholder="Select a value"
          defaultActiveFirstOption={false}
          filterOption={false}
          onSearch={handleSearch}
          onChange={handleChange}
          notFoundContent={loading ? <Spin size="small" /> : null}
          style={{ width: "100%" }}
          options={options}
          onPopupScroll={handlePopupScroll}
          virtual
          listHeight={256}
          popupMatchSelectWidth={false}
          dropdownStyle={{ minWidth: "200px" }}
          dropdownAlign={{
            points:
              dropdownProps.placement === "top" ? ["tc", "bc"] : ["bc", "tc"],
            offset: [0, 4],
          }}
          getPopupContainer={() => document.body}
          open={initiallyOpen}
        />
      </div>
    );
  }
);

AntdSelectCellEditor.displayName = "AntdSelectCellEditor";

export default AntdSelectCellEditor;
