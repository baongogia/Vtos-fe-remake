/* eslint-disable @typescript-eslint/no-explicit-any */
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
  Form,
  Button,
} from "antd";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function OrderIssuance() {
  const [form1] = Form.useForm();
  const [form2] = Form.useForm();
  const t = useTranslations("OrderIssuance");
  // Handle select order
  const [containerCheckboxes, setContainerCheckboxes] = useState({
    containerDeliveryOrder: false,
    containerServiceOrder: false,
  });
  const handleContainerCheckboxChange = (
    key: keyof typeof containerCheckboxes
  ) => {
    setContainerCheckboxes((prev) => {
      const updatedState = {
        ...prev,
        [key]: !prev[key],
      };
      console.log("containerCheckboxes:", updatedState); // Log giá trị mới nhất
      return updatedState;
    });
  };
  console.log({ containerCheckboxes });
  // Handle filter cjModeCode
  const allOptions = [
    "shipImport",
    "shipExport",
    "yardDrop",
    "returnEmpty",
    "provideEmpty",
    "pickupFull",
  ];
  const [modeCheckboxes, setModeCheckboxes] = useState({
    all: false,
    shipImport: false,
    shipExport: false,
    yardDrop: false,
    returnEmpty: false,
    provideEmpty: false,
    pickupFull: false,
  });
  const [selectedModes, setSelectedModes] = useState<string[]>([]);
  const handleCheckboxChange = (key: keyof typeof modeCheckboxes) => {
    let updatedModes = [...selectedModes];

    if (key === "all") {
      const isAllChecked = !modeCheckboxes.all; // Đảo trạng thái của "ALL"
      const allModes = [
        "shipImport",
        "shipExport",
        "yardDrop",
        "returnEmpty",
        "provideEmpty",
        "pickupFull",
      ];

      updatedModes = isAllChecked ? allModes : [];

      setModeCheckboxes({
        all: isAllChecked,
        shipImport: isAllChecked,
        shipExport: isAllChecked,
        yardDrop: isAllChecked,
        returnEmpty: isAllChecked,
        provideEmpty: isAllChecked,
        pickupFull: isAllChecked,
      });
    } else {
      if (updatedModes.includes(key)) {
        updatedModes = updatedModes.filter((mode) => mode !== key);
      } else {
        updatedModes.push(key);
      }

      setModeCheckboxes((prev) => ({
        ...prev,
        [key]: !prev[key],
        all: updatedModes.length === allOptions.length,
      }));
    }

    setSelectedModes(updatedModes);
  };
  console.log({ selectedModes });
  // Handle select status
  const [statusCheckboxes, setStatusCheckboxes] = useState({
    all: false,
    completed: false,
    notCompleted: false,
  });
  const handleStatusCheckboxChange = (key: keyof typeof statusCheckboxes) => {
    setStatusCheckboxes((prev) => {
      let updatedStatus = { ...prev, [key]: !prev[key] };

      if (key === "all") {
        const isAllChecked = !prev.all;
        updatedStatus = {
          all: isAllChecked,
          completed: isAllChecked,
          notCompleted: isAllChecked,
        };
      } else {
        updatedStatus.all =
          updatedStatus.completed && updatedStatus.notCompleted;
      }

      return updatedStatus;
    });
  };
  console.log({ statusCheckboxes });
  // Ag-Grid data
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
  // Tabs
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
  // Handle select ship
  const handleSelectShip = (selectedShip: { shipKey: string }) => {
    form1.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  // On submit
  const onFinish = (values: any) => {
    const values1 = form1.getFieldsValue();
    const values2 = form2.getFieldsValue();
    const combinedValues = { ...values1, ...values2 };
    console.log("Final merged values:", combinedValues);
    console.log("cjModeCode Array:", values);
  };

  return (
    <LayoutContent
      layoutType={10}
      content1={
        <Form form={form1} onFinish={onFinish}>
          <Row gutter={[12, 12]}>
            <Col span={11}>
              <Row gutter={[12, 12]}>
                <Col span={24}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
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
                      <Form.Item name="orderDate" style={{ margin: 0 }}>
                        <DatePicker.RangePicker
                          showTime={{ format: "HH:mm" }}
                          format="YYYY-MM-DD HH:mm"
                          onChange={(dateString) => {
                            console.log(
                              "Formatted Selected Time: ",
                              dateString
                            );
                          }}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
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
            {/* Select order */}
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
                  <Form.Item
                    name="containerDeliveryOrder"
                    style={{ margin: 0 }}
                  >
                    <Checkbox
                      className="custom-checkbox"
                      onChange={() =>
                        handleContainerCheckboxChange("containerDeliveryOrder")
                      }
                    >
                      {t("containerDeliveryOrder")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="containerServiceOrder" style={{ margin: 0 }}>
                    <Checkbox
                      className="custom-checkbox"
                      onChange={() =>
                        handleContainerCheckboxChange("containerServiceOrder")
                      }
                    >
                      {t("containerServiceOrder")}
                    </Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            {/* Select status */}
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
                  <Form.Item name="all" style={{ margin: 0 }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.all}
                      onChange={() => handleStatusCheckboxChange("all")}
                    >
                      {t("all")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="completed" style={{ margin: 0 }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.completed}
                      onChange={() => handleStatusCheckboxChange("completed")}
                    >
                      {t("completed")}
                    </Checkbox>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="notCompleted" style={{ margin: 0 }}>
                    <Checkbox
                      className="custom-checkbox"
                      checked={statusCheckboxes.notCompleted}
                      onChange={() =>
                        handleStatusCheckboxChange("notCompleted")
                      }
                    >
                      {t("notCompleted")}
                    </Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
            {/* Submit  */}
            <Col style={{ display: "flex", alignItems: "center" }} span={2}>
              <Button
                className="btn-query"
                htmlType="submit"
                style={{
                  padding: "17px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  width: "100%",
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </Form>
      }
      content2={
        <Form form={form2} onFinish={onFinish}>
          <Row
            style={{ display: "flex", justifyContent: "center" }}
            gutter={[12, 12]}
          >
            <Col span={24}>
              <Form.Item name="cargoType" style={{ margin: 0 }}>
                <Cselect className="full" label={t("cargoType")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="operator" style={{ margin: 0 }}>
                <Cselect className="full" label={t("operator")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="portTransfer" style={{ margin: 0 }}>
                <Cselect className="full" label={t("portTransfer")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="bookingNumber" style={{ margin: 0 }}>
                <Cselect className="full" label={t("bookingNumber")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="billOfLading" style={{ margin: 0 }}>
                <Cselect className="full" label={t("billOfLading")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="size" style={{ margin: 0 }}>
                <Cselect className="full" label={t("size")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="paymentMethod" style={{ margin: 0 }}>
                <Cselect className="full" label={t("paymentMethod")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="deliveryPort" style={{ margin: 0 }}>
                <Cselect className="full" label={t("deliveryPort")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="creator" style={{ margin: 0 }}>
                <Cselect className="full" label={t("creator")} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="orderNumber" style={{ margin: 0 }}>
                <Cselect className="full" label={t("orderNumber")} />
              </Form.Item>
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
              <Form.Item name="cjModeCode" style={{ margin: 0 }}>
                {/* Select filter */}
                <Row gutter={[12, 12]}>
                  <Col span={24}>
                    <Checkbox
                      value="all"
                      className="custom-checkbox"
                      checked={modeCheckboxes.all}
                      onChange={() => handleCheckboxChange("all")}
                    >
                      ALL
                    </Checkbox>
                  </Col>
                  {allOptions.map((option) => (
                    <Col span={12} key={option}>
                      <Checkbox
                        value={option}
                        className="custom-checkbox"
                        checked={
                          modeCheckboxes[option as keyof typeof modeCheckboxes]
                        }
                        onChange={() =>
                          handleCheckboxChange(
                            option as keyof typeof modeCheckboxes
                          )
                        }
                      >
                        {t(option)}
                      </Checkbox>
                    </Col>
                  ))}
                </Row>
              </Form.Item>
            </Card>
          </Row>
        </Form>
      }
      content3={<Tabs defaultActiveKey="1" items={items}></Tabs>}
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
