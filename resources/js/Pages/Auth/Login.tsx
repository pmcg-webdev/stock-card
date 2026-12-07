
import { useForm } from '@inertiajs/react';

export default function Login() {
    const { data, setData, post, processing, errors, reset } =
        useForm({
            email: '',
            password: '',
        });

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();

                post('/login', {
                    onFinish: () => reset('password'),
                });
            }}
        >
            <input
                type="email"
                placeholder="Email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                autoComplete="email"
                required
            />

            {errors.email && <p>{errors.email}</p>}

            <input
                type="password"
                placeholder="Password"
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
                autoComplete="current-password"
                required
            />

            {errors.password && <p>{errors.password}</p>}

            <button type="submit" disabled={processing}>
                {processing ? 'Signing in...' : 'Sign in'}
            </button>
        </form>
    );
}
