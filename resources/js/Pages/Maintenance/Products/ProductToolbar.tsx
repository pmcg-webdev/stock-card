import { useState } from "react";
import type { Category, TrackingType, Unit } from "@/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";

import { ListFilter, Plus, RotateCcw, Search, X } from "lucide-react";

export type ProductStatus = "all" | "active" | "archived";

export type ProductFiltersData = {
    search: string;
    category_id: string;
    unit_id: string;
    tracking_type_id: string[];
    requires_expiry: string;
    status: "all" | "active" | "archived";
};

export type ProductFilterParams = Omit<ProductFiltersData, "tracking_type_id"> & {
    tracking_type_id: string;
};

type ProductToolbarProps = {
    values: ProductFiltersData;
    onChange: (values: ProductFiltersData, debounce?: boolean) => void;
    onReset: () => void;
    processing: boolean;
    disabled: boolean;
    categories: Pick<Category, "id" | "name" | "deleted_at">[];
    units: Pick<Unit, "id" | "name" | "deleted_at">[];
    trackingTypes: TrackingType[];
    onCreate: () => void;
};

type SingleFilterKey = "category_id" | "unit_id";

type FilterOption = {
    value: string;
    label: string;
};

const initialFilters = {
    category_id: "",
    unit_id: "",
    tracking_type_id: [],
};

const statuses: { label: string; value: ProductStatus }[] = [
    { label: "All Products", value: "all" },
    { label: "Active", value: "active" },
    { label: "Inactive", value: "archived" },
];

