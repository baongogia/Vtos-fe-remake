export interface dtoThoiGianLuuBai {
    id: string;
    createdAt: string;
    updatedAt: string;
    unitKey?: string;
    isError?: boolean;
    isSaved?: boolean;
    errorMessages?: string;
    ptnrCode: string;
    shipper: string;
    cargoType?: string;
    applyDate?: string;
    isLocal?: string;
    expireDate?: string;
    sDate?: string;
    eDate?: string;
    iFreeday?: string | number;
    nickName?: string;
    cntrClass?: string;
    fe?: string;
    dMethodCD?: string;
    dMethodOutCD?: string;
  }