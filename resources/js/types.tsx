// ------------------------------------
// Global / Default Props
// ------------------------------------
export type SharedProps = {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        success: string | null;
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
export type RoleCode = "ADMIN" | "SUPERVISOR" | "ENCODER";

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
export interface UserRow {
    id: number;
    name: string;
    email: string;
    role_id: number | null;
    role: Role | null;
    deleted_at: string | null;
}

export interface UnitRow {
    id: number;
    name: string;
    deleted_at: string | null;
}

export interface CategoryRow {
    id: number;
    name: string;
    deleted_at: string | null;
}
