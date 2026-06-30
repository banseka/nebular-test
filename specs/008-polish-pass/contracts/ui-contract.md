# UI State Contracts

**Date**: 2026-06-29
**Feature**: 008-polish-pass

## Overview

This feature has no external API contracts. All interfaces are internal UI state contracts between components and server actions.

## Server Action Response Shape

Every server action MUST return one of:

```typescript
// Success
{ ok: true; [key: string]: any }

// Error (generic)
{ ok: false; error: string }

// Error (field-level)
{ ok: false; error: string; fieldErrors: Record<string, string> }
```

## Component Contracts

### EmptyState

```typescript
interface EmptyStateProps {
  title: string;           // e.g., "You haven't enrolled in any programs yet"
  description?: string;    // Optional explanatory text
  cta?: {                  // Optional call-to-action
    label: string;         // Button text
    href: string;          // Navigation target
  };
}
```

### NavBar

```typescript
interface NavBarProps {
  user: {
    name: string;
    role: "STUDENT" | "COACH" | "ADMIN";
  };
  // Sign-out handled internally via next-auth signOut
}

// Role → Links mapping
const NAV_LINKS = {
  STUDENT: [
    { label: "Programs", href: "/programs" },
    { label: "My Programs", href: "/my-programs" },
  ],
  COACH: [
    { label: "My Programs", href: "/coach/programs" },
    { label: "Explorations", href: "/coach/explorations" },
  ],
  ADMIN: [
    { label: "Dashboard", href: "/admin" },
  ],
} as const;
```

### InlineError

```typescript
interface InlineErrorProps {
  message: string;
}
```

### LoadingSkeleton

```typescript
interface LoadingSkeletonProps {
  variant?: "card" | "list" | "form";  // Visual pattern
  count?: number;                       // Number of skeleton items (default: 3)
}
```

## Page-Level Loading States

Each data-fetching route gets a `loading.tsx` that renders a `LoadingSkeleton` with the appropriate variant:

| Route | Skeleton Variant |
|-------|-----------------|
| /programs | list |
| /programs/[id] | card |
| /my-programs | list |
| /admin | card (dashboard grid) |
| /admin/coaches | list |
| /coach/programs | list |
| /coach/explorations | list |
