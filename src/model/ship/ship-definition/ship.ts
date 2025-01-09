export interface Ship {
  id: string;
  shipCD?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  shipKey?: string | null;
  oprCD?: string | null;
  imVoy?: string | null;
  exVoy?: string | null;
  etb: Date;
  atd: Date;
}
export interface ShipDefinition {
  shipCD?: string | null;
  shipName?: string | null;
  oprCD?: string | null;
}
