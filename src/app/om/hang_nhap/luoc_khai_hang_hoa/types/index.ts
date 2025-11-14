/* eslint-disable @typescript-eslint/no-explicit-any */

// Main DTO from model
export type { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
export type { ChangedValue } from "@/model/dtoUpdate";

// Form interfaces
export interface FormValues {
  shipKey: string;
  blNo?: string;
  fpod?: string;
  shipData?: string;
}

export interface BoardCastChannelNew {
  quickSearch: string;
}

// Table data interfaces
export interface RowOptions {
  [rowIndex: number]: string[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Cell editor params
export interface CellEditorParams {
  values?: any[];
  oprCD?: string;
  allowAddOption?: boolean;
}

// Options interfaces
export interface OptionConfig {
  field: string;
  options: Array<{ label: string; value: any }>;
}

// Fetch params
export interface FetchDataParams {
  currentPage: number;
  pageSize: number;
  params?: string;
  selectedShipKey?: string;
  blNo?: string;
  fpod?: string;
  isLoadMore?: boolean;
}

// Save payload
export interface SavePayload {
  mnfLdAdd?: any[];
  mnfLdEdit?: any[];
}

// Import/Export interfaces
import type { dtoMnfLd as MnfLd } from "@/model/om/hang_xuat/mnfLd";

export interface ImportDataItem extends Partial<MnfLd> {
  // Additional fields for import validation
  [key: string]: any;
}

export interface ExportTemplateConfig {
  foreignKeyMappings: OptionConfig[];
  columnDefs: any[];
}
