export interface dtoWeightCategory {
  id?: string;
  licensePlate: string;
  trailerWeight?: string;
  romoocWeight?: string;
  allowedTrailerWeight?: string;
  unitKey?: string;
  allowedRoomocWeight?: string;
  rmNo?: string | null;
  phoneNumber?: string | null;
  trailerDate?: Date | null;
  romoocDate?: Date | null;
}
