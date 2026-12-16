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
import { CategoryRow, LaravelPaginator } from "@/types";
import CategoryTable from "@/components/maintenance/CategoryTable";
type CategoryProps = {
    categories: LaravelPaginator<CategoryRow>;
};

export default function Categories({ categories }: CategoryProps) {
    return (
        <Master>
            <div className="max-w-3xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Category
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage product categories and classifications.
                    </p>
                </div>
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
                <CategoryTable data={categories} />
            </div>
        </Master>
    );
}
