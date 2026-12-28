import Master from "@/Layout/Master";
import {
    Category,
    Lot,
    Product,
    Serial,
    TrackingType,
    Unit,
} from "@/types";
import { Input } from "@/components/ui/input";
import { Head, useForm, Form, Link } from "@inertiajs/react";
import { ReactNode, useState } from "react";
import {
    Field,
    FieldContent,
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import type { SubmitEvent } from "react";
import { CalendarDays } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

type Props = {
    product: Product | null;
    categories: Category[];
    units: Unit[];
    trackingTypes: TrackingType[];
};

type FormData = {
    code: string;
    description: string;
    category_id: string;
    unit_id: string;
    tracking_type_id: string;
    requires_expiry: boolean;
    operation?: string;
};

type LotDefault = Omit<Lot, "product_id">;
type SerialDefault = Omit<Serial, "product_id">;

export default function Products({
    product,
    categories,
    units,
    trackingTypes,
}: Props) {
    // Shared Forms
    const isEditing = product !== null;

    const form = useForm<FormData>({
        code: product?.code ?? "",
        description: product?.description ?? "",
        category_id: product?.category?.id?.toString() ?? "",
        unit_id: product?.unit?.id?.toString() ?? "",
        tracking_type_id: product?.tracking_type?.id?.toString() ?? "1",
        requires_expiry: product?.tracking_type?.code === "LOT" && Boolean(product.requires_expiry),
    });

    const trackingMode = trackingTypes.find(
        (tracking) => String(tracking.id) === form.data.tracking_type_id,
    );


    // Batch Lots/Serials States
    const [lotDefaults, setLotDefaults] = useState<LotDefault[]>(
        () => product?.lots?.map(({ product_id, ...lot }) => lot) ?? [],
    );
    const [serialDefaults, setSerialDefaults] = useState<SerialDefault[]>(
        () => product?.serials?.map(({ product_id, ...serial }) => serial) ?? [],
    );

    const [nextTrackingId, setNextTrackingId] = useState(-1);
    const [submittedRows, setSubmittedRows] = useState<{
        lots: number[];
        serials: number[];
    }>({ lots: [], serials: [] });
    const errors = form.errors as Record<string, string | undefined>;


    // Create/Edit Submissions
    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (form.processing) return;

        setSubmittedRows({
            lots: lotDefaults.filter((lot) => lot.id < 0).map((lot) => lot.id),
            serials: serialDefaults.filter((serial) => serial.id < 0).map((serial) => serial.id),
        });

        form.transform(({category_id, unit_id, ...data}) => ({
            ...data,
            requires_expiry: trackingMode?.code === "LOT" && data.requires_expiry,

            ...(!product || category_id !== String(product.category?.id)
                ? { category_id }
                : {}),

            ...(!product || unit_id !== String(product.unit?.id)
                ? { unit_id }
                : {}),

            lots:
                trackingMode?.code === "LOT" ||
                trackingMode?.code === "SERIAL"
                    ? lotDefaults
                        .filter((lot) => lot.id < 0)
                        .map(({ id, ...lot }) => ({
                            ...lot,
                            expiry_date: trackingMode?.code === "LOT" ? lot.expiry_date : null,
                        }))
                    : [],

            serials:
                trackingMode?.code === "SERIAL"
                    ? serialDefaults
                        .filter((serial) => serial.id < 0)
                        .map(({ id, ...serial }) => serial)
                    : [],
        }));

        form.submit(
            product ? "patch" : "post",
            product ? `/products/${product.id}` : "/products",
            {
                preserveScroll: true,
                onError: () => toast.error("Product was not saved. Review the highlighted fields."),
            },
        );
    }


    // Dropdown Data's
    const categoryOptions = categories.map((category) => ({
        value: String(category.id),
        label: category.name,
    }));
    const unitOptions = units.map((unit) => ({
        value: String(unit.id),
        label: unit.name,
    }));
    const trackingOptions = trackingTypes.map((tracking) => ({
        value: String(tracking.id),
        label: tracking.name,
    }));

    return (
        <>
            <Head title="Products" />

            <div className="mx-auto w-full max-w-3xl space-y-6">
                {/* Header */}
                <header>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {isEditing ? "Edit Product" : "Create Product"}
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {isEditing
                            ? "Update product details, classification, and tracking settings."
                            : "Set up product details, classification, and tracking settings."}
                    </p>
                </header>

                {/* Form Layout */}
                <form
                    id="product-form"
                    onSubmit={submit}
                >
                    {form.hasErrors && (
                        <div role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                            <p className="font-medium">Product was not saved. Please review the following:</p>
                            <ul className="mt-2 list-disc space-y-1 pl-5">
                                {Object.entries(form.errors).map(([field, message]) => (
                                    <li key={field}>{message}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    <div className="grid grid-cols-1 items-start gap-6">
                        {/* LEFT COLUMN - Product Details */}
                        <div className="space-y-6">
                            {/* Product Information */}
                            <FieldSet className="rounded-lg border bg-muted/40 p-4">
                                <FieldTitle>Product Information</FieldTitle>

                                <FieldDescription className="-mt-3!">
                                    Enter the basic identification details of the
                                    product.
                                </FieldDescription>

                                <FieldGroup>
                                    <Field>
                                        <FieldLabel htmlFor="code">
                                            Product Code
                                        </FieldLabel>

                                        <Input
                                            id="code"
                                            name="code"
                                            value={form.data.code}
                                            onChange={(e) => form.setData("code", e.target.value)}
                                            placeholder="Enter product code"
                                            className="bg-white"
                                            maxLength={60}
                                            required
                                            aria-invalid={Boolean(form.errors.code)}
                                        />

                                        <FieldError>{form.errors.code}</FieldError>
                                    </Field>

                                    <Field>
                                        <FieldLabel htmlFor="description">
                                            Product Description
                                        </FieldLabel>

                                        <Input
                                            id="description"
                                            name="description"
                                            value={form.data.description}
                                            onChange={(e) => form.setData("description", e.target.value)}
                                            placeholder="Enter product description"
                                            className="bg-white"
                                            maxLength={180}
                                            required
                                            aria-invalid={Boolean(form.errors.description)}
                                        />

                                        <FieldError>{form.errors.description}</FieldError>
                                    </Field>
                                </FieldGroup>
                            </FieldSet>

                            {/* Product Classification */}
                            <FieldSet className="rounded-lg border bg-muted/40 p-4">
                                <FieldTitle>Product Classification</FieldTitle>

                                <FieldDescription className="-mt-3!">
                                    Assign a category and unit of measurement to the
                                    product.
                                </FieldDescription>

                                <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <Field>
                                        <FieldLabel htmlFor="category">
                                            Category
                                        </FieldLabel>

                                        <Combobox
                                            name="category_id"
                                            items={categoryOptions}
                                            value={categoryOptions.find((option) => option.value === form.data.category_id) ?? null}
                                            onValueChange={(option) =>
                                                form.setData("category_id", option?.value ?? "")
                                            }
                                            itemToStringValue={(option) => option.label}
                                            disabled={form.processing}
                                            required
                                        >
                                            <ComboboxInput
                                                id="category"
                                                placeholder="Select category"
                                                className="w-full bg-white"
                                                disabled={form.processing}
                                                aria-invalid={Boolean(form.errors.category_id)}
                                            />

                                            <ComboboxContent>
                                                <ComboboxEmpty>No categories found.</ComboboxEmpty>
                                                <ComboboxList>
                                                    {(option) => (
                                                        <ComboboxItem key={option.value} value={option}>
                                                            {option.label}
                                                        </ComboboxItem>
                                                    )}
                                                </ComboboxList>
                                            </ComboboxContent>
                                        </Combobox>

                                        <FieldError>{form.errors.category_id}</FieldError>
                                    </Field>

                                    <Field>
                                        <FieldLabel htmlFor="unit">Unit</FieldLabel>

                                        <Combobox
                                            name="unit_id"
                                            items={unitOptions}
                                            value={unitOptions.find((option) => option.value === form.data.unit_id) ?? null}
                                            onValueChange={(option) =>
                                                form.setData("unit_id", option?.value ?? "")
                                            }
                                            itemToStringValue={(option) => option.label}
                                            disabled={form.processing}
                                            required
                                        >
                                            <ComboboxInput
                                                id="unit"
                                                placeholder="Select unit"
                                                className="w-full bg-white"
                                                disabled={form.processing}
                                                aria-invalid={Boolean(form.errors.unit_id)}
                                            />

                                            <ComboboxContent>
                                                <ComboboxEmpty>No units found.</ComboboxEmpty>
                                                <ComboboxList>
                                                    {(option) => (
                                                        <ComboboxItem key={option.value} value={option}>
                                                            {option.label}
                                                        </ComboboxItem>
                                                    )}
                                                </ComboboxList>
                                            </ComboboxContent>
                                        </Combobox>

                                        <FieldError>{form.errors.unit_id}</FieldError>
                                    </Field>
                                </FieldGroup>
                            </FieldSet>
                        </div>

                        {/* RIGHT COLUMN - Tracking Defaults */}
                        <div>
                            <FieldSet className="rounded-lg border bg-muted/40 p-4">
                                <div className="flex items-center justify-between">
                                    <FieldTitle>Tracking Defaults</FieldTitle>
                                    <span className="text-xs text-muted-foreground">
                                        Optional
                                    </span>
                                </div>

                                <FieldDescription className="-mt-3!">
                                    Add initial lot or serial identifiers.
                                </FieldDescription>

                                <FieldGroup className="gap-3">
                                    {/* Tracking Mode */}
                                    <RadioGroup
                                        value={form.data.tracking_type_id}
                                        onValueChange={(value) => {
                                            form.setData("tracking_type_id", value);
                                            if (trackingTypes.find((tracking) => String(tracking.id) === value)?.code !== "LOT") {
                                                form.setData("requires_expiry", false);
                                            }
                                        }}
                                        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                                    >
                                        {trackingTypes.map((tracking) => (
                                            <FieldLabel
                                                key={tracking.id}
                                                htmlFor={`tracking-${tracking.id}`}
                                            >
                                                <Field orientation="horizontal">
                                                    <FieldContent>
                                                        <FieldTitle>
                                                            {tracking.name}
                                                        </FieldTitle>
                                                        <FieldDescription>
                                                            {tracking.code === "LOT"
                                                                ? "Track inventory by lot numbers."
                                                                : "Track inventory by serial numbers."}
                                                        </FieldDescription>
                                                    </FieldContent>

                                                    <RadioGroupItem
                                                        id={`tracking-${tracking.id}`}
                                                        value={`${tracking.id}`}
                                                    />
                                                </Field>
                                            </FieldLabel>
                                        ))}

                                        <FieldError>{form.errors.tracking_type_id}</FieldError>
                                    </RadioGroup>

                                    {/* Expiration Requirement */}
                                    {trackingMode?.code === "LOT" && (
                                        <Field orientation="horizontal" className="items-center rounded-lg border bg-muted/30 p-4">
                                            <FieldContent>
                                                <FieldLabel htmlFor="requires-expiry">
                                                    Require lot expiration dates
                                                </FieldLabel>
                                                <FieldDescription id="lot-expiry-description">
                                                    {form.data.requires_expiry
                                                        ? "An expiration date is required for every new lot."
                                                        : "Expiration dates are optional for new lots."}
                                                </FieldDescription>
                                                <FieldError>{form.errors.requires_expiry}</FieldError>
                                            </FieldContent>

                                            <Switch
                                                id="requires-expiry"
                                                checked={form.data.requires_expiry}
                                                aria-describedby="lot-expiry-description"
                                                onCheckedChange={(checked) =>
                                                    form.setData("requires_expiry", checked)
                                                }
                                            />
                                        </Field>
                                    )}

                                    {/* LOT DEFAULTS */}
                                    {trackingMode?.code === "LOT" && (
                                        <div className="space-y-2 border-t pt-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        Lot Information
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Lot number and expiration
                                                        date.
                                                    </p>
                                                </div>

                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={form.processing}
                                                    onClick={() => {
                                                        setLotDefaults((prev) => [
                                                            ...prev,
                                                            {
                                                                id: nextTrackingId,
                                                                lot_number: "",
                                                                expiry_date: null,
                                                            },
                                                        ]);

                                                        setNextTrackingId((prev) => prev - 1);
                                                    }}  
                                                >
                                                    <Plus className="size-3.5" />
                                                    Add Lot
                                                </Button>
                                            </div>

                                            <FieldError>{errors.lots}</FieldError>
                                            <div className="space-y-2">
                                                {lotDefaults.map((lot, index) => {
                                                    const errorIndex = submittedRows.lots.indexOf(lot.id);

                                                    return (
                                                    <div
                                                        key={lot.id}
                                                        className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)_auto] items-end gap-2 rounded-md border bg-white p-2"
                                                    >
                                                        <Field className="gap-1 self-start">
                                                            <FieldLabel
                                                                htmlFor={`lot-${lot.id}`}
                                                                className="text-xs"
                                                            >
                                                                Lot Number
                                                            </FieldLabel>
                                                            <Input
                                                                id={`lot-${lot.id}`}
                                                                aria-invalid={Boolean(errors[`lots.${errorIndex}.lot_number`])}
                                                                aria-describedby={errors[`lots.${errorIndex}.lot_number`] ? `lot-${lot.id}-error` : undefined}
                                                                value={
                                                                    lot.lot_number
                                                                }
                                                                placeholder="Enter lot number"
                                                                autoComplete="off"
                                                                className="h-9"
                                                                disabled={lot.id > 0 || form.processing}
                                                                onChange={(e) =>
                                                                    setLotDefaults(
                                                                        (prev) =>
                                                                            prev.map(
                                                                                (
                                                                                    item,
                                                                                ) =>
                                                                                    item.id ===
                                                                                    lot.id
                                                                                        ? {
                                                                                            ...item,
                                                                                            lot_number:
                                                                                                e
                                                                                                    .target
                                                                                                    .value,
                                                                                        }
                                                                                        : item,
                                                                            ),
                                                                    )
                                                                }
                                                            />
                                                            <FieldError id={`lot-${lot.id}-error`}>
                                                                {errors[`lots.${errorIndex}.lot_number`]}
                                                            </FieldError>
                                                            <FieldError>{errors[`lots.${errorIndex}`]}</FieldError>
                                                        </Field>

                                                        <Field className="gap-1 self-start">
                                                            <FieldLabel htmlFor={`lot-expiry-${lot.id}`} className="text-xs">
                                                                Expiration Date
                                                            </FieldLabel>

                                                            <Popover>
                                                                <PopoverTrigger
                                                                    render={
                                                                        <Button
                                                                            type="button"
                                                                            variant="outline"
                                                                            disabled={lot.id > 0 || form.processing}
                                                                            id={`lot-expiry-${lot.id}`}
                                                                            aria-invalid={Boolean(errors[`lots.${errorIndex}.expiry_date`])}
                                                                            aria-describedby={errors[`lots.${errorIndex}.expiry_date`] ? `lot-expiry-${lot.id}-error` : undefined}
                                                                            className="h-9 w-full justify-between bg-white px-3 font-normal"
                                                                        >
                                                                            {lot.expiry_date
                                                                                ? format(
                                                                                    new Date(
                                                                                        `${lot.expiry_date}T00:00:00`,
                                                                                    ),
                                                                                    "MMM dd, yyyy",
                                                                                )
                                                                                : "Select date"}

                                                                            <CalendarDays className="size-4 text-muted-foreground" />
                                                                        </Button>
                                                                    }
                                                                />

                                                                <PopoverContent
                                                                    className="w-auto p-0"
                                                                    align="start"
                                                                >
                                                                    <Calendar
                                                                        mode="single"
                                                                        startMonth={new Date(new Date().getFullYear() - 1, 0)}
                                                                        endMonth={new Date(new Date().getFullYear() + 20, 11)}
                                                                        selected={
                                                                            lot.expiry_date
                                                                                ? new Date(
                                                                                    `${lot.expiry_date}T00:00:00`,
                                                                                )
                                                                                : undefined
                                                                        }
                                                                        onSelect={(
                                                                            date,
                                                                        ) =>
                                                                            setLotDefaults(
                                                                                (
                                                                                    prev,
                                                                                ) =>
                                                                                    prev.map(
                                                                                        (
                                                                                            item,
                                                                                        ) =>
                                                                                            item.id ===
                                                                                            lot.id
                                                                                                ? {
                                                                                                    ...item,
                                                                                                    expiry_date:
                                                                                                        date
                                                                                                            ? format(
                                                                                                                    date,
                                                                                                                    "yyyy-MM-dd",
                                                                                                                )
                                                                                                            : "",
                                                                                                }
                                                                                                : item,
                                                                                    ),
                                                                            )
                                                                        }
                                                                        captionLayout="dropdown"
                                                                    />
                                                                </PopoverContent>
                                                            </Popover>
                                                            <FieldError id={`lot-expiry-${lot.id}-error`}>
                                                                {errors[`lots.${errorIndex}.expiry_date`]}
                                                            </FieldError>
                                                        </Field>

                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-9 text-muted-foreground hover:text-destructive"
                                                            disabled={lot.id > 0 || form.processing}
                                                            onClick={() =>
                                                                setLotDefaults(
                                                                    (prev) =>
                                                                        prev.filter(
                                                                            (
                                                                                item,
                                                                            ) =>
                                                                                item.id !==
                                                                                lot.id,
                                                                        ),
                                                                )
                                                            }
                                                            aria-label={`Remove lot entry ${index + 1}`}
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* SERIAL DEFAULTS */}
                                    {trackingMode?.code === "SERIAL" && (
                                        <div className="space-y-2 border-t pt-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        Serial Information
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Initial serial identifiers.
                                                    </p>
                                                </div>

                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={form.processing}
                                                    onClick={() => {
                                                        setSerialDefaults(
                                                            (prev) => [
                                                                ...prev,
                                                                {
                                                                    id: nextTrackingId,
                                                                    // lot_id: null,
                                                                    serial_number: "",
                                                                },
                                                            ],
                                                        );
                                                        setNextTrackingId(
                                                            (prev) => prev - 1,
                                                        );
                                                    }}
                                                >
                                                    <Plus className="size-3.5" />
                                                    Add Serial
                                                </Button>
                                            </div>

                                            <FieldError>{errors.serials}</FieldError>
                                            <div className="space-y-2">
                                                {serialDefaults.map((serial) => {
                                                    const errorIndex = submittedRows.serials.indexOf(serial.id);

                                                    return (
                                                    <div
                                                        key={serial.id}
                                                        className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 rounded-md border bg-white p-2"
                                                    >
                                                        <Field className="gap-1">
                                                            <FieldLabel
                                                                htmlFor={`serial-${serial.id}`}
                                                                className="text-xs"
                                                            >
                                                                Serial Number
                                                            </FieldLabel>
                                                            <Input
                                                                id={`serial-${serial.id}`}
                                                                aria-invalid={Boolean(errors[`serials.${errorIndex}.serial_number`])}
                                                                aria-describedby={errors[`serials.${errorIndex}.serial_number`] ? `serial-${serial.id}-error` : undefined}
                                                                value={
                                                                    serial.serial_number
                                                                }
                                                                placeholder="Enter serial number"
                                                                autoComplete="off"
                                                                className="h-9"
                                                                disabled={serial.id > 0 || form.processing}
                                                                onChange={(e) =>
                                                                    setSerialDefaults(
                                                                        (prev) =>
                                                                            prev.map(
                                                                                (
                                                                                    item,
                                                                                ) =>
                                                                                    item.id ===
                                                                                    serial.id
                                                                                        ? {
                                                                                            ...item,
                                                                                            serial_number:
                                                                                                e
                                                                                                    .target
                                                                                                    .value,
                                                                                        }
                                                                                        : item,
                                                                            ),
                                                                    )
                                                                }
                                                            />
                                                            <FieldError id={`serial-${serial.id}-error`}>
                                                                {errors[`serials.${errorIndex}.serial_number`]}
                                                            </FieldError>
                                                            <FieldError>{errors[`serials.${errorIndex}`]}</FieldError>
                                                        </Field>

                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-9 text-muted-foreground hover:text-destructive"
                                                            disabled={serial.id > 0 || form.processing}
                                                            onClick={() =>
                                                                setSerialDefaults(
                                                                    (prev) =>
                                                                        prev.filter(
                                                                            (
                                                                                item,
                                                                            ) =>
                                                                                item.id !==
                                                                                serial.id,
                                                                        ),
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </FieldGroup>
                            </FieldSet>
                        </div>
                    </div>
                </form>

                {/* Form Actions */}
                <div className="flex justify-end gap-2">
                    <Button
                        variant="outline"
                        className="h-10"
                        nativeButton={false}
                        render={<Link href="/products" />}
                    >
                        Cancel
                    </Button>

                    <Button 
                        form="product-form"
                        type="submit" 
                        className="h-10"
                        disabled={form.processing}
                    >
                        {form.processing && (
                            <LoaderCircle className="size-4 animate-spin" />
                        )}

                        {form.processing
                            ? "Processing..."
                            : isEditing
                                ? "Save Changes"
                                : "Create Product"}
                    </Button>
                </div>
            </div>
        </>
    );
}

Products.layout = (page: ReactNode) => <Master>{page}</Master>;
