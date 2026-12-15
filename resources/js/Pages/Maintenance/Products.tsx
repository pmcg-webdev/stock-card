import Master from "@/Layout/Master";
import ProductTable from "@/components/maintenance/ProductTable";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Category, LaravelPaginator, Product, SharedProps, TrackingType, Unit, User } from "@/types";
import { Head, usePage } from "@inertiajs/react";
import { Plus } from "lucide-react";
import { ReactNode } from "react";

export type ProductFiltersData = {
    search: string;
    category_id: string;
    unit_id: string;
    tracking_type_id: string;
    requires_expiry: string;
    status: "all" | "active" | "retired";
};

type Props = {
    products: LaravelPaginator<Product>;
    categories: Category[];
    units: Unit[];
    trackingTypes: TrackingType[];
    filters: ProductFiltersData;
};

export default function Products({
    products,
    categories,
    units,
    trackingTypes,
    filters,
}: Props) {
    const page = usePage<SharedProps>();

    const detailsQuery = page.url.includes("?")
        ? page.url.slice(page.url.indexOf("?"))
        : "";

    return (
        <>        
            <Head title="Units" />
            <div className="mx-auto w-full max-w-6xl space-y-6">

                {/* Header */}
                <header className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Product Management
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Manage product identity, classification, and tracking requirements.
                        </p>
                    </div>
                    <Button
                        className="h-10 min-w-3 self-end cursor-pointer"
                    >
                        <Plus aria-hidden="true" />
                        Create Product
                    </Button>
                </header>

                {/* Table */}
                <ProductTable
                    data={products}
                    detailsQuery={detailsQuery}
                />
            </div>
        </>
    );
};

Products.layout = (page: ReactNode) => <Master>{page}</Master>;