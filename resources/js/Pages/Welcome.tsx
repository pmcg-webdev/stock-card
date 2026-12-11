import Master from "@/Layout/Master";
type Props = {
    name: string;
    laravelVersion: string;
};

export default function Welcome({ name, laravelVersion }: Props) {
    return (
        <Master>
            <h1 className="font-heading text-3xl font-medium leading-tight">
                Hello, {name}!
            </h1>
            <p className="font-sans ">Running on Laravel</p>
            <p className="tabular-nums">{laravelVersion}</p>
        </Master>
    );
}
