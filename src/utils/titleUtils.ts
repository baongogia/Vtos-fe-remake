interface ModuleTitleMapping {
  [key: string]: string;
}

// Mapping tên phân hệ dựa trên URL path
const MODULE_TITLES: ModuleTitleMapping = {
  "/ship": "Ship Planning",
  "/yard": "Yard Planning",
  "/berth": "Berth Planning",
  "/so": "Site Operation",
  "/sa": "System Administrator",
  "/mc": "Monitoring and Control",
  "/billing": "Billing",
  "/ca": "Category",
  "/cd": "Change Data",
  "/om": "Operation Management",
  "/his": "History",
  "/rp": "Report",
  "/edi": "EDI",
  "/": "VTOS Pro",
};

export const getTitleFromPath = (path: string): string => {
  const pathSegments = path.split("/").filter(Boolean);

  if (pathSegments.length >= 1) {
    const modulePath = `/${pathSegments[0]}`;
    if (MODULE_TITLES[modulePath]) {
      return MODULE_TITLES[modulePath];
    }
  }

  return "VTOS Pro";
};

export { MODULE_TITLES };
