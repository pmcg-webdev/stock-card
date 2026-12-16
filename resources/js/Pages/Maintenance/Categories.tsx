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
import { Category, LaravelPaginator, SharedProps } from "@/types";
import CategoryTable from "@/components/maintenance/CategoryTable";
import { ReactNode, useCallback, useState } from "react";
import { Form, useForm, usePage } from "@inertiajs/react";
import { ConfirmationModal } from "@/components/confirmation-modal";

type CategoryProps = {
    categories: LaravelPaginator<Category>;
};
type CategoryAction = { category: Category; type: "deactivate" | "activate" };


export default function Categories({ categories }: CategoryProps) {
    const { flash } = usePage<SharedProps>().props;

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

    // Form (Create/Update) Logic
    const [editCategory, setEditCategory] = useState<Category | null>(null);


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
                    key={editCategory?.id ?? "create-category"}
                    action={
                        editCategory
                            ? `/categories/${editCategory.id}`
                            : "/categories"
                    }
                    method={editCategory ? "patch" : "post"}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setEditCategory(null)}
                    resetOnSuccess
                >
                    {({ processing, errors }) => (
                        <FieldGroup className="mt-6">
                            <Field className="p-4  bg-muted/40 border rounded-lg shadow">
                                <FieldLabel htmlFor="input-field-username">
                                    Category Name
                                </FieldLabel>
                                <div className="flex gap-2">
                                    <Input
                                        id="input-field-username"
                                        name="name"
                                        type="text"
                                        defaultValue={editCategory?.name ?? ""}
                                        placeholder="Box, Bottle, Each (etc)..."
                                        className="h-9"
                                    />
                                        <Button
                                            type="submit"
                                            size="lg"
                                            className="w-26"
                                            disabled={processing}
                                        >
                                            {editCategory ? "Update" : "Create"}
                                        </Button>
                                    {editCategory && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="lg"
                                            disabled={processing}
                                            onClick={() => setEditCategory(null)}
                                        >
                                            Cancel
                                        </Button>
                                    )}
                                </div>

                                <FieldDescription>
                                    {editCategory
                                        ? `You are currently updating the "${editCategory.name}" category.`
                                        : "Create a new product category."}
                                </FieldDescription>
                            </Field>

                            {errors.name && (
                                <FieldError>{errors.name}</FieldError>
                            )}
                        </FieldGroup>
                    )}
                </Form>

                <CategoryTable 
                    data={categories}
                    onAction={openAction}
                    onEdit={setEditCategory}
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