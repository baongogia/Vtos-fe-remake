export interface dtoWGroup {
  id?: string;
  wGroupCD: string;
  wGroupName: string;
  departmentCD: string;
  unitKey?: string;
  action: boolean;
  workerGroupType?: string | null;
}
