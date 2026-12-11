import Master from "@/Layout/Master";
import { Head } from "@inertiajs/react";


export default function Users() {

    return (
        <Master>
            <Head title="Categories" />

            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Product Categories
                </h1>

                <p className="text-sm text-muted-foreground">
                    Manage product categories and classifications.
                </p>
            </div>
        </Master>
    );
}