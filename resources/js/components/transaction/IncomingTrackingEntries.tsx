import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
    FieldTitle,
} from "@/components/ui/field";
import TransactionDatePicker from "../TransactionDatePicker";
import EntryCombobox from "./EntryCombobox";


export type IncomingEntry = {
    id: string;
    lot_number: string;
    serial_number: string;
    expiry_date: string;
    quantity: string;
};

type Props = {
    productId: number;
    isSerial: boolean;
    entries: IncomingEntry[];
    errors: Record<string, string | undefined>;
    onAdd: () => void;
    onRemove: (index: number) => void;
    onEntryChange: (index: number, values: Partial<Omit<IncomingEntry, "id">>) => void;
};

export default function IncomingTrackingEntries({
    productId,
    isSerial,
    entries,
    errors,
    onAdd,
    onRemove,
    onEntryChange,
}: Props) {
    const label = isSerial ? "Serial" : "Lot";
    const ENTRY_SEARCH_URL = "/api/products/" + productId + "/entries";

    return (
        <FieldSet className="rounded-lg border bg-muted/40 p-4">
            {/* Section Form Header */}
            <div className="flex items-start justify-between gap-3">
                <div>
                    <FieldTitle>{label} Information</FieldTitle>
                    <FieldDescription>
                        {isSerial
                            ? "Enter each received serial. Each serial receives one unit."
                            : "Select an existing lot or create a new one to complete transaction."}
                    </FieldDescription>
                </div>
                <Button type="button" variant="outline" size="sm" disabled={entries.length >= 100} onClick={onAdd}>
                    <Plus className="size-4" /> Add {label}
                </Button>
            </div>

            {/* Lot/Serial Fields */}
            <FieldGroup className="gap-3">
                {entries.map((entry, index) => {
                    const rowId = "incoming-entry-" + entry.id;
                    const errorKey = "entries." + index;

                    return (
                        <div
                            key={entry.id}
                            className="grid gap-3 rounded-md border bg-background p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_auto] sm:items-end"
                        >
                            {isSerial && (
                                <Field>
                                    <FieldLabel htmlFor={rowId + "-serial"}>Serial Number</FieldLabel>
                                    <EntryCombobox
                                        id={rowId + "-serial"}
                                        searchUrl={ENTRY_SEARCH_URL}
                                        type="serial"
                                        value={entry.serial_number}
                                        onChange={(number) => onEntryChange(index, { serial_number: number })}
                                    />
                                    <FieldError>{errors[errorKey + ".serial_number"]}</FieldError>
                                </Field>
                            )}

                            <Field>
                                <FieldLabel htmlFor={rowId + "-lot"}>
                                    {isSerial ? "Lot Number (optional)" : "Lot Number"}
                                </FieldLabel>
                                <EntryCombobox
                                    id={rowId + "-lot"}
                                    searchUrl={ENTRY_SEARCH_URL}
                                    type="lot"
                                    value={entry.lot_number}
                                    onChange={(number, expiry) => onEntryChange(index, {
                                        lot_number: number,
                                        expiry_date: isSerial ? "" : expiry ?? "",
                                    })}
                                />
                                <FieldError>{errors[errorKey + ".lot_number"]}</FieldError>
                            </Field>

                            {!isSerial && (
                                <Field>
                                    <FieldLabel htmlFor={rowId + "-expiry"}>Expiration Date</FieldLabel>
                                    <TransactionDatePicker
                                        id={rowId + "-expiry"}
                                        value={entry.expiry_date}
                                        pastYears={1}
                                        invalid={Boolean(errors[errorKey + ".expiry_date"])}
                                        onChange={(date) => onEntryChange(index, { expiry_date: date })}
                                    />
                                    <FieldError>{errors[errorKey + ".expiry_date"]}</FieldError>
                                </Field>
                            )}

                            <Field className="self-start">
                                <FieldLabel htmlFor={rowId + "-quantity"}>Quantity</FieldLabel>
                                <Input
                                    id={rowId + "-quantity"}
                                    type="number"
                                    min={1}
                                    step={1}
                                    value={isSerial ? 1 : entry.quantity}
                                    readOnly={isSerial}
                                    placeholder="Qty"
                                    aria-invalid={Boolean(errors[errorKey + ".quantity"])}
                                    onChange={(event) => onEntryChange(index, { quantity: event.target.value })}
                                />
                                <FieldError>{errors[errorKey + ".quantity"]}</FieldError>
                            </Field>

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={"Remove " + label.toLowerCase() + " entry " + (index + 1)}
                                onClick={() => onRemove(index)}
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </div>
                    );
                })}
            </FieldGroup>
        </FieldSet>
    );
}