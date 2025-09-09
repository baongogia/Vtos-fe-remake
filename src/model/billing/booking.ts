export interface ContainerItem {
  cntrDetailId: string;
  assignedCont: string;
  isAddCont?: boolean;
}
export interface InfoContainerItem {
  bookAmount: number;
  isoSztp: string;
  localSztp: string;
  bookingContainers?: ContainerItem[];
}

export interface CreateAssignBooking {
  isAssignCntr: boolean;
  bookingDate: Date;
  expDate: Date;
  bookingNo: string;
  oprCode: string;
  infoCont: InfoContainerItem[];
  shipName?: string;
  note?: string;
  shipCode?: string;
  shipYear?: number;
  shipVoy?: string;
  pol?: string;
  pod?: string;
  fpod?: string;
  cargoType?: string;
}

export interface BookingItem {
  localSztp: string;
  bookAmount: string;
}

export interface CreateNotAssignBooking {
  isAssignCntr: boolean;
  bookingDetail: BookingItem[];
  bookingDate: Date;
  expDate: Date;
  bookingNo: string;
  bookAmount: number;
  oprCode: string;
  isoSztp: string;
  localSztp: string;
  shipName?: string;
  note?: string;
  shipCode?: string;
  shipYear?: string;
  shipVoy?: string;
  pol?: string;
  pod?: string;
  fpod?: string;
}
