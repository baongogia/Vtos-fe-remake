import { getTranslations } from "next-intl/server";
import {
  createBreadcrumbMapping,
  getTitleFromBreadcrumb,
} from "./breadcrumbMapping";

/**
 * Server-side function để tạo breadcrumb mapping với i18n
 * Sử dụng cho generateMetadata và các server component khác
 */
export const getServerBreadcrumbMapping = async (locale?: string) => {
  // Lấy tất cả các translations cần thiết cho server-side
  const t = await getTranslations({ locale, namespace: "HeaderMain" });
  const sys = await getTranslations({ locale, namespace: "SiderSystemAdmin" });
  const ca = await getTranslations({ locale, namespace: "SiderCategory" });
  const om = await getTranslations({ locale, namespace: "SiderOM" });
  const mc = await getTranslations({ locale, namespace: "SiderMC" });
  const yard = await getTranslations({ locale, namespace: "SiderYard" });
  const ship = await getTranslations({ locale, namespace: "SiderShip" });
  const cd = await getTranslations({ locale, namespace: "SiderCD" });
  const berth = await getTranslations({ locale, namespace: "SiderBerth" });
  const his = await getTranslations({ locale, namespace: "SiderHisViewer" });
  const edi = await getTranslations({ locale, namespace: "SiderEDI" });
  const rp = await getTranslations({ locale, namespace: "SiderReport" });
  const os = await getTranslations({ locale, namespace: "SiderSite" });
  const billing = await getTranslations({ locale, namespace: "SiderBilling" });

  // Tạo breadcrumb mapping
  const breadcrumbMapping = createBreadcrumbMapping({
    t,
    sys,
    ca,
    om,
    mc,
    yard,
    ship,
    cd,
    berth,
    his,
    edi,
    rp,
    os,
    billing,
  });

  return breadcrumbMapping;
};

/**
 * Server-side function để lấy title từ breadcrumb với i18n
 */
export const getServerTitleFromBreadcrumb = async (
  path: string,
  locale?: string
): Promise<string> => {
  const breadcrumbMapping = await getServerBreadcrumbMapping(locale);
  return getTitleFromBreadcrumb(path, breadcrumbMapping);
};
