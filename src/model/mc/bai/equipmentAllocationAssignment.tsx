export interface dtoAssignmentHeader {
    id: string;
    ndx?: number;
    bno2?: string | null;
    bno4?: string | null;
}

export interface dtoAssignmentRow {
    rno: string;
}

export interface dtoAssignment {
    header: dtoAssignmentHeader[];
    rowNo: dtoAssignmentRow[];
}

export interface dtoAssignedEquipmentAreas {
    row: string | number;
    bay: string;
    chkOrder: number;
}