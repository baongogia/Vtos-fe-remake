/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import SiderComponents from "@/components/(siderComponets)/sider";
import "@/components/layout/index.scss";
import { createCategoriesData } from "@/utils/client/createCategoriesData";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Button, Layout, Menu } from "antd";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
    AiOutlineBarChart,
    AiOutlineCalculator,
    AiOutlineDatabase,
    AiOutlineExclamationCircle,
    AiOutlineFileAdd,
    AiOutlineFileDone,
    AiOutlineFileSearch,
    AiOutlineFileText,
    AiOutlineLogin,
    AiOutlineReload,
    AiOutlineSwap,
    AiOutlineTool,
} from "react-icons/ai";
import { FaChartBar, FaRegListAlt, FaShip, FaWarehouse } from "react-icons/fa";
import { FiMap } from "react-icons/fi";
import { GiCargoCrane, GiCargoShip, GiOpenGate, GiSnowflake2 } from "react-icons/gi";
import { IoBusinessOutline, IoConstructOutline, IoCubeOutline, IoWarningOutline } from "react-icons/io5";
import { MdDevices, MdOutlineFilterFrames, MdOutlineReport } from "react-icons/md";
import { RiExchangeLine, RiFileChartLine, RiShipLine, RiSnowyLine } from "react-icons/ri";
import { TbShip } from "react-icons/tb";
const { Sider } = Layout;
interface ModuleData {
    title: string;
    icon: JSX.Element;
    link: string | null;
}

interface CategoryData {
    icon: JSX.Element;
    title: string;
    link: string;
}

interface GroupMapping {
    [key: string]: {
        title: string;
        icon: JSX.Element;
        order: number;
    };
}

interface MenuMapping {
    [key: string]: {
        icon: JSX.Element;
        title: string;
    };
}

interface SiderMainProps {
    collapsed: boolean;
    setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
    clearShipInfo: () => void;
}

