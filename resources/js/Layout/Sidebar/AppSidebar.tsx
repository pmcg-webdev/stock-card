import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from "@/components/ui/sidebar";

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
    ChevronDown,
    EllipsisVertical,
    UserRound,
    LogOut,
    Logs,
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { workspaceNavigation, reportsNavigation } from "./navconfig";
import { NavGroup, SharedProps } from "@/types";
import { useEffect, useState } from "react";
import { usePage, Link } from "@inertiajs/react";

export default function AppSidebar() {
    const { url, props } = usePage<SharedProps>();
    const { auth } = props

    const isActive = (href: string) => {
        if (href === "#") return false;

        const currentPath = url.split("?")[0].replace(/\/$/, "");
        const targetPath = href.replace(/\/$/, "");

        return (
            currentPath === targetPath ||
            currentPath.startsWith(`${targetPath}/`)
        );
    };

    const isGroupActive = (group: NavGroup) =>
        group.items.some((item) => isActive(item.href));

    const [openGroups, setOpenGroups] = useState<string[]>(() =>
        workspaceNavigation.filter(isGroupActive).map((group) => group.title),
    );

    useEffect(() => {
        setOpenGroups((current) => [
            ...new Set([
                ...current,
                ...workspaceNavigation
                    .filter(isGroupActive)
                    .map((group) => group.title),
            ]),
        ]);
    }, [url]);

    const toggleGroup = (title: string, open: boolean) => {
        setOpenGroups((current) =>
            open
                ? [...new Set([...current, title])]
                : current.filter((group) => group !== title),
        );
    };

    return (
        <Sidebar variant="inset" collapsible="icon">
            {/* Branding */}
            <SidebarHeader className="p-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            className="
                                h-14 px-2
                                group-data-[collapsible=icon]:justify-center!
                                group-data-[collapsible=icon]:px-0!
                            "
                            tooltip="Stock Card"
                        >
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl">
                                <img src="/icon/PMC.png" className="size-7" />
                            </div>

                            <div className="grid flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                                <span className="truncate text-sm font-medium">
                                    PMC
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Stock Card System
                                </span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Navigation */}
            <SidebarContent>
                {/* Workspace */}

                <SidebarGroup>
                    <SidebarGroupLabel>Workspace</SidebarGroupLabel>

                    <SidebarMenu>
                        {workspaceNavigation.map((group) => {
                            const GroupIcon = group.icon;
                            const active = isGroupActive(group);
                            const isOpen = openGroups.includes(group.title);

                            return (
                                <Collapsible
                                    key={group.title}
                                    open={isOpen}
                                    onOpenChange={(open) =>
                                        toggleGroup(group.title, open)
                                    }
                                    className="group/collapsible"
                                >
                                    <SidebarMenuItem>
                                        <SidebarMenuButton
                                            render={<CollapsibleTrigger />}
                                            tooltip={group.title}
                                            className={
                                                active
                                                    ? "bg-sidebar-accent/50 text-sidebar-accent-foreground font-semibold"
                                                    : ""
                                            }
                                        >
                                            <GroupIcon />
                                            <span>{group.title}</span>
                                            <ChevronDown className="ml-auto transition-transform group-data-open/collapsible:rotate-180" />
                                        </SidebarMenuButton>

                                        <CollapsibleContent>
                                            <SidebarMenuSub>
                                                {group.items.map((item) => (
                                                    <SidebarMenuSubItem
                                                        key={item.title}
                                                    >
                                                        <SidebarMenuSubButton
                                                            size="sm"
                                                            isActive={isActive(
                                                                item.href,
                                                            )}
                                                            className="transition-colors"
                                                            render={
                                                                <Link
                                                                    href={
                                                                        item.href
                                                                    }
                                                                />
                                                            }
                                                        >
                                                            <span>
                                                                {item.title}
                                                            </span>
                                                        </SidebarMenuSubButton>
                                                    </SidebarMenuSubItem>
                                                ))}
                                            </SidebarMenuSub>
                                        </CollapsibleContent>
                                    </SidebarMenuItem>
                                </Collapsible>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>

                {/* Reports */}

                <SidebarGroup>
                    <SidebarGroupLabel>Reports</SidebarGroupLabel>

                    <SidebarMenu>
                        {reportsNavigation.map((item) => {
                            const ItemIcon = item.icon!;

                            return (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        render={<Link href={item.href} />}
                                        tooltip={item.title}
                                        isActive={isActive(item.href)}
                                    >
                                        <ItemIcon />
                                        <span>{item.title}</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            {/* User Menu */}
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <SidebarMenuButton
                                        size="lg"
                                        className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                    >
                                        <Avatar className="size-8 rounded-lg">
                                            <AvatarImage src="" />
                                            <AvatarFallback className="rounded-lg">
                                                GC
                                            </AvatarFallback>
                                        </Avatar>

                                        <div className="grid flex-1 text-left text-sm leading-tight">
                                            <span className="truncate font-medium">
                                                {auth.user?.name}
                                            </span>
                                            <span className="truncate text-xs text-muted-foreground">
                                                {auth.user?.email}
                                            </span>
                                        </div>

                                        <EllipsisVertical className="ml-auto size-4" />
                                    </SidebarMenuButton>
                                }
                            />

                            <DropdownMenuContent
                                align="end"
                                side="right"
                                className="w-56"
                            >
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel>
                                        <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                            <Avatar className="size-8 rounded-lg">
                                                <AvatarImage src="" />
                                                <AvatarFallback className="rounded-lg">
                                                    GC
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="grid flex-1 leading-tight">
                                                <span className="truncate font-medium">
                                                    Gian Carlo E. Catalan
                                                </span>
                                                <span className="truncate text-xs text-muted-foreground">
                                                    gian@email.com
                                                </span>
                                            </div>
                                        </div>
                                    </DropdownMenuLabel>

                                    <DropdownMenuSeparator />
                                </DropdownMenuGroup>

                                <DropdownMenuGroup>
                                    <DropdownMenuItem>
                                        <UserRound />
                                        Profile
                                    </DropdownMenuItem>

                                    <DropdownMenuItem>
                                        <Logs />
                                        Audit Logs
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                        variant="destructive"
                                        render={
                                            <Link
                                                href="/logout"
                                                method="post"
                                                as="button"
                                                className="w-full"
                                            >
                                                <LogOut />
                                                Logout
                                            </Link>
                                        }
                                    ></DropdownMenuItem>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
