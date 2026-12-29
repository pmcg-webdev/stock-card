import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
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
import TransactionDatePicker from "../TransactionDatePicker";

type Details = {
    transaction_at: string;
    reference: string;
    remarks: string;
};

type Props = {
    data: Details;
    errors: Partial<Details>;
    onChange: (field: keyof Details, value: string) => void;
};


export default function IncomingTransactionDetails({
    data,
    errors,
    onChange,
}: Props) {
    return (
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
            
            {/* Proper Detail Fields */}
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field>
                    <FieldLabel htmlFor="incoming-date">
                        Date of Transaction
                    </FieldLabel>
                    <TransactionDatePicker
                        id="incoming-date"
                        value={data.transaction_at}
                        pastYears={10}
                        invalid={Boolean(errors.transaction_at)}
                        onChange={(date) => onChange("transaction_at", date)}
                    />
                    <FieldError>{errors.transaction_at}</FieldError>
                </Field>

                <Field>
                    <FieldLabel htmlFor="incoming-posted-date">
                        Date of Posting
                    </FieldLabel>
                    <Input
                        id="incoming-posted-date"
                        type="date"
                        value={format(new Date(), "yyyy-MM-dd")}
                        readOnly
                        className="bg-muted"
                    />
                </Field>

                <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="incoming-reference">
                        Reference In
                    </FieldLabel>
                    <Input
                        id="incoming-reference"
                        value={data.reference}
                        maxLength={255}
                        onChange={(event) =>
                            onChange("reference", event.target.value)
                        }
                        placeholder="Delivery receipt, invoice, or reference number"
                    />
                    <FieldError>{errors.reference}</FieldError>
                </Field>

                <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="incoming-remarks">Remarks</FieldLabel>
                    <Textarea
                        id="incoming-remarks"
                        value={data.remarks}
                        onChange={(event) =>
                            onChange("remarks", event.target.value)
                        }
                        placeholder="Additional information about this receipt"
                        className="min-h-25"
                        rows={3}
                    />
                    <FieldError>{errors.remarks}</FieldError>
                </Field>
            </FieldGroup>
        </FieldSet>
    );
}