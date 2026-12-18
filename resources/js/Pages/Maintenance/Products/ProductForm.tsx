import Master from "@/Layout/Master";
import {
    Category,
    Product,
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
    requires_expiry: boolean | null;
    operation?: string;
};

// temporary types
type LotDefault = {
    id: number;
    lot_number: string;
    expiration_date: string;
};

type SerialDefault = {
    id: number;
    serial_number: string;
};

export default function Products({
    product,
    categories,
    units,
    trackingTypes,
}: Props) {
    const [lotDefaults, setLotDefaults] = useState<LotDefault[]>([
        { id: 1, lot_number: "", expiration_date: "" },
    ]);

    const [serialDefaults, setSerialDefaults] = useState<SerialDefault[]>([
        { id: 1, serial_number: "" },
    ]);
    const [nextTrackingId, setNextTrackingId] = useState(2);
    
    // Shared Forms
    const isEditing = product !== null;

    const form = useForm<FormData>({
        code: product?.code ?? "",
        description: product?.description ?? "",
        category_id: product?.category?.id?.toString() ?? "",
        unit_id: product?.unit?.id?.toString() ?? "",
        tracking_type_id: product?.tracking_type?.id?.toString() ?? "1",
        requires_expiry: product?.requires_expiry ?? null,
    });

    const trackingMode = trackingTypes.find(
        (tracking) => String(tracking.id) === form.data.tracking_type_id,
    );

    // Create/Edit Submissions
    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        form.transform((data) => {
            const payload: Partial<FormData> = { ...data };

            if (product) {
                if (data.category_id === String(product.category?.id)) {
                    delete payload.category_id;
                }

                if (data.unit_id === String(product.unit?.id)) {
                    delete payload.unit_id;
                }
            }

            return payload;
        })

        form.submit(
            product ? "patch" : "post",
            product ? `/products/${product.id}` : "/products",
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
                    <div className="grid grid-cols-1 items-start gap-6 ">
                        {/* LEFT COLUMN - Product Details */}
                        <div className="space-y-4">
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

                                        <Select
                                            name="category_id"
                                            items={categoryOptions}
                                            value={form.data.category_id || null}
                                            onValueChange={(value) =>
                                                form.setData("category_id", value ?? "")
                                            }
                                            required
                                        >
                                            <SelectTrigger
                                                id="category"
                                                className="bg-white"
                                            >
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>

                                            <SelectContent>
                                                {categoryOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <FieldError>{form.errors.category_id}</FieldError>
                                    </Field>

                                    <Field>
                                        <FieldLabel htmlFor="unit">Unit</FieldLabel>

                                        <Select
                                            name="unit_id"
                                            items={unitOptions}
                                            value={form.data.unit_id || null}
                                            onValueChange={(value) => (
                                                form.setData('unit_id', value ?? "")
                                            )}
                                            required
                                        >
                                            <SelectTrigger
                                                id="unit"
                                                className="bg-white"
                                            >
                                                <SelectValue placeholder="Select unit" />
                                            </SelectTrigger>

                                            <SelectContent>
                                                {unitOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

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
                                        onValueChange={(value) =>
                                            form.setData("tracking_type_id", value)
                                        }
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
                                        <Field orientation="horizontal" className="px-3 py-2 items-center border rounded-sm">
                                            <FieldContent>
                                                <FieldLabel htmlFor="requires-expiry">
                                                    Requires Expiration Date
                                                </FieldLabel>
                                            </FieldContent>

                                            <Switch
                                                id="requires-expiry"
                                                checked={form.data.requires_expiry ?? false}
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
                                                    onClick={() => {
                                                        setLotDefaults((prev) => [
                                                            ...prev,
                                                            {
                                                                id: nextTrackingId,
                                                                lot_number: "",
                                                                expiration_date: "",
                                                            },
                                                        ]);
                                                        setNextTrackingId(
                                                            (prev) => prev + 1,
                                                        );
                                                    }}
                                                >
                                                    <Plus className="size-3.5" />
                                                    Add Lot
                                                </Button>
                                            </div>

                                            <div className="space-y-2">
                                                {lotDefaults.map((lot, index) => (
                                                    <div
                                                        key={lot.id}
                                                        className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)_auto] items-end gap-2 rounded-md border bg-white p-2"
                                                    >
                                                        <Field className="gap-1">
                                                            <FieldLabel
                                                                htmlFor={`lot-${lot.id}`}
                                                                className="text-xs"
                                                            >
                                                                Lot Number
                                                            </FieldLabel>
                                                            <Input
                                                                id={`lot-${lot.id}`}
                                                                value={
                                                                    lot.lot_number
                                                                }
                                                                placeholder="Enter lot number"
                                                                autoComplete="off"
                                                                className="h-9"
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
                                                        </Field>

                                                        <Field className="gap-1">
                                                            <FieldLabel className="text-xs">
                                                                Expiration Date
                                                            </FieldLabel>

                                                            <Popover>
                                                                <PopoverTrigger
                                                                    render={
                                                                        <Button
                                                                            type="button"
                                                                            variant="outline"
                                                                            className="h-9 w-full justify-between bg-white px-3 font-normal"
                                                                        >
                                                                            {lot.expiration_date
                                                                                ? format(
                                                                                    new Date(
                                                                                        `${lot.expiration_date}T00:00:00`,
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
                                                                        selected={
                                                                            lot.expiration_date
                                                                                ? new Date(
                                                                                    `${lot.expiration_date}T00:00:00`,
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
                                                                                                    expiration_date:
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
                                                        </Field>

                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-9 text-muted-foreground hover:text-destructive"
                                                            disabled={
                                                                lotDefaults.length ===
                                                                1
                                                            }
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
                                                ))}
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
                                                    onClick={() => {
                                                        setSerialDefaults(
                                                            (prev) => [
                                                                ...prev,
                                                                {
                                                                    id: nextTrackingId,
                                                                    serial_number:
                                                                        "",
                                                                },
                                                            ],
                                                        );
                                                        setNextTrackingId(
                                                            (prev) => prev + 1,
                                                        );
                                                    }}
                                                >
                                                    <Plus className="size-3.5" />
                                                    Add Serial
                                                </Button>
                                            </div>

                                            <div className="space-y-2">
                                                {serialDefaults.map((serial) => (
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
                                                                value={
                                                                    serial.serial_number
                                                                }
                                                                placeholder="Enter serial number"
                                                                autoComplete="off"
                                                                className="h-9"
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
                                                        </Field>

                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-9 text-muted-foreground hover:text-destructive"
                                                            disabled={
                                                                serialDefaults.length ===
                                                                1
                                                            }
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
                                                ))}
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
                    <Link href="/products">
                        <Button variant="outline" className="h-10">
                            Cancel
                        </Button>
                    </Link>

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
