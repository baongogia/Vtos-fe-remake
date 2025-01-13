/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColDef, ColGroupDef } from "@ag-grid-community/core";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

export const excelUtils = {
  exportToExcelSimple: ({
    columns,
    data,
    fileName,
    decorated = false, // Flag to control header decoration
  }: {
    columns: any[]; // Column definitions
    data: any[]; // Table data
    fileName: string; // Output file name
    decorated?: boolean; // Whether to apply header decoration
  }) => {
    console.log(columns);
    const flattenColumns = (columns: any[]) => {
      const flattened: { field: string; headerName: string }[] = [];
      columns.forEach((col) => {
        if (col.field && col.headerName) {
          flattened.push({ field: col.field, headerName: col.headerName });
        }
        if (col.children) {
          flattened.push(...flattenColumns(col.children));
        }
      });
      return flattened;
    };

    // Flatten columns and extract field names and headers
    const flattenedColumns = flattenColumns(columns);
    const headers = flattenedColumns.map(({ headerName }) => headerName); // For display in Excel
    const fields = flattenedColumns.map(({ field }) => field);

    // Initialize ExcelJS workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("ExportData");

    // Add headers (display headers)
    const headerRow = worksheet.addRow(headers);

    if (decorated) {
      // Apply light blue color decoration to header row only
      headerRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "e6f7ff" }, // Light blue background for header
        };
        cell.font = { bold: true }; // Bold text for headers
        cell.alignment = { vertical: "middle", horizontal: "center" }; // Center align
        cell.border = {
          top: { style: "thin", color: { argb: "c7d6de" } },
          left: { style: "thin", color: { argb: "c7d6de" } },
          bottom: { style: "thin", color: { argb: "c7d6de" } },
          right: { style: "thin", color: { argb: "c7d6de" } },
        };
      });
    }

    // Add data rows using the fields
    data.forEach((row, rowIndex) => {
      const rowData = fields.map((field) => row[field] || "");
      const dataRow = worksheet.addRow(rowData);

      if (decorated) {
        // Apply alternating row colors and borders
        dataRow.eachCell((cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: rowIndex % 2 === 0 ? "FFFFFF" : "F6FAFF" }, // Alternating row color
          };
          cell.alignment = { vertical: "middle", horizontal: "left" }; // Left align for data
          cell.border = {
            top: { style: "thin", color: { argb: "c7d6de" } },
            left: { style: "thin", color: { argb: "c7d6de" } },
            bottom: { style: "thin", color: { argb: "c7d6de" } },
            right: { style: "thin", color: { argb: "c7d6de" } },
          };
        });
      }
    });

    // Auto-fit column widths
    worksheet.columns.forEach((col, i) => {
      col.width = headers[i].length < 15 ? 15 : headers[i].length + 5;
    });

    // Write the file
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, fileName);
    });
  },

  importToAdd: async ({
    file,
    columns,
    existingData,
    onSuccess,
    onError,
  }: {
    file: File;
    columns: { field: string; headerName: string }[];
    existingData: any[];
    onSuccess: (newData: any[]) => void;
    onError: (error: Error) => void;
  }) => {
    try {
      // Load the Excel file using ExcelJS
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());

      const worksheet = workbook.worksheets[0]; // read first sheet

      // Extract headers from the first row of the worksheet
      const headers = worksheet.getRow(1).values as string[];

      // Create a dynamic field mapping based on headers and columns
      const fieldMapping = headers.reduce((acc, header, index) => {
        const column = columns.find((col) => col.headerName === header);
        if (column) {
          acc[index] = column.field;
        }
        return acc;
      }, {} as Record<number, string>);

      // Parse the remaining rows and map them to the corresponding fields
      const newData: any[] = [];
      worksheet.eachRow((row, rowIndex) => {
        if (rowIndex === 1) return; //
        const rowData: any = {};
        row.eachCell((cell, colIndex) => {
          const field = fieldMapping[colIndex];
          if (field) {
            rowData[field] = cell.value;
          }
        });
        newData.push(rowData);
      });
      const existingIds = new Set(existingData.map((item) => item.cntrNo));
      const filteredData = newData.filter(
        (item) => !existingIds.has(item.cntrNo)
      );

      onSuccess(filteredData);
    } catch (error) {
      onError(error as Error);
    }
  },

  importToReplace: async ({
    file,
    columns,
    onSuccess,
    onError,
  }: {
    file: File;
    columns: { field: string; headerName: string }[];
    onSuccess: (newData: any[]) => void;
    onError: (error: Error) => void;
  }) => {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const worksheet = workbook.worksheets[0];

      // Extract headers from the first row of the worksheet
      const headers = worksheet.getRow(1).values as string[];

      // Create a dynamic field mapping based on headers and columns
      const fieldMapping = headers.reduce((acc, header, index) => {
        const column = columns.find((col) => col.headerName === header);
        if (column) {
          acc[index] = column.field; // Map column index to field
        }
        return acc;
      }, {} as Record<number, string>);

      // Parse the remaining rows and map them to the corresponding fields
      const newData: any[] = [];
      worksheet.eachRow((row, rowIndex) => {
        if (rowIndex === 1) return;
        const rowData: any = {};
        row.eachCell((cell, colIndex) => {
          const field = fieldMapping[colIndex];
          if (field) {
            rowData[field] = cell.value;
          }
        });
        newData.push(rowData);
      });

      onSuccess(newData);
    } catch (error) {
      onError(error as Error);
    }
  },

  // hierarchical data structure table
  exportPermissionTable: (
    columnDefs: ColDef[],
    data: any[],
    fileName: string,
    options?: { decorated?: boolean } // Optional flag to enable decorated version
  ) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Permissions");

    // Generate headers dynamically from the provided columnDefs
    const headers = columnDefs.map((col) => col.headerName || col.field);
    const headerRow = worksheet.addRow(headers);

    // Set header row height
    headerRow.height = 25;

    if (options?.decorated) {
      // Apply light blue background, bold font, centered text, and thin gray-blue borders for the header
      headerRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "E6F7FF" }, // Light blue background
        };
        cell.font = { bold: true }; // Bold text for headers
        cell.alignment = { vertical: "middle", horizontal: "center" }; // Center alignment
        cell.border = {
          top: { style: "thin", color: { argb: "C7D6DE" } },
          left: { style: "thin", color: { argb: "C7D6DE" } },
          bottom: { style: "thin", color: { argb: "C7D6DE" } },
          right: { style: "thin", color: { argb: "C7D6DE" } },
        };
      });
    }

    // Flatten hierarchical data based on expanded/collapsed state
    const flattenedData: any[] = [];
    const flattenHierarchy = (rows: any[], indentLevel = 0) => {
      rows.forEach((row) => {
        const flattenedRow = columnDefs.map((col) => {
          const fieldValue = row[col.field || ""] || "";
          return col.field === "menu"
            ? `${"  ".repeat(indentLevel)}${fieldValue}` // Indent for hierarchy
            : fieldValue;
        });
        flattenedData.push(flattenedRow);

        // Check if children should be added based on the expanded state
        if (row.children && row.children.length > 0) {
          if (!row.isExpanded) {
            flattenHierarchy(row.children, indentLevel + 1);
          }
        }
      });
    };

    flattenHierarchy(data);

    // Step 3: Add rows to the worksheet
    flattenedData.forEach((row, rowIndex) => {
      const dataRow = worksheet.addRow(row);

      // Set data row height
      dataRow.height = 25;

      if (options?.decorated) {
        // Apply alternating row colors and thin gray-blue borders
        dataRow.eachCell((cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: rowIndex % 2 === 0 ? "FFFFFF" : "F6FAFF" }, // Alternating row colors
          };
          cell.alignment = { vertical: "middle", horizontal: "left" }; // Left-aligned text
          cell.border = {
            top: { style: "thin", color: { argb: "C7D6DE" } },
            left: { style: "thin", color: { argb: "C7D6DE" } },
            bottom: { style: "thin", color: { argb: "C7D6DE" } },
            right: { style: "thin", color: { argb: "C7D6DE" } },
          };
        });
      }
    });

    // Auto-fit column widths with padding
    worksheet.columns.forEach((col) => {
      col.width = 20; // Set wider column width with padding
    });

    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, fileName);
    });
  },
};

