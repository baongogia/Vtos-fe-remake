"use client";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  createBreadcrumbMapping,
  BreadcrumbItem,
} from "@/utils/breadcrumbMapping";

/**
 * Custom hook để tạo breadcrumb mapping với i18n
 * @returns Object chứa breadcrumb mapping và các utility functions
 */
export const useBreadcrumbMapping = () => {
  // Lấy tất cả các translations cần thiết
  const t = useTranslations("HeaderMain");
  const sys = useTranslations("SiderSystemAdmin");
  const ca = useTranslations("SiderCategory");
  const om = useTranslations("SiderOM");
  const mc = useTranslations("SiderMC");
  const yard = useTranslations("SiderYard");
  const ship = useTranslations("SiderShip");
  const cd = useTranslations("SiderCD");
  const berth = useTranslations("SiderBerth");
  const his = useTranslations("SiderHisViewer");
  const edi = useTranslations("SiderEDI");
  const rp = useTranslations("SiderReport");
  const os = useTranslations("SiderSite");
  const billing = useTranslations("SiderBilling");

  // Memoize breadcrumb mapping để tránh tính toán lại khi không cần thiết
  const breadcrumbMapping = useMemo(() => {
    return createBreadcrumbMapping({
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
  }, [t, sys, ca, om, mc, yard, ship, cd, berth, his, edi, rp, os, billing]);

  /**
   * Tìm breadcrumb item dựa trên path
   */
  const findBreadcrumbForPath = (path: string): BreadcrumbItem | null => {
    // Tìm exact match trước
    const exactMatch = breadcrumbMapping.find((item) => item.menu === path);
    if (exactMatch) return exactMatch;

    // Tìm match theo prefix (path dài hơn)
    const prefixMatches = breadcrumbMapping.filter((item) =>
      path.startsWith(item.menu)
    );
    if (prefixMatches.length > 0) {
      // Trả về match có path dài nhất (specific nhất)
      return prefixMatches.reduce((longest, current) =>
        current.menu.length > longest.menu.length ? current : longest
      );
    }

    return null;
  };

  /**
   * Lấy title cho document title từ breadcrumb
   */
  const getTitleFromBreadcrumb = (path: string): string => {
    const breadcrumb = findBreadcrumbForPath(path);

    if (!breadcrumb) {
      return "VTOS Pro";
    }

    if (breadcrumb.subCategoryName) {
      return `${breadcrumb.subCategoryName}`;
    }

    if (breadcrumb.category) {
      return `${breadcrumb.category}`;
    }

    if (breadcrumb.moduleName) {
      return `${breadcrumb.moduleName}`;
    }

    return "VTOS Pro";
  };

  return {
    breadcrumbMapping,
    findBreadcrumbForPath,
    getTitleFromBreadcrumb,
  };
};
