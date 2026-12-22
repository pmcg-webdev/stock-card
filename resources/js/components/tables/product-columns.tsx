import { Button } from "@/components/ui/button";
import type { Product, ProductSort } from "@/types";
import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "./data-table-features";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Barcode,
    Ellipsis,
    Hash,
    Pencil,
    Power,
    PowerOff,
} from "lucide-react";
import { router } from "@inertiajs/react";


export type ProductColumnOptions = {
    detailsQuery: string;
    sort: ProductSort;
    onSort: (sort: ProductSort) => void;
    onAction: (product: Product, type: "archive" | "restore") => void;
};

const columnHelper = createColumnHelper<DataTableFeatures, Product>();

export function createProductColumns({
    detailsQuery,
    sort,
    onSort,
    onAction,
}: ProductColumnOptions) {
    return columnHelper.columns([
        // PRODUCT IDENTITY
        columnHelper.accessor("description", {
            header: () => (
                <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-2"
                    onClick={() => onSort(sort === "name_asc" ? "name_desc" : "name_asc")}
                >
                    Product
                    {sort === "name_asc" ? (
                        <ArrowUp className="size-3.5" aria-hidden="true" />
                    ) : sort === "name_desc" ? (
                        <ArrowDown className="size-3.5" aria-hidden="true" />
                    ) : (
                        <ArrowUpDown className="size-3.5" aria-hidden="true" />
                    )}
                </button>
            ),
            cell: ({ row }) => (
                <div className="min-w-0 space-y-1">
                    <p className="max-w-90 truncate font-medium leading-snug text-foreground">
                        {row.original.description}
                    </p>

                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="font-mono tracking-tight">
                            {row.original.code}
                        </span>
                    </div>
                </div>
            ),
        }),

        // CATEGORY
        columnHelper.accessor(
            (product) => product.category?.name ?? "Unavailable",
            {
                id: "category",
                header: "Category",
                cell: ({ row, getValue }) => {
                    const isArchived = Boolean(
                        row.original.category?.deleted_at,
                    );

                    return (
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground/80">
                                {getValue()}
                            </p>

                            {isArchived && (
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                    Archived category
                                </p>
                            )}
                        </div>
                    );
                },
            },
        ),

        // UNIT
        columnHelper.accessor(
            (product) => product.unit?.name ?? "Unavailable",
            {
                id: "unit",
                header: "Unit",
                cell: ({ row, getValue }) => {
                    const isArchived = Boolean(row.original.unit?.deleted_at);

                    return (
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground/80">
                                {getValue()}
                            </p>

                            {isArchived && (
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                    Archived unit
                                </p>
                            )}
                        </div>
                    );
                },
            },
        ),

        // TRACKING TYPE
        columnHelper.accessor("tracking_type", {
            header: "Tracking",
            cell: ({ row }) => {
                const trackingType = row.original.tracking_type;
                const isLot = trackingType?.code === "LOT";
                const isSerial = trackingType?.code === "SERIAL";

                return (
                    <div className="space-y-1.5">
                        <span
                            className={`
                                inline-flex items-center gap-1.5 rounded-md
                                px-2 py-1 text-xs font-medium
                                ${
                                    isLot
                                        ? "bg-blue-500/10 text-blue-700 dark:text-blue-400"
                                        : isSerial
                                          ? "bg-violet-500/10 text-violet-700 dark:text-violet-400"
                                          : "bg-muted text-muted-foreground"
                                }
                            `}
                        >
                            {isLot ? (
                                <Hash className="size-3.5" />
                            ) : (
                                <Barcode className="size-3.5" />
                            )}

                            {trackingType?.name ?? "Unavailable"}
                        </span>

                        {isLot && (
                            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                {row.original.requires_expiry ? "Expiry required" : "No expiration"}
                            </div>
                        )}
                    </div>
                );
            },
        }),

        // STATUS
        columnHelper.accessor("deleted_at", {
            header: "Status",
            cell: ({ getValue }) => {
                const isInactive = Boolean(getValue());

                return (
                    <span
                        className={`
                            inline-flex items-center gap-1.5 rounded-full
                            border px-2.5 py-1 text-[11px] font-medium
                            ${
                                isInactive
                                    ? "border-muted bg-muted/60 text-muted-foreground"
                                    : "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            }
                        `}
                    >
                        <span
                            className={`
                                size-1.5 rounded-full
                                ${
                                    isInactive
                                        ? "bg-muted-foreground"
                                        : "bg-emerald-500"
                                }
                            `}
                        />
                        {isInactive ? "Inactive" : "Active"}
                    </span>
                );
            },
        }),

        // DATE CREATED
        columnHelper.accessor("created_at", {
            header: () => (
                <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-2"
                    onClick={() => onSort(sort === "newest" ? "oldest" : "newest")}
                >
                    Date Created
                    {sort === "newest" ? (
                        <ArrowDown className="size-3.5" aria-hidden="true" />
                    ) : sort === "oldest" ? (
                        <ArrowUp className="size-3.5" aria-hidden="true" />
                    ) : (
                        <ArrowUpDown className="size-3.5" aria-hidden="true" />
                    )}
                </button>
            ),
            cell: ({ getValue }) => {
                const createdAt = getValue();

                return createdAt ? (
                    <time dateTime={createdAt} className="whitespace-nowrap text-sm text-muted-foreground">
                        {new Intl.DateTimeFormat("en-PH", {
                            year: "numeric",
                            month: "short",
                            day: "2-digit",
                            timeZone: "Asia/Manila",
                        }).format(new Date(createdAt))}
                    </time>
                ) : "—";
            },
        }),

        // ACTIONS
        columnHelper.display({
            id: "actions",
            header: () => <div className="text-right">Actions</div>,
            cell: ({ row }) => {
                const product = row.original;
                const isInactive = Boolean(product.deleted_at);

                if (isInactive) {
                    return (
                        <div className="flex justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1.5 px-2.5 text-xs text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700"
                                onClick={() => onAction(product, "restore")}
                            >
                                <Power className="size-3.5" />
                                Activate
                            </Button>
                        </div>
                    );
                }

                return (
                    <div className="flex justify-end">
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-8 text-muted-foreground"
                                        aria-label={`Actions for ${product.description}`}
                                    >
                                        <Ellipsis className="size-4" />
                                    </Button>
                                }
                            />

                            <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem 
                                    onClick={() => router.visit(`/products/${product.id}/edit`)}
                                >
                                    <Pencil className="size-4" />
                                    Edit
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => onAction(product, "archive")}
                                >
                                    <PowerOff className="size-4" />
                                    Deactivate
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        }),
    ]);
}
