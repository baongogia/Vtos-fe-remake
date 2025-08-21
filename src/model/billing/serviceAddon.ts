export interface ServiceAddon {
  serviceAddons: ServiceForAttach[];
}
export interface ServiceForAttach {
  // id: string;
  ordType: string;  
  cjModeCode: string;  
  // cjModeName: string;  
  isCheck: string;  
  checkPrint: string; 
}