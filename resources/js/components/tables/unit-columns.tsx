import type { Unit } from "@/types";
import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "./data-table-features";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";

import { Button } from "../ui/button";
import { Ellipsis, Pencil, Power, PowerOff } from "lucide-react";

const columnHelper = createColumnHelper<DataTableFeatures, Unit>();

export type UnitColumnOptions = {
    onEdit: (unit: Unit) => void;
    onAction: (unit: Unit, type: "deactivate" | "activate") => void,
};

export function createUnitColumns({ onEdit, onAction }: UnitColumnOptions) {
    return columnHelper.columns([
        columnHelper.accessor("name", {
            header: "Description",
            cell: ({ row }) => (
                <span className="text-sm font-medium capitalize">
                    {row.original.name}
                </span>
            ),
        }),
        columnHelper.accessor("code", {
            header: "Code",
            cell: ({ getValue }) => (
                <p className="text-sm text-muted-foreground">{getValue() ?? "—"}</p>
            ),
        }),
        columnHelper.accessor("deleted_at", {
            header: "Status",
            cell: ({ getValue }) => {
                const isInactive = Boolean(getValue());

                return (
                    <span
                        className={`
                    inline-flex items-center gap-1.5 rounded-md px-2 py-0.5
                    text-[11px] font-medium
                    ${
                        isInactive
                            ? "bg-muted text-muted-foreground"
                            : "bg-emerald-500/10 text-emerald-600"
                    }
                `}
                    >
                        <span
                            className={`size-1.5 rounded-full ${
                                isInactive
                                    ? "bg-muted-foreground"
                                    : "bg-emerald-500"
                            }`}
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
                const unit = row.original;
                const isInactive = Boolean(unit.deleted_at);

                if (isInactive) {
                    return (
                        <div className="flex justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7 gap-1.5 px-2.5 text-xs text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700"
                                onClick={() => onAction(unit, "activate")}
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
                                        aria-label={`Actions for ${unit.name}`}
                                    >
                                        <Ellipsis className="size-4" />
                                    </Button>
                                }
                            />

                            <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem 
                                    onClick={() => onEdit(unit)}
                                >
                                    <Pencil className="size-4" />
                                    Edit
                                </DropdownMenuItem>

                                <DropdownMenuItem 
                                    variant="destructive"
                                    onClick={() => onAction(unit, "deactivate")}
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
