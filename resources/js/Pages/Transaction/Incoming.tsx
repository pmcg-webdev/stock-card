import Master from "@/Layout/Master";
import { Head } from "@inertiajs/react";
import { useEffect, useState, type ReactNode } from "react";
import type { Product } from "@/types";
import { Barcode, CalendarIcon, Hash, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

const emptyOptions: { value: string; label: string }[] = [];

type ProductOption = Pick<Product, "id" | "code" | "description" | "tracking_type" | "requires_expiry"> & {
    unit: { id: number; name: string } | null;
};

type LotEntry = {
    id: number;
    lot_number: string;
    expiry_date: string;
    quantity: string;
};

type SerialEntry = {
    id: number;
    serial_number: string;
    lot_number: string;
    quantity: string;
};

export default function Incoming() {
    const [query, setQuery] = useState("");
    const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const [lots, setLots] = useState<LotEntry[]>([
        { id: 0, lot_number: "", expiry_date: "", quantity: "" },
    ]);
    const [serials, setSerials] = useState<SerialEntry[]>([
        { id: 0, serial_number: "", lot_number: "", quantity: "" },
    ]);
    const [nextRowId, setNextRowId] = useState(1);
    const [openCalendarId, setOpenCalendarId] = useState<number | null>(null);

    // Product Selection Logic
    const getProductLabel = (product: ProductOption) =>
        `${product.description} (${product.unit?.name ?? "Unit unavailable"})`;

    useEffect(() => {
        const search = query.trim();
        if (selectedProduct || search.length < 2) return;

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const response = await fetch(`/incoming/products?q=${encodeURIComponent(search)}`, {
                    headers: { Accept: "application/json" },
                    signal: controller.signal,
                });

                if (!response.ok) throw new Error("Product search failed.");

                const payload: { data: ProductOption[] } = await response.json();
                if (!controller.signal.aborted) setProductOptions(payload.data);
            } catch {
                if (!controller.signal.aborted) {
                    setProductOptions([]);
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
                <form id="incoming-form" onSubmit={(event) => event.preventDefault()}>
                    <div className="space-y-6">
                        {/* Product Information */}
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
                                        name="product_id"
                                        items={productOptions}
                                        value={selectedProduct}
                                        inputValue={query}
                                        filter={null}
                                        onInputValueChange={(value, details) => {
                                            if (
                                                details.reason !== "input-change"
                                                && details.reason !== "input-clear"
                                                && details.reason !== "clear-press"
                                            ) return;

                                            setQuery(value);
                                            setSelectedProduct(null);
                                            setProductOptions([]);
                                            setLots([{ id: 0, lot_number: "", expiry_date: "", quantity: "" }]);
                                            setSerials([{ id: 0, serial_number: "", lot_number: "", quantity: "" }]);
                                            setOpenCalendarId(null);
                                            setSearchError("");
                                            setSearching(value.trim().length >= 2);
                                        }}
                                        onValueChange={(product) => {
                                            setSelectedProduct(product);
                                            setLots([{ id: 0, lot_number: "", expiry_date: "", quantity: "" }]);
                                            setSerials([{ id: 0, serial_number: "", lot_number: "", quantity: "" }]);
                                            setOpenCalendarId(null);
                                            if (!product) return;

                                            setQuery(getProductLabel(product));
                                            setProductOptions([product]);
                                            setSearching(false);
                                            setSearchError("");
                                        }}
                                        itemToStringLabel={getProductLabel}
                                        itemToStringValue={(product) => String(product.id)}
                                        isItemEqualToValue={(item, value) => item.id === value.id}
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
                                                {(product) => (
                                                    <ComboboxItem key={product.id} value={product}>
                                                        <div className="min-w-0 space-y-1">
                                                            <p className="font-medium">
                                                                {getProductLabel(product)}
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
                                    {/* <FieldDescription id="incoming-product-help" role="status" aria-live="polite">
                                        {selectedProduct
                                            ? "Product selected. Clear the field or type to choose another product."
                                            : searching
                                                ? "Searching products..."
                                                : productOptions.length === 10
                                                    ? "Showing up to 10 matches. Refine your search if needed."
                                                    : "Type at least 2 characters. Choose a product from the results."}
                                    </FieldDescription> */}
                                    <FieldError id="incoming-product-error">{searchError}</FieldError>
                                </Field>

                                {/* Selected Product Feedback */}
                                {selectedProduct && (
                                    <div className="space-y-2 rounded-md border bg-background p-3">
                                        {/* Product Identity */}
                                        <div className="flex justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                {/* Product Icon */}
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-gray-800 text-white">
                                                    {selectedProduct.tracking_type?.code === 'LOT'
                                                        ? <Hash className="size-5" />
                                                        : <Barcode className="size-5" />}
                                                </div>
                                                {/* Product Identity */}
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium">
                                                        {getProductLabel(selectedProduct)}
                                                        {" - "}
                                                        <span className="text-sm text-muted-foreground">
                                                            {selectedProduct.tracking_type?.name ?? "Unknown Track"}
                                                        </span>
                                                    </p>
                                                    <p className="truncate text-sm text-muted-foreground">
                                                        {selectedProduct.code}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="self-end">
                                                <p className="font-semibold text-lg">
                                                    {/* temporary value */}
                                                    103,091 {selectedProduct.unit?.name ?? "Unit unavailable"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </FieldGroup>
                        </FieldSet>
                        
                        {/* Lot Field */}
                        {selectedProduct?.tracking_type?.code === "LOT" && (
                            <FieldSet className="rounded-lg border bg-muted/40 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <FieldTitle>Lot Information</FieldTitle>
                                        <FieldDescription>
                                            Select an existing lot or create a new one to complete transaction.
                                        </FieldDescription>
                                    </div>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setLots((current) => [
                                                ...current,
                                                { id: nextRowId, lot_number: "", expiry_date: "", quantity: "" },
                                            ]);
                                            setNextRowId((current) => current + 1);
                                        }}
                                    >
                                        <Plus className="size-4" /> Add Lot
                                    </Button>
                                </div>

                                <FieldGroup className="gap-3">
                                    {lots.map((lot, index) => (
                                        <div 
                                            key={lot.id} 
                                            className="grid gap-3 rounded-md border bg-background p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_auto] sm:items-end"
                                        >
                                            <Field>
                                                <FieldLabel htmlFor="incoming-lot">Lot Number</FieldLabel>
                                                <Combobox name="lot_id" items={emptyOptions}>
                                                    <ComboboxInput
                                                        id="incoming-lot"
                                                        placeholder="Search lot number..."
                                                        className="w-full bg-background"
                                                    />
                                                    <ComboboxContent>
                                                        <ComboboxEmpty>No lots available.</ComboboxEmpty>
                                                        <ComboboxList>
                                                            {(option) => (
                                                                <ComboboxItem key={option.value} value={option}>
                                                                    {option.label}
                                                                </ComboboxItem>
                                                            )}
                                                        </ComboboxList>
                                                    </ComboboxContent>
                                                </Combobox>
                                            </Field>
                                            <Field>
                                                <FieldLabel htmlFor={`incoming-expiry-${lot.id}`}>Expiration Date</FieldLabel>
                                                <Popover
                                                    open={openCalendarId === lot.id}
                                                    onOpenChange={(open) => setOpenCalendarId(open ? lot.id : null)}
                                                >
                                                    <PopoverTrigger render={
                                                        <Button
                                                            id="incoming-expiry"
                                                            type="button"
                                                            variant="outline"
                                                            className="w-full justify-between font-normal text-muted-foreground"
                                                        >
                                                            {lot.expiry_date
                                                                ? format(new Date(`${lot.expiry_date}T00:00:00`), "MMM dd, yyyy")
                                                                : "Select date"}
                                                            <CalendarIcon className="size-4 text-muted-foreground" />
                                                        </Button>
                                                    }/>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar
                                                            mode="single"
                                                            selected={lot.expiry_date ? new Date(`${lot.expiry_date}T00:00:00`) : undefined}
                                                            captionLayout="dropdown"
                                                            startMonth={new Date(new Date().getFullYear() - 1, 0)}
                                                            endMonth={new Date(new Date().getFullYear() + 20, 11)}
                                                            onSelect={(date) => {
                                                                setLots((current) => current.map((row) =>
                                                                    row.id === lot.id
                                                                        ? { ...row, expiry_date: date ? format(date, "yyyy-MM-dd") : "" }
                                                                        : row
                                                                ));
                                                                setOpenCalendarId(null);
                                                            }}
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                                <input type="hidden" name={`lots[${index}][expiry_date]`} value={lot.expiry_date} />
                                            </Field>
                                            <Field>
                                                <FieldLabel htmlFor={`incoming-lot-quantity-${lot.id}`}>Quantity</FieldLabel>
                                                <Input
                                                    id={`incoming-lot-quantity-${lot.id}`}
                                                    name={`lots[${index}][quantity]`}
                                                    type="number"
                                                    min={1}
                                                    step={1}
                                                    value={lot.quantity}
                                                    placeholder="Qty"
                                                    onChange={(event) => setLots((current) => current.map((row) =>
                                                        row.id === lot.id ? { ...row, quantity: event.target.value } : row
                                                    ))}
                                                />
                                            </Field>
                                            
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setLots(
                                                    (current) => current.filter((row) => row.id !== lot.id)
                                                )}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </FieldGroup>
                            </FieldSet>
                        )}
                        
                        {/* Serial Field */}
                        {selectedProduct?.tracking_type?.code === "SERIAL" && (
                            <FieldSet className="rounded-lg border bg-muted/40 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <FieldTitle>Serial Information</FieldTitle>
                                        <FieldDescription>Enter each received serial and its quantity.</FieldDescription>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                            setSerials((current) => [
                                                ...current,
                                                { id: nextRowId, serial_number: "", lot_number: "", quantity: "" },
                                            ]);
                                            setNextRowId((current) => current + 1);
                                        }}
                                    >
                                        <Plus className="size-4" /> Add Serial
                                    </Button>
                                </div>

                                <FieldGroup className="gap-3">
                                    {serials.map((serial, index) => (
                                        <div key={serial.id} className="grid gap-3 rounded-md border bg-background p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_auto] sm:items-end">
                                            <Field>
                                                <FieldLabel htmlFor={`incoming-serial-${serial.id}`}>Serial Number</FieldLabel>
                                                <Combobox name="serial_id" items={emptyOptions}>
                                                    <ComboboxInput
                                                        id={`incoming-serial-${serial.id}`}
                                                        name={`serials[${index}][serial_number]`}
                                                        value={serial.serial_number}
                                                        placeholder="Search serial number..."
                                                        className="w-full bg-background"
                                                        onChange={(event) => setSerials((current) => current.map((row) =>
                                                            row.id === serial.id ? { ...row, serial_number: event.target.value } : row
                                                        ))}
                                                    />
                                                    <ComboboxContent>
                                                        <ComboboxEmpty>No serials available.</ComboboxEmpty>
                                                        <ComboboxList>
                                                            {(option) => (
                                                                <ComboboxItem key={option.value} value={option}>
                                                                    {option.label}
                                                                </ComboboxItem>
                                                            )}
                                                        </ComboboxList>
                                                    </ComboboxContent>
                                                </Combobox>
                                            </Field>
                                            <Field>
                                                <FieldLabel htmlFor={`incoming-serial-lot-${serial.id}`}>Lot Number (optional)</FieldLabel>
                                                <Input
                                                    id={`incoming-serial-lot-${serial.id}`}
                                                    name={`serials[${index}][lot_number]`}
                                                    value={serial.lot_number}
                                                    maxLength={255}
                                                    placeholder="Enter lot number"
                                                    onChange={(event) => setSerials((current) => current.map((row) =>
                                                        row.id === serial.id ? { ...row, lot_number: event.target.value } : row
                                                    ))}
                                                />
                                            </Field>
                                            <Field>
                                                <FieldLabel htmlFor="incoming-quantity">Quantity</FieldLabel>
                                                <Input
                                                    id={`incoming-serial-quantity-${serial.id}`}
                                                    name={`serials[${index}][quantity]`}
                                                    type="number"
                                                    min={1}
                                                    step={1}
                                                    value={serial.quantity}
                                                    placeholder="Qty"
                                                    onChange={(event) => setSerials((current) => current.map((row) =>
                                                        row.id === serial.id ? { ...row, quantity: event.target.value } : row
                                                    ))}
                                                />
                                            </Field>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setSerials((current) => current.filter((row) => row.id !== serial.id))}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </FieldGroup>
                            </FieldSet>
                        )}
                        
                        {/* Transaction Details */}
                        {selectedProduct ? (
                            <FieldSet className="relative rounded-lg border bg-muted/40 p-4">
                                <Badge
                                    variant="outline"
                                    className="absolute right-4 top-4 rounded-full border-blue-300 bg-blue-300/60 px-5 py-3 font-semibold text-blue-800"
                                >
                                    INBOUND
                                </Badge>
                                <FieldTitle>Transaction Details</FieldTitle>
                                <FieldDescription className="-mt-3!">
                                    Add the reference and transaction date for this receipt.
                                </FieldDescription>

                                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                                    <Field>
                                        <FieldLabel htmlFor="incoming-date">Date of Transaction</FieldLabel>
                                        <Input id="incoming-date" name="transaction_at" type="datetime-local" />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="incoming-posted-date">Date of Posting</FieldLabel>
                                        <Input
                                            id="incoming-posted-date"
                                            placeholder="Assigned when posted"
                                            readOnly
                                            className="bg-muted"
                                        />
                                    </Field>
                                    <Field className="sm:col-span-2">
                                        <FieldLabel htmlFor="incoming-reference">Reference In</FieldLabel>
                                        <Input
                                            id="incoming-reference"
                                            name="reference"
                                            placeholder="Delivery receipt, invoice, or reference number"
                                        />
                                    </Field>
                                    <Field className="sm:col-span-2">
                                        <FieldLabel htmlFor="incoming-remarks">Remarks</FieldLabel>
                                        <Textarea
                                            id="incoming-remarks"
                                            name="remarks"
                                            placeholder="Additional information about this receipt"
                                            className="min-h-25"
                                            rows={3}
                                        />
                                    </Field>
                                </FieldGroup>
                            </FieldSet>
                        ) : (
                            <p className="text-muted-foreground w-full text-center">
                                Search and select a product to continue the transaction...
                            </p>
                        )}
                    </div>
                </form>

                {/* Form Actions */}
                <div className="flex justify-end">
                    <Button form="incoming-form" type="submit" className="h-10" disabled>
                        Post Incoming
                    </Button>
                </div>
            </div>
        </>
    );
}

Incoming.layout = (page: ReactNode) => <Master>{page}</Master>;