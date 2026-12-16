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
    Rotate3d,
    Wrench,
    Waypoints,
    FileBarChart,
    PackageSearch,
    FileSpreadsheet,
    CalendarClock,
    ChartNoAxesCombined,
    EllipsisVertical,
    UserRound,
    LogOut,
    Logs,
} from "lucide-react";

import { Link } from "@inertiajs/react";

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

export default function AppSidebar() {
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
                        {/* Maintenance */}
                        <Collapsible defaultOpen className="group/collapsible">
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    render={<CollapsibleTrigger />}
                                    tooltip="Maintenance"
                                >
                                    <Wrench />
                                    <span>Maintenance</span>
                                    <ChevronDown className="ml-auto transition-transform group-data-open/collapsible:rotate-180" />
                                </SidebarMenuButton>

                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                size="sm"
                                                render={<Link href="/units" />}
                                            >
                                                <span>Unit</span>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>

                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                size="sm"
                                                render={
                                                    <Link href="/categories" />
                                                }
                                            >
                                                <span>Category</span>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>

                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                size="sm"
                                                render={
                                                    <Link href="/products" />
                                                }
                                            >
                                                <span>Product</span>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>

                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                size="sm"
                                                render={<Link href="/users" />}
                                            >
                                                <span>Accounts</span>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </Collapsible>

                        {/* Transaction */}
                        <Collapsible defaultOpen className="group/collapsible">
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    render={<CollapsibleTrigger />}
                                    tooltip="Transaction"
                                >
                                    <Waypoints />
                                    <span>Transaction</span>
                                    <ChevronDown className="ml-auto transition-transform group-data-open/collapsible:rotate-180" />
                                </SidebarMenuButton>

                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                size="sm"
                                                render={<Link href="#" />}
                                            >
                                                <span>Incoming</span>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>

                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                size="sm"
                                                render={<Link href="#" />}
                                            >
                                                <span>Outcoming</span>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>

                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                size="sm"
                                                render={<Link href="#" />}
                                            >
                                                <span>History</span>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </Collapsible>
                    </SidebarMenu>
                </SidebarGroup>

                {/* Reports */}
                <SidebarGroup>
                    <SidebarGroupLabel>Reports</SidebarGroupLabel>

                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                render={<Link href="#" />}
                                tooltip="Stock Card"
                            >
                                <FileBarChart />
                                <span>Stock Card</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                render={<Link href="#" />}
                                tooltip="Stocks"
                            >
                                <PackageSearch />
                                <span>Stocks</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                render={<Link href="#" />}
                                tooltip="Stocks with PR No."
                            >
                                <FileSpreadsheet />
                                <span>Stocks with PR No.</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                render={<Link href="#" />}
                                tooltip="Product Expiry"
                            >
                                <CalendarClock />
                                <span>Product Expiry</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                render={<Link href="#" />}
                                tooltip="Summary"
                            >
                                <ChartNoAxesCombined />
                                <span>Summary</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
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
                                                Gian Carlo E. Catalan
                                            </span>
                                            <span className="truncate text-xs text-muted-foreground">
                                                gian@email.com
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
