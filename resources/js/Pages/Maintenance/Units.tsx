import Master from "@/Layout/Master";
import {
    Field,
    FieldDescription,
    FieldLabel,
    FieldGroup,
    FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import UnitTable from "@/components/maintenance/UnitTable";
import { Unit, LaravelPaginator, SharedProps } from "@/types";
import { useForm, usePage, Form } from "@inertiajs/react";
import { ReactNode, useCallback, useState } from "react";
import { ConfirmationModal } from "@/components/confirmation-modal";

type Props = {
    units: LaravelPaginator<Unit>;
};
type UnitAction = { unit: Unit; type: "deactivate" | "activate" };

export default function Units({ units }: Props) {
    const { flash } = usePage<SharedProps>().props;

    // Action (Delete/Restore Popups) logic
    const [action, setAction] = useState<UnitAction | null>(null);
    const operation = useForm<{ operation?: string }>({});
    
    function submitAction() {
        if (!action || operation.processing) return;
        operation.submit(
            action.type === "deactivate" ? "delete" : "patch",
            `/units/${action.unit.id}${action.type === "activate" ? "/restore" : ""}`,
            {
                preserveScroll: true,
                onSuccess: () => setAction(null),
            },
        );
    }

    const openAction = useCallback(
        (unit: Unit, type: UnitAction["type"]) => {
            operation.clearErrors();
            setAction({ unit, type });
        },
        [operation.clearErrors],
    );

    function closeAction() {
        if (operation.processing) return;
        setAction(null);
        operation.clearErrors();
    }

    // Form (Create/Update) Logic
    const [editUnit, setEditUnit] = useState<Unit | null>(null);

    return (
        <>
            <div className="max-w-3xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Unit
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Configure valid units (e.g., pcs, kg, box) used across
                        your inventory.
                    </p>
                </div>

                {flash?.success && (
                    <p
                        role="status"
                        className="rounded-lg border bg-background px-4 py-3 text-sm"
                    >
                        {flash.success}
                    </p>
                )}

                {/* Create/Update Form */}
                <Form
                    key={editUnit?.id ?? "create-category"}
                    action={
                        editUnit
                            ? `/units/${editUnit.id}`
                            : "/units"
                    }
                    method={editUnit ? "patch" : "post"}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setEditUnit(null)}
                    resetOnSuccess
                >
                    {({ processing, errors }) => (
                        <FieldGroup className="mt-6">
                            <Field className="p-4  bg-muted/40 border rounded-lg shadow">
                                <FieldLabel htmlFor="input-field-username">
                                    Unit Name
                                </FieldLabel>
                                <div className="flex gap-2">
                                    <Input
                                        id="input-field-username"
                                        name="name"
                                        type="text"
                                        defaultValue={editUnit?.name ?? ""}
                                        placeholder="Box, Bottle, Each (etc)..."
                                        className="h-9"
                                    />
                                        <Button
                                            type="submit"
                                            size="lg"
                                            className="w-26"
                                            disabled={processing}
                                        >
                                            {editUnit ? "Update" : "Create"}
                                        </Button>
                                    {editUnit && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="lg"
                                            disabled={processing}
                                            onClick={() => setEditUnit(null)}
                                        >
                                            Cancel
                                        </Button>
                                    )}
                                </div>

                                <FieldDescription>
                                    {editUnit
                                        ? `You are currently updating the "${editUnit.name}" unit.`
                                        : "Create a new product unit."}
                                </FieldDescription>
                            </Field>

                            {errors.name && (
                                <FieldError>{errors.name}</FieldError>
                            )}
                        </FieldGroup>
                    )}
                </Form>

                <UnitTable 
                    data={units} 
                    onAction={openAction}
                    onEdit={setEditUnit}
                />

                {/* User Popups */}
                <ConfirmationModal
                    open={action !== null}
                    title={
                        action?.type === "activate"
                            ? "Activate unit?"
                            : "Deactivate unit?"
                    }
                    description={
                        action?.type === "activate"
                            ? "Enables this unit for stockcard entries in the system."
                            : "Disables this unit for new stockcard entries while keeping existing history."
                    }
                    confirmLabel={
                        action?.type === "activate"
                            ? "Activate unit"
                            : "Deactivate unit"
                    }
                    confirmVariant={
                        action?.type === "deactivate"
                            ? "destructive"
                            : "default"
                    }
                    processing={operation.processing}
                    error={operation.errors.operation}
                    onClose={closeAction}
                    onConfirm={submitAction}
                >
                    {action && (
                        <div className="rounded-lg border p-4">
                            <p className="font-medium">
                                {action.unit.name}
                            </p>
                            <p className="mt-1 break-all text-sm text-muted-foreground">
                                {action.unit.code}
                            </p>
                        </div>
                    )}
                </ConfirmationModal>
            </div>
        </>
    );
}

Units.layout = (page: ReactNode) => <Master>{page}</Master>;