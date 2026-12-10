import * as React from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { Button } from "@/design-system/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/design-system/components/ui/popover";
import { cn } from "@/lib/utils";
import { CascaderOption, BaseSelectProps } from "@/types/ui";
import { matchesStudentSearch, StudentSearchData } from "@/utils/search";
import { useTranslations } from "@/lib/i18n";

interface CascaderProps extends BaseSelectProps {
  options: CascaderOption[];
  value?: number[][];
  onChange?: (value: number[][]) => void;
  multiple?: boolean;
  studentSearchMap?: StudentSearchData;
}

// The label of a pick: a child's, or its parent's when the parent was picked.
function pickLabel(options: CascaderOption[], [parentId, childId]: number[]) {
  const parent = options.find((opt) => opt.value === parentId);
  const child = parent?.children?.find((opt) => opt.value === childId);
  return child?.label || parent?.label;
}

// What the closed picker shows: its picks as tags, its one pick, or its hint.
function Picked({
  labels,
  multiple,
  placeholder,
  onRemove,
}: {
  labels: string[];
  multiple: boolean;
  placeholder: string;
  onRemove: (index: number) => void;
}) {
  if (labels.length === 0)
    return <span className="text-muted-foreground">{placeholder}</span>;
  if (!multiple) return <span>{labels[0]}</span>;
  return (
    <div className="ba-row ba-row-wrap">
      {labels.map((label, index) => (
        <span
          key={index}
          className="ba-tag ba-row shrink-0 text-primary"
          title={label}
        >
          <span className="min-w-0">{label}</span>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onRemove(index);
            }}
            className="cursor-pointer flex-shrink-0"
          >
            <X className="h-3 w-3" />
          </div>
        </span>
      ))}
    </div>
  );
}

// An option's mark: a check box where several can be picked, a radio for one.
function OptionMark({
  multiple,
  selected,
}: {
  multiple: boolean;
  selected: boolean;
}) {
  if (!multiple)
    return (
      <input
        type="radio"
        name="cascader-option"
        checked={selected}
        onChange={() => {}}
        className="w-4 h-4 shrink-0 accent-primary"
      />
    );
  return (
    <div
      className={cn(
        "w-4 h-4 shrink-0 rounded-sm border border-input flex items-center justify-center",
        selected && "bg-primary border-primary",
      )}
    >
      {selected && <Check className="h-3 w-3 text-primary-foreground" />}
    </div>
  );
}

export const Cascader = React.memo(function Cascader({
  options,
  value = [],
  onChange,
  placeholder,
  className,
  multiple = false,
  allowClear = true,
  showSearch = false,
  studentSearchMap,
}: CascaderProps) {
  const { t } = useTranslations();
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  const resolvedPlaceholder = placeholder ?? t("ui.select.placeholder");
  const unknownLabel = t("ui.cascader.unknown");

  const handleSelect = React.useCallback(
    (selectedValue: number[]) => {
      if (!multiple) {
        onChange?.([selectedValue]);
        setOpen(false);
        return;
      }

      let newValue = [...value];
      const existingIndex = newValue.findIndex(
        (item) =>
          item.length === selectedValue.length &&
          item.every((val, idx) => val === selectedValue[idx]),
      );

      if (existingIndex >= 0) {
        // 이미 선택된 항목을 제거
        newValue.splice(existingIndex, 1);
      } else {
        // 새로운 항목 추가
        newValue.push(selectedValue);

        // 부모-자식 관계 처리
        if (selectedValue.length === 1) {
          // 부모 항목을 선택한 경우: 해당 부모의 모든 자식 항목 제거
          newValue = newValue.filter(
            (item) => !(item.length === 2 && item[0] === selectedValue[0]),
          );
        } else if (selectedValue.length === 2) {
          // 자식 항목을 선택한 경우
          const parentId = selectedValue[0];
          const parent = options.find((opt) => opt.value === parentId);

          if (parent?.children) {
            // 같은 부모의 모든 자식이 선택되었는지 확인
            const allChildrenSelected = parent.children.every((child) =>
              newValue.some(
                (item) =>
                  item.length === 2 &&
                  item[0] === parentId &&
                  item[1] === child.value,
              ),
            );

            if (allChildrenSelected) {
              // 모든 자식이 선택되면 자식들을 제거하고 부모만 남김
              newValue = newValue.filter(
                (item) => !(item.length === 2 && item[0] === parentId),
              );
              newValue.push([parentId]);
            } else {
              // 부모가 이미 선택되어 있다면 부모 제거
              newValue = newValue.filter(
                (item) => !(item.length === 1 && item[0] === parentId),
              );
            }
          }
        }
      }

      onChange?.(newValue);
    },
    [multiple, value, onChange, options, setOpen],
  );

  const isSelected = React.useCallback(
    (selectedValue: number[]) => {
      return value.some(
        (item) =>
          item.length === selectedValue.length &&
          item.every((val, idx) => val === selectedValue[idx]),
      );
    },
    [value],
  );

  const removeValue = React.useCallback(
    (indexToRemove: number) => {
      const newValue = [...value];
      newValue.splice(indexToRemove, 1);
      onChange?.(newValue);
    },
    [value, onChange],
  );

  const clearAll = React.useCallback(() => {
    onChange?.([]);
  }, [onChange]);

  const filteredOptions = React.useMemo(() => {
    if (!showSearch || !searchValue) return options;

    return options.filter((option) => {
      // 부모 항목 매칭
      const parentMatch = studentSearchMap
        ? matchesStudentSearch(
            option.value.toString(),
            searchValue,
            studentSearchMap,
          )
        : option.label.toLowerCase().includes(searchValue.toLowerCase());

      // 자식 항목 매칭
      const childMatch = option.children?.some((child) =>
        studentSearchMap
          ? matchesStudentSearch(
              child.value.toString(),
              searchValue,
              studentSearchMap,
            )
          : child.label.toLowerCase().includes(searchValue.toLowerCase()),
      );

      return parentMatch || childMatch;
    });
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
            <Picked
              labels={value.map(
                (item) => pickLabel(options, item) || unknownLabel,
              )}
              multiple={multiple}
              placeholder={resolvedPlaceholder}
              onRemove={removeValue}
            />
          </div>
          <div className="ba-row">
            {allowClear && value.length > 0 && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  clearAll();
                }}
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
          <div className="ba-box">
            <input
              className="ba-field"
              placeholder={t("ui.search.placeholder")}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
        )}
        <div className="max-h-60 overflow-y-auto">
          {filteredOptions.map((option) => (
            <div key={option.value}>
              <div
                className="ba-option"
                onClick={() => handleSelect([option.value])}
              >
                <OptionMark
                  multiple={multiple}
                  selected={isSelected([option.value])}
                />
                <span>{option.label}</span>
              </div>
              {option.children?.map((child, childIndex) => (
                <div
                  key={`${option.value}-${child.value}-${childIndex}`}
                  className="ba-option"
                  data-child
                  onClick={() => handleSelect([option.value, child.value])}
                >
                  <OptionMark
                    multiple={multiple}
                    selected={isSelected([option.value, child.value])}
                  />
                  <span>{child.label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        {showSearch && (
          <div className="ba-box ba-label">{t("ui.cascader.parentHint")}</div>
        )}
      </PopoverContent>
    </Popover>
  );
});
