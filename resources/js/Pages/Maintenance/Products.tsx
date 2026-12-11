import Master from "@/Layout/Master";
import { Head } from "@inertiajs/react";


export default function Users() {

    return (
        <Master>
            <Head title="Units" />

            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Product Management
                </h1>

                <p className="text-sm text-muted-foreground">
                    Manage product identity and manage track classification.
                </p>
            </div>
        </Master>
    );
}