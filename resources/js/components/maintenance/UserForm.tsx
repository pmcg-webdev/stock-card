import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { Role, User } from "@/types";
import { useForm } from "@inertiajs/react";
import { LoaderCircle } from "lucide-react";
import type { SubmitEvent } from "react";

type Props = {
    user: User | null;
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

    function submit(e: SubmitEvent) {
        e.preventDefault();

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
                    id="user-form"
                    onSubmit={submit}
                    aria-busy={form.processing}
                    className="min-h-0 flex-1 overflow-y-auto"
                >
                    <FieldSet disabled={form.processing} className="p-6">
                        <FieldGroup>
                            <Field data-invalid={!!form.errors.name}>
                                <FieldLabel htmlFor="user-name">
                                    Full name
                                </FieldLabel>

                                <Input
                                    id="user-name"
                                    autoComplete="name"
                                    maxLength={255}
                                    required
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData("name", event.target.value)
                                    }
                                    aria-invalid={!!form.errors.name}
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
                            </Field>

                            <Field data-invalid={!!form.errors.email}>
                                <FieldLabel htmlFor="user-email">
                                    Email address
                                </FieldLabel>

                                <Input
                                    id="user-email"
                                    type="email"
                                    autoComplete="email"
                                    maxLength={255}
                                    required
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            "email",
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={!!form.errors.email}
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
                            </Field>

                            <Field data-invalid={!!form.errors.role_id}>
                                <FieldLabel htmlFor="user-role">
                                    Role
                                </FieldLabel>

                                <Select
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
                                        className="w-full"
                                        aria-invalid={!!form.errors.role_id}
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
                                            >
                                                {role.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {isSelf && (
                                    <FieldDescription id="user-role-hint">
                                        Another administrator must change your
                                        role.
                                    </FieldDescription>
                                )}

                                <FieldError
                                    id="user-role-error"
                                    message={form.errors.role_id}
                                />
                            </Field>

                            <FieldSeparator />

                            <FieldSet>
                                <FieldDescription id="user-password-hint">
                                    {user
                                        ? "Leave both fields blank to keep the existing password."
                                        : "Leave both fields blank to assign the default password."}
                                </FieldDescription>

                                <FieldGroup>
                                    <Field
                                        data-invalid={!!form.errors.password}
                                    >
                                        <FieldLabel htmlFor="user-password">
                                            {user ? "New password" : "Password"}
                                        </FieldLabel>

                                        <Input
                                            id="user-password"
                                            type="password"
                                            autoComplete="new-password"
                                            value={form.data.password}
                                            onChange={(event) =>
                                                form.setData(
                                                    "password",
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={
                                                !!form.errors.password
                                            }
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
                                    </Field>

                                    <Field
                                        data-invalid={
                                            !!form.errors.password_confirmation
                                        }
                                    >
                                        <FieldLabel htmlFor="user-password-confirmation">
                                            Confirm password
                                        </FieldLabel>

                                        <Input
                                            id="user-password-confirmation"
                                            type="password"
                                            autoComplete="new-password"
                                            value={
                                                form.data.password_confirmation
                                            }
                                            onChange={(event) =>
                                                form.setData(
                                                    "password_confirmation",
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={
                                                !!form.errors
                                                    .password_confirmation
                                            }
                                            aria-describedby={
                                                form.errors
                                                    .password_confirmation
                                                    ? "user-confirmation-error"
                                                    : user
                                                      ? "user-password-hint"
                                                      : undefined
                                            }
                                        />

                                        <FieldError
                                            id="user-confirmation-error"
                                            message={
                                                form.errors
                                                    .password_confirmation
                                            }
                                        />
                                    </Field>
                                </FieldGroup>
                            </FieldSet>
                        </FieldGroup>
                    </FieldSet>

                    <DialogFooter className="m-0 bg-popover p-6">
                        <DialogClose
                            render={
                                <Button
                                    size="lg"
                                    variant="outline"
                                    type="button"
                                    className="h-10"
                                    disabled={form.processing}
                                >
                                    Cancel
                                </Button>
                            }
                        />

                        <Button
                            size="lg"
                            type="submit"
                            disabled={form.processing}
                            className="h-10"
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
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
