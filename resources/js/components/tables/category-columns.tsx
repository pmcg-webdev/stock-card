import { createColumnHelper } from "@tanstack/react-table";
import type { Category } from "@/types";
import type { DataTableFeatures } from "./data-table-features";
import { Button } from "../ui/button";
import { Power, Ellipsis, Pencil, PowerOff } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "../ui/dropdown-menu";

const columnHelper = createColumnHelper<DataTableFeatures, Category>();

export type CatergoryColumnOptions = {
    categories: Category;
    onEdit: (categories: Category) => void;
    onAction: (category: Category, type: "deactivate" | "activate") => void,
};

export function createCategoryColumns({
    categories,
    onEdit,
    onAction,
}: CatergoryColumnOptions) {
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
                const category = row.original;
                const isInactive = Boolean(category.deleted_at);

                if (isInactive) {
                    return (
                        <div className="flex justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7 gap-1.5 px-2.5 text-xs text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700"
                                onClick={() => onAction(category, "activate")}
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
                                        aria-label={`Actions for ${category.name}`}
                                    >
                                        <Ellipsis className="size-4" />
                                    </Button>
                                }
                            />

                            <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                    onClick={() => onEdit(category)}
                                >
                                    <Pencil className="size-4" />
                                    Edit
                                </DropdownMenuItem>

                                <DropdownMenuItem 
                                    variant="destructive" 
                                    onClick={() => onAction(category, "deactivate")}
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
