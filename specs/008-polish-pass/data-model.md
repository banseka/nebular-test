# Data Model: Polish Pass

**Date**: 2026-06-29
**Feature**: 008-polish-pass

## Summary

No new data entities. This milestone operates on existing entities and their UI presentation. No schema changes required.

## Existing Entities (unchanged)

| Entity | Key Fields | Relationships |
|--------|------------|---------------|
| User | id, name, email, password, role (STUDENT/COACH/ADMIN) | has many Program, Enrollment, AuditLog |
| Program | id, title, description, domain, difficulty, sessionsCount, status, coachId | belongs to Coach (User), has many Cohort |
| Cohort | id, name, startDate, endDate, maxParticipants, programId, status | belongs to Program, has many Enrollment, Session |
| Session | id, title, dateTime, cohortId | belongs to Cohort |
| Enrollment | id, studentId, cohortId | belongs to Student (User), belongs to Cohort |
| Exploration | id, title, description, dueDate, programId?, sessionId?, createdAt, updatedAt | belongs to Program or Session, has many ExplorationSubmission |
| ExplorationSubmission | id, explorationId, studentId, responseText, feedback?, submittedAt | belongs to Exploration, belongs to Student (User) |
| AuditLog | id, timestamp, actorId?, action, result, metadata? | belongs to Actor (User) |

## UI State Components (new, not data entities)

| Component | Purpose | Props |
|-----------|---------|-------|
| EmptyState | Shared empty state display | title, description?, cta? |
| LoadingSkeleton | Shared loading placeholder | variant? |
| InlineError | Shared inline error display | message |
| NavBar | Role-based top navigation | user (name, role), signOut action |

## Validation

No new validation schemas. Existing zod schemas remain unchanged.
