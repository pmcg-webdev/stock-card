import Master from "@/Layout/Master";
import type { Product } from "@/types";
import { Head, Link } from "@inertiajs/react";
import { useEffect, useState, type ReactNode } from "react";
import {
    Barcode,
    Hash,
} from "lucide-react";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
    FieldTitle,
} from "@/components/ui/field";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";

type ProductOption = Pick<
    Product,
    "id" | "code" | "description" | "tracking_type" | "requires_expiry"
> & {
    unit: { id: number; name: string } | null;
};

export default function Incoming() {
    // Product Search Logic
    const [query, setQuery] = useState("");
    const [products, setProducts] = useState<ProductOption[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const getProductLabel = (product: ProductOption) =>
        `${product.description} (${product.unit?.name ?? "NaN"})`;

    useEffect(() => {
        const search = query.trim();
        if (selectedProduct || search.length < 2) return;

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const response = await fetch(
                    `/incoming/products?q=${encodeURIComponent(search)}`,
                    {
                        headers: { Accept: "application/json" },
                        signal: controller.signal,
                    },
                );

                if (!response.ok) throw new Error("Product search failed.");

                const payload: { data: ProductOption[] } = await response.json();
                if (!controller.signal.aborted) setProducts(payload.data);
            } catch {
                if (!controller.signal.aborted) {
                    setProducts([]);
                    setSearchError("Unable to search products. Change your search to try again.");
                }
            } finally {
                if (!controller.signal.aborted) setSearching(false);
            }
        }, 250);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, selectedProduct]);

    return (
        <>
            <Head title="Incoming Transactions" />

            <div className="mx-auto w-full max-w-3xl space-y-6">
                {/* Header */}
                <header>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Incoming Transactions
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Encode incoming stock receipts, lot and expiration
                        details, and serial numbers.
                    </p>
                </header>

                {/* Form Layout */}
                <form
                    id="incoming-form"
                    onSubmit={(event) => event.preventDefault()}
                >
                    <div className="grid grid-cols-1 items-start gap-6 space-y-6">
                        {/* Product Information */}
                        <FieldSet className="rounded-lg border bg-muted/40 p-4">
                            <FieldTitle>Product Identity</FieldTitle>
                            <FieldDescription className="-mt-3!">
                                Search existing products by description or code,
                                then select a match.
                            </FieldDescription>

                            <FieldGroup>
                                <Field>
                                    <FieldLabel htmlFor="incoming-product">
                                        Product Code / Product Name
                                    </FieldLabel>

                                    <Combobox
                                        name="product_id"
                                        items={products}
                                        value={selectedProduct}
                                        inputValue={query}
                                        filter={null}
                                        itemToStringLabel={getProductLabel}
                                        itemToStringValue={(product) => String(product.id)}
                                        isItemEqualToValue={(item, value) => item.id === value.id}
                                        onInputValueChange={(value, details) => {
                                            if (
                                                details.reason !== "input-change" &&
                                                details.reason !== "input-clear" &&
                                                details.reason !== "clear-press"
                                            ) return;

                                            setQuery(value);
                                            setSelectedProduct(null);
                                            setProducts([]);
                                            setSearchError("");
                                            setSearching(value.trim().length >= 2);
                                        }}
                                        onValueChange={(product) => {
                                            setSelectedProduct(product);
                                            if (!product) return;

                                            setQuery(
                                                `${product.description} (${product.unit?.name ?? "NaN"})`,
                                            );
                                            
                                            setProducts([product]);
                                            setSearching(false);
                                            setSearchError("");
                                        }}
                                    >
                                        <ComboboxInput
                                            id="incoming-product"
                                            placeholder="Enter product code or product name..."
                                            className="w-full bg-background"
                                            maxLength={255}
                                            aria-busy={searching}
                                            aria-invalid={Boolean(searchError)}
                                            showClear
                                        />
                                        <ComboboxContent>
                                            <ComboboxEmpty>
                                                {query.trim().length < 2
                                                    ? "Type at least 2 characters to search."
                                                    : searching
                                                        ? "Searching products..."
                                                        : searchError
                                                            ? "Search unavailable."
                                                            : "No active products found."}
                                            </ComboboxEmpty>
                                            <ComboboxList>
                                                {(product) => (
                                                    <ComboboxItem
                                                        key={product.id}
                                                        value={product}
                                                    >
                                                        <div className="min-w-0 space-y-1">
                                                            <p className="font-medium">
                                                            {`${product.description} (${product.unit?.name ?? "NaN"})`}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {product.code}
                                                                {" • "}
                                                                {product.tracking_type?.name ?? "Unknown Track"}
                                                            </p>
                                                        </div>
                                                    </ComboboxItem>
                                                )}
                                            </ComboboxList>
                                        </ComboboxContent>
                                    </Combobox>

                                    <FieldDescription
                                        id="incoming-product-help"
                                        role="status"
                                        aria-live="polite"
                                    >
                                        {selectedProduct
                                            ? "Product selected. Clear the field or type to choose another product."
                                            : searching
                                                ? "Searching products..."
                                                : products.length === 10
                                                    ? "Showing up to 10 matches. Refine your search if needed."
                                                    : "Type at least 2 characters. Choose a product from the results."}
                                    </FieldDescription>
                                    <FieldError id="incoming-product-error">
                                        {searchError}
                                    </FieldError>
                                </Field>
                                
                                {/* Selected Product Section */}
                                {selectedProduct && (
                                    <div className="space-y-2 rounded-md border bg-background p-3">
                                        {/* Product Identity */}
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                {/* Product Icon */}
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-gray-800 text-white">
                                                    {selectedProduct.tracking_type?.code === 'LOT'
                                                        ? <Hash className="size-5" />
                                                        : <Barcode className="size-5" />}
                                                </div>

                                                {/* Product Identity */}
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-sm">
                                                        {selectedProduct.description} ({selectedProduct.unit?.name ?? "—"})
                                                    </p>
                                                    <p className="truncate text-sm text-muted-foreground">
                                                        {selectedProduct.code}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-muted-foreground text-sm">
                                                {selectedProduct.tracking_type?.name ?? "Unknown Track"}
                                            </div>
                                        </div>

                                        {/* Product Details */}
                                    </div>
                                )}
                            </FieldGroup>
                        </FieldSet>
                    </div>
                </form>

                {/* Form Actions */}
                <div className="flex justify-end gap-2">
                    {/* <Button
                        variant="outline"
                        className="h-10"
                        nativeButton={false}
                        render={<Link href="/products" />}
                    >
                        Cancel
                    </Button> */}
                    <Button
                        form="incoming-form"
                        type="submit"
                        className="h-10"
                        disabled
                    >
                        Post Incoming
                    </Button>
                </div>
            </div>
        </>
    );
}

Incoming.layout = (page: ReactNode) => <Master>{page}</Master>;
