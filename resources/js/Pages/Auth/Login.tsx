import { Button } from '@/components/ui/button';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, LockKeyhole, LogIn, Mail, WarehouseWaves } from 'lucide-react';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
    });

    return (
        <>
            <Head title="Sign in | Stockcard System" />

            <main className="grid min-h-svh grid-rows-[auto_1fr_auto] bg-muted/50 px-5 py-6 text-foreground sm:px-8">
                <header className="flex items-center gap-3">
                    <div className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm">
                        <WarehouseWaves className="size-5" aria-hidden="true" />
                    </div>
                    <span className="text-base font-semibold tracking-tight">
                        Stockcard System
                    </span>
                </header>

                <div className="grid place-items-center pb-10">

                    {/* Centered Card */}
                    <section
                        aria-labelledby="login-heading"
                        className="w-full max-w-125 rounded-3xl bg-card p-15 text-card-foreground shadow-lg"
                    >
                        <div className="mb-7 flex flex-col items-center text-center">
                            <div className="mb-4 grid size-12 place-items-center rounded-lg bg-gray-200 shadow-sm">
                                <LogIn className="size-6" aria-hidden="true" />
                            </div>
                            <h1 id="login-heading" className="text-xl font-semibold tracking-tight">
                                Sign in to Stockcard
                            </h1>
                            <p className="mt-2 max-w-70 text-sm leading-relaxed text-muted-foreground">
                                Enter your credentials to access your inventory workspace.
                            </p>
                        </div>

                        <form
                            className="space-y-4"
                            aria-busy={processing}
                            onSubmit={(e) => {
                                e.preventDefault();
                                post('/login', {
                                    onFinish: () => {
                                        reset('password');
                                    },
                                });
                            }}
                        >
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-medium">
                                    Email address
                                </Label>
                                <InputGroup className="h-11 rounded-lg border-0 bg-muted shadow-none mt-1">
                                    <InputGroupInput
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="name@company.com"
                                        autoComplete="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        aria-invalid={Boolean(errors.email)}
                                        aria-describedby={errors.email ? 'email-error' : undefined}
                                        disabled={processing}
                                        required
                                    />
                                    <InputGroupAddon align="inline-start">
                                        <Mail className="size-4" aria-hidden="true" />
                                    </InputGroupAddon>
                                </InputGroup>
                                {errors.email && (
                                    <p id="email-error" role="alert" className="text-xs text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-sm font-medium">
                                    Password
                                </Label>
                                <InputGroup className="h-11 rounded-lg border-0 bg-muted shadow-none mt-1">
                                    <InputGroupInput
                                        id="password"
                                        name="password"
                                        type="password"
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        aria-invalid={Boolean(errors.password)}
                                        aria-describedby={errors.password ? 'password-error' : undefined}
                                        disabled={processing}
                                        required
                                    />
                                    <InputGroupAddon align="inline-start">
                                        <LockKeyhole className="size-4" aria-hidden="true" />
                                    </InputGroupAddon>
                                </InputGroup>
                                {errors.password && (
                                    <p id="password-error" role="alert" className="text-xs text-destructive">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <Button type="submit" disabled={processing} className="mt-2 h-11 w-full rounded-lg font-medium">
                                {processing && (
                                    <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                                )}
                                {processing ? 'Signing in...' : 'Sign in'}
                            </Button>
                        </form>

                        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
                            Need access? Contact your Administrator.
                        </p>
                    </section>
                </div>

                {/* <footer className="text-center text-xs text-muted-foreground">
                    Progressive Medical Corporation
                </footer> */}
            </main>
        </>
    );
}