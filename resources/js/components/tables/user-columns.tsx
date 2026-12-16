import { Button } from "@/components/ui/button";
import type { UserRow } from "@/types";
import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "./data-table-features";

export type UserColumnOptions = {
    currentUserId: number | undefined;
    onEdit: (user: UserRow) => void;
    onAction: (user: UserRow, type: "retire" | "restore") => void;
};

const columnHelper = createColumnHelper<DataTableFeatures, UserRow>();

export function createUserColumns({
    currentUserId,
    onEdit,
    onAction,
}: UserColumnOptions) {
    return columnHelper.columns([
        columnHelper.accessor("name", {
            header: "Account",
            cell: ({ row }) => (
                <>
                    <p className="font-medium">
                        {row.original.name}
                        {row.original.id === currentUserId && (
                            <span className="ml-2 font-normal text-muted-foreground">
                                [ You ]
                            </span>
                        )}
                    </p>
                    <p className="mt-1 break-all text-xs text-muted-foreground">
                        {row.original.email}
                    </p>
                </>
            ),
        }),

        columnHelper.accessor((user) => user.role?.name ?? "No role assigned", {
            id: "role",
            header: "Role",
            cell: ({ getValue }) => getValue(),
        }),

        columnHelper.accessor("deleted_at", {
            header: "Status",
            cell: ({ getValue }) => {
                const isInactive = Boolean(getValue());

                return (
                    <span
                        className={`
                    inline-flex items-center gap-1.5 rounded-full px-2.5 py-1
                    text-xs font-medium
                    ${
                        isInactive
                            ? "bg-muted text-muted-foreground"
                            : "bg-emerald-500/10 text-emerald-600"
                    }
                `}
                    >
                        <span
                            className={`
                        size-1.5 rounded-full
                        ${isInactive ? "bg-muted-foreground" : "bg-emerald-500 "}
                    `}
                        />
                        {isInactive ? "Inactive" : "Active"}
                    </span>
                );
            },
        }),

        columnHelper.display({
            id: "actions",
            header: () => <div className="text-right">Actions</div>,
            enableHiding: false,
            cell: ({ row }) => {
                const user = row.original;

                return (
                    <div className="flex justify-end gap-2">
                        {!user.deleted_at && (
                            <Button
                                key="edit"
                                variant="outline"
                                className="h-9"
                                aria-label={`Edit ${user.name}`}
                                onClick={() => onEdit(user)}
                            >
                                Edit
                            </Button>
                        )}
                        <Button
                            key="lifecycle"
                            variant={user.deleted_at ? "outline" : "ghost"}
                            className="h-9"
                            disabled={user.id === currentUserId}
                            title={
                                user.id === currentUserId
                                    ? "You cannot retire your own account"
                                    : undefined
                            }
                            aria-label={`${user.deleted_at ? "Restore" : "Retire"} ${user.name}`}
                            onClick={() =>
                                onAction(
                                    user,
                                    user.deleted_at ? "restore" : "retire",
                                )
                            }
                        >
                            {user.deleted_at ? "Restore" : "Retire"}
                        </Button>
                    </div>
                );
            },
        }),
    ]);
}
