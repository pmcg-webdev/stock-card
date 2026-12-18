import { Button } from "@/components/ui/button";
import type { Product } from "@/types";
import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "./data-table-features";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Ellipsis, Pencil, Power, PowerOff } from "lucide-react";
import { router } from "@inertiajs/react";

export type ProductColumnOptions = {
    detailsQuery: string;
    onAction: (product: Product, type: "archive" | "restore") => void;
};

const columnHelper = createColumnHelper<DataTableFeatures, Product>();

export function createProductColumns({
    detailsQuery,
    onAction,
}: ProductColumnOptions) {
    return columnHelper.columns([
        columnHelper.accessor("description", {
            header: "Product Identity",
            cell: ({ row }) => (
                <>
                    <p className="font-medium">
                        {row.original.description}
                    </p>
                    <p className="mt-1 break-all text-xs text-muted-foreground">
                        {row.original.code}
                    </p>
                </>
            ),
        }),
        columnHelper.accessor((product) => product.unit?.name ?? "Unavailable", {
            id: "unit",
            header: "Unit",
            cell: ({ row, getValue }) => (
                <>
                    <p className="font-medium capitalize">
                        {getValue().toLowerCase()}
                    </p>
                    {row.original.unit?.deleted_at && (
                        <p className="mt-1 text-xs text-muted-foreground">Archived</p>
                    )}
                </>
            ),
        }),
        columnHelper.accessor((product) => product.category?.name ?? "Unavailable", {
            id: "category",
            header: "Category",
            cell: ({ row, getValue }) => (
                <>
                    {getValue()}
                    {row.original.category?.deleted_at && (
                        <p className="mt-1 text-xs text-muted-foreground">Archived</p>
                    )}
                </>
            ),
        }),
        columnHelper.accessor("tracking_type", {
            header: "Tracking Type",
            cell: ({ row }) => (
                <>
                    <p className="font-medium">
                        {row.original.tracking_type?.name ?? "Unavailable"}
                    </p>
                    <p className="mt-1 break-all text-xs text-muted-foreground">
                        {row.original.requires_expiry ? "" : "No Expiration"}
                    </p>
                </>
            ),
        }),
        columnHelper.accessor("deleted_at", {
            header: "Status",
            cell: ({ getValue }) => {
                const isInactive = Boolean(getValue());

                return (
                    <span
                        className={`
                    inline-flex items-center gap-1.5 rounded-md px-2 py-0.5
                    text-[11px] font-medium
                    ${
                        isInactive
                            ? "bg-muted text-muted-foreground"
                            : "bg-emerald-500/10 text-emerald-600"
                    }
                `}
                    >
                        <span
                            className={`size-1.5 rounded-full ${
                                isInactive
                                    ? "bg-muted-foreground"
                                    : "bg-emerald-500"
                            }`}
                        />
                        {isInactive ? "Inactive" : "Active"}
                    </span>
                );
            },
        }),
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
                                className="h-7 gap-1.5 px-2.5 text-xs text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700"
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
                                        className="size-7"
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
