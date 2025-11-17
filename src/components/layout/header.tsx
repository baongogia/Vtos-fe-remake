/* eslint-disable react-hooks/exhaustive-deps */
import { RootState } from "@/lib/RootReducer";
import { clearAuthData, selectAuthLogin } from "@/lib/store/slices/loginSlice";
import {
  clearShipData,
  selectShipData,
  updateShipData,
} from "@/lib/store/slices/shipDataSlice";
import { logout } from "@/services/sa/api";
import { Breadcrumb, Dropdown, Layout, MenuProps, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { FaRegUser } from "react-icons/fa";
import { IoMdLogOut } from "react-icons/io";
import { IoSettingsOutline } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import LocaleSwitcher from "../changeLanguage";
import ChooseCategory from "../chooseCategory";
import ChooseShip from "../modalChooseShip";
import DefinitionChooseShip from "../modalDefinitionShip";
import "./index.scss";
import { AppDispatch } from "@/lib/store";
import { Ship, ShipDefinition } from "@/model/ship/ship-definition/ship";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import Profile from "./profile";
import { showError } from "@/hooks/useNotification";
import setLanguageValue from "@/utils/servers/set-language-action";
import Image from "next/image";
import { TfiReload } from "react-icons/tfi";

interface HeaderMainProps {
  collapsed?: boolean;
  Component?: React.ComponentType; // Hoặc JSX.Element nếu là element trực tiếp
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const { Header } = Layout;
const HeaderMain: React.FC<HeaderMainProps> = ({ Component }) => {
  const DEG = Math.PI / 180;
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
  const ae = useTranslations("SiderAE");
  const billing = useTranslations("SiderBilling");
  const [submoduleName, setSubmoduleName] = useState<string>("");
  const [subCategoryName, setSubCategoryName] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [isShipModalOpen, setIsShipModalOpen] = useState(false);
  const { userProfile } = useSelector((state: RootState) => state.auth);
  const { shipData } = useSelector(selectShipData);
  const dispatch = useDispatch<AppDispatch>();
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [shipModalType, setShipModalType] = useState<string>("");
  const [locale, setLocale] = useState<string>("vi");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Get current locale from cookie
  useEffect(() => {
    const storedLocale = document.cookie
      .split("; ")
      .find((row) => row.startsWith("language="))
      ?.split("=")[1];

    if (storedLocale) {
      setLocale(storedLocale);
    }
  }, []);

  const handleOpenShipModal = () => {
    setIsShipModalOpen(true);
  };

  const handleLanguageChange = (value: string) => {
    setLanguageValue(value);
    setLocale(value);
    document.cookie = `language=${value}; path=/`;
  };
  // console.log(collapsed);
  const menuBreadcrumbMap = useMemo(
    () => [
      {
        menu: "/sa",
        moduleName: t("systemAdministrators"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/sa/quan_tri_he_thong/nguoi_dung",
        moduleName: t("systemAdministrators"),
        category: "",
        subCategoryName: sys("title_group_1"),
      },
      {
        menu: "/sa/quan_tri_he_thong/nhom_nguoi_dung",
        moduleName: t("systemAdministrators"),
        category: "",
        subCategoryName: sys("title_group_2"),
      },
      {
        menu: "/sa/quan_tri_he_thong/phan_quyen",
        moduleName: t("systemAdministrators"),
        category: "",
        subCategoryName: sys("title_group_3"),
      },
      {
        menu: "/sa/quan_tri_he_thong/cau_hinh_menu",
        moduleName: t("systemAdministrators"),
        category: "",
        subCategoryName: sys("title_group_4"),
      },
      ////////////Category
      {
        menu: "/ca",
        moduleName: t("categoryModule"),
        category: "",
        subCategoryName: "",
      },
      //Danh mục chung
      {
        menu: "/ca/danh_muc_chung/khach_hang",
        moduleName: t("categoryModule"),
        category: ca("title_group_1"),
        subCategoryName: ca("customer"),
      },
      {
        menu: "/ca/danh_muc_chung/chassis",
        moduleName: t("categoryModule"),
        category: ca("title_group_1"),
        subCategoryName: ca("chassis"),
      },
      {
        menu: "/ca/danh_muc_chung/cang",
        moduleName: t("categoryModule"),
        category: ca("title_group_1"),
        subCategoryName: ca("terminal"),
      },
      {
        menu: "/ca/danh_muc_chung/tat_ca_cong_viec",
        moduleName: t("categoryModule"),
        category: ca("title_group_1"),
        subCategoryName: ca("alljob"),
      },
      {
        menu: "/ca/danh_muc_chung/thong_tin_cang",
        moduleName: t("categoryModule"),
        category: ca("title_group_1"),
        subCategoryName: ca("terminalInformation"),
      },
      ////Container
      {
        menu: "/ca/container/chi_dan_xep_do",
        moduleName: t("categoryModule"),
        category: ca("title_group_2"),
        subCategoryName: ca("loading_guidelines"),
      },
      {
        menu: "/ca/container/huong",
        moduleName: t("categoryModule"),
        category: ca("title_group_2"),
        subCategoryName: ca("direction"),
      },
      {
        menu: "/ca/container/phuong_thuc",
        moduleName: t("categoryModule"),
        category: ca("title_group_2"),
        subCategoryName: ca("method"),
      },
      {
        menu: "/ca/container/danh_muc_dung_chung",
        moduleName: t("categoryModule"),
        category: ca("title_group_2"),
        subCategoryName: ca("shared_directory"),
      },
      {
        menu: "/ca/container/kich_co",
        moduleName: t("categoryModule"),
        category: ca("title_group_2"),
        subCategoryName: ca("map_size"),
      },
      {
        menu: "/ca/container/phuong_an",
        moduleName: t("categoryModule"),
        category: ca("title_group_2"),
        subCategoryName: ca("plan"),
      },
      {
        menu: "/ca/container/phuong_tien",
        moduleName: t("categoryModule"),
        category: ca("title_group_2"),
        subCategoryName: ca("transport"),
      },
      /////Hàng Hóa
      {
        menu: "/ca/hang_hoa/loai_hang_hoa",
        moduleName: t("categoryModule"),
        category: ca("title_group_3"),
        subCategoryName: ca("commodity_type"),
      },
      {
        menu: "/ca/hang_hoa/hang_hoa",
        moduleName: t("categoryModule"),
        category: ca("title_group_3"),
        subCategoryName: ca("commodity"),
      },
      {
        menu: "/ca/hang_hoa/to_doi_cong_nhan",
        moduleName: t("categoryModule"),
        category: ca("title_group_3"),
        subCategoryName: ca("worker_team"),
      },

      /////////////////////////OM//////////////////

      {
        menu: "/om",
        moduleName: t("operationManagement"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/om/hang_nhap/so_do_ham_hang",
        moduleName: t("operationManagement"),
        category: om("title_group_1"),
        subCategoryName: om("stowage_bay_plan"),
      },
      {
        menu: "/om/hang_nhap/luoc_khai_hang_hoa",
        moduleName: t("operationManagement"),
        category: om("title_group_1"),
        subCategoryName: om("cargo_manifest"),
      },
      {
        menu: "/om/hang_nhap/container_qua_canh",
        moduleName: t("operationManagement"),
        category: om("title_group_1"),
        subCategoryName: om("in_transit_container"),
      },
      {
        menu: "/om/hang_nhap/doi_chieu",
        moduleName: t("operationManagement"),
        category: om("title_group_1"),
        subCategoryName: om("reconcile"),
      },

      {
        menu: "/om/hang_xuat/chuyen_tau_nhanh",
        moduleName: t("operationManagement"),
        category: om("title_group_2"),
        subCategoryName: om("fast_vessel_transfer"),
      },
      {
        menu: "/om/hang_xuat/doi_chieu",
        moduleName: t("operationManagement"),
        category: om("title_group_2"),
        subCategoryName: om("reconcile"),
      },
      {
        menu: "/om/hang_xuat/xuat_sa_lan",
        moduleName: t("operationManagement"),
        category: om("title_group_2"),
        subCategoryName: om("Exportbarges"),
      },
      {
        menu: "/om/hang_xuat/chuyen_tau",
        moduleName: t("operationManagement"),
        category: om("title_group_2"),
        subCategoryName: om("vessel_transfer"),
      },
      {
        menu: "/om/hang_xuat/cap_nhat_to_khai_hq",
        moduleName: t("operationManagement"),
        category: om("title_group_2"),
        subCategoryName: om("customs_declaration_update"),
      },
      {
        menu: "/om/hang_xuat/danh_sach_container_xuat_tau",
        moduleName: t("operationManagement"),
        category: om("title_group_2"),
        subCategoryName: om("outbound_container_list"),
      },
      {
        menu: "/om/hang_xuat/chuyen_rong_sang_xuat_tau",
        moduleName: t("operationManagement"),
        category: om("title_group_2"),
        subCategoryName: om("empty_container_transfer_for_export"),
      },
      {
        menu: "/om/hang_xuat/xuat_giao_thang",
        moduleName: t("operationManagement"),
        category: om("title_group_2"),
        subCategoryName: om("direct_delivery"),
      },

      {
        menu: "/om/container/cap_nhat_thong_tin_vgm",
        moduleName: t("operationManagement"),
        category: om("title_group_3"),
        subCategoryName: om("vgm_information_update"),
      },
      {
        menu: "/om/container/truy_van_thong_tin_container",
        moduleName: t("operationManagement"),
        category: om("title_group_3"),
        subCategoryName: om("container_information_query"),
      },
      {
        menu: "/om/container/truy_van_container_theo_danh_sach",
        moduleName: t("operationManagement"),
        category: om("title_group_3"),
        subCategoryName: om("query_containers_by_list"),
      },
      {
        menu: "/om/container/truy_van_danh_sach_container",
        moduleName: t("operationManagement"),
        category: om("title_group_3"),
        subCategoryName: om("container_list_query"),
      },

      {
        menu: "/om/container_lanh/giam_sat_container_lanh",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: om("reefer_monitor"),
      },
      {
        menu: "/om/container_lanh/ket_toan_san_luong_dien_lanh",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: om("report_electrical_refrigeration"),
      },
      {
        menu: "/om/container_lanh/xac_nhan_so_gio_su_dung_dien_cua_container_lanh",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: om("reefer_electricity_usage_hours"),
      },
      {
        menu: "/om/container_lanh/pti",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: "PTI",
      },
      {
        menu: "/om/container_lanh/thiet_lap_gio_kiem_tra_lanh",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: om("setting_reefer_inspection_time"),
      },
      {
        menu: "/om/container_lanh/lich_su_giam_sat_container_lanh",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: om("reefer_monitor_history"),
      },
      {
        menu: "/om/container_lanh/danh_sach_container_lanh",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: om("reefer_list"),
      },
      {
        menu: "/om/container_lanh/cam_rut_container_lanh",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: om("plugging_unplugging_reefer_containers"),
      },
      {
        menu: "/om/container_lanh/san_luong_cam_rut_container_lanh",
        moduleName: t("operationManagement"),
        category: om("title_group_4"),
        subCategoryName: om("report_on_reefer_container"),
      },

      ////////MC

      {
        menu: "/mc",
        moduleName: t("monitoringNControl"),
        category: "",
        subCategoryName: "",
      },

      {
        menu: "/mc/bai/phan_bo_thiet_bi",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_1"),
        subCategoryName: mc("equipAllocate"),
      },
      {
        menu: "/mc/bai/cau_hinh_bai",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_1"),
        subCategoryName: mc("yardConfig"),
      },
      {
        menu: "/mc/bai/giam_sat_bai",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_1"),
        subCategoryName: mc("yardMonitor"),
      },
      {
        menu: "/mc/bai/cong_viec_tai_bai",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_1"),
        subCategoryName: mc("yardJob"),
      },
      {
        menu: "/mc/bai/dao_chuyen_tai_bai",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_1"),
        subCategoryName: mc("shiftingYard"),
      },

      {
        menu: "/mc/sa_lan/nhap_sa_lan",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_2"),
        subCategoryName: mc("bargeImport"),
      },

      {
        menu: "/mc/sa_lan/xuat_sa_lan",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_2"),
        subCategoryName: mc("bargeExport"),
      },

      {
        menu: "/mc/tau/giam_sat_container_tren_tau",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_3"),
        subCategoryName: mc("containerMonitor"),
      },
      {
        menu: "/mc/tau/cong_viec_cau_tau",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_3"),
        subCategoryName: mc("shipJob"),
      },
      {
        menu: "/mc/cfs/xac_nhan_lenh_dich_vu",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_4"),
        subCategoryName: mc("confirmService"),
      },
      {
        menu: "/mc/cfs/dong_rut_hang",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_4"),
        subCategoryName: mc("stuffingUnstuffing"),
      },
      {
        menu: "/mc/truy_van",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_5"),
        subCategoryName: "",
      },

      {
        menu: "/mc/cong",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_6"),
        subCategoryName: "",
      },
      {
        menu: "/mc/thiet_bi/gan_dau_keo",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_5"),
        subCategoryName: mc("truckAllocate"),
      },
      {
        menu: "/mc/thiet_bi/quan_li_thiet_bi",
        moduleName: t("monitoringNControl"),
        category: mc("title_group_5"),
        subCategoryName: mc("equipManagement"),
      },

      //////// Yard Planning

      {
        menu: "/yard",
        moduleName: t("yardPlanning"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/yard/dinh_nghia/dinh_nghia_vung_phu",
        moduleName: t("yardPlanning"),
        category: yard("title_group_1"),
        subCategoryName: yard("sub_area_define"),
      },
      {
        menu: "/yard/dinh_nghia/nhom_trong_luong",
        moduleName: t("yardPlanning"),
        category: yard("title_group_1"),
        subCategoryName: yard("weight_group"),
      },
      {
        menu: "/yard/dinh_nghia/trinh_tu_nang_ha",
        moduleName: t("yardPlanning"),
        category: yard("title_group_1"),
        subCategoryName: yard("lifting_procedure"),
      },
      {
        menu: "/yard/dinh_nghia/dinh_nghia_mau",
        moduleName: t("yardPlanning"),
        category: yard("title_group_1"),
        subCategoryName: yard("color_define"),
      },
      {
        menu: "/yard/dinh_nghia/tieu_chi_gom_nhom",
        moduleName: t("yardPlanning"),
        category: yard("title_group_1"),
        subCategoryName: yard("group_criteria"),
      },
      {
        menu: "/yard/dinh_nghia/dinh_nghia_bai",
        moduleName: t("yardPlanning"),
        category: yard("title_group_1"),
        subCategoryName: yard("yard_define"),
      },
      {
        menu: "/yard/dinh_nghia/dinh_nghia_thiet_bi",
        moduleName: t("yardPlanning"),
        category: yard("title_group_1"),
        subCategoryName: yard("equipment_define"),
      },

      {
        menu: "/yard/ke_hoach/ke_hoach_vung",
        moduleName: t("yardPlanning"),
        category: yard("title_group_2"),
        subCategoryName: yard("area_plan"),
      },
      {
        menu: "/yard/ke_hoach/xoa_plan",
        moduleName: t("yardPlanning"),
        category: yard("title_group_2"),
        subCategoryName: yard("delete_plan"),
      },
      {
        menu: "/yard/ke_hoach/danh_sach_container_theo_vung",
        moduleName: t("yardPlanning"),
        category: yard("title_group_2"),
        subCategoryName: yard("container_list_by_area"),
      },
      {
        menu: "/yard/ke_hoach/hien_thi_toan_block",
        moduleName: t("yardPlanning"),
        category: yard("title_group_2"),
        subCategoryName: yard("display_all_blocks"),
      },
      {
        menu: "/yard/ke_hoach/chon_tau",
        moduleName: t("yardPlanning"),
        category: yard("title_group_2"),
        subCategoryName: yard("select_vessel"),
      },
      {
        menu: "/yard/ke_hoach/lap_pre_planning",
        moduleName: t("yardPlanning"),
        category: yard("title_group_2"),
        subCategoryName: yard("create_pre_planning"),
      },

      //////// Ship Planning

      {
        menu: "/ship",
        moduleName: t("shipPlanning"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/ship/he_thong/thiet_lap_quy_luat",
        moduleName: t("shipPlanning"),
        category: ship("he_thong"),
        subCategoryName: ship("thiet_lap_quy_luat"),
      },
      {
        menu: "/ship/dinh_dang/thong_tin_tau",
        moduleName: t("shipPlanning"),
        category: ship("dinh_dang"),
        subCategoryName: ship("thong_tin_tau"),
      },
      {
        menu: "/ship/dinh_dang/trong_luong_toi_da",
        moduleName: t("shipPlanning"),
        category: ship("dinh_dang"),
        subCategoryName: ship("trong_luong_toi_da"),
      },
      {
        menu: "/ship/dinh_dang/in_so_do_tau",
        moduleName: t("shipPlanning"),
        category: ship("dinh_dang"),
        subCategoryName: ship("in_so_do_tau"),
      },
      {
        menu: "/ship/dinh_dang/thiet_ke_tau",
        moduleName: t("shipPlanning"),
        category: ship("dinh_dang"),
        subCategoryName: ship("thiet_ke_tau"),
      },
      {
        menu: "/ship/ke_hoach/gan_cau",
        moduleName: t("shipPlanning"),
        category: ship("ke_hoach"),
        subCategoryName: ship("gan_cau"),
      },
      {
        menu: "/ship/ke_hoach/in_ke_hoach",
        moduleName: t("shipPlanning"),
        category: ship("ke_hoach"),
        subCategoryName: ship("in_ke_hoach"),
      },
      {
        menu: "/ship/ke_hoach/ke_hoach_tau",
        moduleName: t("shipPlanning"),
        category: ship("ke_hoach"),
        subCategoryName: ship("ke_hoach_tau"),
      },
      {
        menu: "/ship/ke_hoach/thong_ke_ke_hoach_xep_do",
        moduleName: t("shipPlanning"),
        category: ship("ke_hoach"),
        subCategoryName: ship("thong_ke_ke_hoach_xep_do"),
      },
      {
        menu: "/ship/ke_hoach/cmc",
        moduleName: t("shipPlanning"),
        category: ship("ke_hoach"),
        subCategoryName: ship("CMC"),
      },
      {
        menu: "/ship/ke_hoach/ke_hoach_do_container",
        moduleName: t("shipPlanning"),
        category: ship("ke_hoach"),
        subCategoryName: ship("ke_hoach_do_container"),
      },
      {
        menu: "/ship/ke_hoach/ke_hoach_xep_container",
        moduleName: t("shipPlanning"),
        category: ship("ke_hoach"),
        subCategoryName: ship("ke_hoach_xep_container"),
      },
      {
        menu: "/ship/ke_hoach/cap_nhat_danh_sach_container_xuat_tau",
        moduleName: t("shipPlanning"),
        category: ship("ke_hoach"),
        subCategoryName: ship("cap_nhat_danh_sach_container_xuat_tau"),
      },
      {
        menu: "/ship/pre_planning/danh_sach_pre_plan",
        moduleName: t("shipPlanning"),
        category: ship("pre_planning"),
        subCategoryName: ship("danh_sach_pre_plan"),
      },
      {
        menu: "/ship/pre_planning/so_do_pre_plan",
        moduleName: t("shipPlanning"),
        category: ship("pre_planning"),
        subCategoryName: ship("so_do_pre_plan"),
      },
      {
        menu: "/ship/pre_planning/group_container_xuat_tau",
        moduleName: t("shipPlanning"),
        category: ship("pre_planning"),
        subCategoryName: ship("group_container_xuat_tau"),
      },

      ////////Change Data

      {
        menu: "/cd",
        moduleName: t("changeData"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/cd/thay_doi/thay_doi_cong_viec_tau",
        moduleName: t("changeData"),
        category: cd("change"),
        subCategoryName: cd("vesselOperationChange"),
      },
      {
        menu: "/cd/thay_doi/thay_doi_hang_khai_thac",
        moduleName: t("changeData"),
        category: cd("change"),
        subCategoryName: cd("operatorChange"),
      },
      {
        menu: "/cd/thay_doi/ghi_chu_noi_bo",
        moduleName: t("changeData"),
        category: cd("change"),
        subCategoryName: cd("internalNote"),
      },
      {
        menu: "/cd/thay_doi/quan_ly_rong",
        moduleName: t("changeData"),
        category: cd("change"),
        subCategoryName: cd("emptyManagement"),
      },
      {
        menu: "/cd/thay_doi/quan_ly_tinh_trang_msc",
        moduleName: t("changeData"),
        category: cd("change"),
        subCategoryName: cd("mscStatusManagement"),
      },
      {
        menu: "/cd/thay_doi/thay_doi_cong_viec_cong",
        moduleName: t("changeData"),
        category: cd("change"),
        subCategoryName: cd("gateOperationChange"),
      },
      {
        menu: "/cd/thay_doi/thay_doi_cong_viec_bai",
        moduleName: t("changeData"),
        category: cd("change"),
        subCategoryName: cd("yardOperationChange"),
      },
      {
        menu: "/cd/container/thay_doi_container_cap_rong",
        moduleName: t("changeData"),
        category: cd("container"),
        subCategoryName: cd("emptyContainerReleaseChange"),
      },
      {
        menu: "/cd/container/giu_container_tai_cang",
        moduleName: t("changeData"),
        category: cd("container"),
        subCategoryName: cd("containerHoldAtPort"),
      },
      {
        menu: "/cd/container/thay_doi_container_trong_lenh",
        moduleName: t("changeData"),
        category: cd("container"),
        subCategoryName: cd("containerChangeInOrder"),
      },
      {
        menu: "/cd/container/thay_doi_danh_sach_container",
        moduleName: t("changeData"),
        category: cd("container"),
        subCategoryName: cd("containerListChange"),
      },
      {
        menu: "/cd/container/canh_bao_container",
        moduleName: t("changeData"),
        category: cd("container"),
        subCategoryName: cd("containerAlert"),
      },
      {
        menu: "/cd/container/thay_doi_du_lieu_container",
        moduleName: t("changeData"),
        category: cd("container"),
        subCategoryName: cd("containerDataChange"),
      },

      ////////Berth Planning

      {
        menu: "/berth",
        moduleName: t("berthPlanning"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/berth/dinh_nghia/danh_sach_ben",
        moduleName: t("berthPlanning"),
        category: berth("title_group_1"),
        subCategoryName: berth("terminals_list"),
      },
      {
        menu: "/berth/dinh_nghia/danh_sach_bitt",
        moduleName: t("berthPlanning"),
        category: berth("title_group_1"),
        subCategoryName: berth("bitt_list"),
      },
      {
        menu: "/berth/dinh_nghia/lich_trinh_tau",
        moduleName: t("berthPlanning"),
        category: berth("title_group_1"),
        subCategoryName: berth("train_schedule"),
      },
      {
        menu: "/berth/ke_hoach/dang_ky_cau_ben",
        moduleName: t("berthPlanning"),
        category: berth("title_group_2"),
        subCategoryName: berth("berth_register"),
      },
      {
        menu: "/berth/ke_hoach/quan_li_cau_ben",
        moduleName: t("berthPlanning"),
        category: berth("title_group_2"),
        subCategoryName: berth("quan_li_cau_ben"),
      },
      {
        menu: "/berth/ke_hoach/dich_vu_tau",
        moduleName: t("berthPlanning"),
        category: berth("title_group_2"),
        subCategoryName: berth("train_service"),
      },
      {
        menu: "/berth/ke_hoach/xac_nhan_thong_tin_tau",
        moduleName: t("berthPlanning"),
        category: berth("title_group_2"),
        subCategoryName: berth("confirm_ship_information"),
      },
      {
        menu: "/berth/ke_hoach/khai_bao_tau_cap_cang_khac",
        moduleName: t("berthPlanning"),
        category: berth("title_group_2"),
        subCategoryName: berth("declare_ship_another_port"),
      },
      {
        menu: "/berth/ke_hoach/thong_tin_tau_cap_ben",
        moduleName: t("berthPlanning"),
        category: berth("title_group_2"),
        subCategoryName: berth("ship_arrival_information"),
      },
      {
        menu: "/berth/ke_hoach/danh_sach_thong_tin_tau_salan",
        moduleName: t("berthPlanning"),
        category: berth("title_group_2"),
        subCategoryName: berth("ship_barge_information_list"),
      },
      {
        menu: "/berth/truy_van/xem_ke_hoach_ben",
        moduleName: t("berthPlanning"),
        category: berth("title_group_3"),
        subCategoryName: berth("view_dock_plan"),
      },
      {
        menu: "/berth/truy_van/nhat_ky_theo_doi_tau",
        moduleName: t("berthPlanning"),
        category: berth("title_group_3"),
        subCategoryName: berth("log_follow_up"),
      },

      ////////His Viewer

      {
        menu: "/his",
        moduleName: t("hisViewer"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/his/hien_thi_lich_su/cong_viec_bai",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("yard_work"),
      },
      {
        menu: "/his/hien_thi_lich_su/cong_viec_cong",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("gate_work"),
      },
      {
        menu: "/his/hien_thi_lich_su/canh_bao_cong",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("container_warning"),
      },
      {
        menu: "/his/hien_thi_lich_su/lich_su_thay_doi_cont_trong_lenh",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("container_change_history_in_order"),
      },
      {
        menu: "/his/hien_thi_lich_su/cong_viec_cau",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("crane_work"),
      },
      {
        menu: "/his/hien_thi_lich_su/cong",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("container"),
      },
      {
        menu: "/his/hien_thi_lich_su/lich_su_trong_luong_can_tram",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("weight_station_history"),
      },
      {
        menu: "/his/hien_thi_lich_su/lich_su_lenh_dich_vu",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("service_order_history"),
      },
      {
        menu: "/his/hien_thi_lich_su/lich_su_hien_thi_va_tai",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("display_n_download_history"),
      },
      {
        menu: "/his/hien_thi_lich_su/lich_su_api",
        moduleName: t("hisViewer"),
        category: his("title_group_1"),
        subCategoryName: his("api_history"),
      },

      ////////Electronic Data Interchange

      {
        menu: "/edi",
        moduleName: t("electronicDataInterchange"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/edi/he_thong/cau_hinh_edi",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_1"),
        subCategoryName: edi("edi_configuration"),
      },
      {
        menu: "/edi/danh_muc/callsign_by_opr",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_2"),
        subCategoryName: edi("callsign_by_opr"),
      },
      {
        menu: "/edi/danh_muc/chuyen_doi_ma",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_2"),
        subCategoryName: edi("code_conversion"),
      },
      {
        menu: "/edi/cong_cu/xuat_edi_preplan",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_4"),
        subCategoryName: edi("export_edi_preplan"),
      },
      {
        menu: "/edi/cong_cu/import_edi_bapplie",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_4"),
        subCategoryName: edi("import_edi_bapplie"),
      },
      {
        menu: "/edi/cong_cu/lich_su_gui_edi",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_4"),
        subCategoryName: edi("edi_submission_history"),
      },
      {
        menu: "/edi/cong_cu/xuat_edi_theo_container",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_4"),
        subCategoryName: edi("export_edi_by_container"),
      },
      {
        menu: "/edi/cong_cu/dinh_dang_file_edi",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_4"),
        subCategoryName: edi("edi_file_format"),
      },
      {
        menu: "/edi/thiet_lap_edi/danh_sach_doi_tac",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_3"),
        subCategoryName: edi("partners_list"),
      },
      {
        menu: "/edi/thiet_lap_edi/thiet_lap_gui_edi",
        moduleName: t("electronicDataInterchange"),
        category: edi("title_group_3"),
        subCategoryName: edi("edi_submission_setup"),
      },

      ////////Statistical Report

      {
        menu: "/rp",
        moduleName: t("statisticalReport"),
        category: "",
        subCategoryName: "",
      },
      {
        menu: "/rp/bai/bien_dong_bai",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("yard_fluctuation_report"),
      },
      {
        menu: "/rp/bai/thong_ke_ton_bai",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("yard_inventory_statistics"),
      },
      {
        menu: "/rp/bai/bao_cao_luu_bai",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("yard_storage_report"),
      },
      {
        menu: "/rp/bai/dao_chuyen_noi_bo",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("internal_yard_relocation"),
      },
      {
        menu: "/rp/bai/bao_cao_dong_rut",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("stuffing_unstuffing_report"),
      },
      {
        menu: "/rp/bai/phat_hanh_lenh",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("order_issuance"),
      },
      {
        menu: "/rp/bai/ket_toan_nang_ha",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("handling_reconciliation"),
      },
      {
        menu: "/rp/bai/dich_vu_cont",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("container_services"),
      },
      {
        menu: "/rp/bai/thong_ke_ha_bai_lay_nguyen",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("yard_dropOff_or_pickup_statistics"),
      },
      {
        menu: "/rp/bai/dao_chuyen_bai",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("yard_transfer_operations"),
      },
      {
        menu: "/rp/thiet_bi/san_luong_de",
        moduleName: t("statisticalReport"),
        category: rp("title_group_2"),
        subCategoryName: rp("chassis_productivity"),
      },
      {
        menu: "/rp/bai/tien_do_giao_nhan_container",
        moduleName: t("statisticalReport"),
        category: rp("title_group_1"),
        subCategoryName: rp("container_handover_record"),
      },
      {
        menu: "/rp/tau/nhap_xuat_container_theo_chu_tau",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("container_import_export_list_owner_vessel"),
      },
      {
        menu: "/rp/tau/san_luong_xep_do",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp(
          "container_loading_unloading_productivity_report_vessel"
        ),
      },
      {
        menu: "/rp/thiet_bi/san_luong_co_gioi",
        moduleName: t("statisticalReport"),
        category: rp("title_group_2"),
        subCategoryName: rp("mechanical_equipment_productivity"),
      },
      {
        menu: "/rp/cong/cong_vao_ra",
        moduleName: t("statisticalReport"),
        category: rp("title_group_3"),
        subCategoryName: rp("gate_in_out"),
      },
      {
        menu: "/rp/tau/bien_ban_giao_nhan_cont_oog",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("oog_container_handover_record"),
      },
      {
        menu: "/rp/tau/bao_cao_cont_restow",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("restow_container_report"),
      },
      {
        menu: "/rp/tau/bien_ban_ket_toan_giao_nhan_hang",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("cargo_handover_reconciliation_record"),
      },
      {
        menu: "/rp/tau/cont_lanh_xep_do_tau",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("cold_container_loading_unloading_report"),
      },
      {
        menu: "/rp/tau/bien_ban_giao_nhan_cont_lanh",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("cold_container_handover_record"),
      },
      {
        menu: "/rp/tau/bien_ban_giao_nhan_cont_hu_hong",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("damaged_container_handover_record"),
      },
      {
        menu: "/rp/tau/san_luong_cont_thong_qua_tau",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("container_throughput_report_vessel"),
      },
      {
        menu: "/rp/tau/ket_toan_xep_do_cont",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("container_loading_unloading_reconciliation"),
      },
      {
        menu: "/rp/tau/danh_sach_cont_nhap_xuat_tau",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("container_import_export_list"),
      },
      {
        menu: "/rp/tau/bao_cao_xep_do_tau_theo_chuyen",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("vessel_loading_unloading_report_by_voyage"),
      },
      {
        menu: "/rp/tau/san_luong_cont_theo_chu_tau",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("container_throughput_report_owner_vessel"),
      },
      {
        menu: "/rp/tau/bien_ban_giao_nhan_cont_nguy_hiem",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("dangerous_goods_container_handover_record"),
      },
      {
        menu: "/rp/tau/san_luong_cont_thong_qua_cang",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("container_throughput_report_port"),
      },
      {
        menu: "/rp/tau/bao_cao_sai_mat_chi",
        moduleName: t("statisticalReport"),
        category: rp("title_group_4"),
        subCategoryName: rp("seal_missing_damage_report"),
      },
      {
        menu: "/rp/sa_lan/bao_cao_san_luong_xep_do_cont_theo_sa_lan",
        moduleName: t("statisticalReport"),
        category: rp("title_group_5"),
        subCategoryName: rp(
          "container_loading_unloading_productivity_report_barge"
        ),
      },
      {
        menu: "/rp/sa_lan/bao_cao_cont_nhap_xuat_sa_lan",
        moduleName: t("statisticalReport"),
        category: rp("title_group_5"),
        subCategoryName: rp("barge_import_export_container_report"),
      },
      {
        menu: "/rp/cong_cu/thiet_ke_mau_bao_cao",
        moduleName: t("statisticalReport"),
        category: rp("title_group_6"),
        subCategoryName: rp("barge_import_export_container_report"),
      },

      // Hiện trường
      {
        menu: "/so/hien_truong/che",
        moduleName: t("onSite"),
        category: os("title_group_1"),
        subCategoryName: os("che"),
      },
      {
        menu: "/so/hien_truong/empty_request",
        moduleName: t("onSite"),
        category: os("title_group_1"),
        subCategoryName: os("empty_request"),
      },
      {
        menu: "/so/hien_truong/gate",
        moduleName: t("onSite"),
        category: os("title_group_1"),
        subCategoryName: os("gate"),
      },
      {
        menu: "/so/hien_truong/gate_survey",
        moduleName: t("onSite"),
        category: os("title_group_1"),
        subCategoryName: os("gate_survey"),
      },
      {
        menu: "/so/hien_truong/tally",
        moduleName: t("onSite"),
        category: os("title_group_1"),
        subCategoryName: os("tally"),
      },
      {
        menu: "/so/hien_truong/truck",
        moduleName: t("onSite"),
        category: os("title_group_1"),
        subCategoryName: os("truck"),
      },
      {
        menu: "/billing/danh_muc/don_vi_tinh",
        moduleName: billing("billing"),
        category: billing("title_group_2"),
        subCategoryName: billing("don_vi_tinh"),
      },
      {
        menu: "/billing/danh_muc/dich_vu",
        moduleName: billing("billing"),
        category: billing("title_group_2"),
        subCategoryName: billing("dich_vu"),
      },
      {
        menu: "/billing/danh_muc/hinh_thuc_thanh_toan",
        moduleName: billing("billing"),
        category: billing("title_group_2"),
        subCategoryName: billing("hinh_thuc_thanh_toan"),
      },
      {
        menu: "/billing/danh_muc/ty_gia_loai_tien",
        moduleName: billing("billing"),
        category: billing("title_group_2"),
        subCategoryName: billing("ty_gia_loai_tien"),
      },
      {
        menu: "/billing/danh_muc/cau_hinh_dich_vu_dinh_kem",
        moduleName: billing("billing"),
        category: billing("title_group_2"),
        subCategoryName: billing("cau_hinh_dich_vu_dinh_kem"),
      },
      {
        menu: "/billing/danh_muc/cau_hinh_cam_rut_dien_lanh",
        moduleName: billing("billing"),
        category: billing("title_group_2"),
        subCategoryName: billing("cau_hinh_cam_rut_dien_lanh"),
      },
      {
        menu: "/billing/danh_muc/cau_hinh_thoi_gian_luu_bai",
        moduleName: billing("billing"),
        category: billing("title_group_2"),
        subCategoryName: billing("cau_hinh_thoi_gian_luu_bai"),
      },
      {
        menu: "/billing/thu_tuc/quan_ly_edo",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("quan_ly_edo"),
      },
      {
        menu: "/billing/thu_tuc/lenh_giao_cont_rong",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("lenh_giao_cont_rong"),
      },
      {
        menu: "/billing/thu_tuc/lenh_giao_cont_hang",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("lenh_giao_cont_hang"),
      },
      {
        menu: "/billing/thu_tuc/lenh_ha_cont_hang",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("lenh_ha_cont_hang"),
      },
      {
        menu: "/billing/thu_tuc/lenh_ha_cont_rong",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("lenh_ha_cont_rong"),
      },
      {
        menu: "/billing/thu_tuc/dang_ky_booking",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("dang_ky_booking"),
      },
      {
        menu: "/billing/thu_tuc/lenh_dich_vu",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("lenh_dich_vu"),
      },
      {
        menu: "/billing/thu_tuc/lenh_dong_hang_container",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("lenh_dong_hang_container"),
      },
      {
        menu: "/billing/thu_tuc/lenh_rut_hang_container",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("lenh_rut_hang_container"),
      },
      {
        menu: "/billing/thu_tuc/truy_van_thong_tin_lenh",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("truy_van_thong_tin_lenh"),
      },
      {
        menu: "/billing/thu_tuc/gia_han_lenh",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("gia_han_lenh"),
      },
      {
        menu: "/billing/thu_tuc/cap_nhat_thong_tin_lenh",
        moduleName: billing("billing"),
        category: billing("title_group_1"),
        subCategoryName: billing("cap_nhat_thong_tin_lenh"),
      },
      {
        menu: "/billing/hop_dong_bieu_cuoc/ma_bieu_cuoc",
        moduleName: billing("billing"),
        category: billing("title_group_3"),
        subCategoryName: billing("ma_bieu_cuoc"),
      },
      {
        menu: "/billing/hop_dong_bieu_cuoc/mau_bieu_cuoc",
        moduleName: billing("billing"),
        category: billing("title_group_3"),
        subCategoryName: billing("mau_bieu_cuoc"),
      },
      {
        menu: "/billing/hop_dong_bieu_cuoc/bieu_cuoc_chuan",
        moduleName: billing("billing"),
        category: billing("title_group_3"),
        subCategoryName: billing("bieu_cuoc_chuan"),
      },
      {
        menu: "/billing/hop_dong_bieu_cuoc/hop_dong",
        moduleName: billing("billing"),
        category: billing("title_group_3"),
        subCategoryName: billing("hop_dong"),
      },
      {
        menu: "/billing/hoa_don/phat_hanh_hoa_don",
        moduleName: billing("billing"),
        category: billing("title_group_4"),
        subCategoryName: billing("phat_hanh_hoa_don"),
      },
      {
        menu: "/billing/cong_cu/tao_hoa_don_tay",
        moduleName: billing("billing"),
        category: billing("title_group_5"),
        subCategoryName: billing("tao_hoa_don_tay"),
      },
      {
        menu: "/billing/danh_muc/khach_hang",
        moduleName: billing("billing"),
        category: billing("title_group_2"),
        subCategoryName: billing("khach_hang"),
      },
      // Automated Equipment
      {
        menu: "/ae/auto_gate/giam_sat_cong_thong_tin",
        moduleName: ae("ae"),
        category: ae("title_group_1"),
        subCategoryName: ae("giam_sat_cong_thong_tin"),
      },
    ],
    [sys, ca, rp, edi, his, berth, cd, ship, yard, mc, om, os, billing, ae]
  ); // Thêm sys làm dependency
  const findBreadcrumbItem = (path: string) => {
    return menuBreadcrumbMap.find((item) => item.menu === path);
  };
  useEffect(() => {
    const updateBreadcrumb = () => {
      const currentPath = window.location.pathname;
      const matchedItem = findBreadcrumbItem(currentPath);
      if (matchedItem) {
        setSubmoduleName(matchedItem.moduleName);
        setCategory(matchedItem.category);
        setSubCategoryName(matchedItem.subCategoryName);
      } else {
        // Xử lý nếu không tìm thấy item
        setSubmoduleName("");
        setCategory("");
        setSubCategoryName("");
      }
    };
    // Lắng nghe sự thay đổi của path
    window.addEventListener("popstate", updateBreadcrumb);
    updateBreadcrumb();

    return () => {
      window.removeEventListener("popstate", updateBreadcrumb);
    };
  }, [menuBreadcrumbMap, findBreadcrumbItem]);

  // Kiểm tra để hiển thị Breadcrumb chỉ với giá trị hợp lệ
  const breadcrumbItems = [
    submoduleName && {
      title: <span className="breadcrumb-item">{submoduleName}</span>,
    },
    category && {
      title: <span className="breadcrumb-item">{category}</span>,
    },
    subCategoryName && {
      title: (
        <span
          className="breadcrumb-item breadcrumb-item-active"
          style={{ color: "#DDDDDD", fontWeight: "500" }}
        >
          {subCategoryName}
        </span>
      ),
    },
  ].filter(Boolean); // Lọc những giá trị null/undefined

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const items: MenuProps["items"] = [
    {
      label: (
        <p
          onClick={() => showModal()}
          style={{ display: "block", width: "100%" }}
        >
          {t("category")}
        </p>
      ),
      key: "1",
    },
    {
      label: (
        <p
          onClick={() => setIsProfileModalOpen(true)}
          style={{ display: "block", width: "100%" }}
        >
          {t("profile")}
        </p>
      ),
      key: "2",
    },
    {
      type: "divider",
      key: "divider-1",
      className: "language-divider",
    },
    {
      label: (
        <div style={{ padding: "4px 0" }} className="language-option">
          <p style={{ margin: "0 0 8px 0", fontSize: "12px", color: "#666" }}>
            {t("language")}
          </p>
          <div style={{ display: "flex", gap: "8px" }}>
            <div
              onClick={() => handleLanguageChange("en")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 8px",
                borderRadius: "4px",
                cursor: "pointer",
                backgroundColor: locale === "en" ? "#e6f7ff" : "transparent",
                border:
                  locale === "en" ? "1px solid #1890ff" : "1px solid #d9d9d9",
              }}
            >
              <Image
                src="/assets/image/FlagsE.png"
                alt="En"
                width={20}
                height={15}
              />
              <span style={{ fontSize: "12px" }}>Eng</span>
            </div>
            <div
              onClick={() => handleLanguageChange("vi")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 8px",
                borderRadius: "4px",
                cursor: "pointer",
                backgroundColor: locale === "vi" ? "#e6f7ff" : "transparent",
                border:
                  locale === "vi" ? "1px solid #1890ff" : "1px solid #d9d9d9",
              }}
            >
              <Image
                src="/assets/image/Flags.png"
                alt="Vi"
                width={20}
                height={15}
              />
              <span style={{ fontSize: "12px" }}>Vie</span>
            </div>
          </div>
        </div>
      ),
      key: "3",
      className: "language-menu-item",
    },
  ];
  const [isModalOpen, setIsModalOpen] = useState(false);

  const showModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };
  const select = useSelector(selectAuthLogin);
  const handleLogOut = async () => {
    try {
      await logout(select.accessToken, select.refreshToken);
      dispatch(clearAuthData());
      dispatch(clearShipData());
      localStorage.removeItem("activeGroup");
      localStorage.removeItem("hoveredItem");
      // Xóa cookies
      document.cookie = "token=; Max-Age=0; path=/;";
      document.cookie = "refreshToken=; Max-Age=0; path=/;";
      window.location.href = "/";
    } catch (error: any) {
      showError(error.response?.data?.message);
    }
  };
  // Toggle Button

  const rotate = ({ x, y }: { x: number; y: number }, a: number) => {
    const { sin, cos } = Math;
    return {
      x: x * cos(a) - y * sin(a),
      y: x * sin(a) + y * cos(a),
    };
  };

  const translate = (
    { x, y }: { x: number; y: number },
    tx: number,
    ty: number
  ) => {
    return {
      x: x + tx,
      y: y + ty,
    };
  };

  useEffect(() => {
    const rays = document.querySelectorAll<SVGPathElement>(".rays path");
    rays.forEach((ray, i) => {
      const p0 = translate(rotate({ x: 0, y: -28 }, i * 45 * DEG), 32, 32);
      const p1 = translate(rotate({ x: 0, y: -16 }, i * 45 * DEG), 32, 32);
      ray.removeAttribute("transformOrigin");
      ray.removeAttribute("transform");
      ray.setAttribute("d", `M${p0.x} ${p0.y} L${p1.x} ${p1.y}`);
    });
  }, []);
  //Info and modal ship
  useEffect(() => {
    const currentPath = pathname || window.location.pathname;
    // console.log(currentPath);
    // console.log(currentPath.includes("/ship/dinh_dang"));

    if (currentPath.includes("/ship/dinh_dang")) {
      setShipModalType("DefinitionChooseShip");
      if (shipData?.shipVoy) {
        dispatch(clearShipData());
      }
    } else if (currentPath.includes("/ship/ke_hoach")) {
      setShipModalType("ChooseShip");
      if (!shipData?.shipVoy) {
        dispatch(clearShipData());
      }
    } else if (currentPath.includes("/yard/ke_hoach")) {
      setShipModalType("ChooseShipYard");
      if (!shipData?.shipVoy) {
        dispatch(clearShipData());
      }
    } else {
      setShipModalType("");
    }
    if (
      shipData === null &&
      !currentPath.includes("/ship/dinh_dang/thong_tin_tau") &&
      !currentPath.includes("/yard/ke_hoach")
    ) {
      setIsShipModalOpen(true);
    }
  }, [shipData, pathname]);

  const handleSelectShipDefinition = (selectedShip: ShipDefinition) => {
    dispatch(updateShipData(selectedShip));
    setIsShipModalOpen(false);
  };
  const handleSelectShip = (selectedShip: Ship) => {
    dispatch(updateShipData(selectedShip));
    setIsShipModalOpen(false);
  };

  if (!mounted) return null;

  return (
    <>
      <div
        className="header-container"
        style={{
          zIndex: 5,
          paddingBottom: "1.5vh",
          justifyContent: "flex-start",
          alignItems: "stretch",
        }}
      >
        {/* Select menu */}
        {Component && <Component />}

        <Header
          style={{
            padding: 0,
            flex: 1,
            zIndex: 3,
            transition: "all 0.3s ease",
            position: "relative",
            overflow: "hidden",
          }}
          className="headerS"
        >
          <div className="headerS__title-left">
            <div className="breadcrumb"></div>
            <p
              className="header-title"
              style={{
                zIndex: 20,
                textShadow: `1px 1px 0px #d5d5d5,
     2px 2px 0px rgba(0, 0, 0, 0.2)`,
              }}
            >
              VTOS
            </p>
            <span
              className="header-breadcrumb"
              style={{
                zIndex: 20,
                fontWeight: 600,
                width: "80vw",
              }}
            >
              {window.location.pathname !== "/profile" ? (
                <Breadcrumb items={breadcrumbItems as any[]} />
              ) : (
                <Breadcrumb items={[{ title: "User Profile" }]} />
              )}
            </span>
            <div className="stripe"></div>
            <div className="stripe-light"></div>
            <div className="stripe-light-2"></div>
          </div>
          {shipData && shipModalType ? (
            <div
              className="header-ship-info"
              style={{
                zIndex: 1000,
              }}
              onClick={handleOpenShipModal}
            >
              <div
                className="ship-info-text"
                style={{
                  alignItems: "center",
                  opacity: "0.9",
                  fontSize: "16px",
                  cursor: "pointer",
                  position: "absolute",
                  left: "50%",
                  top: "24%",
                  transform: "translateX(-50%)",
                }}
              >
                {shipModalType === "DefinitionChooseShip"
                  ? shipData.shipCD
                    ? `${shipData.shipCD}/${shipData.shipName}`
                    : "Definition Ship Planning"
                  : shipModalType === "ChooseShip"
                  ? shipData.shipCD
                    ? `${shipData.shipCD}/${shipData.shipVoy}/${shipData.shipVoy}`
                    : "Choose Ship Planning"
                  : shipModalType === "ChooseShipYard"
                  ? shipData.shipCD
                    ? `${shipData.shipCD}/${shipData.shipYear}/${shipData.shipVoy}`
                    : "Choose Ship Planning"
                  : ""}
                <TfiReload
                  size={16}
                  style={{
                    marginLeft: "4px",
                    cursor: "pointer",
                  }}
                />
              </div>
            </div>
          ) : null}
          <div style={{ zIndex: 40 }} className="headerS__title-right">
            {/* User email */}
            <div className="user">
              <FaRegUser size={20} />
              <span className="user-name" style={{ fontSize: 16 }}>
                {userProfile?.userName}
              </span>
            </div>
            {/* Language */}
            <LocaleSwitcher />
            <div className="icon">
              {/* Settings */}
              <Dropdown
                menu={{ items }}
                trigger={["click"]}
                placement="bottomRight"
                arrow={{ pointAtCenter: true }}
              >
                <IoSettingsOutline size={20} className="icon-setting" />
              </Dropdown>

              {/* Toggle dark mode */}
              <div className="toggle-darkmode">
                <input
                  className="darkmode-checkbox"
                  id="darkMode"
                  type="checkbox"
                  checked={theme === "dark"}
                  onChange={() => setTheme(theme === "dark" ? "light" : "dark")}
                />
                <label
                  style={{
                    height: 0,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  htmlFor="darkMode"
                >
                  <svg className="darkmode-icon" viewBox="0 0 64 64">
                    <clipPath id="sun">
                      <circle cx="32" cy="32" r="12" />
                    </clipPath>
                    <circle className="sun" cx="32" cy="32" r="12" />
                    <circle
                      className="moon-shadow"
                      cx="60"
                      cy="32"
                      r="12"
                      clipPath="url(#sun)"
                    />
                    <circle className="sun-stroke" cx="32" cy="32" r="12" />
                    <g className="rays">
                      <path d="M 32,4 l0,12" />
                      <path
                        d="M 32,4 l0,12"
                        transform="rotate(45)"
                        style={{ transformOrigin: "50% 50%" }}
                      />
                      <path
                        d="M 32,4 l0,12"
                        transform="rotate(90)"
                        style={{ transformOrigin: "50% 50%" }}
                      />
                      <path
                        d="M 32,4 l0,12"
                        transform="rotate(135)"
                        style={{ transformOrigin: "50% 50%" }}
                      />
                      <path
                        d="M 32,4 l0,12"
                        transform="rotate(180)"
                        style={{ transformOrigin: "50% 50%" }}
                      />
                      <path
                        d="M 32,4 l0,12"
                        transform="rotate(225)"
                        style={{ transformOrigin: "50% 50%" }}
                      />
                      <path
                        d="M 32,4 l0,12"
                        transform="rotate(270)"
                        style={{ transformOrigin: "50% 50%" }}
                      />
                      <path
                        d="M 32,4 l0,12"
                        transform="rotate(315)"
                        style={{ transformOrigin: "50% 50%" }}
                      />
                    </g>
                  </svg>
                </label>
              </div>

              {/* Log out  */}
              <IoMdLogOut
                size={20}
                onClick={handleLogOut}
                style={{
                  cursor: "pointer",
                }}
              />
            </div>
          </div>
        </Header>
      </div>
      <Modal
        title={t("choose")}
        open={isModalOpen}
        onCancel={handleClose}
        footer={null}
        className="category-modal"
        width="90vw"
        style={{ maxWidth: "1200px" }}
        centered
      >
        <ChooseCategory openCategory={false} />
      </Modal>
      {isShipModalOpen && shipModalType === "DefinitionChooseShip" && (
        <DefinitionChooseShip
          hasSelected={!!shipData?.shipCD}
          onClose={() => setIsShipModalOpen(false)}
          onSelectShip={handleSelectShipDefinition}
        />
      )}
      {isShipModalOpen && shipModalType === "ChooseShip" && (
        <ChooseShip
          hasSelected={!!shipData?.shipCD}
          onClose={() => setIsShipModalOpen(false)}
          onSelectShip={handleSelectShip}
        />
      )}
      {isShipModalOpen && shipModalType === "ChooseShipYard" && (
        <ChooseShip
          hasSelected={!!shipData?.shipCD}
          onClose={() => setIsShipModalOpen(false)}
          onSelectShip={handleSelectShip}
        />
      )}
      {/* Profile Slide Panel Modal */}
      {isProfileModalOpen && (
        <Profile setProfileModalOpen={setIsProfileModalOpen} />
      )}
    </>
  );
};

export default HeaderMain;
