import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import AppSidebar from "./Sidebar/AppSidebar";

type MasterProps = {
    children: React.ReactNode;
};

export default function Master({ children }: MasterProps) {
    return (
        <>
            <SidebarProvider className="">
                <AppSidebar />
                <SidebarInset className="min-w-0 bg-muted/40">
                    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4 rounded-t-lg">
                        <SidebarTrigger />

                        <div className="h-5 w-px bg-border" />

                        <span className="text-sm font-semibold">
                            BreadCrumbs
                        </span>
                    </header>

                    <main className="flex-1 p-6">{children}</main>
                </SidebarInset>
            </SidebarProvider>
        </>
    );
}
