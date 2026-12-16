import { createColumnHelper, useTable } from "@tanstack/react-table";
import DataTable from "../tables/data-table";
import DataTablePagination from "../tables/data-table-pagination";
import { LaravelPaginator, CategoryRow } from "@/types";
import { features } from "../tables/data-table-features";
import {
    CatergoryColumnOptions,
    createCategoryColumns,
} from "../tables/category-columns";

type CategoryTableProps = CatergoryColumnOptions & {
    data: LaravelPaginator<CategoryRow>;
};

export default function CategoryTable({
    data,
    categories,
    onEdit,
}: CategoryTableProps) {
    const columns = createCategoryColumns({ categories, onEdit });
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
