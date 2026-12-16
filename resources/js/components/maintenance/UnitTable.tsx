import { useTable } from "@tanstack/react-table";
import DataTable from "../tables/data-table";
import DataTablePagination from "../tables/data-table-pagination";
import { LaravelPaginator, UnitRow } from "@/types";
import { createUnitColumns, UnitColumnOptions } from "../tables/unit-columns";
import { features } from "../tables/data-table-features";

type UnitTableProps = UnitColumnOptions & {
    data: LaravelPaginator<UnitRow>;
};

export default function UnitTable({ data, unit, onEdit }: UnitTableProps) {
    const columns = createUnitColumns({
        unit,
        onEdit,
    });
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