const jsonData = {
    permission: [
        //Bãi
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/thong_ke_ton_bai",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/dich_vu_cont",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/dao_chuyen_bai",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/dao_chuyen_noi_bo",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/bien_dong_bai",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/thong_ke_ha_bai_lay_nguyen",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/bao_cao_dong_rut",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/phat_hanh_lenh",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/bao_cao_luu_bai",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/bai/ket_toan_nang_ha",
            scope: ["view", "update", "create", "delete"],
        },
        //Thiết bị
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/thiet_bi/san_luong_co_gioi",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/thiet_bi/san_luong_de",
            scope: ["view", "update", "create", "delete"],
        },
        //Cổng
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/cong/cong_vao_ra",
            scope: ["view", "update", "create", "delete"],
        },
        //Tàu
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/danh_sach_nhap_xuat_cont",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/bien_ban_ket_toan_giao_nhan_hang",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/ket_toan_xep_do_cont",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/bao_cao_xep_do_tau_theo_chuyen",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/bien_ban_giao_nhan_cont_lanh",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/bien_ban_giao_nhan_cont_nguy_hiem",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/bien_ban_giao_nhan_cont_oog",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/san_luong_cont_thong_qua_cang",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/san_luong_cont_thong_qua_tau",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/san_luong_cont_theo_chu_tau",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/bao_cao_cont_restow",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/bao_cao_sai_mat_chi",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/bien_ban_giao_nhan_cont_hu_hong",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/tau/cont_lanh_xep_do_tau",
            scope: ["view", "update", "create", "delete"],
        },
        //Sà lan
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/sa_lan/bao_cao_cont_nhap_xuat_sa_lan",
            scope: ["view", "update", "create", "delete"],
        },
        {
            scopes: [
                { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
                { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
                { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
                { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
            ],
            status: "PERMIT",
            menu: "rp/sa_lan/bao_cao_san_luong_xep_do_cont_theo_sa_lan",
            scope: ["view", "update", "create", "delete"],
        },
    ],
};

const SiderReport: React.FC<SiderMainProps> = ({
    collapsed,
    setCollapsed,
    clearShipInfo,
}: {
    collapsed: boolean;
    setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
    clearShipInfo: () => void;
}) => {
    const t = useTranslations("SiderReport");

    const menuMapping: MenuMapping = {
        thong_ke_ton_bai: { icon: <AiOutlineDatabase />, title: t("yard_inventory_statistics") }, // Thống kê tồn bãi
        dich_vu_cont: { icon: <IoCubeOutline />, title: t("container_services") }, // Dịch vụ cont
        dao_chuyen_bai: { icon: <RiExchangeLine />, title: t("yard_transfer_operations") }, // Đảo chuyển bãi
        dao_chuyen_noi_bo: { icon: <AiOutlineSwap />, title: t("internal_yard_relocation") }, // Đảo chuyển nội bộ
        bien_dong_bai: { icon: <GiCargoShip />, title: t("yard_fluctuation_report") }, // Biến động bãi
        thong_ke_ha_bai_lay_nguyen: { icon: <AiOutlineBarChart />, title: t("yard_dropOff_or_pickup_statistics") }, // Thống kê hạ bãi/lấy nguyên
        bao_cao_dong_rut: { icon: <AiOutlineFileDone />, title: t("stuffing_unstuffing_report") }, // Báo cáo đóng/rút
        phat_hanh_lenh: { icon: <AiOutlineFileAdd />, title: t("order_issuance") }, // Phát hành lệnh
        bao_cao_luu_bai: { icon: <AiOutlineFileSearch />, title: t("yard_storage_report") }, // Báo cáo lưu bãi
        ket_toan_nang_ha: { icon: <AiOutlineCalculator />, title: t("handling_reconciliation") }, // Kết toán nâng hạ

        san_luong_co_gioi: { icon: <IoConstructOutline />, title: t("mechanical_equipment_productivity") }, // Sản lượng cơ giới
        san_luong_de: { icon: <GiCargoCrane />, title: t("chassis_productivity") }, // Sản lượng đế

        cong_vao_ra: { icon: <AiOutlineLogin />, title: t("gate_in_out") }, // Gate in/out

        danh_sach_nhap_xuat_cont: { icon: <FaRegListAlt />, title: t("container_import_export_list") }, // Danh sách nhập/xuất container
        bien_ban_ket_toan_giao_nhan_hang: { icon: <AiOutlineFileText />, title: t("cargo_handover_reconciliation_record") }, // Biên bản kết toán giao nhận hàng
        ket_toan_xep_do_cont: { icon: <RiFileChartLine />, title: t("container_loading_unloading_reconciliation") }, // Kết toán xếp dỡ container
        bao_cao_xep_do_tau_theo_chuyen: { icon: <MdOutlineReport />, title: t("vessel_loading_unloading_report_by_voyage") }, // Báo cáo xếp dỡ tàu theo chuyến
        bien_ban_giao_nhan_cont_lanh: { icon: <RiSnowyLine />, title: t("cold_container_handover_record") }, // Biên bản giao nhận container lạnh
        bien_ban_giao_nhan_cont_nguy_hiem: { icon: <IoWarningOutline />, title: t("dangerous_goods_container_handover_record") }, // Biên bản giao nhận container nguy hiểm
        bien_ban_giao_nhan_cont_oog: { icon: <MdOutlineFilterFrames />, title: t("oog_container_handover_record") }, // Biên bản giao nhận container OOG
        san_luong_cont_thong_qua_cang: { icon: <FaWarehouse />, title: t("container_throughput_report_port") }, // Sản lượng container thông qua cảng
        san_luong_cont_thong_qua_tau: { icon: <FaShip />, title: t("container_throughput_report_vessel") }, // Sản lượng container thông qua tàu
        san_luong_cont_theo_chu_tau: { icon: <IoBusinessOutline />, title: t("container_throughput_report_owner_vessel") }, // Sản lượng container theo chủ tàu
        bao_cao_cont_restow: { icon: <AiOutlineReload />, title: t("restow_container_report") }, // Báo cáo container Restow
        bao_cao_sai_mat_chi: { icon: <AiOutlineExclamationCircle />, title: t("seal_missing_damage_report") }, // Báo cáo sai/mất chì
        bien_ban_giao_nhan_cont_hu_hong: { icon: <AiOutlineTool />, title: t("damaged_container_handover_record") }, // Biên bản giao nhận container hư hỏng
        cont_lanh_xep_do_tau: { icon: <GiSnowflake2 />, title: t("cold_container_loading_unloading_report") }, // Container lạnh xếp dỡ tàu

        bao_cao_cont_nhap_xuat_sa_lan: { icon: <RiShipLine />, title: t("barge_import_export_container_report") }, // Báo cáo container nhập/xuất sà lan
        bao_cao_san_luong_xep_do_cont_theo_sa_lan: { icon: <FaChartBar />, title: t("container_loading_unloading_productivity_report_barge") }, // Báo cáo sản lượng xếp dỡ container theo sà lan

    };

    const groupMapping: GroupMapping = {
        bai: {
            title: t("title_group_1"),
            icon: <FiMap />,
            order: 1,
        },

        thiet_bi: {
            title: t("title_group_2"),
            icon: <MdDevices />,
            order: 2,
        },

        cong: {
            title: t("title_group_3"),
            icon: <GiOpenGate />,
            order: 3,
        },

        tau: {
            title: t("title_group_4"),
            icon: <TbShip />,
            order: 4,
        },

        sa_lan: {
            title: t("title_group_5"),
            icon: <GiCargoShip />,
            order: 5,
        },
    };

    const { categoriesData, moduleData } = createCategoriesData(
        jsonData,
        groupMapping,
        menuMapping,
        "rp"
    ) as {
        categoriesData: { [key: string]: CategoryData[] };
        moduleData: { [key: string]: ModuleData };
    };

    const defaultSelectedMenuItem = Object.keys(groupMapping).find(
        (key) => groupMapping[key].order === 1
    );

    // Lấy title từ groupMapping nếu tìm thấy
    const defaultTitle = defaultSelectedMenuItem
        ? groupMapping[defaultSelectedMenuItem].title
        : "";

    // Sử dụng giá trị từ localStorage hoặc defaultTitle
    const [selectedMenuItem, setSelectedMenuItem] = useState<string>(
        () => localStorage.getItem("selectedMenuItem") || defaultTitle || ""
    );
    const [hoveredItem, setHoveredItem] = useState<string | null>(null);

    useEffect(() => {
        localStorage.setItem("selectedMenuItem", selectedMenuItem);

        // Function to remove circular references
        function removeCircularReferences() {
            const seen = new WeakSet(); // Track seen objects to avoid circular references
            return function (key: string, value: any) {
                // Check if the value is an object
                if (typeof value === "object" && value !== null) {
                    if (seen.has(value)) {
                        return; // Skip objects already seen to prevent circular references
                    }
                    seen.add(value);
                }
                // Filter out any specific non-serializable properties like _context or Provider
                if (key === "_context" || key === "Provider") {
                    return undefined;
                }
                return value;
            };
        }

        try {
            // Use the removeCircularReferences function to handle circular structures
            const dataToStore = JSON.stringify(
                categoriesData,
                removeCircularReferences()
            );
            localStorage.setItem("categoriesData", dataToStore);
            const storageEvent = new Event("localStorageUpdate");
            window.dispatchEvent(storageEvent);
        } catch (error) {
            console.error("Error saving categoriesData to localStorage:", error);
        }
    }, [selectedMenuItem, categoriesData]);

    const handleMouseEnter = (key: string) => {
        setHoveredItem(key);
    };

    const handleMouseLeave = () => {
        setHoveredItem(null);
    };
    const handleClick = (key: string) => {
        setSelectedMenuItem(key); // Cập nhật selectedMenuItem khi click
        // localStorage.removeItem(`activeIndex_${key}`); // Xóa activeIndex liên quan
        Object.keys(localStorage).forEach((key) => {
            if (key.startsWith("activeIndex_")) {
                localStorage.removeItem(key);
            }
        });
        localStorage.removeItem("selectedData");
        localStorage.setItem(`activeIndex_${key}`, "0");
        const storageEvent = new Event("localStorageUpdate");
        window.dispatchEvent(storageEvent);
        clearShipInfo(); // Xóa thông tin tàu hiện tại
    };
    const handleCategoryClick = (key: string) => {
        setSelectedMenuItem(key); // Cập nhật selectedMenuItem khi click
        // localStorage.removeItem(`activeIndex_${key}`);
        // Xóa activeIndex liên quan
        clearShipInfo(); // Xóa thông tin tàu hiện tại
    };

    return (
        <div>
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                className={!collapsed ? "sider" : "siderMain"}
                style={{
                    background: "#fff",
                    textAlign: "center",
                    minWidth: `${collapsed ? "71px" : "250px !important"}`,
                    height: "100vh",
                    position: "relative", // Quan trọng cho layout
                    zIndex: "1000",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        position: "relative", // Để đảm bảo SiderComponents không bị ngắt kết nối
                    }}
                    onMouseLeave={handleMouseLeave} // Xử lý khi rời khỏi toàn bộ khu vực
                >
                    <div>
                        <div className="logo-layout">
                            <div
                                style={{
                                    textAlign: "right",
                                    flexGrow: "1",
                                    paddingRight: `${!collapsed ? "20px" : ""}`,
                                }}
                            >
                                <Image
                                    src="https://cehsoft.com/wp-content/uploads/2024/10/logo-cehsoft-120x35-1.png"
                                    width={110}
                                    height={35.24}
                                    alt="CEHSOFT Logo"
                                    style={{ display: `${collapsed ? "none" : ""}` }}
                                />
                            </div>
                            <Button
                                type="text"
                                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                                onClick={() => setCollapsed(!collapsed)}
                                style={{
                                    fontSize: "16px",
                                    width: 64,
                                    height: 64,
                                    padding: "10px 0px ",
                                }}
                            />
                        </div>
                        <Menu
                            theme="light"
                            style={{ width: `${collapsed ? "71px" : "249px"}` }}
                            defaultSelectedKeys={["1"]}
                            selectedKeys={[selectedMenuItem]}
                            mode="inline"
                        >
                            {Object.keys(moduleData).map((key) => (
                                <Menu.Item
                                    key={key}
                                    icon={moduleData[key].icon}
                                    onMouseEnter={() => {
                                        if (moduleData[key].link === null) {
                                            handleMouseEnter(key);
                                        }
                                    }}
                                >
                                    <Link
                                        href={
                                            categoriesData[key]?.[0]?.link ||
                                            moduleData[key].link ||
                                            "/default"
                                        }
                                        onClick={() => handleClick(key)}
                                    >
                                        <p>{moduleData[key].title}</p>
                                    </Link>
                                </Menu.Item>
                            ))}
                        </Menu>
                    </div>
                </div>
            </Sider>
            {hoveredItem && (
                <div
                    className={`sider-submenu ${hoveredItem ? "slide-in" : "slide-out"}`}
                    style={{
                        display: collapsed ? "block" : "none",
                        borderRadius: "0px 12px 12px 0px",
                    }}
                    onMouseEnter={() => {
                        setHoveredItem(hoveredItem);
                    }} // Giữ trạng thái khi hover vào SiderComponents
                    onMouseLeave={handleMouseLeave} // Đặt lại trạng thái khi rời khỏi
                >
                    <SiderComponents
                        categories={categoriesData[hoveredItem]}
                        titleIcon={moduleData[hoveredItem]?.icon}
                        titleText={moduleData[hoveredItem]?.title}
                        selectedMenuItem={hoveredItem}
                        onCategoryClick={handleCategoryClick} // Truyền hàm xuống
                    />
                </div>
            )}
        </div>
    );
};

export default SiderReport;