interface ColumnDef {
  field?: string;
  headerName: string;
  children?: ColumnDef[];
}

interface Column {
  field?: string;
  headerName: string;
  children?: Column[];
}

// convert the column definitions from ag-grid format (colDef, ColGroup) into simple format
export const transformColumns = (
  cols: (ColDef<any, any> | ColGroupDef<any>)[]
): Column[] => {
  //  map each column
  return cols.map((col) => {
    const transformedCol: Column = {
      headerName: col.headerName || "", // Ensure headerName is always a string
      field: (col as ColDef).field,
      children:
        "children" in col && col.children
          ? transformColumns(col.children)
          : undefined,
    };
    return transformedCol;
  });
};

// for nested columns table (parent-child structure)
export const exportDynamicTable = (
  columns: ColumnDef[],
  data: any[],
  fileName: string,
  options?: { decorated?: boolean } // Optional flag to enable decorated version
) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Export Data");

  // Step 1: Analyze headers and create multi-level headers with correct alignment
  const headerLevels: string[][] = [];
  const merges: { s: { r: number; c: number }; e: { r: number; c: number } }[] =
    [];

  const processColumns = (
    cols: ColumnDef[],
    level: number,
    colStart: number
  ) => {
    if (!headerLevels[level]) {
      headerLevels[level] = [];
    }
    let colIndex = colStart;

    cols.forEach((col) => {
      const colSpan = col.children ? getLeafCount(col.children) : 1;

      while (headerLevels[level].length < colIndex) {
        headerLevels[level].push("");
      }

      headerLevels[level][colIndex] = col.headerName;

      if (colSpan > 1) {
        merges.push({
          s: { r: level, c: colIndex },
          e: { r: level, c: colIndex + colSpan - 1 },
        });
      }

      if (!col.children) {
        merges.push({
          s: { r: level, c: colIndex },
          e: { r: headerLevels.length - 1, c: colIndex },
        });
      }

      if (col.children) {
        processColumns(col.children, level + 1, colIndex);
      }

      colIndex += colSpan;
    });

    return colIndex;
  };

  const getLeafCount = (cols: ColumnDef[]): number => {
    return cols.reduce(
      (count, col) =>
        col.children ? count + getLeafCount(col.children) : count + 1,
      0
    );
  };

  processColumns(columns, 0, 0);

  // Add header rows to worksheet
  headerLevels.forEach((level) => {
    const headerRow = worksheet.addRow(level);

    // Set header row height
    headerRow.height = 25;

    if (options?.decorated) {
      // Apply header style: background color and borders
      headerRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "E6F7FF" }, // Light blue background
        };
        cell.font = { bold: true }; // Bold text for headers
        cell.alignment = { vertical: "middle", horizontal: "center" }; // Center alignment
        cell.border = {
          top: { style: "thin", color: { argb: "C7D6DE" } },
          left: { style: "thin", color: { argb: "C7D6DE" } },
          bottom: { style: "thin", color: { argb: "C7D6DE" } },
          right: { style: "thin", color: { argb: "C7D6DE" } },
        };
      });
    }
  });

  // Explicitly merge the first column header vertically
  worksheet.mergeCells(
    1, // Start row
    1, // Start column
    headerLevels.length, // End row (spanning vertically)
    1 // End column (still the first column)
  );

  const firstHeaderCell = worksheet.getCell(1, 1);
  firstHeaderCell.alignment = { vertical: "middle", horizontal: "center" }; // Center alignment

  // Filter out conflicting merges for the first column
  const filteredMerges = merges.filter(
    (merge) => merge.s.c !== 0 // Skip merges that overlap with the first column
  );

  // Apply merges for other columns
  filteredMerges.forEach((merge) => {
    worksheet.mergeCells(
      merge.s.r + 1,
      merge.s.c + 1,
      merge.e.r + 1,
      merge.e.c + 1
    );
  });

  // Extract leaf columns and add data rows
  const leafColumns: string[] = [];
  const extractLeafColumns = (cols: ColumnDef[]) => {
    cols.forEach((col) => {
      if (col.children) {
        extractLeafColumns(col.children);
      } else if (col.field) {
        leafColumns.push(col.field);
      }
    });
  };
  extractLeafColumns(columns);

  data.forEach((row, rowIndex) => {
    const rowData = leafColumns.map((field) => row[field] ?? "");
    const dataRow = worksheet.addRow(rowData);

    // Set row height for all data rows
    dataRow.height = 25;

    if (options?.decorated) {
      // Apply alternating row colors and borders
      dataRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: rowIndex % 2 === 0 ? "FFFFFF" : "F6FAFF" }, // row colors
        };
        cell.alignment = { vertical: "middle", horizontal: "left" }; // Left alignment
        cell.border = {
          top: { style: "thin", color: { argb: "C7D6DE" } },
          left: { style: "thin", color: { argb: "C7D6DE" } },
          bottom: { style: "thin", color: { argb: "C7D6DE" } },
          right: { style: "thin", color: { argb: "C7D6DE" } },
        };
      });
    }
  });

  // Auto-fit column widths
  worksheet.columns.forEach((col) => {
    col.width = (col.width ?? 15) + 5; // Add padding to auto-fit width
  });

  workbook.xlsx.writeBuffer().then((buffer) => {
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, fileName);
  });
};
