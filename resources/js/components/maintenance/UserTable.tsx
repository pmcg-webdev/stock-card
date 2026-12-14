import { buttonVariants } from "@/components/ui/button";
import type { LaravelPaginator, UserRow } from "@/types";
import { Link } from "@inertiajs/react";
import { useTable } from "@tanstack/react-table";
import { useMemo } from "react";
import DataTable from "@/components/tables/data-table";
import { features } from "@/components/tables/data-table-features";
import DataTablePagination from "@/components/tables/data-table-pagination";
import {
    createUserColumns,
    type UserColumnOptions,
} from "@/components/tables/user-columns";

type Props = UserColumnOptions & {
    data: LaravelPaginator<UserRow>;
};

export default function UserTable({
    data,
    currentUserId,
    onEdit,
    onAction,
}: Props) {
    const columns = useMemo(() =>
        createUserColumns({
            currentUserId,
            onEdit,
            onAction,
        }),
        [currentUserId, onEdit, onAction],
    );
    
    const table = useTable({
        features,
        columns,
        data: data.data,
        getRowId: (user) => String(user.id),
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
            aria-label="Accounts"
            className="overflow-hidden rounded-xl border bg-background"
        >
            <DataTable
                table={table}
                label="User accounts"
                caption="User accounts, access roles, and available actions"
                className="min-w-160 shadow"
                emptyState={
                    <>
                        <p className="font-medium">
                            {data.total
                                ? "No accounts on this page"
                                : "No user accounts yet"}
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {data.total
                                ? "Return to the first page to view accounts."
                                : "Add an account to give someone access."}
                        </p>
                        {data.total > 0 && (
                            <Link
                                href={data.first_page_url}
                                className={buttonVariants({
                                    variant: "outline",
                                    className: "mt-4",
                                })}
                            >
                                First page
                            </Link>
                        )}
                    </>
                }
            />
            <DataTablePagination
                pagination={data}
                only={["users", "flash"]}
                label="User account pages"
                rowLabel="accounts"
            />
        </section>
    );
}
