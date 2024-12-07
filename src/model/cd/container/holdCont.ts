export interface dtoClassMode {
  id?: string | null;
  className?: string | null;
}

export interface dtoHoldCont {
  id?: string | null;
  shipKey?: string | null;
  code?: string | null;
  shipCD?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  cntrNo?: string | null;
  oprCD?: string | null;
  isoSZTP?: string | null;
  terHoldCHK?: boolean | null;
  terHoldDate?: string | null;
  terHoldReason?: string | null;
  classMode?: dtoClassMode;
}
