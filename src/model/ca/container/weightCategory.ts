export interface dtoWeightCategory {
  id?: string;
  licensePlate: string;
  trailerWeight?: number;
  romoocWeight?: number;
  allowedTrailerWeight?: number;
  allowedRoomocWeight?: number;
  rmNo?: string | null;
  phoneNumber?: string | null;
  trailerDate?: Date | null;
  romoocDate?: Date | null;
}
