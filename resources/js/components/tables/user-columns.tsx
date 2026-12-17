import { Button } from "@/components/ui/button";
import type { User } from "@/types";
import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "./data-table-features";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "../ui/dropdown-menu";
import { Ellipsis, Pencil, Power, PowerOff } from "lucide-react";

export type UserColumnOptions = {
    currentUserId: number | undefined;
    onEdit: (user: User) => void;
    onAction: (user: User, type: "retire" | "restore") => void;
};

const columnHelper = createColumnHelper<DataTableFeatures, User>();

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
                const isInactive = Boolean(user.deleted_at);

                if (isInactive) {
                    return (
                        <div className="flex justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7 gap-1.5 px-2.5 text-xs text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700"
                                onClick={() => onAction(user, "restore")}
                            >
                                <Power className="size-3.5" />
                                Activate
                            </Button>
                        </div>
                    );
                }

                return (
                    <div className="flex justify-end">
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-7"
                                        aria-label={`Actions for ${user.name}`}
                                    >
                                        <Ellipsis className="size-4" />
                                    </Button>
                                }
                            />

                            <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                    onClick={() => onEdit(user)}
                                >
                                    <Pencil className="size-4" />
                                    Edit
                                </DropdownMenuItem>

                                <DropdownMenuItem 
                                    variant="destructive" 
                                    onClick={() => onAction(user, "retire")}
                                >
                                    <PowerOff className="size-4" />
                                    Deactivate
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        }),
    ]);
}
