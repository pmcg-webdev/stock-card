import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import type { ReactTable, RowData } from "@tanstack/react-table";
import type { ReactNode } from "react";
import type { DataTableFeatures } from "./data-table-features";

type Props<TData extends RowData> = {
    table: ReactTable<DataTableFeatures, TData>;
    label: string;
    caption?: string;
    className?: string;
    emptyState?: ReactNode;
};

export default function DataTable<TData extends RowData>({
    table,
    label,
    caption = label,
    className,
    emptyState = "No results.",
}: Props<TData>) {
    const rows = table.getRowModel().rows;

    return (
        <Table aria-label={label} className={className}>
            <caption className="sr-only">{caption}</caption>
            <TableHeader>
                {table.getHeaderGroups().map((group) => (
                    <TableRow
                        key={group.id}
                        className="bg-gray-50 hover:bg-gray-100"
                    >
                        {group.headers.map((header) => (
                            <TableHead
                                key={header.id}
                                colSpan={header.colSpan}
                                scope={header.colSpan > 1 ? "colgroup" : "col"}
                            >
                                {header.isPlaceholder ? null : (
                                    <table.FlexRender header={header} />
                                )}
                            </TableHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>
            <TableBody>
                {rows.length ? (
                    rows.map((row) => (
                        <TableRow
                            key={row.id}
                            data-state={
                                row.getIsSelected() ? "selected" : undefined
                            }
                            className="data-[state=selected]:bg-muted/50"
                        >
                            {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id}>
                                    <table.FlexRender cell={cell} />
                                </TableCell>
                            ))}
                        </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell
                            colSpan={Math.max(
                                1,
                                table.getVisibleLeafColumns().length,
                            )}
                            className="py-16 text-center"
                        >
                            {emptyState}
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
}
