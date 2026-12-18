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

type Props = ProductColumnOptions & {
    data: LaravelPaginator<Product>;
};

export default function ProductTable({
    data,
    detailsQuery,
    onEdit,
    onAction,
}: Props) {
    const columns = useMemo(
        () =>
            createProductColumns({
                detailsQuery,
                onEdit,
                onAction,
            }),
        [detailsQuery, onEdit, onAction],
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
            className="overflow-hidden rounded-xl border bg-background shadow-sm"
        >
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
            <DataTablePagination
                pagination={data}
                only={["products", "filters"]}
                label="Product pages"
                rowLabel="products"
            />
        </section>
    );
}
