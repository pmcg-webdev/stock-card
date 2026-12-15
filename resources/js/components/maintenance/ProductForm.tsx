import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type {
    CategoryRow,
    ProductRow,
    TrackingTypeOption,
    UnitRow,
} from "@/types";
import { useForm } from "@inertiajs/react";
import { LoaderCircle } from "lucide-react";
import type { SubmitEvent } from "react";

type Props = {
    product: ProductRow | null;
    categories: CategoryRow[];
    units: UnitRow[];
    trackingTypes: TrackingTypeOption[];
    onClose: () => void;
};

type FormData = {
    code: string;
    description: string;
    category_id: string;
    unit_id: string;
    tracking_type_id: string;
    requires_expiry: boolean | null;
};

export default function ProductForm({
    product,
    categories,
    units,
    trackingTypes,
    onClose,
}: Props) {
    const form = useForm<FormData>({
        code: product?.code ?? "",
        description: product?.description ?? "",
        category_id: product ? String(product.category_id) : "",
        unit_id: product ? String(product.unit_id) : "",
        tracking_type_id: product ? String(product.tracking_type_id) : "",
        requires_expiry: product?.requires_expiry ?? null,
    });
    const categoryOptions = categories
        .filter((category) =>
            !category.deleted_at || category.id === product?.category_id,
        )
        .map((category) => ({
            value: String(category.id),
            label: `${category.name}${category.deleted_at ? " (Archived)" : ""}`,
            disabled: Boolean(category.deleted_at),
        }));
    const unitOptions = units
        .filter((unit) => !unit.deleted_at || unit.id === product?.unit_id)
        .map((unit) => ({
            value: String(unit.id),
            label: `${unit.name}${unit.deleted_at ? " (Archived)" : ""}`,
            disabled: Boolean(unit.deleted_at),
        }));
    const trackingOptions = trackingTypes.map((tracking) => ({
        value: String(tracking.id),
        label: tracking.name,
    }));
    const expiryOptions = [
        { value: "1", label: "Yes" },
        { value: "0", label: "No" },
    ];
    const missingOptions = !product && (!categoryOptions.length || !unitOptions.length);

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        form.transform((data) => {
            const payload: Partial<FormData> = { ...data };

            // Unchanged historical references are not new assignments.
            if (product && data.category_id === String(product.category_id)) {
                delete payload.category_id;
            }
            if (product && data.unit_id === String(product.unit_id)) {
                delete payload.unit_id;
            }

            return payload;
        });
        form.submit(
            product ? "patch" : "post",
            product ? `/products/${product.id}` : "/products",
            {
                preserveScroll: true,
                onSuccess: onClose,
            },
        );
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) onClose();
            }}
        >
            <DialogContent
                className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
                showCloseButton={!form.processing}
            >
                <DialogHeader className="border-b p-6 pr-12">
                    <DialogTitle className="text-xl">
                        {product ? "Edit product" : "Add product"}
                    </DialogTitle>
                    <DialogDescription>
                        {missingOptions
                            ? "Add an active category and unit before creating a product."
                            : "Define the product identity, classification, and tracking requirements."}
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={submit}
                    aria-busy={form.processing}
                    className="min-h-0 flex-1 overflow-y-auto"
                >
                    <fieldset
                        disabled={form.processing}
                        className="grid gap-6 p-6 sm:grid-cols-2"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="product-code">Product code</Label>
                            <Input
                                id="product-code"
                                name="code"
                                className="h-10"
                                autoFocus
                                maxLength={60}
                                required
                                value={form.data.code}
                                onChange={(event) =>
                                    form.setData("code", event.target.value)
                                }
                                aria-invalid={Boolean(form.errors.code)}
                                aria-describedby={
                                    form.errors.code ? "product-code-error" : undefined
                                }
                            />
                            {form.errors.code && (
                                <p
                                    id="product-code-error"
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {form.errors.code}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="product-description">Description</Label>
                            <Input
                                id="product-description"
                                name="description"
                                className="h-10"
                                maxLength={180}
                                required
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData("description", event.target.value)
                                }
                                aria-invalid={Boolean(form.errors.description)}
                                aria-describedby={
                                    form.errors.description
                                        ? "product-description-error"
                                        : undefined
                                }
                            />
                            {form.errors.description && (
                                <p
                                    id="product-description-error"
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {form.errors.description}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="product-category">Category</Label>
                            <Select
                                name="category_id"
                                required
                                items={categoryOptions}
                                disabled={form.processing || !categoryOptions.length}
                                value={form.data.category_id || null}
                                onValueChange={(value) =>
                                    form.setData("category_id", value ?? "")
                                }
                            >
                                <SelectTrigger
                                    id="product-category"
                                    className="w-full data-[size=default]:h-10"
                                    aria-invalid={Boolean(form.errors.category_id)}
                                    aria-describedby={
                                        form.errors.category_id
                                            ? "product-category-error"
                                            : undefined
                                    }
                                >
                                    <SelectValue
                                        placeholder={
                                            categoryOptions.length
                                                ? "Select a category"
                                                : "No active categories"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent alignItemWithTrigger={false}>
                                    {categoryOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                            disabled={option.disabled}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {form.errors.category_id && (
                                <p
                                    id="product-category-error"
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {form.errors.category_id}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="product-unit">Unit</Label>
                            <Select
                                name="unit_id"
                                required
                                items={unitOptions}
                                disabled={form.processing || !unitOptions.length}
                                value={form.data.unit_id || null}
                                onValueChange={(value) =>
                                    form.setData("unit_id", value ?? "")
                                }
                            >
                                <SelectTrigger
                                    id="product-unit"
                                    className="w-full data-[size=default]:h-10"
                                    aria-invalid={Boolean(form.errors.unit_id)}
                                    aria-describedby={
                                        form.errors.unit_id ? "product-unit-error" : undefined
                                    }
                                >
                                    <SelectValue
                                        placeholder={
                                            unitOptions.length ? "Select a unit" : "No active units"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent alignItemWithTrigger={false}>
                                    {unitOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                            disabled={option.disabled}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {form.errors.unit_id && (
                                <p
                                    id="product-unit-error"
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {form.errors.unit_id}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="product-tracking">Tracking type</Label>
                            <Select
                                name="tracking_type_id"
                                required
                                items={trackingOptions}
                                disabled={form.processing}
                                value={form.data.tracking_type_id || null}
                                onValueChange={(value) =>
                                    form.setData("tracking_type_id", value ?? "")
                                }
                            >
                                <SelectTrigger
                                    id="product-tracking"
                                    className="w-full data-[size=default]:h-10"
                                    aria-invalid={Boolean(form.errors.tracking_type_id)}
                                    aria-describedby={
                                        form.errors.tracking_type_id
                                            ? "product-tracking-error"
                                            : undefined
                                    }
                                >
                                    <SelectValue placeholder="Select a tracking type" />
                                </SelectTrigger>
                                <SelectContent alignItemWithTrigger={false}>
                                    {trackingOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {form.errors.tracking_type_id && (
                                <p
                                    id="product-tracking-error"
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {form.errors.tracking_type_id}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="product-expiry">Expiry required</Label>
                            <Select
                                name="requires_expiry"
                                required
                                items={expiryOptions}
                                disabled={form.processing}
                                value={
                                    form.data.requires_expiry === null
                                        ? null
                                        : form.data.requires_expiry ? "1" : "0"
                                }
                                onValueChange={(value) =>
                                    form.setData(
                                        "requires_expiry",
                                        value === "1" ? true : value === "0" ? false : null,
                                    )
                                }
                            >
                                <SelectTrigger
                                    id="product-expiry"
                                    className="w-full data-[size=default]:h-10"
                                    aria-invalid={Boolean(form.errors.requires_expiry)}
                                    aria-describedby={
                                        form.errors.requires_expiry
                                            ? "product-expiry-error"
                                            : undefined
                                    }
                                >
                                    <SelectValue placeholder="Select an expiry requirement" />
                                </SelectTrigger>
                                <SelectContent alignItemWithTrigger={false}>
                                    {expiryOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {form.errors.requires_expiry && (
                                <p
                                    id="product-expiry-error"
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {form.errors.requires_expiry}
                                </p>
                            )}
                        </div>
                        <div className="flex justify-end gap-3 border-t pt-6 sm:col-span-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="h-10"
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="h-10"
                                disabled={form.processing || missingOptions}
                            >
                                {form.processing && (
                                    <LoaderCircle
                                        aria-hidden="true"
                                        className="size-4 motion-safe:animate-spin"
                                    />
                                )}
                                {form.processing
                                    ? "Saving…"
                                    : product
                                      ? "Save changes"
                                      : "Create product"}
                            </Button>
                        </div>
                    </fieldset>
                </form>
            </DialogContent>
        </Dialog>
    );
}
