import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
    FieldTitle,
} from "@/components/ui/field";
import { Product, Unit } from "@/types";
import { Barcode, Hash } from "lucide-react";
import { useEffect, useState } from "react";


export type ProductOption = Pick<
    Product,
    | "id"
    | "code"
    | "description"
    | "tracking_type"
    | "requires_expiry"
> & {
    unit: Pick<Unit, "id" | "name"> | null;
    current_stock: number | string | null;
};

type SearchResult = {
    query: string;
    products: ProductOption[];
    error?: string;
};

type Props = {
    product: ProductOption | null;
    error?: string;
    onChange: (product: ProductOption | null) => void;
};

// Helpers
function productLabel(product: ProductOption): string {
    const unit = product.unit?.name ?? "Unit unavailable";

    return `${product.description} (${unit})`;
}


// Main 
export default function IncomingProductIdentity({
    product,
    onChange,
}: Props) {
    const [query, setQuery] = useState("");
    const [result, setResult] = useState<SearchResult | null>(null);

    const search = query.trim();
    const matches = result?.query === search ? result : null;
    const searching = !product && search.length >= 2 && !matches;
    const searchError = product ? undefined : matches?.error;

    // Product Search Logic
    useEffect(() => {
        const MIN_SEARCH_LENGTH = 2;
        const SEARCH_DEBOUNCE_MS = 250;

        const search = query.trim();
        if (product || search.length < MIN_SEARCH_LENGTH) return;   // Minimun Search Guard

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const searchUrl = `/api/products/search?q=${encodeURIComponent(search)}`;

                const response = await fetch(searchUrl, {
                    headers: { 
                        Accept: "application/json" 
                    },
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error("Product search failed.");
                }

                const { data }: { data: ProductOption[] } = await response.json();
                if (!controller.signal.aborted) {
                    setResult({
                        query: search,
                        products: data,
                    });
                }
            } catch {
                if (!controller.signal.aborted) {
                    setResult({
                        query: search,
                        products: [],
                        error: "Unable to search products. Please try again.",
                    });
                }
            }
        }, SEARCH_DEBOUNCE_MS);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, product]);

    return (
        <FieldSet className="rounded-lg border bg-muted/40 p-4">
            <FieldTitle>Product Identity</FieldTitle>
            <FieldDescription className="-mt-3!">
                Search existing products by description or code, then select a match.
            </FieldDescription>

            <FieldGroup>
                <Field>
                    <FieldLabel htmlFor="incoming-product">
                        Product Code / Product Name
                    </FieldLabel>
                    <Combobox
                        items={product ? [product] : (matches?.products ?? [])}
                        value={product}
                        inputValue={product ? productLabel(product) : query}
                        filter={null}
                        isItemEqualToValue={(item, value) =>
                            item.id === value.id
                        }
                        onInputValueChange={(value, details) => {
                            if (!["input-change", "input-clear", "clear-press"].includes(details.reason)) return;

                            setQuery(value);
                            if (value.trim() !== search) setResult(null);
                            if (product) onChange(null);
                        }}
                        onValueChange={(value) => {
                            if (!value) return;

                            setQuery("");
                            setResult(null);
                            onChange(value);
                        }}
                    >
                        <ComboboxInput
                            id="incoming-product"
                            placeholder="Enter product code or product name..."
                            className="w-full bg-background"
                            maxLength={255}
                            showClear
                            aria-busy={searching}
                            aria-invalid={Boolean(searchError)}
                            aria-describedby="incoming-product-help incoming-product-error"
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
                                {/* Product Options */}
                                {(product) => (
                                    <ComboboxItem key={product.id} value={product}>
                                        <div className="min-w-0 space-y-1">
                                            <p className="font-medium">
                                                {productLabel(product)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {product.code} - {product.tracking_type?.name ?? "Unknown Track"}
                                            </p>
                                        </div>
                                    </ComboboxItem>
                                )}
                            </ComboboxList>
                        </ComboboxContent>
                    </Combobox>
                    <FieldError id="incoming-product-error">{searchError}</FieldError>
                </Field>

                {/* Selected Product Feedback */}
                {product  && (
                    <div className="space-y-2 rounded-md border bg-background p-3">
                        {/* Product Identity */}
                        <div className="flex justify-between gap-4">
                            <div className="flex items-center gap-3">
                                {/* Product Icon */}
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-gray-800 text-white">
                                    {product.tracking_type?.code === 'LOT'
                                        ? <Hash className="size-5" />
                                        : <Barcode className="size-5" />}
                                </div>
                                {/* Product Identity */}
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">
                                        {productLabel(product)}
                                        {" - "}
                                        <span className="text-sm text-muted-foreground">
                                            {product.tracking_type?.name ?? "Unknown Track"}
                                        </span>
                                    </p>
                                    <p className="truncate text-sm text-muted-foreground">
                                        {product.code}
                                    </p>
                                </div>
                            </div>
                            <div className="self-end">
                                <p className="font-semibold text-lg">
                                    {Number(
                                        product.current_stock ?? 0,
                                    ).toLocaleString()}
                                    {" "}
                                    {product.unit?.name ?? "Unit unavailable"}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </FieldGroup>
        </FieldSet>
    );
}