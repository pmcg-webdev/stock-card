import Master from "@/Layout/Master";
import { ConfirmationModal } from "@/components/confirmation-modal";
import ProductForm from "@/components/maintenance/ProductForm";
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
import { Head, useForm, usePage } from "@inertiajs/react";
import { Plus } from "lucide-react";
import { ReactNode, useCallback, useState } from "react";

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
                        onClick={() => setEditingProduct(null)}
                    >
                        <Plus aria-hidden="true" />
                        Create Product
                    </Button>
                </header>

                {flash?.success && (
                    <p
                        role="status"
                        className="rounded-lg border bg-background px-4 py-3 text-sm"
                    >
                        {flash.success}
                    </p>
                )}

                {/* Table */}
                <ProductTable
                    data={products}
                    detailsQuery={detailsQuery}
                    onEdit={setEditingProduct}
                    onAction={openAction}
                />
            </div>
            
            {/* Product Modal Form */}
            {editingProduct !== undefined && (
                <ProductForm
                    key={editingProduct?.id ?? "create"}
                    product={editingProduct}
                    categories={categories}
                    units={units}
                    trackingTypes={trackingTypes}
                    onClose={() => setEditingProduct(undefined)}
                />
            )}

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
                    action?.type === "archive"
                        ? "destructive"
                        : "default"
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
};

Products.layout = (page: ReactNode) => <Master>{page}</Master>;