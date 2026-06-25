export type SubmissionLifecycleStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "PUBLISHED";

export function syncLegacyApprovalFields(
  status: SubmissionLifecycleStatus,
): {
  submissionStatus: SubmissionLifecycleStatus;
  isApproved: boolean;
  revealed: boolean;
} {
  return {
    submissionStatus: status,
    isApproved: status === "APPROVED" || status === "PUBLISHED",
    revealed: status === "PUBLISHED",
  };
}

export function effectiveSubmissionStatus(s: {
  submissionStatus: string | null | undefined;
  revealed: boolean;
  isApproved: boolean;
}): SubmissionLifecycleStatus {
  const st = s.submissionStatus?.trim().toUpperCase();
  if (st === "PENDING" || st === "APPROVED" || st === "REJECTED" || st === "PUBLISHED") {
    return st;
  }
  if (s.revealed) return "PUBLISHED";
  if (s.isApproved) return "APPROVED";
  return "PENDING";
}

export function isInVotePool(status: SubmissionLifecycleStatus): boolean {
  return status === "APPROVED";
}

export function isPublishedArchive(status: SubmissionLifecycleStatus): boolean {
  return status === "PUBLISHED";
}

export function isReviewableStatus(status: SubmissionLifecycleStatus): boolean {
  return status === "PENDING";
}

/** Rows that may be promoted to the public archive on publish day. */
export function submissionEligibleForPublish(): {
  OR: Array<
    | { submissionStatus: "APPROVED" }
    | { AND: [{ submissionStatus: null }, { isApproved: true }] }
  >;
} {
  return {
    OR: [
      { submissionStatus: "APPROVED" },
      { AND: [{ submissionStatus: null }, { isApproved: true }] },
    ],
  };
}

/** Rows visible on home, members hub, and public profiles (published archive + approved backlog). */
export function portfolioVisibleStatusWhere(): {
  OR: Array<
    | { submissionStatus: "PUBLISHED" }
    | { submissionStatus: "APPROVED" }
    | { AND: [{ submissionStatus: null }, { revealed: true }] }
    | { AND: [{ submissionStatus: null }, { isApproved: true }] }
  >;
} {
  return {
    OR: [
      { submissionStatus: "PUBLISHED" },
      { submissionStatus: "APPROVED" },
      { AND: [{ submissionStatus: null }, { revealed: true }] },
      { AND: [{ submissionStatus: null }, { isApproved: true }] },
    ],
  };
}

export function portfolioMonthFilter(
  phase: string,
  currentMonth: string,
): { lte: string } | { lt: string } {
  return phase === "PUBLISH" || phase === "POST_PUBLISH"
    ? { lte: currentMonth }
    : { lt: currentMonth };
}

/** Approved / published / legacy-approved rows — use for winner picks after publish day. */
export function submissionEligibleForWinnerPick(): {
  OR: Array<
    | { submissionStatus: "APPROVED" }
    | { submissionStatus: "PUBLISHED" }
    | { AND: [{ submissionStatus: null }, { isApproved: true }] }
  >;
} {
  return {
    OR: [
      { submissionStatus: "APPROVED" },
      { submissionStatus: "PUBLISHED" },
      { AND: [{ submissionStatus: null }, { isApproved: true }] },
    ],
  };
}
