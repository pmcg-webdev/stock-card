import { Button } from "@/components/ui/button";
import type { Product } from "@/types";
import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "./data-table-features";

export type ProductColumnOptions = {
    detailsQuery: string;
    onEdit:   (product: Product) => void;
    onAction: (product: Product, type: "archive" | "restore") => void;
};

const columnHelper = createColumnHelper<DataTableFeatures, Product>();

export function createProductColumns({
    detailsQuery,
    onEdit,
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
            cell: ({ getValue }) => (
                <span
                    className={`inline-flex rounded-md border px-2 py-1 text-xs ${getValue() ? "text-muted-foreground" : "font-medium"}`}
                >
                    {getValue() ? "Archive" : "Active"}
                </span>
            ),
        }),
        columnHelper.display({
            id: "actions",
            header: () => <div className="text-right">Actions</div>,
            cell: ({ row }) => {
                const product = row.original;
                
                return (
                    <div className="flex justify-end gap-2">
                        {!product.deleted_at && (
                            <Button
                                key="edit"
                                variant="outline"
                                className="h-9"
                                onClick={() => onEdit(product)}
                            >
                                Edit
                            </Button>
                        )}

                        <Button
                            key="actions"
                            variant={product.deleted_at ? "outline" : "ghost"}
                            className="h-9"
                            onClick={() =>
                                onAction(
                                    product,
                                    product.deleted_at ? "restore" : "archive",
                                )
                            }
                        >
                            {product.deleted_at ? "Restore" : "Archive"}
                        </Button>
                    </div>
                );
            },
        }),
    ]);
}
