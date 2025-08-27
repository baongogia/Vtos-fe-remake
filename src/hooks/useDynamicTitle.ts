"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useBreadcrumbMapping } from "./useBreadcrumbMapping";
import { getTitleFromPath } from "@/utils/titleUtils";

/**
 * Hook để cập nhật động tiêu đề trang dựa trên breadcrumb mapping với i18n support
 */
export const useDynamicTitle = () => {
  const pathname = usePathname();
  const { getTitleFromBreadcrumb } = useBreadcrumbMapping();

  useEffect(() => {
    // Thử lấy title từ breadcrumb mapping với i18n trước
    let title = getTitleFromBreadcrumb(pathname);

    // Nếu không tìm thấy trong breadcrumb mapping, fallback về title từ path
    if (title === "VTOS Pro") {
      title = getTitleFromPath(pathname);
    }

    // Cập nhật document title
    document.title = title;
  }, [pathname, getTitleFromBreadcrumb]);
};
