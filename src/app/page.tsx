import LocaleSwitcher from "@/components/changeLanguage";
import { useTranslations } from "next-intl";
import Link from "next/link";

export default function HomePage() {
  const t = useTranslations("HomePage");
  return (
    <>
      {" "}
      <h1>{t("title")}</h1>
      <LocaleSwitcher />
      <Link href={"/login"}>{t("login")}</Link>
    </>
  );
}
