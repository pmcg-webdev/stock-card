import { NavGroup, NavItem } from "@/types";
import {
    Wrench,
    Waypoints,
    FileBarChart,
    PackageSearch,
    FileSpreadsheet,
    CalendarClock,
    ChartNoAxesCombined,
} from "lucide-react";

export const workspaceNavigation: NavGroup[] = [
    {
        title: "Maintenance",
        icon: Wrench,
        items: [
            {
                title: "Unit",
                href: "/units",
            },
            {
                title: "Category",
                href: "/categories",
            },
            {
                title: "Product",
                href: "/products",
            },
            {
                title: "Accounts",
                href: "/users",
            },
        ],
    },
    {
        title: "Transaction",
        icon: Waypoints,
        items: [
            {
                title: "Incoming",
                href: "/incoming",
            },
            {
                title: "Outcoming",
                href: "#",
            },
            {
                title: "History",
                href: "#",
            },
        ],
    },
];

export const reportsNavigation: NavItem[] = [
    {
        title: "Stock Card",
        href: "/reports/stock-card",
        icon: FileBarChart,
    },
    {
        title: "Stocks",
        href: "#",
        icon: PackageSearch,
    },
    {
        title: "Stocks with PR No.",
        href: "#",
        icon: FileSpreadsheet,
    },
    {
        title: "Product Expiry",
        href: "#",
        icon: CalendarClock,
    },
    {
        title: "Summary",
        href: "#",
        icon: ChartNoAxesCombined,
    },
];
