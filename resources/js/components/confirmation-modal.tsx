import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

type ConfirmationModalProps = {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    confirmVariant?: "default" | "destructive";
    cancelLabel?: string;
    processingLabel?: string;
    processing?: boolean;
    error?: string;
    children?: ReactNode;
    onClose: () => void;
    onConfirm: () => void;
};

export function ConfirmationModal({
    open,
    title,
    description,
    confirmLabel,
    confirmVariant = "default",
    cancelLabel = "Cancel",
    processingLabel = "Saving…",
    processing = false,
    error,
    children,
    onClose,
    onConfirm,
}: ConfirmationModalProps) {
    return (
        <Dialog
            open={open}
            onOpenChange={(open) => {
                if (!open && !processing) onClose();
            }}
        >
            <DialogContent
                className="max-h-180 gap-6 overflow-y-auto p-6 sm:max-w-md"
                showCloseButton={!processing}
            >
                <DialogHeader className="pr-6">
                    <DialogTitle className="text-xl">
                        {title}
                    </DialogTitle>

                    <DialogDescription>
                        {description}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {children}

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-destructive"
                        >
                            {error}
                        </p>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="outline"
                            className="h-10"
                            disabled={processing}
                            onClick={onClose}
                        >
                            {cancelLabel}
                        </Button>

                        <Button
                            variant={confirmVariant}
                            className="h-10"
                            disabled={processing}
                            onClick={onConfirm}
                        >
                            {processing && (
                                <LoaderCircle
                                    aria-hidden="true"
                                    className="size-4 motion-safe:animate-spin"
                                />
                            )}

                            {processing
                                ? processingLabel
                                : confirmLabel}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}