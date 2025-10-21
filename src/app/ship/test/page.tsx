"use client";
import Link from "next/link";
import React from "react";

import { GiBus, GiShipWheel, GiTruck, GiCarWheel } from "react-icons/gi"; // Đảm bảo cài đặt react-icons
import {
  PieChartOutlined,
  DesktopOutlined,
  UserOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { FiInfo } from "react-icons/fi";
import { createCategoriesData } from "@/utils/client/createCategoriesData";
import BayDetail from "../ke_hoach/ke_hoach_xep_container/BayDetail";
// JSON data mẫu với nhiều phân hệ cho 'ship', 'OM', 'YAD', và 'CT'
const jsonData = {
  permission: [
    {
      props: {
        rsname: "ca/danh_muc_chung/khach_hang",
        scopes: ["update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/danh_muc_chung/chassis",
        scopes: ["view", "update"],
      },
    },
    {
      props: {
        rsname: "ca/danh_muc_chung/cang",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/danh_muc_chung/thong_tin_cang",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "ca/container/phuong_tien",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/container/phuong_thuc",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/container/phuong_an",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/container/kich_co",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/container/danh_muc_dung_chung",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/hang_hoa/loai_hang",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/hang_hoa/hang_hoa",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ca/hang_hoa/to_doi",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "berth/dinh_nghia/danh_sach_ben",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/dinh_nghia/danh_sach_bitt",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/dinh_nghia/lich_trinh_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/ke_hoach/dang_ky_cau_ben",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/ke_hoach/thong_tin_tau_cap_ben",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/ke_hoach/xac_nhan_thong_tin_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/ke_hoach/khai_bao_tau_cap_cang_khac",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/ke_hoach/dich_vu_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/ke_hoach/danh_sach_thong_tin_tau_salan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/truy_van/xem_ke_hoach_ben",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "berth/truy_van/nhat_ky_theo_doi_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/thay_doi/thay_doi_cong_viec_cong",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/thay_doi/thay_doi_cong_viec_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/thay_doi/thay_doi_cong_viec_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/thay_doi/thay_doi_hang_khai_thac",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/thay_doi/quan_ly_tinh_trang_msc",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/thay_doi/quan_ly_rong",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/thay_doi/ghi_chu_noi_bo",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/container/thay_doi_danh_sach_container",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/container/thay_doi_du_lieu_container",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/container/thay_doi_container_cap_rong",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/container/giu_container_tai_cang",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/container/canh_bao_container",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "cd/container/thay_doi_container_trong_lenh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/he_thong/cau_hinh_edi",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/danh_muc/chuyen_doi_ma",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/danh_muc/callsign_by_opr",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/thiet_lap_edi/danh_sach_doi_tac",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/thiet_lap_edi/thiet_lap_gui_edi",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/cong_cu/dinh_dang_file_edi",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/cong_cu/xuat_edi_theo_container",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/cong_cu/import_edi_bapplie",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/cong_cu/lich_su_gui_edi",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "edi/cong_cu/xuat_edi_preplan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/cong",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/cong_viec_cau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/cong_viec_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/cong_viec_cong",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/canh_bao_cong",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/lich_su_hien_thi_va_tai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/lich_su_thay_doi_cont_trong_lenh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/lich_su_trong_luong_can_tram",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "his/hien_thi_lich_su/lich_su_lenh_dich_vu",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/bai/cong_viec_tai_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/bai/dao_chuyen_tai_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/bai/giam_sat_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/bai/cau_hinh_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/bai/phan_bo_thiet_bi",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "mc/sa_lan/nhap_sa_lan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/sa_lan/xuat_sa_lan",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "mc/tau/cong_viec_cau_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/tau/giam_sat_container_tren_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "mc/cfs/dong_rut_hang",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/cfs/xac_nhan_lenh_dich_vu",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "mc/truy_van",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "mc/cong",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "mc/thiet_bi/quan_li_thiet_bi",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "mc/thiet_bi/gan_dau_keo",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_nhap/luoc_khai_hang_hoa",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_nhap/so_do_ham_hang",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_nhap/doi_chieu",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_nhap/container_qua_canh",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "om/hang_xuat/danh_sach_container_xuat_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_xuat/doi_chieu",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_xuat/chuyen_tau_nhanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_xuat/chuyen_rong_sang_xuat_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_xuat/chuyen_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_xuat/xuat_giao_thang",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/hang_xuat/cap_nhat_to_khai_HQ",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "om/container/truy_van_thong_tin_container",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container/truy_van_container_theo_danh_sach",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container/truy_van_danh_sach_container",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container/cap_nhat_thong_tin_vgm",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "om/container_lanh/cam_rut_container_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container_lanh/giam_sat_container_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container_lanh/PTI",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container_lanh/thiet_lap_gio_kiem_tra_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container_lanh/danh_sach_container_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container_lanh/lich_su_giam_sat_container_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname:
          "om/container_lanh/xac_nhan_so_gio_su_dung_dien_cua_container_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container_lanh/ket_toan_san_luong_dien_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "om/container_lanh/san_luong_cam_rut_container_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/thong_ke_ton_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/dich_vu_cont",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/dao_chuyen_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/dao_chuyen_noi_bo",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/bien_dong_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/thong_ke_ha_bai_lay_nguyen",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/bao_cao_dong_rut",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/phat_hanh_lenh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/bao_cao_luu_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/bai/ket_toan_nang_ha",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/thiet_bi/san_luong_co_gioi",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/thiet_bi/san_luong_de",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/cong/cong_vao_ra",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/danh_sach_cont_nhap_xuat_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/bien_ban_ket_toan_giao_nhan_hang",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/ket_toan_xep_do_cont",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/bao_cao_xep_do_tau_theo_chuyen",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/bien_ban_giao_nhan_cont_lanh",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/bien_ban_giao_nhan_cont_nguy_hiem",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/bien_ban_giao_nhan_cont_oog",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/san_luong_cont_thong_qua_cang",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/san_luong_cont_thong_qua_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/san_luong_cont_theo_chu_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/bao_cao_cont_restow",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/bao_cao_sai_mat_chi",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/bien_ban_giao_nhan_cont_hu_hong",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/tau/cont_lanh_xep_do_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/sa_lan/bao_cao_cont_nhap_xuat_sa_lan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "rp/sa_lan/bao_cao_san_luong_xep_do_cont_theo_sa_lan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/thiet_lap_quy_luat",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "ship/dinh_dang/thiet_ke_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/dinh_dang/trong_luong_toi_da",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/dinh_dang/in_so_do_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/thong_tin_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/ke_hoach/ke_hoach_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/ke_hoach/ke_hoach_do_container",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/ke_hoach/ke_hoach_xep_container",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/ke_hoach/thong_ke_ke_hoach_xep_do",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/ke_hoach/gan_cau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/ke_hoach/cap_nhat_danh_sach_container_xuat_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/ke_hoach/in_ke_hoach",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/ke_hoach/CMC",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/pre_planning/so_do_pre_plan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/pre_planning/danh_sach_pre_plan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/pre_planning/group_container_xuat_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "ship/pre_planning/ke_hoach_pre_plan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "OM/dinh_dang/thietketau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "YAD/dinh_dang/thietketau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "CT/dinh_dang/thietketau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "sa/nguoi_dung",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "sa/nhom_nguoi_dung",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "sa/phan_quyen",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "sa/cau_hinh_menu",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/dinh_nghia/dinh_nghia_bai",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/dinh_nghia/dinh_nghia_mau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/dinh_nghia/dinh_nghia_thiet_bi",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/dinh_nghia/dinh_nghia_vung_phu",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/dinh_nghia/nhom_trong_luong",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/dinh_nghia/tieu_chi_gom_nhom",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/dinh_nghia/trinh_tu_nang_ha",
        scopes: ["view", "update", "create", "delete"],
      },
    },

    {
      props: {
        rsname: "yard/ke_hoach/chon_tau",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/ke_hoach/danh_sach_container_theo_vung",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/ke_hoach/hien_thi_toan_block",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/ke_hoach/ke_hoach_vung",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/ke_hoach/lap_pre_planning",
        scopes: ["view", "update", "create", "delete"],
      },
    },
    {
      props: {
        rsname: "yard/ke_hoach/xoa_plan",
        scopes: ["view", "update", "create", "delete"],
      },
    },
  ],
};

// Danh sách các mục với icon và title thay thế
const menuMapping = {
  thiet_lap_quy_luat: { icon: <GiShipWheel />, title: "Thiết Lập Quy Luật" },
  thong_tin_so_do: { icon: <GiBus />, title: "Thông tin sơ đồ" },
  thiet_ke_tau: { icon: <GiShipWheel />, title: "Thiết kế tàu" },
  trong_luong_toi_da: { icon: <GiBus />, title: "Trọng lượng tối đa" },
  in_so_do_tau: { icon: <GiBus />, title: "In sơ đồ tàu" },
  ke_hoach_tau: { icon: <GiTruck />, title: "Kế hoạch tàu" },
  ke_hoach_do_container: {
    icon: <GiCarWheel />,
    title: "Kế hoạch dỡ container",
  },
  ke_hoach_xep_container: {
    icon: <GiBus />,
    title: "Kế hoạch xếp container",
  },
  thong_ke_ke_hoach_xep_do: {
    icon: <GiBus />,
    title: "Thống kê kế hoạch xếp dỡ",
  },
  gan_cau: { icon: <GiBus />, title: "Gán cẩu" },
  in_ke_hoach: { icon: <GiBus />, title: "In kế hoạch" },
  cap_nhat_danh_sach_container_xuat_tau: {
    icon: <GiBus />,
    title: "Cập nhật danh sách container xuất tàu",
  },
  CMC: {
    icon: <GiBus />,
    title: "CMC",
  },
};

// Đối tượng gộp chứa cả tiêu đề tiếng Việt và icon
const groupMapping = {
  thiet_lap_quy_luat: {
    title: "Thiết Lập Quy Luật",
    icon: <DesktopOutlined />,
    order: 1, // Vị trí thứ 1
  },
  dinh_dang: {
    title: "Định Dạng",
    icon: <UserOutlined />,
    order: 2, // Vị trí thứ 2
  },
  thong_tin_tau: {
    title: "Thông Tin Tàu",
    icon: <FiInfo />,
    order: 3, // Vị trí thứ 3
  },
  ke_hoach: {
    title: "Kế Hoạch",
    icon: <TeamOutlined />,
    order: 4, // Vị trí thứ 4
  },
  pre_planning: {
    title: "Tiền Kế Hoạch",
    icon: <PieChartOutlined />,
    order: 5, // Vị trí thứ 5
  },
};

// Example usage
const ShipPermissionsPage = () => {
  const { categoriesData, moduleData } = createCategoriesData(
    jsonData,
    groupMapping,
    menuMapping,
    "ship"
  );
  console.log("Model", moduleData);
  console.log(categoriesData);

  return (
    <div>
      <BayDetail selectedBay="01" />
      <h1>Ship Permissions</h1>
      {Object.keys(categoriesData).map((groupKey) => (
        <div key={groupKey}>
          <h2>{moduleData[groupKey].title}</h2>
          {categoriesData[groupKey].map((category, index) => (
            <h1 key={index}>
              <Link
                href={category.link}
                style={{ display: "flex", alignItems: "center" }}
              >
                <div className="icon">{category.icon}</div>
                <span style={{ marginLeft: "8px" }}>{category.title}</span>
              </Link>
            </h1>
          ))}
        </div>
      ))}
    </div>
  );
};

export default ShipPermissionsPage;
