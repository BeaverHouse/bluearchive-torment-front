"use client";

import Image from "next/image";
import { Button } from "@/design-system/components/ui/button";
import { useTranslations } from "@/lib/i18n";

function ErrorPage() {
  const { t } = useTranslations();
  return (
    <div className="ba-empty">
      <h1 className="ba-heading text-foreground">BA Torment</h1>
      <Image src="/error.png" alt="Error" width={192} height={192} />
      <p>{t("ui.errorPage.title")}</p>
      <div className="ba-group w-96 max-w-full">
        <Button onClick={() => window.location.reload()}>
          {t("ui.errorPage.retry")}
        </Button>
        <Button asChild>
          <a href="mailto:haulrest@gmail.com" target="_blank">
            {t("error.title")} ({t("support.line.contact.mail")})
          </a>
        </Button>
      </div>
    </div>
  );
}

export default ErrorPage;
