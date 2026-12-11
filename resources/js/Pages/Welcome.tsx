import Master from "@/Layout/Master";
import type { SharedProps } from "@/types";
import { Head, usePage } from "@inertiajs/react";

type Props = {
    name: string;
    laravelVersion: string;
};

export default function Welcome({ name, laravelVersion }: Props) {
    const { auth } = usePage<SharedProps>().props;

    return (
        <Master>
            <Head title="Dashboard" />

            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Dashboard
                </h1>

                <p className="text-sm text-muted-foreground">
                    Welcome, {auth.user?.name}.
                </p>
            </div>
        </Master>
    );
}


