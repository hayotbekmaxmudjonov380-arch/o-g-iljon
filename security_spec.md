# FizLab Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Isolation**: A student profile `/students/{studentId}` may only be created or updated by the verified user matching `studentId == request.auth.uid` or the bootstrap teacher (`hayotbekmaxmudjonov380@gmail.com` with `email_verified == true`).
2. **PII Separation**: Email addresses are strictly isolated under `/students/{studentId}/private/info` and never stored in `/students/{studentId}` or `/activityLogs/{logId}`.
3. **Log Integrity**: `/activityLogs/{logId}` requires an existing parent `/students/{studentId}` document and `studentId == request.auth.uid`; students cannot delete or tamper with past logs.
4. **Teacher Authority**: Only the verified teacher (`isTeacherAdmin()`) may create or edit `/assignments/{assignmentId}` or `/teacherFeedback/{feedbackId}` messages; a student may only transition their own feedback's `acknowledged` field from `false` to `true`.
5. **Server Timestamps**: All `createdAt` and `updatedAt` fields must equal `request.time`, and `createdAt` is immutable on update.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/students/abc` (`request.auth == null`).
2. Unverified email user writing `/students/{uid}` (`email_verified == false`).
3. Spoofed UID: Student A writing `/students/studentB` or setting `uid: "studentB"`.
4. Shadow field injection: Writing `/students/{uid}` with extra field `isAdmin: true`.
5. Oversized ID injection: Creating `/activityLogs/<200-char-id>` (`!isValidId(logId)`).
6. Forged activity log for non-existent student: Writing `/activityLogs/log1` when `/students/{uid}` does not exist.
7. Out-of-bounds score injection: `averageScore: 999` or `scorePercent: 150`.
8. Student reading another student's PII `/students/otherUid/private/info`.
9. Student listing all students without `studentId == uid` filter (blocked by `allow list`).
10. Student modifying `teacherFeedback.message` instead of only acknowledging (`affectedKeys` violation).
11. Student creating a `/teacherFeedback` or `/assignments` document directly.
12. Client-forged `createdAt` timestamp not equal to `request.time`.
