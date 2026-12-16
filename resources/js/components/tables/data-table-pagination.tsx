import { Button, buttonVariants } from "@/components/ui/button";
import type { LaravelPaginator } from "@/types";
import { Link } from "@inertiajs/react";
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    type LucideIcon,
} from "lucide-react";

type Pagination = Pick<
    LaravelPaginator<unknown>,
    | "current_page"
    | "last_page"
    | "total"
    | "from"
    | "to"
    | "first_page_url"
    | "prev_page_url"
    | "next_page_url"
    | "last_page_url"
>;

type Props = {
    pagination: Pagination;
    only?: string[];
    label?: string;
    rowLabel?: string;
};

function PageLink({
    href,
    label,
    icon: Icon,
    only,
}: {
    href: string | null;
    label: string;
    icon: LucideIcon;
    only?: string[];
}) {
    return href ? (
        <Link
            href={href}
            preserveScroll
            preserveState
            only={only}
            aria-label={label}
            className={buttonVariants({ variant: "outline", size: "icon-lg" })}
        >
            <Icon aria-hidden="true" />
        </Link>
    ) : (
        <Button variant="outline" size="icon-lg" disabled aria-label={label}>
            <Icon aria-hidden="true" />
        </Button>
    );
}

export default function DataTablePagination({
    pagination,
    only,
    label = "Table pages",
    rowLabel = "rows",
}: Props) {
    const {
        current_page,
        last_page,
        total,
        from,
        to,
        first_page_url,
        prev_page_url,
        next_page_url,
        last_page_url,
    } = pagination;

    return (
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-4 py-2">
            <p className="text-xs tabular-nums text-muted-foreground">
                Showing {from ?? 0}–{to ?? 0} of {total} {rowLabel}
            </p>
            <nav aria-label={label} className="flex items-center gap-1">
                <PageLink
                    href={prev_page_url ? first_page_url : null}
                    label="First page"
                    icon={ChevronsLeft}
                    only={only}
                />
                <PageLink
                    href={prev_page_url}
                    label="Previous page"
                    icon={ChevronLeft}
                    only={only}
                />
                <span className="px-1 text-xs tabular-nums">
                    Page {current_page} of {last_page}
                </span>
                <PageLink
                    href={next_page_url}
                    label="Next page"
                    icon={ChevronRight}
                    only={only}
                />
                <PageLink
                    href={next_page_url ? last_page_url : null}
                    label="Last page"
                    icon={ChevronsRight}
                    only={only}
                />
            </nav>
        </footer>
    );
}
