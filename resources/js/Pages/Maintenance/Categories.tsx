import Master from "@/Layout/Master";
import { Boxes } from "lucide-react";
import {
    Field,
    FieldDescription,
    FieldLabel,
    FieldGroup,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Category, LaravelPaginator } from "@/types";
import CategoryTable from "@/components/maintenance/CategoryTable";
import { ReactNode, useCallback, useState } from "react";
import { useForm } from "@inertiajs/react";
import { ConfirmationModal } from "@/components/confirmation-modal";

type CategoryProps = {
    categories: LaravelPaginator<Category>;
};
type CategoryAction = { category: Category; type: "deactivate" | "activate" };


export default function Categories({ categories }: CategoryProps) {

    // Action (Delete/Restore Popups) logic
    const [action, setAction] = useState<CategoryAction | null>(null);
    const operation = useForm<{ operation?: string }>({});
    
    function submitAction() {
        if (!action || operation.processing) return;
        operation.submit(
            action.type === "deactivate" ? "delete" : "patch",
            `/categories/${action.category.id}${action.type === "activate" ? "/restore" : ""}`,
            {
                preserveScroll: true,
                onSuccess: () => setAction(null),
            },
        );
    }

    const openAction = useCallback(
        (category: Category, type: CategoryAction["type"]) => {
            operation.clearErrors();
            setAction({ category, type });
        },
        [operation.clearErrors],
    );

    function closeAction() {
        if (operation.processing) return;
        setAction(null);
        operation.clearErrors();
    }

    return (
        <>
            <div className="max-w-3xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Category
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage product categories and classifications.
                    </p>
                </div>

                {/* Create/Update Form */}
                <FieldGroup className="mt-6">
                    <Field className="p-4  bg-muted/40 border rounded-lg shadow">
                        <FieldLabel htmlFor="input-field-username">
                            Category Name
                        </FieldLabel>
                        <div className="flex gap-2">
                            <Input
                                id="input-field-username"
                                type="text"
                                placeholder="Box, Bottle, Each (etc)..."
                                className="h-9"
                            />
                            <Button size="lg" className="w-26 ">
                                Create
                            </Button>
                        </div>

                        <FieldDescription>
                            Create a new category for a product
                        </FieldDescription>
                    </Field>
                </FieldGroup>

                <CategoryTable 
                    data={categories}
                    onAction={openAction}
                />
            </div>

            {/* User Popups */}
            <ConfirmationModal
                open={action !== null}
                title={
                    action?.type === "activate"
                        ? "Activate category?"
                        : "Deactivate category?"
                }
                description={
                    action?.type === "activate"
                        ? "Enables this category for stockcard entries in the system."
                        : "Disables this category for new stockcard entries while keeping existing history."
                }
                confirmLabel={
                    action?.type === "activate"
                        ? "Activate category"
                        : "Deactivate category"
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
                            {action.category.name}
                        </p>
                        <p className="mt-1 break-all text-sm text-muted-foreground">
                            {action.category.code}
                        </p>
                    </div>
                )}
            </ConfirmationModal>
        </>
    );
}

Categories.layout = (page: ReactNode) => <Master>{page}</Master>;