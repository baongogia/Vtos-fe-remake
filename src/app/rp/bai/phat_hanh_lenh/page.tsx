"use client";
import "./style.scss";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import {
  Col,
  Row,
  DatePicker,
  Divider,
  Checkbox,
  Card,
  Switch,
  Tabs,
  TabsProps,
} from "antd";
import { RangePickerProps } from "antd/es/date-picker";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React from "react";

function OrderIssuance() {
  const t = useTranslations("OrderIssuance");

  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };

  const columnDefs = [
    { headerName: t("orderIssuer"), field: "nguoiPhatHanhLenh" },
    { headerName: t("orderNumber"), field: "soLenh" },
    { headerName: t("operator"), field: "hangKhaiThac" },
    { headerName: t("internalSize"), field: "kichCoNoiBo" },
    { headerName: t("ISOSize"), field: "kichCoISO" },
    { headerName: t("cargoType"), field: "loaiHang" },
    { headerName: t("F/E"), field: "fe" },
    { headerName: t("shipCode"), field: "maTau" },
    { headerName: t("year"), field: "nam" },
    { headerName: t("voyage"), field: "chuyen" },
    { headerName: t("plan"), field: "phuongAn" },
    { headerName: t("paymentObject"), field: "doiTuongThanhToan" },
    { headerName: t("paymentMethod"), field: "hinhThucThanhToan" },
    { headerName: t("billingTicketNumber"), field: "soPhieuTinhCuoc" },
  ];

  const columnDefsDetails = [
    { headerName: t("containerNumber"), field: "soContainer" },
    { headerName: t("orderNumber"), field: "soLenh" },
    { headerName: t("electricityConnectionDate"), field: "ngayCamDien" },
    { headerName: t("orderDate"), field: "ngayLenh" },
    { headerName: t("electricityUsageLimit"), field: "hanSuDungDien" },
    { headerName: t("passThroughPort"), field: "quaCang", type: "boolean" },
    { headerName: t("operator"), field: "hangKhaiThac" },
    { headerName: t("internalSize"), field: "kichCoNoiBo" },
    { headerName: t("ISOSize"), field: "kichCoISO" },
    { headerName: t("cargoType"), field: "loaiHang" },
    { headerName: t("F/E"), field: "fe" },
    { headerName: t("shipName"), field: "tenTau" },
    { headerName: t("year"), field: "nam" },
    { headerName: t("voyage"), field: "chuyen" },
    { headerName: t("plan"), field: "phuongAn" },
    { headerName: t("method"), field: "phuongThuc" },
    { headerName: t("vehicle"), field: "phuongTien" },
    { headerName: t("weight"), field: "trongLuong" },
    { headerName: t("billNumber"), field: "soBill" },
    { headerName: t("bookingNumber"), field: "soBooking" },
    { headerName: t("sealNumber"), field: "soNiemChi" },
    { headerName: t("sealNumber1"), field: "soNiemChi1" },
    { headerName: t("sealNumber2"), field: "soNiemChi2" },
    { headerName: t("containerReturnPlace"), field: "noiTraVo" },
    { headerName: t("domesticOrForeign"), field: "hangNoiNgoai" },
    { headerName: t("paymentObjectType"), field: "loaiDoiTuongThanhToan" },
    { headerName: t("paymentObject"), field: "doiTuongThanhToan" },
    { headerName: t("paymentMethod"), field: "hinhThucThanhToan" },
    { headerName: t("note"), field: "ghiChu" },
    { headerName: t("orderIssuer"), field: "nguoiPhatHanhLenh" },
    { headerName: t("billingTicketNumber"), field: "soPhieuTinhCuoc" },
    { headerName: t("invoiceNumber"), field: "soHoaDon" },
    { headerName: t("issueDate"), field: "ngayCapBien" },
    { headerName: t("orderHandler"), field: "nguoiLamLenh" },
    { headerName: t("phoneNumber"), field: "soDienThoai" },
    { headerName: t("dischargePort"), field: "cangDo" },
    { headerName: t("destinationPort"), field: "cangDich" },
  ];

  const rowDataDetails = [
    {
      soContainer: "HACU4214983",
      soLenh: "2309220319",
      ngayCamDien: "22/09/2023 10:54:06",
      ngayLenh: "22/09/2023 10:54:06",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.49,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010318",
      soNiemChi1: "HAL010324",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000128",
      soHoaDon: "C237AA54015",
      ngayCapBien: "10/09/2023 13:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456581",
      cangDo: "VNHAP",
      cangXep: "",
    },
    {
      soContainer: "CAIU4214987",
      soLenh: "2309220320",
      ngayCamDien: "22/09/2023 11:00:00",
      ngayLenh: "22/09/2023 11:00:00",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.5,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010325",
      soNiemChi1: "HAL010328",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000129",
      soHoaDon: "C237AA54016",
      ngayCapBien: "11/09/2023 14:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456582",
      cangDo: "VNHAP",
      cangXep: "",
    },
    {
      soContainer: "HACU4214983",
      soLenh: "2309220319",
      ngayCamDien: "22/09/2023 10:54:06",
      ngayLenh: "22/09/2023 10:54:06",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.49,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010318",
      soNiemChi1: "HAL010324",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000128",
      soHoaDon: "C237AA54015",
      ngayCapBien: "10/09/2023 13:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456581",
      cangDo: "VNHAP",
      cangXep: "",
    },
    {
      soContainer: "CAIU4214987",
      soLenh: "2309220320",
      ngayCamDien: "22/09/2023 11:00:00",
      ngayLenh: "22/09/2023 11:00:00",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.5,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010325",
      soNiemChi1: "HAL010328",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000129",
      soHoaDon: "C237AA54016",
      ngayCapBien: "11/09/2023 14:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456582",
      cangDo: "VNHAP",
      cangXep: "",
    },
    {
      soContainer: "HACU4214983",
      soLenh: "2309220319",
      ngayCamDien: "22/09/2023 10:54:06",
      ngayLenh: "22/09/2023 10:54:06",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.49,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010318",
      soNiemChi1: "HAL010324",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000128",
      soHoaDon: "C237AA54015",
      ngayCapBien: "10/09/2023 13:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456581",
      cangDo: "VNHAP",
      cangXep: "",
    },
    {
      soContainer: "CAIU4214987",
      soLenh: "2309220320",
      ngayCamDien: "22/09/2023 11:00:00",
      ngayLenh: "22/09/2023 11:00:00",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.5,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010325",
      soNiemChi1: "HAL010328",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000129",
      soHoaDon: "C237AA54016",
      ngayCapBien: "11/09/2023 14:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456582",
      cangDo: "VNHAP",
      cangXep: "",
    },
    {
      soContainer: "HACU4214983",
      soLenh: "2309220319",
      ngayCamDien: "22/09/2023 10:54:06",
      ngayLenh: "22/09/2023 10:54:06",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.49,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010318",
      soNiemChi1: "HAL010324",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000128",
      soHoaDon: "C237AA54015",
      ngayCapBien: "10/09/2023 13:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456581",
      cangDo: "VNHAP",
      cangXep: "",
    },
    {
      soContainer: "CAIU4214987",
      soLenh: "2309220320",
      ngayCamDien: "22/09/2023 11:00:00",
      ngayLenh: "22/09/2023 11:00:00",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.5,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010325",
      soNiemChi1: "HAL010328",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000129",
      soHoaDon: "C237AA54016",
      ngayCapBien: "11/09/2023 14:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456582",
      cangDo: "VNHAP",
      cangXep: "",
    },
    {
      soContainer: "HACU4214983",
      soLenh: "2309220319",
      ngayCamDien: "22/09/2023 10:54:06",
      ngayLenh: "22/09/2023 10:54:06",
      hanSuDungDien: "",
      quaCang: false,
      hangKhaiThac: "HAC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GENERAL",
      fe: "F",
      tenTau: "HAIAN WEST",
      nam: "2023",
      chuyen: "016W/017E",
      phuongAn: "LẤY NGUYÊN",
      phuongThuc: "BAI-XE",
      phuongTien: "TRUCK",
      trongLuong: 29.49,
      soBill: "HAQZH23090006EX",
      soBooking: "",
      soNiemChi: "HAL010318",
      soNiemChi1: "HAL010324",
      soNiemChi2: "",
      noiTraVo: "HÀNG NGOẠI",
      hangNoiNgoai: "CHỦ HÀNG",
      loaiDoiTuongThanhToan: "CHỦ HÀNG",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN PHÒNG",
      hinhThucThanhToan: "THU NGAY",
      ghiChu: "",
      nguoiPhatHanhLenh: "ADMIN",
      soPhieuTinhCuoc: "DF/2023/0000128",
      soHoaDon: "C237AA54015",
      ngayCapBien: "10/09/2023 13:00 CH",
      nguoiLamLenh: "PHẠM VĂN TÂN",
      soDienThoai: "0962456581",
      cangDo: "VNHAP",
      cangXep: "",
    },
  ];

  const rowData = [
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2301080056",
      hangKhaiThac: "APT",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      loaiHang: "RF",
      fe: "F",
      maTau: "HATM",
      nam: 2022,
      chuyen: "320N/321S",
      phuongAn: "HẠ BÃI",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN VẬN TẢI VIỆT Á",
      hinhThucThanhToan: "THU SAU",
      soPhieuTinhCuoc: "DR/2022/091707",
    },
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2301094068",
      hangKhaiThac: "OCL",
      kichCoNoiBo: "40HC",
      kichCoISO: "42G0",
      loaiHang: "GP",
      fe: "F",
      maTau: "HARS",
      nam: 2022,
      chuyen: "007N/008S",
      phuongAn: "HẠ BÃI",
      doiTuongThanhToan: "CÔNG TY CỔ PHẦN GIAO NHẬN MIỀN NAM",
      hinhThucThanhToan: "THU SAU",
      soPhieuTinhCuoc: "DR/2022/091710",
    },
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2301102588",
      hangKhaiThac: "OCL",
      kichCoNoiBo: "40HC",
      kichCoISO: "42G0",
      loaiHang: "GP",
      fe: "F",
      maTau: "HARS",
      nam: 2022,
      chuyen: "006W/007E",
      phuongAn: "HẠ BÃI",
      doiTuongThanhToan: "CÔNG TY TNHH AN PHÚ",
      hinhThucThanhToan: "THU SAU",
      soPhieuTinhCuoc: "DR/2022/091711",
    },
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2301160294",
      hangKhaiThac: "OCL",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GP",
      fe: "F",
      maTau: "HALI",
      nam: 2023,
      chuyen: "038N/039E",
      phuongAn: "HẠ BÃI",
      doiTuongThanhToan: "CÔNG TY TNHH SẢN PHẨM GIA HƯNG",
      hinhThucThanhToan: "THU NGAY",
      soPhieuTinhCuoc: "DR/2022/092371",
    },
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2301180277",
      hangKhaiThac: "OCL",
      kichCoNoiBo: "20DC",
      kichCoISO: "22G0",
      loaiHang: "GP",
      fe: "F",
      maTau: "HAVI",
      nam: 2023,
      chuyen: "110W/111E",
      phuongAn: "LẤY NGUYÊN",
      doiTuongThanhToan: "CÔNG TY TNHH BOCA COMMERCIAL",
      hinhThucThanhToan: "THU NGAY",
      soPhieuTinhCuoc: "DR/2022/093002",
    },
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2301201076",
      hangKhaiThac: "POC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GP",
      fe: "F",
      maTau: "DYTR",
      nam: 2023,
      chuyen: "2303W/2303E",
      phuongAn: "HẠ BÃI",
      doiTuongThanhToan: "CHI NHÁNH CÔNG TY TNHH LIÊN VẬN",
      hinhThucThanhToan: "THU NGAY",
      soPhieuTinhCuoc: "DR/2022/094332",
    },
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2302060018",
      hangKhaiThac: "ONE",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GP",
      fe: "F",
      maTau: "HARS",
      nam: 2023,
      chuyen: "008N/009E",
      phuongAn: "HẠ BÃI",
      doiTuongThanhToan: "CÔNG TY TNHH DỊCH VỤ TƯ VẤN QUỐC TẾ",
      hinhThucThanhToan: "THU NGAY",
      soPhieuTinhCuoc: "DR/2022/094634",
    },
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2302020073",
      hangKhaiThac: "ONE",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      loaiHang: "GP",
      fe: "F",
      maTau: "HAVI",
      nam: 2023,
      chuyen: "114W/115E",
      phuongAn: "HẠ BÃI",
      doiTuongThanhToan: "CÔNG TY TNHH THƯƠNG MẠI VÀ DỊCH VỤ HÀNG HẢI",
      hinhThucThanhToan: "THU NGAY",
      soPhieuTinhCuoc: "DR/2022/093471",
    },
    {
      nguoiPhatHanhLenh: "ADMIN",
      soLenh: "2302020329",
      hangKhaiThac: "APT",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R0",
      loaiHang: "RF",
      fe: "F",
      maTau: "STORAGE",
      nam: 2023,
      chuyen: "000N/000E",
      phuongAn: "TRẢ RỖNG",
      doiTuongThanhToan: "CÔNG TY TNHH HÀNG HẢI TIỀN PHONG",
      hinhThucThanhToan: "THU NGAY",
      soPhieuTinhCuoc: "DR/2022/093202",
    },
  ];

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("details"),
      children: (
        <>
          {" "}
          <AgGridComponent
            rowData={rowDataDetails}
            columnDefs={columnDefsDetails}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
          />
        </>
      ),
    },
    {
      key: "2",
      label: t("statistics"),
      children: (
        <>
          {" "}
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
          />
        </>
      ),
    },
  ];

  return (
    <LayoutContent
      layoutType={10}
      content1={
        <Row gutter={[12, 12]}>
          <Col span={12}>
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <InputShip />
              </Col>
              <Col span={24}>
                <Row
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  gutter={12}
                >
                  <Col
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: 12,
                    }}
                    span={6}
                  >
                    <div>{t("orderDate")}</div>
                    <Switch />
                  </Col>
                  <Col span={18}>
                    <DatePicker.RangePicker
                      showTime={{ format: "HH:mm" }}
                      format="YYYY-MM-DD HH:mm"
                      onChange={(dateString) => {
                        console.log("Formatted Selected Time: ", dateString);
                      }}
                      onOk={onOk}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                </Row>
              </Col>
            </Row>
          </Col>
          <Col className="gutter-row" span={1}>
            <Divider
              type="vertical"
              style={{
                height: 90,
                margin: 0,
              }}
            />
          </Col>
          <Col span={3}>
            <Row
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
                transform: "translateX(-18px)",
              }}
              gutter={[12, 12]}
            >
              <Col span={24}>
                <Checkbox className="custom-checkbox">
                  {t("containerDeliveryOrder")}
                </Checkbox>
              </Col>
              <Col span={24}>
                <Checkbox className="custom-checkbox">
                  {t("containerServiceOrder")}
                </Checkbox>
              </Col>
            </Row>
          </Col>
          <Col className="gutter-row" span={1}>
            <Divider
              type="vertical"
              style={{
                height: 90,
                margin: 0,
              }}
            />
          </Col>
          <Col span={7}>
            <Row
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
              }}
              gutter={[12, 12]}
            >
              <Col span={8}>
                <Checkbox className="custom-checkbox">{t("all")}</Checkbox>
              </Col>
              <Col span={8}>
                <Checkbox className="custom-checkbox">
                  {t("completed")}
                </Checkbox>
              </Col>
              <Col span={8}>
                <Checkbox className="custom-checkbox">
                  {t("notCompleted")}
                </Checkbox>
              </Col>
            </Row>
          </Col>
        </Row>
      }
      content2={
        <Row
          style={{ display: "flex", justifyContent: "center" }}
          gutter={[12, 12]}
        >
          <Col span={24}>
            <Cselect className="full" label={t("cargoType")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("operator")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("portTransfer")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("bookingNumber")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("billOfLading")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("size")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("paymentMethod")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("deliveryPort")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("creator")} />
          </Col>
          <Col span={24}>
            <Cselect className="full" label={t("orderNumber")} />
          </Col>
          <Col span={24}>
            <Divider style={{ margin: 0 }} />
          </Col>
          {/* Check box */}
          <Card
            style={{
              width: "97%",
              borderColor: "#5dc9ef",
              borderWidth: 2,
              maxHeight: 200,
              overflowY: "auto",
            }}
          >
            <Row gutter={[12, 12]}>
              <Col span={24}>
                <Checkbox className="custom-checkbox">*</Checkbox>
              </Col>
              <Col span={12}>
                <Checkbox className="custom-checkbox">
                  {t("shipImport")}
                </Checkbox>
              </Col>
              <Col span={12}>
                <Checkbox className="custom-checkbox">
                  {t("shipExport")}
                </Checkbox>
              </Col>
              <Col span={12}>
                <Checkbox className="custom-checkbox">{t("yardDrop")}</Checkbox>
              </Col>
              <Col span={12}>
                <Checkbox className="custom-checkbox">
                  {t("returnEmpty")}
                </Checkbox>
              </Col>
              <Col span={12}>
                <Checkbox className="custom-checkbox">
                  {t("provideEmpty")}
                </Checkbox>
              </Col>
              <Col span={12}>
                <Checkbox className="custom-checkbox">
                  {t("pickupFull")}
                </Checkbox>
              </Col>
            </Row>
          </Card>
        </Row>
      }
      content3={
        <>
          <Tabs defaultActiveKey="1" items={items}></Tabs>
        </>
      }
      content4={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 F: 0</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 F: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalContainers")}: 4</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 E: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 E: 1</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 E: 1</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalTEU")}: 4</p>
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "center",
            }}
            span={24}
          >
            <p style={{ fontWeight: 600 }}>{t("totalWeight")}: 4</p>
          </Col>
        </Row>
      }
    />
  );
}

export default OrderIssuance;
