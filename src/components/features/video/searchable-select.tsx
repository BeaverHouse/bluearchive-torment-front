"use client";

import Image from "next/image";
import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/design-system/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/design-system/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/components/ui/popover";
import { ImageSelectOption, BaseSelectProps } from "@/types/ui";
import { StudentSearchData } from "@/utils/search";
import { useTranslations } from "@/lib/i18n";

interface SearchableSelectProps extends BaseSelectProps {
  options: ImageSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  studentSearchMap?: StudentSearchData;
}

const OptionImage = ({
  value,
  label,
}: {
  value: string | number;
  label: string;
}) => {
  const [error, setError] = React.useState(false);

  return (
    <Image
      src={
        error
          ? "/empty.webp"
          : `${process.env.NEXT_PUBLIC_CDN_URL || ""}/batorment/character/${value}.webp`
      }
      alt={label}
      width={16}
      height={16}
      className="rounded object-cover flex-shrink-0"
      onError={() => setError(true)}
      unoptimized
    />
  );
};

const OptionContent = ({
  option,
  textClassName,
}: {
  option: ImageSelectOption;
  textClassName?: string;
}) => (
  <div className="ba-row flex-1">
    <OptionImage value={option.value} label={option.label} />
    <span className={cn("truncate", textClassName)}>{option.label}</span>
  </div>
);

export function SearchableSelect({
  options,
  value,
  onValueChange,
  placeholder,
  className,
  disabled = false,
  studentSearchMap,
}: SearchableSelectProps) {
  const { t } = useTranslations();
  const [open, setOpen] = React.useState(false);
  const selectedOption = options.find(
    (option) => option.value.toString() === value,
  );
  const resolvedPlaceholder = placeholder ?? t("ui.select.placeholder");

  // 검색용 문자열 생성 (이름 + 동의어)
  const getSearchableValue = React.useCallback(
    (option: ImageSelectOption) => {
      const studentData = studentSearchMap?.[option.value.toString()];
      if (studentData) {
        const keywords = studentData.searchKeywords?.join(" ") || "";
        return `${option.label}-${option.value}-${studentData.nameJa}-${keywords}`;
      }
      return `${option.label}-${option.value}`;
    },
    [studentSearchMap],
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("ba-key-wide whitespace-normal", className)}
          disabled={disabled}
        >
          {selectedOption ? (
            <OptionContent option={selectedOption} textClassName="ba-small" />
          ) : (
            <span className="ba-dim ba-small">{resolvedPlaceholder}</span>
          )}
          <ChevronDown className="shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        list
        className="w-[var(--radix-popover-trigger-width)]"
        align="start"
      >
        <Command>
          <CommandInput placeholder={t("ui.search.placeholder")} />
          <CommandList>
            <CommandEmpty>{t("common.noResults")}</CommandEmpty>
            <CommandGroup className="max-h-48 overflow-y-auto">
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={getSearchableValue(option)}
                  onSelect={() => {
                    onValueChange(option.value.toString());
                    setOpen(false);
                  }}
                  className="ba-row"
                >
                  <Check
                    className={cn(
                      "h-3 w-3",
                      value === option.value.toString()
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  />
                  <OptionContent option={option} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
