import Master from "@/Layout/Master";
import { ConfirmationModal } from "@/components/confirmation-modal";
import ProductTable from "@/components/maintenance/ProductTable";
import type {
    Category,
    LaravelPaginator,
    Product,
    SharedProps,
    TrackingType,
    Unit,
    User,
} from "@/types";
import { Head, router, useForm, usePage } from "@inertiajs/react";
import { Plus } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import ProductToolbar, { type ProductFiltersData, type ProductFilterParams } from "./ProductToolbar";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
    products: LaravelPaginator<Product>;
    categories: Category[];
    units: Unit[];
    trackingTypes: TrackingType[];
    filters: ProductFilterParams;
};

type ProductAction = { product: Product; type: "archive" | "restore" };

type FilterRequest = {
    timer?: ReturnType<typeof setTimeout>;
    cancel?: () => void;
};

const emptyFilters: ProductFiltersData = {
    search: "",
    category_id: "",
    unit_id: "",
    tracking_type_id: [],
    requires_expiry: "",
    status: "all",
};

function toFilterValues(
    filters: ProductFilterParams,
    current?: ProductFiltersData,
): ProductFiltersData {
    return {
        ...filters,
        tracking_type_id: filters.tracking_type_id
            ? [filters.tracking_type_id]
            : current?.tracking_type_id.length === 2
                ? current.tracking_type_id
                : [],
    };
}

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

    // CRUD Operations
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


    // Filters state
    const [values, setValues] = useState(() => toFilterValues(filters));
    const [filtering, setFiltering] = useState(false);
    const pendingFilter = useRef<FilterRequest | null>(null);

    const cancelPendingFilter = useCallback(() => {
        const pending = pendingFilter.current;
        pendingFilter.current = null;

        if (pending?.timer !== undefined) {
            clearTimeout(pending.timer);
        }

        pending?.cancel?.();
    }, []);

    useEffect(() => {
        if (!filtering) {
            setValues((current) => toFilterValues(filters, current));
        }
    }, [filters, filtering]);

    useEffect(() => {
        function handleHistoryNavigation() {
            cancelPendingFilter();
            setFiltering(false);
        }

        window.addEventListener("popstate", handleHistoryNavigation);

        return () => {
            window.removeEventListener("popstate", handleHistoryNavigation);
            cancelPendingFilter();
        };
    }, [cancelPendingFilter]);

    function applyFilters(next: ProductFiltersData, debounce = false) {
        if (operation.processing) return;

        cancelPendingFilter();
        setValues(next);
        setFiltering(true);

        const request: FilterRequest = {};
        pendingFilter.current = request;

        const visit = () => {
            if (pendingFilter.current !== request) return;

            request.timer = undefined;

            const query = Object.fromEntries(
                Object.entries({
                    ...next,
                    search: next.search.trim(),
                    tracking_type_id: next.tracking_type_id.length === 1
                        ? next.tracking_type_id[0]
                        : "",
                }).filter(([key, value]) =>
                    value !== "" && !(key === "status" && value === "all"),
                ),
            );

            router.get("/products", query, {
                only: ["products", "filters", "flash"],
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onCancelToken: (token) => {
                    if (pendingFilter.current !== request) {
                        token.cancel();
                        return;
                    }

                    request.cancel = () => token.cancel();
                },
                onFinish: () => {
                    if (pendingFilter.current !== request) return;

                    pendingFilter.current = null;
                    setFiltering(false);
                },
            });
        };

        if (debounce) {
            request.timer = setTimeout(visit, 300);
        } else {
            visit();
        }
    }

    return (
        <>
            <Head title="Products" />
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

                <ProductToolbar
                    values={values}
                    onChange={applyFilters}
                    onReset={() => applyFilters(emptyFilters)}
                    processing={filtering}
                    disabled={operation.processing}
                    categories={categories}
                    units={units}
                    trackingTypes={trackingTypes}
                    onCreate={() => router.visit("/products/create")}
                />

                {/* Table */}
                <ProductTable
                    data={products}
                    detailsQuery={detailsQuery}
                    processing={filtering || operation.processing}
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
