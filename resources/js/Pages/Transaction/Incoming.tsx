import Master from "@/Layout/Master";
import { Head, useForm } from "@inertiajs/react";
import { SubmitEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
    FieldError,
    FieldSet,
} from "@/components/ui/field";
import { format } from "date-fns";
import IncomingProductIdentity, { ProductOption } from "@/components/transaction/IncomingProductIdentity";
import IncomingTrackingEntries, { IncomingEntry } from "@/components/transaction/IncomingTrackingEntries";
import IncomingTransactionDetails from "@/components/transaction/IncomingTransactionDetails";

type IncomingFormData = {
    product: ProductOption | null;
    entries: IncomingEntry[];
    posting_key: string;
    transaction_at: string;
    reference: string;
    remarks: string;
};

const emptyEntry: IncomingEntry = {
    id: "first",
    lot_number: "",
    serial_number: "",
    expiry_date: "",
    quantity: "",
};


export default function Incoming() {
    const form = useForm<IncomingFormData>(() => ({
        product: null,
        entries: [],
        posting_key: crypto.randomUUID(),
        transaction_at: format(new Date(), "yyyy-MM-dd"),
        reference: "",
        remarks: "",
    }));

    const { product, entries } = form.data;
    const isSerial = product?.tracking_type?.code === "SERIAL";
    const canPost = Boolean(product) && entries.length >= 1 && entries.length <= 100 && !form.processing;

    const errors = form.errors as Record<string, string | undefined>;

    // Helper Functions for useForm
    function selectProduct(selected: ProductOption | null) {
        form.clearErrors();
        form.setData((data) => ({
            ...data,
            product: selected,
            entries: selected ? [{ ...emptyEntry }] : [],
        }));
    }

    function addEntry() {
        form.clearErrors();
        const entry = { ...emptyEntry, id: crypto.randomUUID() };
        form.setData("entries", [...entries, entry]);
    }

    function removeEntry(index: number) {
        form.clearErrors();
        form.setData("entries", entries.filter((_, rowIndex) => rowIndex !== index));
    }

    function updateEntry(index: number, values: Partial<Omit<IncomingEntry, "id">>) {
        form.setData((data) => ({
            ...data,
            entries: data.entries.map((entry, rowIndex) => (
                rowIndex === index ? { ...entry, ...values } : entry
            )),
        }));
    }

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!product || !canPost) return;

        form.transform(({ posting_key, transaction_at, reference, remarks, entries }) => ({
            product_id: product.id,
            posting_key,
            transaction_at,
            reference,
            remarks,
            entries: entries.map((entry) => 
                isSerial ? {
                    serial_number: entry.serial_number,
                    lot_number: entry.lot_number || null,
                    expiry_date: null,
                    quantity: 1,
                } : {
                    lot_number: entry.lot_number,
                    expiry_date: entry.expiry_date || null,
                    quantity: entry.quantity,
                }),
        }));

        form.post("/incoming", {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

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
                <form id="incoming-form" onSubmit={submit}>
                    <FieldSet 
                        disabled={form.processing} 
                        className="min-w-0 space-y-6"
                    >
                        {/* Product Information */}
                        <IncomingProductIdentity 
                            product={product} 
                            onChange={selectProduct}
                        />

                        {product ? (
                            <>
                                {/* Lot/Serial Entries */}
                                <IncomingTrackingEntries
                                    key={product.id}
                                    productId={product.id}
                                    isSerial={isSerial}
                                    entries={entries}
                                    errors={errors}
                                    onAdd={addEntry}
                                    onRemove={removeEntry}
                                    onEntryChange={updateEntry}
                                />
                                {/* Transaction Details */}
                                <IncomingTransactionDetails
                                    data={form.data}
                                    errors={errors}
                                    onChange={(field, value) => form.setData(field, value)}
                                />
                            </>
                        ) : (
                            <p className="text-muted-foreground w-full text-center">
                                Search and select a product to continue the transaction...
                            </p>
                        )}

                        <FieldError>{errors.entries || errors.posting_key || errors.operation}</FieldError>
                    </FieldSet>
                </form>

                {/* Form Actions */}
                <div className="flex justify-end">
                    <Button 
                        form="incoming-form" 
                        type="submit" 
                        className="h-10" 
                        disabled={!canPost}
                    >
                        {form.processing ? "Posting..." : "Post Incoming"}
                    </Button>
                </div>
            </div>
        </>
    );
}

Incoming.layout = (page: ReactNode) => <Master>{page}</Master>;