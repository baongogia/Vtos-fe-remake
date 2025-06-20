export interface AssignmentItem {
    bay?: string;      
    row?: string;     
    bayIdx?: string; 
    rowIdx?: string;   
    chkOrder?: number; 
  }
  
  export interface AssignmentEquipmentPayload {
    equNo: string;           
    block: string;            
    mode: string; 
    assignments: AssignmentItem[];
  }
  