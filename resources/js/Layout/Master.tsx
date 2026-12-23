import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import AppSidebar from "./Sidebar/AppSidebar";
import { toast, Toaster } from "sonner";
import { usePage } from "@inertiajs/react";
import { SharedProps } from "@/types";
import { useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

type MasterProps = {
    children: React.ReactNode;
};

export default function Master({ children }: MasterProps) {
    const { flash } = usePage<SharedProps>().props;

    // Toaster Messages
    useEffect(() => {
        if (!flash) return;

        if (flash.success) toast.success(flash.success);
        if (flash.info) toast.info(flash.info);
        if (flash.error) toast.error(flash.error);
    }, [flash]);

    return (
        <>
            <Toaster />
            <SidebarProvider className="h-dvh min-h-0 overflow-hidden">
                <AppSidebar />
                <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
                    <header className="relative z-40 flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4 rounded-t-lg">
                        <SidebarTrigger />

                        <div className="h-5 w-px bg-border" />

                        <span className="text-sm font-semibold">
                            BreadCrumbs
                        </span>
                    </header>

                    <ScrollArea className="min-h-0 min-w-0 flex-1">
                        <div className="p-6">{children}</div>
                    </ScrollArea>
                </SidebarInset>
            </SidebarProvider>
        </>
    );
}
