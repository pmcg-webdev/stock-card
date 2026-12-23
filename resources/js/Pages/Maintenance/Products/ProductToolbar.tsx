import type { Category, ProductSort, TrackingType, Unit } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ListFilter, Plus, RotateCcw, Search, X } from "lucide-react";

export type ProductStatus = "all" | "active" | "archived";

export type ProductFiltersData = {
    search: string;
    category_id: string;
    unit_id: string;
    tracking_type_id: string;
    requires_expiry: string;
    status: ProductStatus;
    sort: ProductSort;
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

type FilterOption = {
    value: string;
    label: string;
};

const statuses: { label: string; value: ProductStatus }[] = [
    { label: "All statuses", value: "all" },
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
        items.find((option) => option.value === value) ?? null;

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
    const trackingTabs = [
        { value: "", label: "All" },
        ...trackingTypes.map((tracking) => ({
            value: String(tracking.id),
            label: tracking.code === "LOT" ? "Lots" : "Serials",
        })),
    ];

    // Advance Filters
    const activeFilters = [
        {
            key: "search",
            label: "Search",
            value: values.search,
            text: values.search,
        },
        {
            key: "tracking_type_id",
            label: "Tracking",
            value: values.tracking_type_id,
            text: trackingTabs.find((tab) => tab.value === values.tracking_type_id)?.label,
        },
        {
            key: "category_id",
            label: "Category",
            value: values.category_id,
            text: categories.find((category) => String(category.id) === values.category_id)?.name,
        },
        {
            key: "unit_id",
            label: "Unit",
            value: values.unit_id,
            text: units.find((unit) => String(unit.id) === values.unit_id)?.name,
        },
        {
            key: "status",
            label: "Status",
            value: values.status === "all" ? "" : values.status,
            text: statuses.find((status) => status.value === values.status)?.label,
        },
        {
            key: "requires_expiry",
            label: "Expiry required",
            value: values.requires_expiry,
            text: values.requires_expiry === "1" ? "Yes" : "No",
        },
    ].filter((filter) => filter.value !== "");

    const activeFilterCount = activeFilters.filter((filter) =>
        filter.key !== "search" && filter.key !== "tracking_type_id",
    ).length;

    function resetFilters() {
        onChange({
            ...values,
            category_id: "",
            unit_id: "",
            status: "all",
            requires_expiry: "",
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
                            value={values.search}
                            onChange={(event) => onChange(
                                { ...values, search: event.target.value },
                                event.target.value.trim() !== "",
                            )}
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
                                    disabled={disabled || activeFilterCount === 0}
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
                                        value={values.category_id}
                                        disabled={disabled}
                                        placeholder="All categories"
                                        options={categories.map((category) => ({
                                            value: String(category.id),
                                            label: `${category.name}${category.deleted_at ? " (Inactive)" : ""}`,
                                        }))}
                                        onValueChange={(value) => onChange({
                                            ...values,
                                            category_id: value === "all" ? "" : value,
                                        })}
                                    />
                                </div>

                                {/* Unit */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">
                                        Unit
                                    </label>

                                    <FilterCombobox
                                        value={values.unit_id}
                                        disabled={disabled}
                                        placeholder="All units"
                                        options={units.map((unit) => ({
                                            value: String(unit.id),
                                            label: `${unit.name}${unit.deleted_at ? " (Inactive)" : ""}`,
                                        }))}
                                        onValueChange={(value) => onChange({
                                            ...values,
                                            unit_id: value === "all" ? "" : value,
                                        })}
                                    />
                                </div>

                                {/* Status */}
                                <div className="space-y-1.5">
                                    <label htmlFor="product-status-filter" className="text-xs font-medium">Status</label>
                                    <Select<ProductStatus>
                                        items={statuses}
                                        value={values.status}
                                        disabled={disabled}
                                        onValueChange={(status) => onChange({ ...values, status: status ?? "all" })}
                                    >
                                        <SelectTrigger id="product-status-filter" className="h-9 w-full">
                                            <SelectValue className={values.status === "all" ? "text-muted-foreground" : undefined} />
                                        </SelectTrigger>
                                        <SelectContent alignItemWithTrigger={false} className='p-1'>
                                            {statuses.map((status) => (
                                                <SelectItem key={status.value} value={status.value}>
                                                    {status.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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

            {/* Tracking Method Tabs */}
            <div role="group" aria-label="Product tracking type" className="flex items-center gap-1 border-b">
                {trackingTabs.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => onChange({ ...values, tracking_type_id: tab.value })}
                        disabled={disabled}
                        aria-pressed={values.tracking_type_id === tab.value}
                        className={`relative -mb-px cursor-pointer px-3 py-2 text-sm font-medium transition-colors ${
                            values.tracking_type_id === tab.value
                                ? "border-b-2 border-primary text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {tab.label === 'All'
                            ? 'All Products'
                            : `Track by ${tab.label}`}
                    </button>
                ))}
            </div>

            {/* Active Filter Indicators */}
            {activeFilters.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                        Filters:
                    </span>

                    {/* Single-value filters */}
                    {activeFilters.map((filter) => (
                        <Badge
                            key={filter.key}
                            variant="secondary"
                            className="h-7 gap-1.5 rounded-md px-2 font-normal"
                        >
                            <span className="text-muted-foreground">
                                {filter.label}:
                            </span>

                            <span className="font-medium text-foreground">
                                {filter.text ?? filter.value}
                            </span>

                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => onChange({
                                    ...values,
                                    [filter.key]: filter.key === "status" ? "all" : "",
                                })}
                                aria-label={`Remove ${filter.label} filter`}
                                className="ml-0.5 rounded-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <X className="size-3.5" />
                            </button>
                        </Badge>
                    ))}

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
