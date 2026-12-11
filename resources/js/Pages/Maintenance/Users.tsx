import Master from "@/Layout/Master";
import { Head } from "@inertiajs/react";


export default function Users() {

    return (
        <Master>
            <Head title="Units" />

            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    User Accounts
                </h1>

                <p className="text-sm text-muted-foreground">
                    Manage users accounts.
                </p>
            </div>
        </Master>
    );
}