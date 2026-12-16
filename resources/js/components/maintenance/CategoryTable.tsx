import { createColumnHelper, useTable } from "@tanstack/react-table";
import DataTable from "../tables/data-table";
import DataTablePagination from "../tables/data-table-pagination";
import { LaravelPaginator, Category } from "@/types";
import { features } from "../tables/data-table-features";
import {
    CatergoryColumnOptions,
    createCategoryColumns,
} from "../tables/category-columns";
import { useMemo } from "react";

type CategoryTableProps = CatergoryColumnOptions & {
    data: LaravelPaginator<Category>;
};

export default function CategoryTable({
    data,
    categories,
    onEdit,
    onAction,
}: CategoryTableProps) {
    const columns = useMemo(() =>
        createCategoryColumns({
            categories,
            onEdit,
            onAction,
        }),
        [categories, onEdit, onAction],
    );
    const table = useTable({
        features,
        columns,
        data: data.data,
        manualPagination: true,
        manualFiltering: true,
        manualSorting: true,
    });
    return (
        <section className="overflow-hidden rounded-xl border shadow bg-muted/40">
            <DataTable table={table} label="Category" caption="Categories" />
            <DataTablePagination pagination={data} />
        </section>
    );
}
