import { useTable } from "@tanstack/react-table";
import DataTable from "../tables/data-table";
import DataTablePagination from "../tables/data-table-pagination";
import { LaravelPaginator, Unit } from "@/types";
import { createUnitColumns, UnitColumnOptions } from "../tables/unit-columns";
import { features } from "../tables/data-table-features";
import { useMemo } from "react";

type UnitTableProps = UnitColumnOptions & {
    data: LaravelPaginator<Unit>;
};

export default function UnitTable({ 
    data, 
    onEdit,
    onAction,
}: UnitTableProps) {
    const columns = useMemo(() =>
        createUnitColumns({
            onEdit,
            onAction,
        }),
        [onEdit, onAction],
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
            <DataTable table={table} label="Unit" caption="Units" />
            <DataTablePagination pagination={data} />
        </section>
    );
}
