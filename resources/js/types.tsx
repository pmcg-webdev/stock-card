// ------------------------------------
// Global / Default Props
// ------------------------------------

import type { LucideIcon } from "lucide-react";

export type SharedProps = {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        success: string | null;
        error: string | null;
        info: string | null;
    };
};

export type LaravelPaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export interface LaravelPaginator<T> {
    current_page: number;
    data: T[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: LaravelPaginationLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

// ------------------------------------
// Specific Page Props / Helpers
// ------------------------------------
export type RoleCode = "ADMIN" | "SUPERVISOR" | "ENCODER" | "VIEWER";

export interface Role {
    id: number;
    code: RoleCode;
    name: string;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: RoleCode | null;
}

// -- Maintenance --
export interface User {
    id: number;
    name: string;
    email: string;
    role_id: number | null;
    role: Role | null;
    deleted_at: string | null;
}

export interface Category {
    id: number;
    code: string | null;
    name: string;
    deleted_at: string | null;
}

export interface Unit {
    id: number;
    code: string | null;
    name: string;
    deleted_at: string | null;
}

export interface TrackingType {
    id: number;
    code: "LOT" | "SERIAL";
    name: string;
}

export type Lot = {
    id: number;
    product_id: number;
    lot_number: string;
    expiry_date: string | null;
    quantity?: number;
    deleted_at?: string | null;
};

export type Serial = {
    id: number;
    product_id: number;
    // lot_id: number | null;
    serial_number: string;
    quantity?: number;
    deleted_at?: string | null;
};


export type ProductSort = "name_asc" | "name_desc" | "newest" | "oldest";
export interface Product {
    id: number;
    code: string;
    description: string;
    category: Category | null;
    unit: Unit | null;
    tracking_type: TrackingType | null;
    requires_expiry: boolean;
    created_at?: string | null;
    deleted_at: string | null;
    lots?: Lot[];
    serials?: Serial[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon;
}

export interface NavGroup {
    title: string;
    icon: LucideIcon;
    items: NavItem[];
}
