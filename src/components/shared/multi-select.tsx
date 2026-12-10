import * as React from "react";
import { Check, ChevronDown, X, Search } from "lucide-react";
import { Button } from "@/design-system/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/components/ui/popover";
import { cn } from "@/lib/utils";
import { MultiSelectOption, BaseSelectProps } from "@/types/ui";
import { matchesStudentSearch, StudentSearchData } from "@/utils/search";
import { useTranslations } from "@/lib/i18n";

interface MultiSelectProps extends BaseSelectProps {
  options: MultiSelectOption[];
  value?: (string | number)[];
  onChange?: (value: (string | number)[]) => void;
  studentSearchMap?: StudentSearchData;
}

export const MultiSelect = React.memo(function MultiSelect({
  options,
  value = [],
  onChange,
  placeholder,
  className,
  allowClear = true,
  showSearch = false,
  studentSearchMap,
}: MultiSelectProps) {
  const { t } = useTranslations();
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  const resolvedPlaceholder = placeholder ?? t("ui.select.placeholder");

  const handleSelect = React.useCallback(
    (selectedValue: string | number) => {
      const newValue = [...value];
      const existingIndex = newValue.findIndex(
        (item) => item === selectedValue,
      );

      if (existingIndex >= 0) {
        newValue.splice(existingIndex, 1);
      } else {
        newValue.push(selectedValue);
      }

      onChange?.(newValue);
    },
    [value, onChange],
  );

  const isSelected = React.useCallback(
    (selectedValue: string | number) => {
      return value.includes(selectedValue);
    },
    [value],
  );

  const removeValue = React.useCallback(
    (valueToRemove: string | number, e: React.MouseEvent) => {
      e.stopPropagation();
      const newValue = value.filter((item) => item !== valueToRemove);
      onChange?.(newValue);
    },
    [value, onChange],
  );

  const clearAll = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.([]);
    },
    [onChange],
  );

  const filteredOptions = React.useMemo(() => {
    if (!showSearch || !searchValue) return options;

    return options.filter((option) =>
      studentSearchMap
        ? matchesStudentSearch(
            option.value.toString(),
            searchValue,
            studentSearchMap,
          )
        : option.label.toLowerCase().includes(searchValue.toLowerCase()),
    );
  }, [options, searchValue, showSearch, studentSearchMap]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("ba-key-wide whitespace-normal", className)}
        >
          <div className="flex-1 truncate text-left">
            {value.length > 0 ? (
              <div className="ba-row ba-row-wrap">
                {value.map((item, index) => {
                  const label =
                    options.find((opt) => opt.value === item)?.label ||
                    String(item);
                  return (
                    <span
                      key={index}
                      className="ba-tag ba-row shrink-0 text-destructive"
                      title={label}
                    >
                      <span className="min-w-0">{label}</span>
                      <div
                        onClick={(e) => removeValue(item, e)}
                        className="cursor-pointer flex-shrink-0"
                      >
                        <X className="h-3 w-3" />
                      </div>
                    </span>
                  );
                })}
              </div>
            ) : (
              <span className="text-muted-foreground">
                {resolvedPlaceholder}
              </span>
            )}
          </div>
          <div className="ba-row">
            {allowClear && value.length > 0 && (
              <div
                onClick={clearAll}
                className="hover:text-foreground rounded-sm hover:bg-muted cursor-pointer"
              >
                <X className="h-4 w-4" />
              </div>
            )}
            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        list
        className="w-[var(--radix-popover-trigger-width)] max-w-none"
        align="start"
      >
        {showSearch && (
          <div className="ba-box ba-row">
            <Search className="h-4 w-4 shrink-0 opacity-50" />
            <input
              className="ba-field"
              placeholder={t("ui.search.placeholder")}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
        )}
        <div className="max-h-60 overflow-y-auto">
          {filteredOptions.length === 0 ? (
            <div className="ba-box ba-dim">{t("common.noResults")}</div>
          ) : (
            filteredOptions.map((option) => {
              const isOptionSelected = isSelected(option.value);
              return (
                <div
                  key={option.value}
                  className="ba-option"
                  onClick={() => handleSelect(option.value)}
                >
                  <div
                    className={cn(
                      "w-4 h-4 shrink-0 rounded-sm border border-input flex items-center justify-center",
                      isOptionSelected && "bg-primary border-primary",
                    )}
                  >
                    {isOptionSelected && (
                      <Check className="h-3 w-3 text-primary-foreground" />
                    )}
                  </div>
                  <span>{option.label}</span>
                </div>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
});
