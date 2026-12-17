import Master from "@/Layout/Master";
import {
    Field,
    FieldDescription,
    FieldLabel,
    FieldGroup,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import UnitTable from "@/components/maintenance/UnitTable";
import { LaravelPaginator, Unit } from "@/types";

type Props = {
    units: LaravelPaginator<Unit>;
};

export default function Units({ units }: Props) {
    return (
        <Master>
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

                <FieldGroup className="mt-6">
                    <Field className="p-4  bg-muted/40 border rounded-lg shadow">
                        <FieldLabel htmlFor="input-field-username">
                            Unit Name
                        </FieldLabel>
                        <div className="flex gap-2">
                            <Input
                                id="input-field-username"
                                type="text"
                                placeholder="Box, Bottle, Each (etc)..."
                                className="h-9 bg-white"
                            />
                            <Button size="lg" className=" w-26">
                                Create
                            </Button>
                        </div>

                        <FieldDescription>
                            Create a new unit for a product
                        </FieldDescription>
                    </Field>
                </FieldGroup>
                <UnitTable data={units} />
            </div>
        </Master>
    );
}
