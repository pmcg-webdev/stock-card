import Master from "@/Layout/Master";
import { ConfirmationModal } from "@/components/confirmation-modal";
import ProductTable from "@/components/maintenance/ProductTable";
import { Button } from "@/components/ui/button";
import {
    Category,
    LaravelPaginator,
    Product,
    SharedProps,
    TrackingType,
    Unit,
    User,
} from "@/types";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import { Plus } from "lucide-react";
import { ReactNode, useCallback, useState } from "react";
import ProductToolbar, { ProductStatus } from "./ProductToolbar";

export type ProductFiltersData = {
    search: string;
    category_id: string;
    unit_id: string;
    tracking_type_id: string;
    requires_expiry: string;
    status: "all" | "active" | "archived";
};

type Props = {
    products: LaravelPaginator<Product>;
    categories: Category[];
    units: Unit[];
    trackingTypes: TrackingType[];
    filters: ProductFiltersData;
};

type ProductAction = { product: Product; type: "archive" | "restore" };

export default function Products({
    products,
    categories,
    units,
    trackingTypes,
    filters,
}: Props) {
    const page = usePage<SharedProps>();
    const { flash } = page.props;

    const detailsQuery = page.url.includes("?")
        ? page.url.slice(page.url.indexOf("?"))
        : "";

    // CRUD Operations
    const [editingProduct, setEditingProduct] = useState<Product | null>();
    const [action, setAction] = useState<ProductAction | null>(null);
    const [status, setStatus] = useState<ProductStatus>("all");
    const operation = useForm<{
        operation?: string;
    }>({});

    const clearOperationErrors = operation.clearErrors;
    const openAction = useCallback(
        (product: Product, type: ProductAction["type"]) => {
            clearOperationErrors();
            setAction({ product, type });
        },
        [clearOperationErrors],
    );

    function closeAction() {
        if (operation.processing) return;
        setAction(null);
        operation.clearErrors();
    }

    function submitAction() {
        if (!action || operation.processing) return;
        operation.submit(
            action.type === "archive" ? "delete" : "patch",
            `/products/${action.product.id}${action.type === "restore" ? "/restore" : ""}`,
            {
                preserveScroll: true,
                onSuccess: () => setAction(null),
            },
        );
    }

    return (
        <>
            <Head title="Units" />
            <div className="mx-auto w-full  space-y-6">
                {/* Header */}
                <header className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Product Management
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Manage product identity, classification, and
                            tracking requirements.
                        </p>
                    </div>
                </header>

                {flash?.success && (
                    <p
                        role="status"
                        className="rounded-lg border bg-background px-4 py-3 text-sm"
                    >
                        {flash.success}
                    </p>
                )}

                <ProductToolbar
                    status={status}
                    onStatusChange={setStatus}
                    categories={categories}
                    units={units}
                    trackingTypes={trackingTypes}
                    onCreate={() => router.visit("/products/create")}
                />

                {/* Table */}
                <ProductTable
                    data={products}
                    detailsQuery={detailsQuery}
                    onEdit={setEditingProduct}
                    onAction={openAction}
                />
            </div>

            {/* Product Confirmation Popups */}
            <ConfirmationModal
                open={action !== null}
                title={
                    action?.type === "restore"
                        ? "Restore product?"
                        : "Archive product?"
                }
                description={
                    action?.type === "restore"
                        ? "Restoring requires an active category, active unit, and valid tracking type."
                        : "This removes the product from active use and preserves its history."
                }
                confirmLabel={
                    action?.type === "restore"
                        ? "Restore product"
                        : "Archive product"
                }
                confirmVariant={
                    action?.type === "archive" ? "destructive" : "default"
                }
                processing={operation.processing}
                error={operation.errors.operation}
                onClose={closeAction}
                onConfirm={submitAction}
            >
                {action && (
                    <div className="rounded-lg border p-4">
                        <p className="font-medium">
                            {action.product.description}
                        </p>
                        <p className="mt-1 break-all text-sm text-muted-foreground">
                            {action.product.code}
                        </p>
                    </div>
                )}
            </ConfirmationModal>
        </>
    );
}

Products.layout = (page: ReactNode) => <Master>{page}</Master>;
