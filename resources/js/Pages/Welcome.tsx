import { Head } from "@inertiajs/react";

type Props = {
    name: string;
    laravelVersion: string;
};

export default function Welcome({ name, laravelVersion }: Props) {
    return (
        <>
            <Head title="Welcome" />
            <h1>Hello, {name}!</h1>
            <p>Running on Laravel {laravelVersion}</p>
        </>
    );
}
