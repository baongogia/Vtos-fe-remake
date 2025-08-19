export interface dtoService {
    id: string;
    createdAt: string;
    updatedAt: string;
    unitKey?: string;
    isError?: boolean;
    isSaved?: boolean;
    errorMessages?: string;
    cjModeName: string;
    cjModeCD: string;
    cntrClass: string;
    isImport: boolean;
    isExport: boolean;
    isYard: boolean;
    isLoLo: boolean;
    isChkCFS: number;
    isShipSRV: boolean;
    isYardSRV: boolean;
    isCFSSRV: boolean;
    isNonContSrv: boolean;
    isClean: boolean;
    execTime: boolean;
}