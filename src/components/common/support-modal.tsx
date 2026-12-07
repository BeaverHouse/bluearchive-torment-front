"use client";

import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/design-system/components/ui/dialog";
import { Heart, Mail } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

function KakaoIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.733 1.617 5.137 4.065 6.563l-.978 3.642a.25.25 0 0 0 .378.277L9.86 19.04A11.34 11.34 0 0 0 12 19.2c5.523 0 10-3.477 10-7.8C22 6.477 17.523 3 12 3z" />
    </svg>
  );
}

interface SupportModalProps {
  children: React.ReactNode;
}

export function SupportModal({ children }: SupportModalProps) {
  const { t } = useTranslations();
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("support.title")}</DialogTitle>
        </DialogHeader>

        <ul className="ba-item ba-dim">
          <li>{t("support.line.adFree")}</li>
          <li>{t("support.line.serverCost")}</li>
          <li>{t("support.line.openChat")}</li>
          <li className="ba-item flex flex-wrap items-center">
            {t("support.line.contact.prefix")}
            <a
              href="mailto:haulrest@gmail.com"
              className="ba-item flex items-center text-foreground underline underline-offset-2 hover:text-primary"
            >
              <Mail className="w-3 h-3" />
              {t("support.line.contact.mail")}
            </a>
            {t("support.line.contact.suffix")}
          </li>
        </ul>

        <div className="ba-list flex items-center justify-center">
          <a
            href="https://buymeacoffee.com/haulrest"
            target="_blank"
            rel="noreferrer"
            className="w-12 h-12 rounded-full overflow-hidden"
            title="Buy me a coffee"
          >
            <Image
              src="/bmc-button.png"
              alt="Buy me a coffee"
              width={48}
              height={48}
              className="w-full h-full object-cover"
            />
          </a>
          <a
            href="https://open.kakao.com/o/s8dGffci"
            target="_blank"
            rel="noreferrer"
            className="w-12 h-12 rounded-full bg-(--palette-kakao) flex items-center justify-center transition-colors"
            title="KakaoTalk OpenChat"
          >
            <KakaoIcon className="w-7 h-7 text-(--palette-kakao-ink)" />
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SupportButton() {
  const { t } = useTranslations();
  return (
    <SupportModal>
      <button type="button" className="ba-flat">
        <Heart className="text-destructive" />
        {t("home.support")}
      </button>
    </SupportModal>
  );
}
