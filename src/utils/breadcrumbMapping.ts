// Export interface để sử dụng trong hook
export interface BreadcrumbItem {
  menu: string;
  moduleName: string;
  category: string;
  subCategoryName: string;
}

/**
 * Tạo breadcrumb mapping với i18n translations
 * @param translations Object chứa tất cả translations cần thiết
 * @returns Mảng BreadcrumbItem
 */
export const createBreadcrumbMapping = (translations: {
  t: (key: string) => string;
  sys: (key: string) => string;
  ca: (key: string) => string;
  om: (key: string) => string;
  mc: (key: string) => string;
  yard: (key: string) => string;
  ship: (key: string) => string;
  cd: (key: string) => string;
  berth: (key: string) => string;
  his: (key: string) => string;
  edi: (key: string) => string;
  rp: (key: string) => string;
  os: (key: string) => string;
  billing: (key: string) => string;
}): BreadcrumbItem[] => {
  const {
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
  } = translations;

  const mapping: BreadcrumbItem[] = [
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
  ];

  return mapping;
};

/**
 * Tìm breadcrumb item dựa trên path
 * @param path URL path
 * @param mapping Mảng breadcrumb items
 * @returns BreadcrumbItem hoặc null
 */
export const findBreadcrumbForPath = (
  path: string,
  mapping: BreadcrumbItem[]
): BreadcrumbItem | null => {
  // Tìm exact match trước
  const exactMatch = mapping.find((item) => item.menu === path);
  if (exactMatch) return exactMatch;

  // Tìm match theo prefix (path dài hơn)
  const prefixMatches = mapping.filter((item) => path.startsWith(item.menu));
  if (prefixMatches.length > 0) {
    // Trả về match có path dài nhất
    return prefixMatches.reduce((longest, current) =>
      current.menu.length > longest.menu.length ? current : longest
    );
  }

  return null;
};

/**
 * Lấy title cho document title từ breadcrumb
 * @param path URL path
 * @param mapping Mảng breadcrumb items
 * @returns Title string
 */
export const getTitleFromBreadcrumb = (
  path: string,
  mapping: BreadcrumbItem[]
): string => {
  const breadcrumb = findBreadcrumbForPath(path, mapping);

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
