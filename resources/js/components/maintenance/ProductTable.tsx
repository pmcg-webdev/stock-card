import type { LaravelPaginator, Product } from "@/types";
import { useTable } from "@tanstack/react-table";
import { useMemo } from "react";
import DataTable from "@/components/tables/data-table";
import { features } from "@/components/tables/data-table-features";
import DataTablePagination from "@/components/tables/data-table-pagination";
import {
    createProductColumns,
    type ProductColumnOptions,
} from "@/components/tables/product-columns";
import { Skeleton } from "../ui/skeleton";
import { LoaderCircle } from "lucide-react";

type Props = ProductColumnOptions & {
    data: LaravelPaginator<Product>;
    processing?: boolean;
};

export default function ProductTable({
    data,
    sort,
    onSort,
    detailsQuery,
    onAction,
    processing = false,
}: Props) {
    const columns = useMemo(
        () => createProductColumns({
            detailsQuery,
            sort,
            onSort,
            onAction,
        }),
        [detailsQuery, sort, onSort, onAction],
    );

    const table = useTable({
        features,
        columns,
        data: data.data,
        getRowId: (product) => String(product.id),
        manualPagination: true,
        manualFiltering: true,
        manualSorting: true,
        enableColumnFilters: false,
        enableSorting: false,
        enableRowSelection: false,
        rowCount: data.total,
        pageCount: data.last_page,
        state: {
            pagination: {
                pageIndex: data.current_page - 1,
                pageSize: data.per_page,
            },
        },
    });

    return (
        <section
            aria-label="Products"
            aria-busy={processing}
            className="overflow-hidden rounded-xl border bg-background shadow-sm"
        >
            {processing && (
                <div className="flex items-center gap-2 border-b px-4 py-2 text-xs text-muted-foreground">
                    <LoaderCircle className="size-4 animate-spin" />
                    Updating products...
                </div>
            )}
            {/* {!processing && ( */}
                <DataTable
                    table={table}
                    label="User accounts"
                    caption="User accounts, access roles, and available actions"
                    className="min-w-160 "
                    emptyState={
                        <>
                            <p className="font-medium">
                                {data.total
                                    ? "No products on this page"
                                    : "No products found"}
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {data.total
                                    ? "Choose a previous page to view products."
                                    : "Adjust the filters or add a product."}
                            </p>
                        </>
                    }
                />
            {/* )} */}
            <DataTablePagination
                pagination={data}
                only={["products", "filters", "flash"]}
                label="Product pages"
                rowLabel="products"
            />
        </section>
    );
}
