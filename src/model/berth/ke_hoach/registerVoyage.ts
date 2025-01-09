export interface dtoRegisterVoyage {
    shipCD: string;
    shipYear?: string | null;
    shipVoy: string;
    laneCD?: string | null;
    imVoy: string;
    exVoy: string;
    oprCD: string;
    tauCapCangKhac: boolean;
}

export interface dtoVoyage {
    shipKey: string;
    shipVoy: string;
}

export interface dtoUpdateVoyage {
    imVoy: string;
    exVoy: string;
}

export interface dtoRegisterVessel {
    shipCD: string;
    shipName: string;
}