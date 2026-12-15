import Master from "@/Layout/Master";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { LaravelPaginator, Role, SharedProps, User } from "@/types";
import { Head, useForm, usePage } from "@inertiajs/react";
import { LoaderCircle, Plus } from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";
import UserTable from "@/components/maintenance/UserTable";
import UserForm from "@/components/maintenance/UserForm";

type Props = {
    users: LaravelPaginator<User>;
    roles: Role[];
};

type AccountAction = { user: User; type: "retire" | "restore" };

export default function Users({ users, roles }: Props) {
    const { auth, flash } = usePage<SharedProps>().props;

    const [editingUser, setEditingUser] = useState<User | null | undefined>(
        undefined,
    );
    const [action, setAction] = useState<AccountAction | null>(null);
    const operation = useForm<{ operation?: string }>({});

    const clearOperationErrors = operation.clearErrors;
    const openAction = useCallback(
        (user: User, type: AccountAction["type"]) => {
            clearOperationErrors();
            setAction({ user, type });
        },
        [clearOperationErrors],
    );

    function closeAction() {
        if (operation.processing) return;
        setAction(null);
        operation.clearErrors();
    }

    function submitAction() {
        if (!action || operation.processing) return;
        operation.submit(
            action.type === "retire" ? "delete" : "patch",
            `/users/${action.user.id}${action.type === "restore" ? "/restore" : ""}`,
            {
                preserveScroll: true,
                onSuccess: () => setAction(null),
            },
        );
    }

    return (
        <>
            <Head title="User accounts" />
            <div className="mx-auto w-full max-w-6xl space-y-6">

                {/* Header */}
                <header className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            User accounts
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Manage sign-in access and roles for your team.
                        </p>
                    </div>
                    <Button
                        className="h-10 min-w-3 self-end cursor-pointer"
                        onClick={() => setEditingUser(null)}
                    >
                        <Plus aria-hidden="true" />
                        Create User
                    </Button>
                </header>

                {flash?.success && (
                    <p
                        role="status"
                        className="rounded-lg border bg-background px-4 py-3 text-sm"
                    >
                        {flash.success}
                    </p>
                )}

                <UserTable
                    data={users}
                    currentUserId={auth.user?.id}
                    onEdit={setEditingUser}
                    onAction={openAction}
                />
            </div>

            {editingUser !== undefined && (
                <UserForm
                    key={editingUser?.id ?? "create"}
                    user={editingUser}
                    roles={roles}
                    currentUserId={auth.user?.id}
                    onClose={() => setEditingUser(undefined)}
                />
            )}

            {/* User Popups */}
            <Dialog
                open={action !== null}
                onOpenChange={(open) => {
                    if (!open) closeAction();
                }}
            >
                <DialogContent
                    className="max-h-180 gap-6 overflow-y-auto p-6 sm:max-w-md"
                    showCloseButton={!operation.processing}
                >
                    <DialogHeader className="pr-6">
                        <DialogTitle className="text-xl">
                            {action?.type === "restore"
                                ? "Restore account?"
                                : "Retire account?"}
                        </DialogTitle>
                        <DialogDescription>
                            {action?.type === "restore"
                                ? "This restores access using the account’s existing role and credentials."
                                : "They will lose access. Their existing history will be retained."}
                        </DialogDescription>
                    </DialogHeader>
                    {action && (
                        <div className="space-y-6">
                            <div className="border-y py-4">
                                <p className="font-medium">
                                    {action.user.name}
                                </p>
                                <p className="mt-1 break-all text-sm text-muted-foreground">
                                    {action.user.email}
                                </p>
                            </div>
                            {operation.errors.operation && (
                                <p
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {operation.errors.operation}
                                </p>
                            )}
                            <div className="flex justify-end gap-3">
                                <Button
                                    variant="outline"
                                    className="h-10"
                                    onClick={closeAction}
                                    disabled={operation.processing}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant={
                                        action.type === "retire"
                                            ? "destructive"
                                            : "default"
                                    }
                                    className="h-10"
                                    disabled={operation.processing}
                                    onClick={submitAction}
                                >
                                    {operation.processing && (
                                        <LoaderCircle
                                            aria-hidden="true"
                                            className="size-4 motion-safe:animate-spin"
                                        />
                                    )}
                                    {operation.processing
                                        ? "Saving…"
                                        : action.type === "restore"
                                          ? "Restore account"
                                          : "Retire account"}
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

Users.layout = (page: ReactNode) => <Master>{page}</Master>;
