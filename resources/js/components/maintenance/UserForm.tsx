import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { Role, UserRow } from "@/types";
import { useForm } from "@inertiajs/react";
import { LoaderCircle } from "lucide-react";
import type { SubmitEvent } from "react";

type Props = {
    user: UserRow | null;
    roles: Role[];
    currentUserId: number | undefined;
    onClose: () => void;
};

type FormData = {
    name: string;
    email: string;
    role_id: string;
    password: string;
    password_confirmation: string;
};

function FieldError({ id, message }: { id: string; message?: string }) {
    return message ? (
        <p id={id} role="alert" className="text-sm text-destructive">
            {message}
        </p>
    ) : null;
}

export default function UserForm({
    user,
    roles,
    currentUserId,
    onClose,
}: Props) {
    const form = useForm<FormData>({
        name: user?.name ?? "",
        email: user?.email ?? "",
        role_id: user?.role_id?.toString() ?? "",
        password: "",
        password_confirmation: "",
    });
    const isSelf = user?.id === currentUserId;
    const roleOptions = roles.map((role) => ({
        value: String(role.id),
        label: role.name,
    }));

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        form.transform(({ password, password_confirmation, ...data }) =>
            user && password === ""
                ? data
                : { ...data, password, password_confirmation },
        );
        form.submit(
            user ? "patch" : "post",
            user ? `/users/${user.id}` : "/users",
            {
                preserveScroll: true,
                onSuccess: onClose,
            },
        );
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) onClose();
            }}
        >
            <DialogContent
                className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg"
                showCloseButton={!form.processing}
            >
                <DialogHeader className="border-b p-6 pr-12">
                    <DialogTitle className="text-xl">
                        {user ? "Edit user" : "Add user"}
                    </DialogTitle>
                    <DialogDescription>
                        {user
                            ? "Update this account's details and access."
                            : "Create an account and choose its access role."}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={submit}
                    aria-busy={form.processing}
                    className="min-h-0 flex-1 overflow-y-auto"
                >
                    <fieldset
                        disabled={form.processing}
                        className="space-y-6 p-6"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="user-name">Full name</Label>
                            <Input
                                id="user-name"
                                name="name"
                                className="h-10"
                                autoComplete="name"
                                autoFocus
                                maxLength={255}
                                required
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData("name", event.target.value)
                                }
                                aria-invalid={Boolean(form.errors.name)}
                                aria-describedby={
                                    form.errors.name
                                        ? "user-name-error"
                                        : undefined
                                }
                            />
                            <FieldError
                                id="user-name-error"
                                message={form.errors.name}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="user-email">Email address</Label>
                            <Input
                                id="user-email"
                                name="email"
                                type="email"
                                className="h-10"
                                autoComplete="email"
                                maxLength={255}
                                required
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData("email", event.target.value)
                                }
                                aria-invalid={Boolean(form.errors.email)}
                                aria-describedby={
                                    form.errors.email
                                        ? "user-email-error"
                                        : undefined
                                }
                            />
                            <FieldError
                                id="user-email-error"
                                message={form.errors.email}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="user-role">Role</Label>
                            <Select
                                name="role_id"
                                required
                                items={roleOptions}
                                disabled={isSelf || form.processing}
                                value={form.data.role_id || null}
                                onValueChange={(value) =>
                                    form.setData("role_id", value ?? "")
                                }
                            >
                                <SelectTrigger
                                    id="user-role"
                                    className="w-full data-[size=default]:h-10"
                                    aria-invalid={Boolean(form.errors.role_id)}
                                    aria-describedby={
                                        form.errors.role_id
                                            ? "user-role-error"
                                            : isSelf
                                              ? "user-role-hint"
                                              : undefined
                                    }
                                >
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent
                                    align="start"
                                    alignItemWithTrigger={false}
                                >
                                    {roleOptions.map((role) => (
                                        <SelectItem
                                            key={role.value}
                                            value={role.value}
                                            className="h-10"
                                        >
                                            {role.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {isSelf && (
                                <p
                                    id="user-role-hint"
                                    className="text-sm text-muted-foreground"
                                >
                                    Another administrator must change your role.
                                </p>
                            )}
                            <FieldError
                                id="user-role-error"
                                message={form.errors.role_id}
                            />
                        </div>

                        <div className="space-y-4 border-t pt-6">
                            {user && (
                                <p
                                    id="user-password-hint"
                                    className="text-sm text-muted-foreground"
                                >
                                    Leave both password fields blank to keep the
                                    current password.
                                </p>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="user-password">
                                    {user ? "New password" : "Password"}
                                </Label>
                                <Input
                                    id="user-password"
                                    name="password"
                                    type="password"
                                    className="h-10"
                                    autoComplete="new-password"
                                    value={form.data.password}
                                    onChange={(event) =>
                                        form.setData(
                                            "password",
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(form.errors.password)}
                                    aria-describedby={
                                        form.errors.password
                                            ? "user-password-error"
                                            : user
                                              ? "user-password-hint"
                                              : undefined
                                    }
                                />
                                <FieldError
                                    id="user-password-error"
                                    message={form.errors.password}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="user-password-confirmation">
                                    Confirm password
                                </Label>
                                <Input
                                    id="user-password-confirmation"
                                    name="password_confirmation"
                                    type="password"
                                    className="h-10"
                                    autoComplete="new-password"
                                    value={form.data.password_confirmation}
                                    onChange={(event) =>
                                        form.setData(
                                            "password_confirmation",
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(
                                        form.errors.password_confirmation,
                                    )}
                                    aria-describedby={
                                        form.errors.password_confirmation
                                            ? "user-confirmation-error"
                                            : undefined
                                    }
                                />
                                <FieldError
                                    id="user-confirmation-error"
                                    message={form.errors.password_confirmation}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 border-t pt-6">
                            <Button
                                type="button"
                                variant="outline"
                                className="h-10"
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="h-10"
                                disabled={form.processing}
                            >
                                {form.processing && (
                                    <LoaderCircle
                                        aria-hidden="true"
                                        className="size-4 motion-safe:animate-spin"
                                    />
                                )}
                                {form.processing
                                    ? "Saving…"
                                    : user
                                      ? "Save changes"
                                      : "Create account"}
                            </Button>
                        </div>
                    </fieldset>
                </form>
            </DialogContent>
        </Dialog>
    );
}