// Reusable searchable filter
function FilterCombobox({
    value,
    options,
    placeholder,
    onValueChange,
    disabled
}: {
    value: string;
    options: FilterOption[];
    placeholder: string;
    onValueChange: (value: string) => void;
    disabled: boolean;
}) {
    const items = [{ value: "all", label: placeholder }, ...options];
    const selectedOption =
        items.find((option) => option.value === (value || "all")) ?? null;

    return (
        <Combobox
            items={items}
            disabled={disabled}
            value={selectedOption}
            onValueChange={(option) => onValueChange(option?.value ?? "all")}
            itemToStringValue={(option) => option.label}
        >
            <ComboboxInput
                placeholder={placeholder}
                className="h-9 w-full"
                aria-label={placeholder}
            />

            <ComboboxContent>
                <ComboboxEmpty>No results found.</ComboboxEmpty>

                <ComboboxList>
                    {(option) => (
                        <ComboboxItem key={option.value} value={option}>
                            {option.label}
                        </ComboboxItem>
                    )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}

export default function ProductToolbar({
    values,
    onChange,
    onReset,
    processing,
    disabled,
    categories,
    units,
    trackingTypes,
    onCreate,
}: ProductToolbarProps) {
    const { search, status, ...filters } = values;

    // Exactly one tracking type, zero or both mean all.
    const hasTrackingFilter = filters.tracking_type_id.length === 1;

    // Count each filter group once
    const activeFilterCount = [
        Boolean(filters.category_id),
        Boolean(filters.unit_id),
        hasTrackingFilter,
    ].filter(Boolean).length;

    // Update single-value filters
    function updateFilter(key: SingleFilterKey, value: string | null) {
        onChange({ ...values, [key]: !value || value === "all" ? "" : value });
    }

    // Update tracking type selections
    function toggleTrackingType(id: string, checked: boolean) {
        onChange({
            ...values,
            tracking_type_id: checked
                ? Array.from(new Set([...filters.tracking_type_id, id]))
                : filters.tracking_type_id.filter((item) => item !== id),
        });
    }

    // Resolve selected IDs into readable labels
    function getFilterLabel(key: SingleFilterKey, value: string): string {
        switch (key) {
            case "category_id":
                return (
                    categories.find((item) => String(item.id) === value)
                        ?.name ?? value
                );

            case "unit_id":
                return (
                    units.find((item) => String(item.id) === value)?.name ??
                    value
                );

            default:
                return value;
        }
    }

    function resetFilters() {
        onChange({ ...values, ...initialFilters, requires_expiry: "" });
    }

    // Collect active single-value filters for display
    const activeSingleFilters: {
        key: SingleFilterKey;
        label: string;
        value: string;
    }[] = [];

     if (filters.category_id) {
        activeSingleFilters.push({
            key: "category_id",
            label: "Category",
            value: filters.category_id,
        });
    }

    if (filters.unit_id) {
        activeSingleFilters.push({
            key: "unit_id",
            label: "Unit",
            value: filters.unit_id,
        });
    }

    return (
        <div className="space-y-4">
            {/* Search and Actions */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                    {/* Search */}
                    <div className="relative w-full sm:max-w-sm">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            type="search"
                            value={search}
                            onChange={(event) => {
                                const search = event.target.value;
                                onChange({ ...values, search }, search.trim() !== "");
                            }}
                            maxLength={255}
                            disabled={disabled}
                            placeholder="Search products..."
                            className="h-9 bg-background pl-9"
                        />
                    </div>

                    {/* Advanced Filters */}
                    <Popover>
                        <PopoverTrigger
                            render={
                                <Button variant="outline" className="h-9 gap-2" disabled={disabled}>
                                    <ListFilter className="size-4" />
                                    Filters
                                    {activeFilterCount > 0 && (
                                        <Badge
                                            variant="secondary"
                                            className="ml-1 h-5 min-w-5 justify-center px-1"
                                        >
                                            {activeFilterCount}
                                        </Badge>
                                    )}
                                </Button>
                            }
                        />

                        <PopoverContent
                            align="start"
                            className="w-[320px] space-y-4"
                        >
                            {/* Filter Header */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium">
                                        Filters
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Narrow down your product list.
                                    </p>
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={resetFilters}
                                    disabled={disabled || (activeFilterCount === 0 && filters.tracking_type_id.length === 0)}
                                    className="h-8 gap-1.5 text-muted-foreground"
                                >
                                    <RotateCcw className="size-3.5" />
                                    Reset
                                </Button>
                            </div>

                            <div className="space-y-4">
                                {/* Category */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">
                                        Category
                                    </label>

                                    <FilterCombobox
                                        value={filters.category_id}
                                        disabled={disabled}
                                        placeholder="All categories"
                                        options={categories.map((category) => ({
                                            value: String(category.id),
                                            label: `${category.name}${category.deleted_at ? " (Inactive)" : ""}`,
                                        }))}
                                        onValueChange={(value) =>
                                            updateFilter("category_id", value)
                                        }
                                    />
                                </div>

                                {/* Unit */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">
                                        Unit
                                    </label>

                                    <FilterCombobox
                                        value={filters.unit_id}
                                        disabled={disabled}
                                        placeholder="All units"
                                        options={units.map((unit) => ({
                                            value: String(unit.id),
                                            label: `${unit.name}${unit.deleted_at ? " (Inactive)" : ""}`,
                                        }))}
                                        onValueChange={(value) =>
                                            updateFilter("unit_id", value)
                                        }
                                    />
                                </div>

                                {/* Tracking Type */}
                                <div className="space-y-2">
                                    <label className="text-xs font-medium">
                                        Tracking Type
                                    </label>

                                    <div className="flex flex-wrap gap-x-5 mt-1">
                                        {trackingTypes.map((tracking) => {
                                            const id = String(tracking.id);
                                            const checked =
                                                filters.tracking_type_id.includes(
                                                    id,
                                                );

                                            return (
                                                <div
                                                    key={tracking.id}
                                                    className="flex items-center gap-2"
                                                >
                                                    <Checkbox
                                                        id={`tracking-${id}`}
                                                        disabled={disabled}
                                                        checked={checked}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            toggleTrackingType(
                                                                id,
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />

                                                    <label
                                                        htmlFor={`tracking-${id}`}
                                                        className="cursor-pointer text-sm"
                                                    >
                                                        {tracking.name}
                                                    </label>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Create Product */}
                 <Button onClick={onCreate} disabled={disabled || processing} className="h-9 cursor-pointer">
                    <Plus className="size-4" />
                    Create Product
                </Button>
            </div>

            {/* Status Tabs */}
            <div role="group" className="flex items-center gap-1 border-b">
                {statuses.map((item) => {
                    const isActive = status === item.value;

                    return (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => onChange({ ...values, status: item.value })}
                            disabled={disabled}
                            aria-pressed={isActive}
                            className={`
                                relative -mb-px cursor-pointer px-3 py-2
                                text-sm font-medium transition-colors
                                ${
                                    isActive
                                        ? "border-b-2 border-primary text-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                }
                            `}
                        >
                            {item.label}
                        </button>
                    );
                })}
            </div>

            {/* Active Filter Indicators */}
            {(activeFilterCount > 0 || search || status !== "all" || filters.requires_expiry) && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                        Filters:
                    </span>

                    {/* Single-value filters */}
                    {activeSingleFilters.map((filter) => (
                        <Badge
                            key={filter.key}
                            variant="secondary"
                            className="h-7 gap-1.5 rounded-md px-2 font-normal"
                        >
                            <span className="text-muted-foreground">
                                {filter.label}:
                            </span>

                            <span className="font-medium text-foreground">
                                {getFilterLabel(filter.key, filter.value)}
                            </span>

                            <button
                                type="button"
                                onClick={() => updateFilter(filter.key, "all")}
                                aria-label={`Remove ${filter.label} filter`}
                                className="ml-0.5 rounded-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <X className="size-3.5" />
                            </button>
                        </Badge>
                    ))}

                    {/* Tracking Type filters */}
                    {hasTrackingFilter && filters.tracking_type_id.map((id) => {
                        const tracking = trackingTypes.find(
                            (item) => String(item.id) === id,
                        );

                        if (!tracking) return null;

                        return (
                            <Badge
                                key={`tracking-${id}`}
                                variant="secondary"
                                className="h-7 gap-1.5 rounded-md px-2 font-normal"
                            >
                                <span className="text-muted-foreground">
                                    Tracking:
                                </span>

                                <span className="font-medium text-foreground">
                                    {tracking.name}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        toggleTrackingType(id, false)
                                    }
                                    aria-label={`Remove ${tracking.name} filter`}
                                    className="ml-0.5 rounded-sm text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </Badge>
                        );
                    })}

                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onReset}
                        disabled={disabled}
                        className="h-7 px-2 text-xs text-muted-foreground"
                    >
                        Clear all
                    </Button>
                </div>
            )}
        </div>
    );
}
