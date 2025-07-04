interface PermissionItem {
  props: {
    rsname: string;
    rsid?: string;
    scopes: string[];
  };
}

interface JsonData {
  permission: PermissionItem[];
}

interface Icon {
  title?: string;
  icon?: JSX.Element;
  order?: number;
}

interface Icons {
  [key: string]: Icon;
}

interface MenuMapping {
  [key: string]: {
    title?: string;
    icon?: JSX.Element;
    order?: number;
  };
}

interface ModuleData {
  title: string;
  icon?: JSX.Element;
  order: number;
  link: string | null;
}

interface Category {
  icon: JSX.Element | undefined;
  title: string;
  link: string;
}

interface CategoriesData {
  [key: string]: Category[];
}

interface SortedModuleData {
  [key: string]: ModuleData; // Đã thêm chữ ký chỉ mục để giải quyết lỗi
}

export const createCategoriesData = (
  jsonData: JsonData,
  icons: Icons = {},
  menuMapping: MenuMapping,
  prefix: string
): { categoriesData: CategoriesData; moduleData: SortedModuleData } => {
  const categoriesData: CategoriesData = {};
  const moduleData: SortedModuleData = {}; // Sử dụng SortedModuleData với chữ ký chỉ mục

  jsonData.permission.forEach((permissionItem) => {
    const menu = permissionItem.props.rsname;
    const status = permissionItem.props.scopes;

    // Kiểm tra nếu menu bắt đầu bằng tiền tố được truyền vào (prefix)
    if (
      status.some((item) =>
        item.toLowerCase().includes("view".toLowerCase())
      ) &&
      menu.startsWith(prefix)
    ) {
      const splitMenu = menu.split("/");
      const groupKey = splitMenu[1]; // Lấy key của nhóm (vd: dinh_dang)
      const key = splitMenu[2]; // Lấy key của phân mục (vd: thietketau)

      // Sử dụng title và icon từ groupMapping
      const groupKeyFormatted =
        icons[groupKey]?.title || groupKey.replace(/-/g, " ").toUpperCase();
      const categoryTitle = menuMapping[key]?.title || key?.replace(/-/g, " ");

      // Gán tiêu đề tiếng Việt và icon từ groupMapping
      moduleData[groupKeyFormatted] = {
        title: icons[groupKey]?.title || groupKeyFormatted, // Gán tiêu đề tiếng Việt
        icon: icons[groupKey]?.icon || icons["default"]?.icon, // Gán icon
        order: icons[groupKey]?.order || 999, // Gán thứ tự, mặc định là 999 nếu không có
        link: `/${menu}`,
      };

      if (splitMenu.length > 2) {
        const category: Category = {
          icon: menuMapping[key]?.icon || undefined, // Icon mặc định nếu không có
          title: categoryTitle,
          link: `/${menu}`,
        };

        if (!categoriesData[groupKeyFormatted]) {
          categoriesData[groupKeyFormatted] = [];
        }

        categoriesData[groupKeyFormatted].push(category);

        // Sắp xếp categories theo order nếu có
        categoriesData[groupKeyFormatted].sort((a, b) => {
          const orderA = menuMapping[Object.keys(menuMapping).find(k => menuMapping[k].title === a.title) || '']?.order || 999;
          const orderB = menuMapping[Object.keys(menuMapping).find(k => menuMapping[k].title === b.title) || '']?.order || 999;
          return orderA - orderB;
        });

        // Điều chỉnh link dựa trên số lượng phân mục
        if (categoriesData[groupKeyFormatted].length === 1) {
          moduleData[groupKeyFormatted].link = `/${groupKey}`;
        } else if (categoriesData[groupKeyFormatted].length >= 0) {
          moduleData[groupKeyFormatted].link = null;
        }
      }
    }
  });

  // Sắp xếp moduleData theo thuộc tính 'order'
  const sortedModuleData: SortedModuleData = Object.keys(moduleData)
    .sort((a, b) => moduleData[a].order - moduleData[b].order)
    .reduce((acc, key) => {
      acc[key] = moduleData[key];
      return acc;
    }, {} as SortedModuleData);

  return { categoriesData, moduleData: sortedModuleData };
};
