import Master from "@/Layout/Master";
import {
    Category,
    LaravelPaginator,
    Product,
    SharedProps,
    TrackingType,
    Unit,
} from "@/types";
import { Input } from "@/components/ui/input";
import { Head, useForm, usePage } from "@inertiajs/react";
import { ReactNode, useCallback, useState } from "react";
import {
    Field,
    FieldContent,
    FieldDescription,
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
import { Plus, Trash2 } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";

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

type LotDefault = {
    id: number;
    lot_number: string;
    expiration_date: string;
};
type TrackingMode = "lot" | "serial";

type SerialDefault = {
    id: number;
    serial_number: string;
};

export default function Products({}: Props) {
    const [trackingMode, setTrackingMode] = useState<TrackingMode>("lot");

    const [lotDefaults, setLotDefaults] = useState<LotDefault[]>([
        { id: 1, lot_number: "", expiration_date: "" },
    ]);

    const [serialDefaults, setSerialDefaults] = useState<SerialDefault[]>([
        { id: 1, serial_number: "" },
    ]);
    const [nextTrackingId, setNextTrackingId] = useState(2);
    const operation = useForm<{
        operation?: string;
    }>({});

    return (
        <>
            <Head title="Products" />

            <div className="mx-auto w-full max-w-3xl space-y-6">
                {/* Header */}
                <header>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Product Management
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Manage product identity, classification, and tracking
                        requirements.
                    </p>
                </header>

                {/* Form Layout */}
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
                                        placeholder="Enter product code"
                                        autoComplete="off"
                                        className="bg-white"
                                    />
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="description">
                                        Product Description
                                    </FieldLabel>

                                    <Input
                                        id="description"
                                        placeholder="Enter product description"
                                        autoComplete="off"
                                        className="bg-white"
                                    />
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

                                    <Select>
                                        <SelectTrigger
                                            id="category"
                                            className="bg-white"
                                        >
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            <SelectItem value="medical">
                                                Medical Supplies
                                            </SelectItem>
                                            <SelectItem value="equipment">
                                                Equipment
                                            </SelectItem>
                                            <SelectItem value="consumables">
                                                Consumables
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="unit">Unit</FieldLabel>

                                    <Select>
                                        <SelectTrigger
                                            id="unit"
                                            className="bg-white"
                                        >
                                            <SelectValue placeholder="Select unit" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            <SelectItem value="piece">
                                                Piece
                                            </SelectItem>
                                            <SelectItem value="box">
                                                Box
                                            </SelectItem>
                                            <SelectItem value="pack">
                                                Pack
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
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
                                    value={trackingMode}
                                    onValueChange={(value) =>
                                        setTrackingMode(value as TrackingMode)
                                    }
                                    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                                >
                                    {/* Lot Number option */}
                                    <FieldLabel htmlFor="tracking-lot">
                                        <Field orientation="horizontal">
                                            <FieldContent>
                                                <FieldTitle>
                                                    Lot Number
                                                </FieldTitle>
                                                <FieldDescription>
                                                    Track products using lot
                                                    numbers and expiration
                                                    dates.
                                                </FieldDescription>
                                            </FieldContent>
                                            <RadioGroupItem
                                                value="lot"
                                                id="tracking-lot"
                                            />
                                        </Field>
                                    </FieldLabel>

                                    {/* Serial Number option */}
                                    <FieldLabel htmlFor="tracking-serial">
                                        <Field orientation="horizontal">
                                            <FieldContent>
                                                <FieldTitle>
                                                    Serial Number
                                                </FieldTitle>
                                                <FieldDescription>
                                                    Track products using unique
                                                    serial numbers.
                                                </FieldDescription>
                                            </FieldContent>
                                            <RadioGroupItem
                                                value="serial"
                                                id="tracking-serial"
                                            />
                                        </Field>
                                    </FieldLabel>
                                </RadioGroup>

                                {/* LOT DEFAULTS */}
                                {trackingMode === "lot" && (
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
                                {trackingMode === "serial" && (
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

                {/* Form Actions */}
                <div className="flex justify-end gap-2 border-t pt-4">
                    <Button variant="outline" type="button">
                        Cancel
                    </Button>

                    <Button type="submit">Create Product</Button>
                </div>
            </div>
        </>
    );
}

Products.layout = (page: ReactNode) => <Master>{page}</Master>;
