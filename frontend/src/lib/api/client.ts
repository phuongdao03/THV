import type {
  AccountType,
  AdminCertificate,
  AdminReviewDossierDetail,
  AdminReviewDossierStatus,
  AdminReviewDossierSummary,
  AdminDossierDecision,
  AdminUser,
  AdminUserListFilters,
  AnnouncementTarget,
  AnnouncementSendInput,
  AnnouncementReceipt,
  ActivityPage,
  AdvertisingAdminPlacementInventory,
  AdvertisingAvailability,
  AdvertisingCampaignCreated,
  AdvertisingCreative,
  AdvertisingCampaignMetrics,
  AdvertisingCampaignSummary,
  AdvertisingOrder,
  AdvertisingPackage,
  AdvertisingPlacement,
  AdvertisingPlacementReport,
  AdvertisingQuote,
  AdvertisingReservationCheckout,
  AdvertisingReviewQueueItem,
  AdvertisingWaitlistEntry,
  AdminAttendance,
  AdminAttendanceLocationException,
  AdminLeaveRequest,
  AdminOvertimeRequest,
  AttendanceAssignment,
  AttendanceLocationException,
  AttendanceLocationExceptionStatus,
  AttendanceLocationEvidenceReview,
  Attendance,
  AttendanceStatus,
  AttendanceWorkdayContext,
  AttendanceWorksite,
  AttendanceWorksitePolicy,
  AttendanceWorksiteStatus,
  AuditLogItem,
  AuditIntegrityCheck,
  AuditListFilters,
  BlockchainSigningStatus,
  BlockchainWalletChallenge,
  BlockchainWalletLink,
  THVProofRegistryIntent,
  THVProofRegistryQueueItem,
  AuthUser,
  CommunityCategory,
  CommunityAdminComment,
  CommunityAdminCommentResult,
  CommunityAdminMember,
  CommunityAdminPinResult,
  CommunityAdminCommentsLockResult,
  CommunityAdminPost,
  CommunityAdminPostDeletionResult,
  CommunityAdminCategory,
  CommunityAdminCategoryCreateInput,
  CommunityAdminCategoryUpdateInput,
  CommunityCommentCreateResult,
  CommunityCommentInput,
  CommunityCommentLikeResult,
  CommunityCommentSort,
  CommunityCommentThread,
  CommunityCommentVisibility,
  CommunityMemberCard,
  CommunityMemberDirectoryPage,
  CommunityMemberFollowResult,
  CommunityMemberRestriction,
  CommunityMemberRestrictionCreateInput,
  CommunityOwnerPost,
  CommunityOwnerPostStatus,
  CommunityMemberProfile,
  CommunityFeaturedCertificate,
  CommunityFeaturedCertificates,
  CommunityPortfolio,
  CommunityPortfolioWork,
  CommunityProfileUpdateInput,
  CommunityModerationEvent,
  CommunityModerationTargetType,
  CommunityPageResponse,
  CommunityReport,
  CommunityReportResolutionInput,
  CommunityReportStatus,
  CommunityReportSubmissionInput,
  CommunityReportSubmissionResult,
  CommunityPostBookmarkResult,
  CommunityPostDetail,
  CommunityPostFollowResult,
  CommunityPostInput,
  CommunityPostFilters,
  CommunityPostLikeResult,
  CommunityPostStatus,
  CommunityPostSummary,
  CommunityPostWriteResult,
  CommunityVisibilityResult,
  Certificate,
  CertificateCorrectionCandidate,
  CertificateArchiveContentInput,
  CertificateArchiveManagerData,
  CertificateContent,
  CertificateContentDraft,
  CertificateIssuedContent,
  CertificateDetail,
  CertificateStatus,
  CertificateVersion,
  ContentReportAccepted,
  ContentReportAdmin,
  ContentReportReason,
  ContentReportStatus,
  Dossier,
  DossierDetail,
  DossierClaim,
  DossierEvidence,
  DocumentVerification,
  DossierInput,
  DossierListFilters,
  DossierPatch,
  DossierSubmission,
  DossierType,
  DossierTimelineItem,
  DossierVersion,
  Department,
  DepartmentOverview,
  Employee,
  EmploymentStatus,
  DurableJobSummary,
  EvidenceInput,
  ErrorEnvelope,
  ListResponseMeta,
  LeaveRequest,
  LeaveRequestStatus,
  OvertimeRequest,
  OvertimeRequestStatus,
  PayrollEntry,
  HrDashboardSummary,
  ModeratorHrDashboardSummary,
  PayrollPeriod,
  PayrollPeriodDetail,
  WorkTask,
  WorkTaskPriority,
  WorkTaskStatus,
  WorkAllocation,
  WorkAllocationHandoff,
  MyWorkAllocation,
  WorkAllocationCreateInput,
  WorkAllocationDetail,
  JobActionInput,
  LoginData,
  MediaAsset,
  MediaUploadAuthorization,
  MediaUploadCompletion,
  MediaUploadIntent,
  MemberInput,
  Organization,
  OrganizationInput,
  OrganizationMember,
  NotificationItem,
  OperationsMetrics,
  AdminPaymentOrder,
  AdminPaymentHistoryDetail,
  AdminPaymentHistoryPage,
  PaymentHistoryFilters,
  PaymentOrder,
  PaymentCandidate,
  PaymentWaiver,
  FeeObligation,
  ProfileUpdate,
  PublicAsset,
  PublicAssetDetail,
  PublicCategory,
  PublicCatalogFilters,
  PublicCatalogWork,
  PublicCertificateVersion,
  PublicationStatus,
  PublicWorkAdmin,
  PublicWorkCategory,
  PublicWorkEditor,
  PublicWorkDetail,
  PublicWorkEditorInput,
  PublicWorkMedia,
  PublicMediaCandidate,
  PublicVideoPresentationInput,
  PublicWorkPreview,
  SearchAutocompleteSuggestion,
  SearchFacets,
  SearchHistoryRecorded,
  SearchHistoryState,
  SearchAnalytics,
  SearchRelatedWork,
  SearchTrendingItem,
  SearchParameters,
  SearchResponse,
  PublicWorkTag,
  ProfileAvatarUpdate,
  StatusData,
  SignedDelivery,
  SuccessEnvelope,
  UserProfile,
  ReviewAssignment,
  ReviewAssignmentDetail,
  ReviewAssignmentSummary,
  ReviewAssistanceRequest,
  ReviewData,
  ReviewDraft,
  ReviewListFilters,
  Verification,
  StaffAccount,
  StaffAccountRole,
  StaffAccountStatus,
  PrivilegedAction,
  StaffInvitation,
  SimilarityCase,
  SimilarityCaseDisposition,
  SimilarityCaseFilters,
} from "@/lib/api/types";
import type {
  CmsBanner,
  CmsCategory,
  CmsGuideAdminFilters,
  CmsGuideArticle,
  CmsGuideArticleInput,
  CmsGuideFeedback,
  CmsGuideAudience,
  CmsGuideListFilters,
  CmsGuideStatus,
  CmsPage,
  CmsPost,
  CmsPostInput,
} from "@/lib/api/cms-types";
import type {
  HistoricalAward,
  HistoricalAwardInput,
  HistoricalAwardLibraryItem,
  HistoricalImportPreview,
  HistoricalImportResult,
  HistoricalImportUpload,
  HistoricalMediaKind,
  HistoricalMediaLibraryItem,
  HistoricalMediaLink,
  HistoricalNomination,
  HistoricalNominationInput,
  HistoricalNominationStatus,
  HistoricalPublication,
  HistoricalRecordActivity,
  HistoricalPublicContentVersion,
  HistoricalPublicContentApproval,
  HistoricalPublicContentApprovalInput,
  HistoricalPublicContentDraft,
  HistoricalPublicContentDraftInput,
  HistoricalRelatedPerson,
  HistoricalLinkedRecord,
  HistoricalRelatedPersonInput,
  HistoricalWorkspaceSummary,
} from "./historical-nomination-types";

const API_ROOT = "/api/v1";
const CSRF_COOKIE_NAME = "cns_csrf";
let sessionRefreshInFlight: Promise<void> | null = null;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status: number,
    readonly requestId?: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") {
    return undefined;
  }
  const prefix = `${encodeURIComponent(name)}=`;
  const item = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(prefix));
  return item ? decodeURIComponent(item.slice(prefix.length)) : undefined;
}

function isMutation(method: string): boolean {
  return !["GET", "HEAD", "OPTIONS"].includes(method);
}

async function parseResponse<Data>(
  response: Response,
): Promise<SuccessEnvelope<Data>> {
  if (response.status === 204) {
    return {
      success: true,
      data: undefined as Data,
      meta: { request_id: response.headers.get("X-Request-Id") ?? "" },
    };
  }
  const payload = (await response.json()) as
    | SuccessEnvelope<Data>
    | ErrorEnvelope;
  if (!response.ok || !payload.success) {
    const error = payload.success ? undefined : payload.error;
    const validationErrors = error?.details?.errors;
    const validationMessage = Array.isArray(validationErrors)
      ? validationErrors
          .filter((item): item is Record<string, unknown> =>
            Boolean(item && typeof item === "object"),
          )
          .map((item) => {
            const location = Array.isArray(item.location)
              ? item.location.filter((part) => part !== "body").join(".")
              : "";
            return `${location}: ${String(item.message ?? "Dữ liệu không hợp lệ")}`;
          })
          .join("; ")
      : "";
    throw new ApiError(
      validationMessage ||
        error?.message ||
        "Yêu cầu không thành công. Vui lòng thử lại.",
      error?.code ?? "REQUEST_FAILED",
      response.status,
      error?.request_id ?? response.headers.get("X-Request-Id") ?? undefined,
      error?.details,
    );
  }
  return payload;
}

function refreshSession(): Promise<void> {
  if (!sessionRefreshInFlight) {
    sessionRefreshInFlight = requestEnvelope<StatusData>(
      "/auth/refresh",
      { method: "POST" },
      false,
    )
      .then(() => undefined)
      .finally(() => {
        sessionRefreshInFlight = null;
      });
  }

  return sessionRefreshInFlight;
}

const GET_TIMEOUT_MS = 10_000;

function requestTimeoutError() {
  return new ApiError(
    "Chưa nhận được phản hồi. Hãy kiểm tra trạng thái trước khi thử lại.",
    "REQUEST_TIMEOUT",
    408,
  );
}

async function requestEnvelope<Data>(
  path: string,
  init: RequestInit = {},
  allowRefresh = true,
): Promise<SuccessEnvelope<Data>> {
  const method = init.method?.toUpperCase() ?? "GET";
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (isMutation(method)) {
    const csrfToken = readCookie(CSRF_COOKIE_NAME);
    if (csrfToken) {
      headers.set("X-CSRF-Token", csrfToken);
    }
  }

  const signal =
    init.signal ??
    (method === "GET" ? AbortSignal.timeout(GET_TIMEOUT_MS) : undefined);
  let response: Response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      ...init,
      signal,
      credentials: "include",
      headers,
    });
  } catch (error) {
    if (signal?.aborted && !init.signal) throw requestTimeoutError();
    throw error;
  }
  const refreshable =
    response.status === 401 &&
    allowRefresh &&
    Boolean(readCookie(CSRF_COOKIE_NAME)) &&
    !["/auth/login", "/auth/username-login", "/auth/refresh"].includes(path);
  if (refreshable) {
    try {
      await refreshSession();
      return requestEnvelope<Data>(path, init, false);
    } catch {
      // Preserve the original endpoint's authentication failure.
    }
  }
  return parseResponse<Data>(response);
}

export async function request<Data>(
  path: string,
  init: RequestInit = {},
): Promise<Data> {
  return (await requestEnvelope<Data>(path, init)).data;
}

async function requestPaginated<Data>(
  path: string,
  init?: RequestInit,
): Promise<Omit<SuccessEnvelope<Data>, "meta"> & { meta: ListResponseMeta }> {
  return requestEnvelope<Data>(path, init) as Promise<
    Omit<SuccessEnvelope<Data>, "meta"> & { meta: ListResponseMeta }
  >;
}

function requestCommunityPage<Data>(
  path: string,
  signal?: AbortSignal,
): Promise<CommunityPageResponse<Data>> {
  return requestEnvelope<Data>(path, { signal }) as unknown as Promise<
    CommunityPageResponse<Data>
  >;
}

async function requestBlob(
  path: string,
  allowRefresh = true,
  signal?: AbortSignal,
): Promise<Blob> {
  const response = await fetch(`${API_ROOT}${path}`, {
    credentials: "include",
    cache: "no-store",
    signal,
  });
  if (
    response.status === 401 &&
    allowRefresh &&
    Boolean(readCookie(CSRF_COOKIE_NAME))
  ) {
    try {
      await refreshSession();
      return requestBlob(path, false, signal);
    } catch {
      // Preserve the export endpoint's authentication failure.
    }
  }
  if (!response.ok) {
    if (response.headers.get("content-type")?.includes("application/json")) {
      await parseResponse<never>(response);
    }
    throw new ApiError(
      "Không thể tải báo cáo. Vui lòng thử lại.",
      "REPORT_DOWNLOAD_FAILED",
      response.status,
      response.headers.get("X-Request-Id") ?? undefined,
    );
  }
  return response.blob();
}

export const authApi = {
  loginWithEmail(email: string, password: string) {
    return request<LoginData>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(15_000),
    });
  },
  loginWithUsername(username: string, password: string) {
    return request<LoginData>("/auth/username-login", {
      method: "POST",
      body: JSON.stringify({ username: username.trim(), password }),
      signal: AbortSignal.timeout(15_000),
    });
  },
  completeAccountSetup(input: { username?: string; password?: string }) {
    return request<AuthUser>("/auth/onboarding", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  recordActivity() {
    return request<{ status: "active" }>("/auth/activity", {
      method: "POST",
    });
  },
  sendFirebaseVerificationEmail(idToken: string, next?: string) {
    return request<{ message: string }>("/auth/firebase/verification-email", {
      method: "POST",
      body: JSON.stringify({ idToken, next }),
      signal: AbortSignal.timeout(12_000),
    });
  },
  exchangeFirebaseToken(
    idToken: string,
    accountType: AccountType,
    next?: string,
    referral?: { referralCode: string; referralClickId?: string },
  ) {
    return request<LoginData>("/auth/firebase/exchange", {
      method: "POST",
      body: JSON.stringify({
        idToken,
        accountType,
        ...(next ? { next } : {}),
        ...(referral ? { referralCode: referral.referralCode } : {}),
        ...(referral?.referralClickId
          ? { referralClickId: referral.referralClickId }
          : {}),
      }),
    });
  },
  acceptStaffInvitation(invitationToken: string, idToken: string) {
    return request<{ status: "ACTIVE" }>("/auth/staff-invitations/accept", {
      method: "POST",
      body: JSON.stringify({ invitationToken, idToken }),
    });
  },
  acceptEmployeeInvitation(invitationToken: string, idToken: string) {
    return request<{ status: "ACTIVE" }>("/auth/employee-invitations/accept", {
      method: "POST",
      body: JSON.stringify({ invitationToken, idToken }),
    });
  },
  upgradeToApplicant(accountType: Exclude<AccountType, "PUBLIC_USER">) {
    return request<AuthUser>("/auth/applicant-upgrade", {
      method: "POST",
      body: JSON.stringify({ accountType }),
    });
  },
  verifyEmail(token: string) {
    return request<StatusData>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },
  logout() {
    return request<StatusData>("/auth/logout", { method: "POST" });
  },
  async currentUser(): Promise<AuthUser | null> {
    try {
      return await request<AuthUser>("/auth/me");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },
};

export const voucherApi = {
  detail(id: string) {
    return request<import("./voucher-types").SavedVoucher>(
      `/vouchers/${encodeURIComponent(id)}`,
    );
  },
  redeemCode(code: string) {
    return request<import("./voucher-types").SavedVoucher>(
      "/vouchers/redeem-code",
      { method: "POST", body: JSON.stringify({ code }) },
    );
  },
  presentation(
    campaignId: string,
    event: "SEEN" | "CLICKED" | "DISMISSED" | "OPT_OUT",
  ) {
    return request<{ status: string }>(
      `/vouchers/${encodeURIComponent(campaignId)}/presentation`,
      { method: "POST", body: JSON.stringify({ event }) },
    );
  },
  offer(trigger: "LOGIN" | "DASHBOARD" = "LOGIN") {
    return request<import("./voucher-types").VoucherOffer | null>(
      `/vouchers/offer?trigger=${trigger}`,
      { cache: "no-store" },
    );
  },
  mine() {
    return request<import("./voucher-types").SavedVoucher[]>("/vouchers/mine", {
      cache: "no-store",
    });
  },
  claim(campaignId: string) {
    return request<import("./voucher-types").SavedVoucher>(
      `/vouchers/${encodeURIComponent(campaignId)}/claim`,
      { method: "POST" },
    );
  },
};

export const promotionApi = {
  searchRecipients(id: string, q: string) {
    return request<{
      items: { id: string; email: string; eligible: boolean; reason: string }[];
    }>(
      `/admin/promotions/${encodeURIComponent(id)}/recipient-search?q=${encodeURIComponent(q)}`,
    );
  },
  exportReport(parameters = "") {
    return requestBlob(
      `/admin/promotions/analytics.csv${parameters ? `?${parameters}` : ""}`,
    );
  },
  list(parameters = "") {
    return request<
      import("./promotion-types").PromotionPage<
        import("./promotion-types").PromotionCampaign
      >
    >(`/admin/promotions${parameters ? `?${parameters}` : ""}`);
  },
  detail(id: string) {
    return request<import("./promotion-types").PromotionCampaign>(
      `/admin/promotions/${encodeURIComponent(id)}`,
    );
  },
  create(input: import("./promotion-types").CampaignInput) {
    return request<import("./promotion-types").PromotionCampaign>(
      "/admin/promotions",
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  update(id: string, input: import("./promotion-types").CampaignInput) {
    return request<import("./promotion-types").PromotionCampaign>(
      `/admin/promotions/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  transition(
    id: string,
    action: "publish" | "pause" | "end" | "archive" | "copy",
  ) {
    return request<import("./promotion-types").PromotionCampaign>(
      `/admin/promotions/${encodeURIComponent(id)}/${action}`,
      { method: "POST" },
    );
  },
  audience(id: string, userIds?: string[]) {
    return request<import("./promotion-types").AudiencePreview>(
      `/admin/promotions/${encodeURIComponent(id)}/audience-preview`,
      { method: "POST", body: JSON.stringify({ userIds }) },
    );
  },
  issue(
    id: string,
    input: {
      userIds?: string[];
      reason: string;
      idempotencyKey: string;
      previewToken: string;
    },
  ) {
    return request<import("./promotion-types").DistributionJob>(
      `/admin/promotions/${encodeURIComponent(id)}/issue`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  jobs(id: string) {
    return request<
      import("./promotion-types").PromotionPage<
        import("./promotion-types").DistributionJob
      >
    >(`/admin/promotions/${encodeURIComponent(id)}/distribution-jobs`);
  },
  recipients(id: string) {
    return request<
      import("./promotion-types").PromotionPage<
        import("./voucher-types").SavedVoucher
      >
    >(`/admin/promotions/${encodeURIComponent(id)}/recipients`);
  },
  stats(id?: string, parameters = "") {
    return request<import("./promotion-types").PromotionStats>(
      `/admin/promotions/${id ? `${encodeURIComponent(id)}/stats` : "analytics"}${parameters ? `?${parameters}` : ""}`,
    );
  },
  redemptions(id: string) {
    return request<
      import("./promotion-types").PromotionPage<
        import("./promotion-types").PromotionTransaction
      >
    >(`/admin/promotions/${encodeURIComponent(id)}/redemptions`);
  },
  audit() {
    return request<
      import("./promotion-types").PromotionPage<
        import("./promotion-types").PromotionAudit
      >
    >("/admin/promotions/audit");
  },
  services() {
    return request<{ code: string; name: string }[]>(
      "/admin/promotions/services",
    );
  },
  settings() {
    return request<{
      maxImageBytes: number;
      timezone: string;
      eligibleRoles: string[];
      excludedEmployees: boolean;
    }>("/admin/promotions/settings");
  },
  media(page = 1) {
    return request<
      import("./promotion-types").PromotionPage<
        import("./promotion-types").PromotionMedia
      >
    >(`/admin/promotion-media?page=${page}&pageSize=20`);
  },
  upload(file: File, altText: string) {
    return request<import("./promotion-types").PromotionMedia>(
      `/admin/promotion-media?filename=${encodeURIComponent(file.name)}&altText=${encodeURIComponent(altText)}`,
      { method: "POST", body: file, headers: { "Content-Type": file.type } },
    );
  },
  deleteMedia(id: string) {
    return request<{ status: string }>(
      `/admin/promotion-media/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },
};

export const membershipApi = {
  plans() {
    return request<import("./types").MembershipPlanCatalog>(
      "/memberships/plans",
      { cache: "no-store" },
    );
  },
  removeMessage(id: string) {
    return request<{ status: string }>(
      `/community/chat/messages/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },
  publishPlan(plan: Omit<import("./types").MembershipPlan, "id" | "active">) {
    return request<import("./types").MembershipPlan>(
      "/admin/membership-plans",
      { method: "POST", body: JSON.stringify(plan) },
    );
  },
  retirePlan(id: string) {
    return request<{ status: string }>(
      `/admin/membership-plans/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },
  overview() {
    return request<import("./types").MembershipOverview>("/memberships/me", {
      cache: "no-store",
    });
  },
  quote(planId: string, renewalOptIn = false, voucherId?: string | null) {
    return request<import("./types").MembershipQuote>(
      `/memberships/plans/${encodeURIComponent(planId)}/quote`,
      {
        method: "POST",
        body: JSON.stringify({
          renewalOptIn,
          ...(voucherId ? { voucherId } : {}),
        }),
      },
    );
  },
  purchase(
    planId: string,
    key: string,
    input: {
      expectedAmountMinor: number;
      renewalOptIn: boolean;
      voucherId?: string | null;
    },
  ) {
    return request<import("./types").MembershipState>(
      `/memberships/plans/${encodeURIComponent(planId)}/purchases`,
      {
        method: "POST",
        headers: { "Idempotency-Key": key },
        body: JSON.stringify(input),
      },
    );
  },
  submitDiamondApplication(statement: string) {
    return request<import("./types").DiamondApplication>(
      "/memberships/diamond-applications",
      { method: "POST", body: JSON.stringify({ statement }) },
    );
  },
  myDiamondApplications() {
    return request<import("./types").DiamondApplicationList>(
      "/memberships/diamond-applications/me",
      { cache: "no-store" },
    );
  },
  diamondApplications(status?: import("./types").DiamondApplicationStatus) {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return request<import("./types").DiamondApplicationList>(
      `/admin/memberships/diamond-applications${query}`,
      { cache: "no-store" },
    );
  },
  reviewDiamondApplication(
    id: string,
    action: "approve" | "reject" | "request-info",
    note: string,
  ) {
    return request<import("./types").DiamondApplication>(
      `/admin/memberships/diamond-applications/${encodeURIComponent(id)}/${action}`,
      { method: "POST", body: JSON.stringify({ note }) },
    );
  },
  myBenefitRequests() {
    return request<import("./types").MembershipBenefitRequestList>(
      "/memberships/benefit-requests/me",
      { cache: "no-store" },
    );
  },
  submitBenefitRequest(
    benefit: import("./types").MembershipBenefitCode,
    statement: string,
  ) {
    return request<import("./types").MembershipBenefitRequest>(
      "/memberships/benefit-requests",
      { method: "POST", body: JSON.stringify({ benefit, statement }) },
    );
  },
  collaborationNeeds() {
    return request<import("./types").MembershipCollaborationNeedList>(
      "/memberships/collaboration-needs",
      { cache: "no-store" },
    );
  },
  benefitRequests(status?: import("./types").MembershipBenefitRequestStatus) {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return request<import("./types").MembershipBenefitRequestList>(
      `/admin/memberships/benefit-requests${query}`,
      { cache: "no-store" },
    );
  },
  reviewBenefitRequest(
    id: string,
    action: "approve" | "reject" | "request-info" | "complete",
    note: string,
  ) {
    return request<import("./types").MembershipBenefitRequest>(
      `/admin/memberships/benefit-requests/${encodeURIComponent(id)}/${action}`,
      { method: "POST", body: JSON.stringify({ note }) },
    );
  },
  chatAccess(room: import("./types").CommunityChatRoom) {
    return request<import("./types").CommunityChatRoomAccess>(
      `/community/chat/${room}/access`,
      { cache: "no-store" },
    );
  },
  chatAccessUsers(query: string, signal?: AbortSignal) {
    return request<import("./types").CommunityChatRoomUserCandidate[]>(
      `/admin/memberships/chat-access/users?q=${encodeURIComponent(query)}`,
      { signal, cache: "no-store" },
    );
  },
  chatAccessGrants(room?: import("./types").CommunityChatRoom) {
    const query = room ? `?room=${encodeURIComponent(room)}` : "";
    return request<import("./types").CommunityChatRoomGrant[]>(
      `/admin/memberships/chat-access${query}`,
      { cache: "no-store" },
    );
  },
  grantChatAccess(input: {
    userId: string;
    room: import("./types").CommunityChatRoom;
    reason: string;
  }) {
    return request<import("./types").CommunityChatRoomGrant>(
      "/admin/memberships/chat-access",
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  revokeChatAccess(
    userId: string,
    room: import("./types").CommunityChatRoom,
    reason: string,
  ) {
    return request<import("./types").CommunityChatRoomGrant>(
      `/admin/memberships/chat-access/${encodeURIComponent(room)}/${encodeURIComponent(userId)}`,
      { method: "DELETE", body: JSON.stringify({ reason }) },
    );
  },
  messages(
    room: import("./types").CommunityChatRoom,
    options: { cursor?: string | null; limit?: number } = {},
  ) {
    const query = new URLSearchParams();
    if (options.limit !== undefined) query.set("limit", String(options.limit));
    if (options.cursor) query.set("cursor", options.cursor);
    const suffix = query.size ? `?${query.toString()}` : "";
    return request<import("./types").CommunityChatPage>(
      `/community/chat/${room}/messages${suffix}`,
    );
  },
  send(
    room: import("./types").CommunityChatRoom,
    body: string,
    clientMessageId?: string,
  ) {
    return request<import("./types").CommunityChatMessage>(
      `/community/chat/${room}/messages`,
      { method: "POST", body: JSON.stringify({ body, clientMessageId }) },
    );
  },
  editMessage(id: string, body: string) {
    return request<import("./types").CommunityChatMessage>(
      `/community/chat/messages/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify({ body }) },
    );
  },
};

export const communityEventsApi = {
  list(page = 1) {
    return requestPaginated<{ events: import("./types").CommunityEvent[] }>(
      `/events?page=${page}&pageSize=20`,
    );
  },
  async myRegistrations() {
    const pageSize = 100;
    const first = await requestPaginated<{
      registrations: import("./types").MyCommunityEventRegistration[];
    }>(`/events/me/registrations?page=1&pageSize=${pageSize}`);
    const pageCount = Math.ceil(first.meta.total / pageSize);
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
        requestPaginated<{
          registrations: import("./types").MyCommunityEventRegistration[];
        }>(`/events/me/registrations?page=${index + 2}&pageSize=${pageSize}`),
      ),
    );
    return {
      registrations: [
        ...first.data.registrations,
        ...rest.flatMap((page) => page.data.registrations),
      ],
    };
  },
  register(eventId: string) {
    return request<import("./types").CommunityEventRegistration>(
      `/events/${encodeURIComponent(eventId)}/registrations`,
      { method: "POST" },
    );
  },
  cancelRegistration(eventId: string) {
    return request<import("./types").CommunityEventRegistration>(
      `/events/${encodeURIComponent(eventId)}/registrations/me`,
      { method: "DELETE" },
    );
  },
  adminList(page = 1) {
    return requestPaginated<{ events: import("./types").CommunityEvent[] }>(
      `/admin/events?page=${page}&pageSize=20`,
    );
  },
  create(input: import("./types").CommunityEventInput) {
    return request<import("./types").CommunityEvent>("/admin/events", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: Partial<import("./types").CommunityEventInput>) {
    return request<import("./types").CommunityEvent>(
      `/admin/events/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  publish(id: string) {
    return request<import("./types").CommunityEvent>(
      `/admin/events/${encodeURIComponent(id)}/publish`,
      { method: "POST" },
    );
  },
  cancel(id: string) {
    return request<import("./types").CommunityEvent>(
      `/admin/events/${encodeURIComponent(id)}/cancel`,
      { method: "POST" },
    );
  },
};

export const walletApi = {
  resume(id: string) {
    return request<import("./types").WalletTopup>(
      `/wallet/topups/${encodeURIComponent(id)}/checkout`,
      { method: "POST" },
    );
  },
  summary() {
    return request<import("./types").WalletSummary>("/wallet", {
      cache: "no-store",
    });
  },
  topup(amountMinor: number, key: string) {
    return request<import("./types").WalletTopup>("/wallet/topups", {
      method: "POST",
      headers: { "Idempotency-Key": key },
      body: JSON.stringify({ amountMinor }),
    });
  },
  reconcile(id: string) {
    return request<import("./types").WalletTopup>(
      `/wallet/topups/${encodeURIComponent(id)}/reconcile`,
      { method: "POST" },
    );
  },
  pay(orderId: string, key: string) {
    return request<PaymentOrder>(
      `/payment-orders/${encodeURIComponent(orderId)}/wallet-payment`,
      { method: "POST", headers: { "Idempotency-Key": key } },
    );
  },
  simulateTestPayment(orderId: string, outcome: "SUCCESS" | "FAILURE") {
    return request<PaymentOrder>(
      `/payment-orders/${encodeURIComponent(orderId)}/test-simulation`,
      { method: "POST", body: JSON.stringify({ outcome }) },
    );
  },
};

export const withdrawalApi = {
  banks() {
    return request<import("./types").WalletBank[]>("/wallet/banks");
  },
  bankAccounts() {
    return request<import("./types").WalletBankAccount[]>(
      "/wallet/bank-accounts",
      { cache: "no-store" },
    );
  },
  addBankAccount(input: {
    bankBin: string;
    accountNumber: string;
    accountName: string;
    isDefault: boolean;
  }) {
    return request<import("./types").WalletBankAccount>(
      "/wallet/bank-accounts",
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  setDefaultBankAccount(id: string) {
    return request<import("./types").WalletBankAccount>(
      `/wallet/bank-accounts/${encodeURIComponent(id)}/default`,
      { method: "PATCH" },
    );
  },
  disableBankAccount(id: string) {
    return request<import("./types").WalletBankAccount>(
      `/wallet/bank-accounts/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },
  settings() {
    return request<import("./types").WalletWithdrawalSettings>(
      "/wallet/withdrawal-settings",
      { cache: "no-store" },
    );
  },
  list() {
    return request<import("./types").WalletWithdrawal[]>(
      "/wallet/withdrawals?limit=50&offset=0",
      { cache: "no-store" },
    );
  },
  create(bankAccountId: string, amountMinor: number, key: string) {
    return request<import("./types").WalletWithdrawal>("/wallet/withdrawals", {
      method: "POST",
      headers: { "Idempotency-Key": key },
      body: JSON.stringify({ bankAccountId, amountMinor }),
    });
  },
  cancel(id: string) {
    return request<import("./types").WalletWithdrawal>(
      `/wallet/withdrawals/${encodeURIComponent(id)}/cancel`,
      { method: "POST" },
    );
  },
};

export const affiliateApi = {
  me() {
    return request<import("./types").AffiliateSummary>("/affiliate/me", {
      cache: "no-store",
    });
  },
  referrals() {
    return request<import("./types").AffiliateReferral[]>(
      "/affiliate/me/referrals?limit=50&offset=0",
      { cache: "no-store" },
    );
  },
  commissions() {
    return request<import("./types").AffiliateCommission[]>(
      "/affiliate/me/commissions?limit=50",
      { cache: "no-store" },
    );
  },
  recordReferralClick(referralCode: string, eventId: string) {
    return request<{ id: string; createdAt: string }>(
      "/affiliate/referral-clicks",
      { method: "POST", body: JSON.stringify({ referralCode, eventId }) },
    );
  },
  claimReferral(referralCode: string, clickId?: string) {
    return request<{
      id: string;
      affiliateUserId: string;
      referredUserId: string;
      referralCodeSnapshot: string;
      attributedAt: string;
      expiresAt: string;
    }>("/affiliate/referrals/claim", {
      method: "POST",
      body: JSON.stringify({ referralCode, ...(clickId ? { clickId } : {}) }),
    });
  },
};

export const adminAffiliateApi = {
  profiles(
    filters: { search?: string; status?: string; offset?: number } = {},
  ) {
    const parameters = new URLSearchParams({
      limit: "50",
      offset: String(filters.offset ?? 0),
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.status) parameters.set("status", filters.status);
    return request<import("./types").AdminAffiliateProfile[]>(
      `/admin/affiliate/profiles?${parameters.toString()}`,
      { cache: "no-store" },
    );
  },
  profile(userId: string) {
    return request<import("./types").AdminAffiliateProfile>(
      `/admin/affiliate/profiles/${encodeURIComponent(userId)}`,
      { cache: "no-store" },
    );
  },
  profileReferrals(userId: string) {
    return request<import("./types").AffiliateReferral[]>(
      `/admin/affiliate/profiles/${encodeURIComponent(userId)}/referrals?limit=50&offset=0`,
      { cache: "no-store" },
    );
  },
  profileStatusHistory(userId: string) {
    return request<import("./types").AffiliateProfileStatusChange[]>(
      `/admin/affiliate/profiles/${encodeURIComponent(userId)}/status-history?limit=50`,
      { cache: "no-store" },
    );
  },
  suspend(userId: string, reason: string) {
    return request<import("./types").AdminAffiliateProfile>(
      `/admin/affiliate/profiles/${encodeURIComponent(userId)}/suspend`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  restore(userId: string, reason: string) {
    return request<import("./types").AdminAffiliateProfile>(
      `/admin/affiliate/profiles/${encodeURIComponent(userId)}/restore`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  commissions(filters: { status?: string; affiliateUserId?: string } = {}) {
    const parameters = new URLSearchParams({ limit: "50" });
    if (filters.status) parameters.set("status", filters.status);
    if (filters.affiliateUserId)
      parameters.set("affiliateUserId", filters.affiliateUserId);
    return request<import("./types").AdminAffiliateCommission[]>(
      `/admin/affiliate/commissions?${parameters.toString()}`,
      { cache: "no-store" },
    );
  },
  approveCommission(commissionId: string) {
    return request<import("./types").AdminAffiliateCommission>(
      `/admin/affiliate/commissions/${encodeURIComponent(commissionId)}/approve`,
      { method: "POST" },
    );
  },
  rejectCommission(commissionId: string, reason: string) {
    return request<import("./types").AdminAffiliateCommission>(
      `/admin/affiliate/commissions/${encodeURIComponent(commissionId)}/reject`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  reverseCommission(commissionId: string, reason: string) {
    return request<import("./types").AdminAffiliateCommission>(
      `/admin/affiliate/commissions/${encodeURIComponent(commissionId)}/reverse`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  commissionRules() {
    return request<import("./types").AffiliateCommissionRuleSet[]>(
      "/admin/affiliate/commission-rules",
      { cache: "no-store" },
    );
  },
  createCommissionRules(
    input: import("./types").AffiliateCommissionRuleSetInput,
  ) {
    return request<import("./types").AffiliateCommissionRuleSet>(
      "/admin/affiliate/commission-rules",
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  publishCommissionRules(ruleSetId: string) {
    return request<import("./types").AffiliateCommissionRuleSet>(
      `/admin/affiliate/commission-rules/${encodeURIComponent(ruleSetId)}/publish`,
      { method: "POST" },
    );
  },
};

export const adminWithdrawalApi = {
  list(status = "PENDING_REVIEW") {
    return request<import("./types").WalletWithdrawal[]>(
      `/admin/withdrawals?status=${encodeURIComponent(status)}&limit=50&offset=0`,
      { cache: "no-store" },
    );
  },
  detail(id: string) {
    return request<import("./types").AdminWalletWithdrawal>(
      `/admin/withdrawals/${encodeURIComponent(id)}`,
      { cache: "no-store" },
    );
  },
  approve(id: string) {
    return request<import("./types").WalletWithdrawal>(
      `/admin/withdrawals/${encodeURIComponent(id)}/approve`,
      { method: "POST" },
    );
  },
  dispatchPayout(id: string) {
    return request<import("./types").WalletWithdrawal>(
      `/admin/withdrawals/${encodeURIComponent(id)}/payout`,
      { method: "POST" },
    );
  },
  verifyBank(id: string, evidenceReference: string) {
    return request<import("./types").WalletBankAccount>(
      `/admin/withdrawals/${encodeURIComponent(id)}/verify-bank`,
      { method: "POST", body: JSON.stringify({ evidenceReference }) },
    );
  },
  reviewIdentity(
    userId: string,
    input: {
      status: "VERIFIED" | "REJECTED";
      evidenceReference: string;
      reason: string;
    },
  ) {
    return request<import("./types").FinancialIdentityReview>(
      `/admin/finance/users/${encodeURIComponent(userId)}/identity-verification`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  reject(id: string, reason: string) {
    return request<import("./types").WalletWithdrawal>(
      `/admin/withdrawals/${encodeURIComponent(id)}/reject`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
};

export const adminFinanceApi = {
  settings() {
    return request<import("./types").WalletWithdrawalSettings>(
      "/admin/finance/settings",
      { cache: "no-store" },
    );
  },
  updateSettings(input: import("./types").FinanceSettingsUpdateInput) {
    return request<import("./types").WalletWithdrawalSettings>(
      "/admin/finance/settings",
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  saveBank(input: {
    bankBin: string;
    bankName: string;
    sourceReference: string;
    isEnabled: boolean;
  }) {
    return request<import("./types").WalletBank>("/admin/finance/banks", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  reconciliation() {
    return request<import("./types").FinanceReconciliation>(
      "/admin/payouts/reconciliation",
      { cache: "no-store" },
    );
  },
};

export const walletLinkApi = {
  currentWallet() {
    return request<BlockchainWalletLink | null>("/blockchain/wallet");
  },
  issueWalletChallenge(walletAddress: string, chainId: number) {
    return request<BlockchainWalletChallenge>("/blockchain/wallet-challenges", {
      method: "POST",
      body: JSON.stringify({ walletAddress, chainId }),
    });
  },
  verifyWalletLink(input: {
    challengeId: string;
    nonce: string;
    signature: string;
  }) {
    return request<BlockchainWalletLink>("/blockchain/wallet-links", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  revokeCurrentWallet() {
    return request<BlockchainWalletLink>("/blockchain/wallet", {
      method: "DELETE",
    });
  },
};

export const proofRegistrySigningApi = {
  queue() {
    return request<THVProofRegistryQueueItem[]>(
      "/blockchain/proof-registry/signing-queue",
    );
  },
  prepareIntent(dossierId: string, version: number, connectedWallet: string) {
    return request<THVProofRegistryIntent>(
      `/blockchain/proof-registry/dossiers/${encodeURIComponent(dossierId)}/versions/${version}/intents`,
      {
        method: "POST",
        body: JSON.stringify({ connectedWallet }),
      },
    );
  },
  submitTransaction(input: {
    transactionId: string;
    intentId: string;
    transactionHash: string;
    connectedWallet: string;
  }) {
    return request<BlockchainSigningStatus>(
      `/blockchain/proof-registry/transactions/${encodeURIComponent(input.transactionId)}/submissions`,
      {
        method: "POST",
        body: JSON.stringify({
          intentId: input.intentId,
          transactionHash: input.transactionHash,
          connectedWallet: input.connectedWallet,
        }),
      },
    );
  },
  status(transactionId: string) {
    return request<BlockchainSigningStatus>(
      `/blockchain/proof-registry/transactions/${encodeURIComponent(transactionId)}/status`,
    );
  },
};

export const cmsApi = {
  list(page = 1) {
    return requestPaginated<CmsPost[]>(
      `/admin/cms/posts?page=${page}&pageSize=20`,
    );
  },
  create(input: CmsPostInput) {
    return request<CmsPost>("/admin/cms/posts", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  publish(id: string) {
    return request<CmsPost>(`/admin/cms/posts/${id}/publish`, {
      method: "POST",
    });
  },
  listPages() {
    return request<CmsPage[]>("/admin/cms/pages");
  },
  createPage(input: { title: string; slug: string; bodyHtml: string }) {
    return request<CmsPage>("/admin/cms/pages", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  publishPage(id: string) {
    return request<CmsPage>(`/admin/cms/pages/${id}/publish`, {
      method: "POST",
    });
  },
  listBanners() {
    return request<CmsBanner[]>("/admin/cms/banners");
  },
  createBanner(input: {
    title: string;
    slug: string;
    imageUrl: string;
    linkUrl: string | null;
  }) {
    return request<CmsBanner>("/admin/cms/banners", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  publishBanner(id: string) {
    return request<CmsBanner>(`/admin/cms/banners/${id}/publish`, {
      method: "POST",
    });
  },
  listCategories() {
    return request<CmsCategory[]>("/admin/cms/categories");
  },
  createCategory(input: {
    name: string;
    slug: string;
    description: string | null;
  }) {
    return request<CmsCategory>("/admin/cms/categories", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};

function guideQuery(
  filters: CmsGuideListFilters & {
    status?: CmsGuideStatus;
    audience?: CmsGuideAudience;
  } = {},
): string {
  const query = new URLSearchParams();
  if (filters.page) query.set("page", String(filters.page));
  if (filters.pageSize) query.set("pageSize", String(filters.pageSize));
  if (filters.query?.trim()) query.set("q", filters.query.trim());
  if (filters.category) query.set("category", filters.category);
  if (filters.status) query.set("status", filters.status);
  if (filters.audience) query.set("audience", filters.audience);
  const value = query.toString();
  return value ? `?${value}` : "";
}

export const guideApi = {
  publicList(filters: CmsGuideListFilters = {}) {
    return requestPaginated<CmsGuideArticle[]>(
      `/public/guide/articles${guideQuery(filters)}`,
    );
  },
  publicArticle(slug: string) {
    return request<CmsGuideArticle>(
      `/public/guide/articles/${encodeURIComponent(slug)}`,
    );
  },
  accessibleList(filters: CmsGuideListFilters = {}) {
    return requestPaginated<CmsGuideArticle[]>(
      `/guide/articles${guideQuery(filters)}`,
    );
  },
  accessibleArticle(slug: string) {
    return request<CmsGuideArticle>(
      `/guide/articles/${encodeURIComponent(slug)}`,
    );
  },
  submitFeedback(
    slug: string,
    input: { helpful: boolean; comment?: string | null; clientToken: string },
  ) {
    return request<{ accepted: boolean }>(
      `/public/guide/articles/${encodeURIComponent(slug)}/feedback`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  adminList(filters: CmsGuideAdminFilters = {}) {
    return requestPaginated<CmsGuideArticle[]>(
      `/admin/cms/guide-articles${guideQuery(filters)}`,
    );
  },
  adminFeedback(articleId: string, page = 1) {
    return requestPaginated<CmsGuideFeedback[]>(
      `/admin/cms/guide-articles/${encodeURIComponent(articleId)}/feedback?page=${page}&pageSize=20`,
    );
  },
  create(input: CmsGuideArticleInput) {
    return request<CmsGuideArticle>("/admin/cms/guide-articles", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: CmsGuideArticleInput) {
    return request<CmsGuideArticle>(`/admin/cms/guide-articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
  setStatus(id: string, status: CmsGuideStatus) {
    return request<CmsGuideArticle>(`/admin/cms/guide-articles/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
  delete(id: string) {
    return request<boolean>(`/admin/cms/guide-articles/${id}`, {
      method: "DELETE",
    });
  },
};

export const operationsApi = {
  metrics() {
    return request<OperationsMetrics>("/admin/operations/metrics");
  },
  listJobs(page = 1) {
    return requestPaginated<DurableJobSummary[]>(
      `/admin/operations/jobs?page=${page}&pageSize=20`,
    );
  },
  replayJob(id: string, input: JobActionInput) {
    return request(`/admin/operations/jobs/${id}/replays`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  cancelJob(id: string, input: JobActionInput) {
    return request(`/admin/operations/jobs/${id}/cancellations`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};

export const notificationApi = {
  list(page = 1, pageSize = 20, unreadOnly = false) {
    return requestPaginated<NotificationItem[]>(
      `/notifications?page=${page}&pageSize=${pageSize}&unreadOnly=${unreadOnly}`,
    );
  },
  unreadCount() {
    return request<{ unreadCount: number }>("/notifications/unread-count");
  },
  markRead(id: string) {
    return request<NotificationItem>(`/notifications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ read: true }),
    });
  },
  markAllRead() {
    return request<{ updatedCount: number }>("/notifications/read-all", {
      method: "PATCH",
    });
  },
};

export const auditApi = {
  list(filters: AuditListFilters = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.actorUserId) parameters.set("actorUserId", filters.actorUserId);
    if (filters.action) parameters.set("action", filters.action);
    if (filters.resourceType)
      parameters.set("resourceType", filters.resourceType);
    if (filters.resourceId) parameters.set("resourceId", filters.resourceId);
    if (filters.createdFrom) parameters.set("createdFrom", filters.createdFrom);
    if (filters.createdTo) parameters.set("createdTo", filters.createdTo);
    if (filters.includeAccessEvents !== undefined)
      parameters.set(
        "includeAccessEvents",
        String(filters.includeAccessEvents),
      );
    return requestPaginated<AuditLogItem[]>(
      `/admin/audit?${parameters.toString()}`,
    );
  },
  checkIntegrity(limit = 1_000) {
    return request<AuditIntegrityCheck>(
      `/admin/audit/integrity-checks?limit=${limit}`,
      { method: "POST" },
    );
  },
};

export const adminUsersApi = {
  list(filters: AdminUserListFilters = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.provider) parameters.set("provider", filters.provider);
    if (filters.verified !== undefined)
      parameters.set("verified", String(filters.verified));
    if (filters.createdFrom) parameters.set("createdFrom", filters.createdFrom);
    if (filters.createdTo) parameters.set("createdTo", filters.createdTo);
    if (filters.sortBy) parameters.set("sortBy", filters.sortBy);
    if (filters.sortOrder) parameters.set("sortOrder", filters.sortOrder);
    return requestPaginated<AdminUser[]>(
      `/admin/users?${parameters.toString()}`,
    );
  },
  detail(userId: string) {
    return request<AdminUser>(`/admin/users/${encodeURIComponent(userId)}`);
  },
  changeStatus(
    userId: string,
    input: {
      status: "ACTIVE" | "SUSPENDED";
      expectedStatus: AdminUser["status"];
      reason: string;
    },
  ) {
    return request<AdminUser>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  setSubmissionFeeTestExemption(userId: string, enabled: boolean) {
    return request<AdminUser>(
      `/admin/users/${encodeURIComponent(userId)}/submission-fee-test-exemption`,
      { method: "PATCH", body: JSON.stringify({ enabled }) },
    );
  },
};

export const adminAnnouncementsApi = {
  preview(target: AnnouncementTarget) {
    return request<{ recipientCount: number }>("/admin/notifications/preview", {
      method: "POST",
      body: JSON.stringify(target),
    });
  },
  send(input: AnnouncementSendInput) {
    return request<AnnouncementReceipt>("/admin/notifications", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};

export const staffAccountsApi = {
  list(
    filters: {
      page?: number;
      pageSize?: number;
      query?: string;
      role?: StaffAccountRole;
      status?: StaffAccountStatus;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.query) parameters.set("query", filters.query);
    if (filters.role) parameters.set("role", filters.role);
    if (filters.status) parameters.set("status", filters.status);
    return requestPaginated<StaffAccount[]>(
      `/admin/staff-accounts?${parameters.toString()}`,
    );
  },
  update(
    userId: string,
    input: { status: "ACTIVE" | "SUSPENDED" | "DISABLED" },
  ) {
    return request<StaffAccount>(`/admin/staff-accounts/${userId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  requestRoleChange(
    userId: string,
    requestedRole: StaffAccountRole | "SUPER_ADMIN",
    reason: string,
  ) {
    return request<PrivilegedAction>(
      `/admin/staff-accounts/${userId}/privileged-actions`,
      {
        method: "POST",
        body: JSON.stringify({
          action: "ROLE_CHANGE",
          requestedRole,
          reason,
        }),
      },
    );
  },
  listPendingActions(page = 1, pageSize = 20) {
    return requestPaginated<PrivilegedAction[]>(
      `/admin/staff-accounts/privileged-actions/pending?page=${page}&pageSize=${pageSize}`,
    );
  },
  approveAction(actionId: string) {
    return request<PrivilegedAction>(
      `/admin/staff-accounts/privileged-actions/${actionId}/approve`,
      { method: "POST" },
    );
  },
};

export const staffInvitationsApi = {
  list(page = 1, pageSize = 20) {
    return requestPaginated<StaffInvitation[]>(
      `/admin/staff-invitations?page=${page}&pageSize=${pageSize}`,
    );
  },
  create(input: { email: string; role: StaffAccountRole }) {
    return request<StaffInvitation>("/admin/staff-invitations", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  createTestApplicant(email: string) {
    return request<import("./types").StaffInvitation>(
      "/admin/test-applicant-invitations",
      { method: "POST", body: JSON.stringify({ email }) },
    );
  },
  resend(invitationId: string) {
    return request<StaffInvitation>(
      `/admin/staff-invitations/${invitationId}/resend`,
      { method: "POST" },
    );
  },
  revoke(invitationId: string) {
    return request<StaffInvitation>(
      `/admin/staff-invitations/${invitationId}/revoke`,
      { method: "POST" },
    );
  },
  accept(invitationId: string) {
    return request<{ status: "ACCEPTED" }>(
      `/auth/staff-invitations/${encodeURIComponent(invitationId)}/accept`,
      { method: "POST" },
    );
  },
  decline(invitationId: string) {
    return request<{ status: "DECLINED" }>(
      `/auth/staff-invitations/${encodeURIComponent(invitationId)}/decline`,
      { method: "POST" },
    );
  },
};

export const employeeInvitationsApi = {
  create(email: string) {
    return request<StaffInvitation>("/admin/employee-invitations", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
};

export const profileApi = {
  get() {
    return request<UserProfile>("/users/me");
  },
  update(profile: ProfileUpdate) {
    return request<UserProfile>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(profile),
    });
  },
  updateAvatar(profile: ProfileAvatarUpdate) {
    return request<UserProfile>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(profile),
    });
  },
};

async function uploadHistoricalImportFile(
  file: File,
  idempotencyKey: string,
  allowRefresh = true,
): Promise<HistoricalImportUpload> {
  const headers = new Headers({
    "Content-Type": "application/octet-stream",
    "Idempotency-Key": idempotencyKey,
    "X-Filename": encodeURIComponent(file.name),
  });
  const csrfToken = readCookie(CSRF_COOKIE_NAME);
  if (csrfToken) headers.set("X-CSRF-Token", csrfToken);
  const response = await fetch(
    `${API_ROOT}/historical-nominations/imports/upload`,
    {
      method: "POST",
      credentials: "include",
      headers,
      body: file,
      signal: AbortSignal.timeout(60_000),
    },
  );
  if (
    response.status === 401 &&
    allowRefresh &&
    Boolean(readCookie(CSRF_COOKIE_NAME))
  ) {
    try {
      await refreshSession();
      return uploadHistoricalImportFile(file, idempotencyKey, false);
    } catch {
      // Parse and report the original upload response.
    }
  }
  return (await parseResponse<HistoricalImportUpload>(response)).data;
}

export const historicalNominationApi = {
  dashboardSummary() {
    return request<HistoricalWorkspaceSummary>(
      "/historical-nominations/dashboard-summary",
    );
  },
  list(
    filters: {
      page?: number;
      pageSize?: number;
      query?: string;
      status?: HistoricalNominationStatus;
      publicationStatus?: string;
      year?: number;
      categoryId?: string;
      dossierTypeId?: string;
    } = {},
  ) {
    const params = new URLSearchParams();
    if (filters.page) params.set("page", String(filters.page));
    if (filters.pageSize) params.set("page_size", String(filters.pageSize));
    if (filters.query?.trim()) params.set("query", filters.query.trim());
    if (filters.status) params.set("status", filters.status);
    if (filters.publicationStatus) {
      params.set("publication_status", filters.publicationStatus);
    }
    if (filters.year) params.set("year", String(filters.year));
    if (filters.categoryId) params.set("category_id", filters.categoryId);
    if (filters.dossierTypeId) {
      params.set("dossier_type_id", filters.dossierTypeId);
    }
    return request<HistoricalNomination[]>(
      `/historical-nominations${params.size ? `?${params}` : ""}`,
    );
  },
  mediaLibrary(
    filters: {
      page?: number;
      pageSize?: number;
      query?: string;
      kind?: HistoricalMediaKind;
    } = {},
  ) {
    const params = new URLSearchParams();
    if (filters.page) params.set("page", String(filters.page));
    if (filters.pageSize) params.set("page_size", String(filters.pageSize));
    if (filters.query?.trim()) params.set("query", filters.query.trim());
    if (filters.kind) params.set("media_kind", filters.kind);
    return requestPaginated<HistoricalMediaLibraryItem[]>(
      `/historical-nominations/media-library${params.size ? `?${params}` : ""}`,
    );
  },
  awardsLibrary(
    filters: {
      page?: number;
      pageSize?: number;
      query?: string;
    } = {},
  ) {
    const params = new URLSearchParams();
    if (filters.page) params.set("page", String(filters.page));
    if (filters.pageSize) params.set("page_size", String(filters.pageSize));
    if (filters.query?.trim()) params.set("query", filters.query.trim());
    return requestPaginated<HistoricalAwardLibraryItem[]>(
      `/historical-nominations/awards-library${params.size ? `?${params}` : ""}`,
    );
  },
  reviewQueue(page = 1, pageSize = 25) {
    return request<HistoricalNomination[]>(
      `/historical-nominations/review-queue?page=${page}&page_size=${pageSize}`,
    );
  },
  get(id: string) {
    return request<HistoricalNomination>(
      `/historical-nominations/${encodeURIComponent(id)}`,
      { cache: "no-store" },
    );
  },
  create(input: HistoricalNominationInput, idempotencyKey?: string) {
    return request<HistoricalNomination>("/historical-nominations", {
      method: "POST",
      headers: idempotencyKey
        ? { "Idempotency-Key": idempotencyKey }
        : undefined,
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: Partial<HistoricalNominationInput>) {
    return request<HistoricalNomination>(
      `/historical-nominations/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  submit(id: string) {
    return request<HistoricalNomination>(
      `/historical-nominations/${encodeURIComponent(id)}/submit`,
      { method: "POST" },
    );
  },
  review(
    id: string,
    action: "VERIFY" | "REQUEST_CORRECTION" | "HOLD" | "REJECT",
    expectedUpdatedAt: string,
    reason?: string,
  ) {
    return request<HistoricalNomination>(
      `/historical-nominations/${encodeURIComponent(id)}/review`,
      {
        method: "POST",
        body: JSON.stringify({ action, expectedUpdatedAt, reason }),
      },
    );
  },
  approvePublicContent(
    id: string,
    input: HistoricalPublicContentApprovalInput,
  ) {
    return request<HistoricalPublicContentApproval>(
      `/historical-nominations/${encodeURIComponent(id)}/public-content`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  publicContentDraft(id: string) {
    return request<HistoricalPublicContentDraft | null>(
      `/historical-nominations/${encodeURIComponent(id)}/public-content-draft`,
    );
  },
  publish(
    id: string,
    expectedDraftUpdatedAt: string,
    expectedWorkVersion?: number | null,
  ) {
    return request<HistoricalPublication>(
      `/historical-nominations/${encodeURIComponent(id)}/publish`,
      {
        method: "POST",
        body: JSON.stringify({ expectedDraftUpdatedAt, expectedWorkVersion }),
      },
    );
  },
  hide(id: string, expectedWorkVersion: number) {
    return request<HistoricalPublication>(
      `/historical-nominations/${encodeURIComponent(id)}/hide`,
      {
        method: "POST",
        body: JSON.stringify({ expectedWorkVersion }),
      },
    );
  },
  publicContentVersions(id: string) {
    return request<HistoricalPublicContentVersion[]>(
      `/historical-nominations/${encodeURIComponent(id)}/public-content-versions`,
    );
  },
  publication(id: string) {
    return request<HistoricalPublication | null>(
      `/historical-nominations/${encodeURIComponent(id)}/publication`,
    );
  },
  recordActivity(id: string) {
    return request<HistoricalRecordActivity[]>(
      `/historical-nominations/${encodeURIComponent(id)}/activity`,
    );
  },
  restorePublicContentVersion(
    id: string,
    versionId: string,
    expectedDraftUpdatedAt?: string | null,
  ) {
    return request<HistoricalPublicContentDraft>(
      `/historical-nominations/${encodeURIComponent(id)}/public-content-versions/${encodeURIComponent(versionId)}/restore`,
      {
        method: "POST",
        body: JSON.stringify({ expectedDraftUpdatedAt }),
      },
    );
  },
  savePublicContentDraft(id: string, input: HistoricalPublicContentDraftInput) {
    return request<HistoricalPublicContentDraft>(
      `/historical-nominations/${encodeURIComponent(id)}/public-content-draft`,
      { method: "PUT", body: JSON.stringify(input) },
    );
  },
  submitPublicContentDraft(id: string, expectedUpdatedAt: string) {
    return request<HistoricalPublicContentDraft>(
      `/historical-nominations/${encodeURIComponent(id)}/public-content-draft/submit`,
      {
        method: "POST",
        body: JSON.stringify({ expectedUpdatedAt }),
      },
    );
  },
  archive(id: string, reason: string, expectedUpdatedAt: string) {
    return request<HistoricalNomination>(
      `/historical-nominations/${encodeURIComponent(id)}/archive`,
      {
        method: "POST",
        body: JSON.stringify({ reason, expectedUpdatedAt }),
      },
    );
  },
  deleteDraft(id: string, expectedUpdatedAt: string) {
    return request<{ deleted: boolean }>(
      `/historical-nominations/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        body: JSON.stringify({ expectedUpdatedAt }),
      },
    );
  },
  listPeople(id: string) {
    return request<HistoricalRelatedPerson[]>(
      `/historical-nominations/${encodeURIComponent(id)}/people`,
    );
  },
  findLinkableAccount(email: string) {
    return request<{ id: string; email: string }>(
      `/historical-nominations/linkable-account?${new URLSearchParams({ email })}`,
    );
  },
  linkAccount(
    id: string,
    personId: string,
    input: { userId: string; reason: string },
  ) {
    return request<HistoricalRelatedPerson>(
      `/historical-nominations/${encodeURIComponent(id)}/people/${encodeURIComponent(personId)}/account`,
      { method: "PUT", body: JSON.stringify(input) },
    );
  },
  mine(page = 1) {
    return requestPaginated<HistoricalLinkedRecord[]>(
      `/historical-nominations/mine?page=${page}&page_size=10`,
    );
  },
  addPerson(id: string, input: HistoricalRelatedPersonInput) {
    return request<HistoricalRelatedPerson>(
      `/historical-nominations/${encodeURIComponent(id)}/people`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  listAwards(id: string) {
    return request<HistoricalAward[]>(
      `/historical-nominations/${encodeURIComponent(id)}/awards`,
    );
  },
  addAward(id: string, input: HistoricalAwardInput) {
    return request<HistoricalAward>(
      `/historical-nominations/${encodeURIComponent(id)}/awards`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  updateAward(
    recordId: string,
    awardId: string,
    expectedUpdatedAt: string,
    input: HistoricalAwardInput,
  ) {
    return request<HistoricalAward>(
      `/historical-nominations/${encodeURIComponent(recordId)}/awards/${encodeURIComponent(awardId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ expectedUpdatedAt, ...input }),
      },
    );
  },
  reviewAward(
    recordId: string,
    awardId: string,
    action: "VERIFY" | "REQUEST_EVIDENCE" | "MARK_UNVERIFIABLE",
    reason?: string,
  ) {
    return request<HistoricalAward>(
      `/historical-nominations/${encodeURIComponent(recordId)}/awards/${encodeURIComponent(awardId)}/verification`,
      { method: "POST", body: JSON.stringify({ action, reason }) },
    );
  },
  listMedia(id: string) {
    return request<HistoricalMediaLink[]>(
      `/historical-nominations/${encodeURIComponent(id)}/media`,
    );
  },
  linkMedia(
    id: string,
    input: {
      mediaId: string;
      mediaKind: HistoricalMediaKind;
      awardId?: string | null;
      displayOrder?: number;
    },
  ) {
    return request<HistoricalMediaLink>(
      `/historical-nominations/${encodeURIComponent(id)}/media`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  unlinkMedia(id: string, linkId: string) {
    return request<{ unlinked: boolean }>(
      `/historical-nominations/${encodeURIComponent(id)}/media/${encodeURIComponent(linkId)}`,
      { method: "DELETE" },
    );
  },
  uploadImport(file: File, idempotencyKey: string) {
    return uploadHistoricalImportFile(file, idempotencyKey);
  },
  previewImport(batchId: string, columnMapping: Record<string, string>) {
    return request<HistoricalImportPreview>(
      `/historical-nominations/imports/${encodeURIComponent(batchId)}/preview`,
      { method: "POST", body: JSON.stringify({ columnMapping }) },
    );
  },
  confirmImport(batchId: string) {
    return request<HistoricalImportResult>(
      `/historical-nominations/imports/${encodeURIComponent(batchId)}/confirm`,
      { method: "POST" },
    );
  },
};

export const mediaApi = {
  createUploadSignature(intent: MediaUploadIntent) {
    return request<MediaUploadAuthorization>("/media/upload-signature", {
      method: "POST",
      body: JSON.stringify(intent),
    });
  },
  completeUpload(completion: MediaUploadCompletion) {
    return request<MediaAsset>("/media/complete", {
      method: "POST",
      body: JSON.stringify(completion),
    });
  },
  getAsset(mediaId: string) {
    return request<MediaAsset>(`/media/${mediaId}`);
  },
  deleteAsset(mediaId: string) {
    return request<{ status: "deleted" }>(`/media/${mediaId}`, {
      method: "DELETE",
    });
  },
  signedUrl(mediaId: string) {
    return request<SignedDelivery>(`/media/${mediaId}/signed-url`);
  },
  verifyDocument(mediaId: string, file: Blob) {
    return request<DocumentVerification>(
      `/media/${encodeURIComponent(mediaId)}/verifications`,
      {
        method: "POST",
        body: file,
        headers: { "Content-Type": "application/octet-stream" },
      },
    );
  },
};

export const organizationApi = {
  list(page = 1, pageSize = 20) {
    return requestPaginated<Organization[]>(
      `/organizations?page=${page}&pageSize=${pageSize}`,
    );
  },
  create(organization: OrganizationInput) {
    return request<Organization>("/organizations", {
      method: "POST",
      body: JSON.stringify(organization),
    });
  },
  update(organizationId: string, organization: OrganizationInput) {
    return request<Organization>(`/organizations/${organizationId}`, {
      method: "PATCH",
      body: JSON.stringify({
        legalName: organization.legalName,
        displayName: organization.displayName,
        taxCode: organization.taxCode,
      }),
    });
  },
  archive(organizationId: string) {
    return request<StatusData>(`/organizations/${organizationId}`, {
      method: "DELETE",
    });
  },
  listMembers(organizationId: string, page = 1, pageSize = 20) {
    return requestPaginated<OrganizationMember[]>(
      `/organizations/${organizationId}/members?page=${page}&pageSize=${pageSize}`,
    );
  },
  addMember(organizationId: string, member: MemberInput) {
    return request<OrganizationMember>(
      `/organizations/${organizationId}/members`,
      {
        method: "POST",
        body: JSON.stringify(member),
      },
    );
  },
  removeMember(organizationId: string, userId: string) {
    return request<StatusData>(
      `/organizations/${organizationId}/members/${userId}`,
      { method: "DELETE" },
    );
  },
};

export const nominationArchiveApi = {
  list(filters: Record<string, string> = {}) {
    return requestPaginated<import("./nomination-archive").ArchiveRecord[]>(
      `/admin/nomination-records?${new URLSearchParams(filters)}`,
    );
  },
  get(source: import("./nomination-archive").ArchiveSource, id: string) {
    return request<import("./nomination-archive").ArchiveRecord>(
      `/admin/nomination-records/${source}/${encodeURIComponent(id)}`,
    );
  },
  section(
    source: import("./nomination-archive").ArchiveSource,
    id: string,
    section: import("./nomination-archive").ArchiveSection,
    page = 1,
  ) {
    return requestPaginated<import("./nomination-archive").ArchiveEntry[]>(
      `/admin/nomination-records/${source}/${encodeURIComponent(id)}/${section}?page=${page}&page_size=25`,
    );
  },
};

export const dossierApi = {
  getPreparation() {
    return request<import("./types").DossierPreparationState>(
      "/dossiers/preparation",
      { cache: "no-store" },
    );
  },
  savePreparation(
    ownerUserId: string,
    expectedRevision: number,
    payload: import("./types").DossierPreparationPayload,
  ) {
    return request<import("./types").DossierPreparationState>(
      "/dossiers/preparation",
      {
        method: "PUT",
        body: JSON.stringify({ ownerUserId, expectedRevision, payload }),
      },
    );
  },
  submissionFee(dossierId: string) {
    return request<{
      feeRequired: boolean;
      feeAvailable: boolean;
      amountMinor: number;
      currency: string;
      description: string;
      policyId: string | null;
      policyVersionNo: number | null;
      feeWaived: boolean;
      grossAmountMinor: number | null;
      waiverAmountMinor: number | null;
      waiverReason: string | null;
    }>(`/dossiers/${encodeURIComponent(dossierId)}/submission-fee`);
  },
  retrySubmissionPayment(dossierId: string, key: string) {
    return request<{ paymentOrderId: string }>(
      `/dossiers/${encodeURIComponent(dossierId)}/submission-payment`,
      {
        method: "POST",
        headers: { "Idempotency-Key": key },
      },
    );
  },
  list(filters: DossierListFilters = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.status) parameters.set("status", filters.status);
    if (filters.categoryId) {
      parameters.set("categoryId", filters.categoryId);
    }
    return requestPaginated<Dossier[]>(`/dossiers?${parameters.toString()}`);
  },
  summary() {
    return request<import("./types").DossierSummary>("/dossiers/summary");
  },
  get(dossierId: string) {
    return request<DossierDetail>(`/dossiers/${dossierId}`);
  },
  create(dossier: DossierInput) {
    return request<Dossier>("/dossiers", {
      method: "POST",
      body: JSON.stringify(dossier),
    });
  },
  listTypes() {
    return request<DossierType[]>("/dossiers/types");
  },
  getTypeVersion(versionId: string) {
    return request<DossierType["currentVersion"]>(
      `/dossier-type-versions/${versionId}`,
    );
  },
  saveClaims(
    dossierId: string,
    expectedRevision: number,
    claims: DossierClaim[],
  ) {
    return request<Dossier>(`/dossiers/${dossierId}/claims`, {
      method: "PUT",
      body: JSON.stringify({ expectedRevision, claims }),
    });
  },
  update(dossierId: string, dossier: DossierPatch) {
    return request<Dossier>(`/dossiers/${dossierId}`, {
      method: "PATCH",
      body: JSON.stringify(dossier),
    });
  },
  remove(dossierId: string) {
    return request<StatusData>(`/dossiers/${dossierId}`, {
      method: "DELETE",
    });
  },
  attachEvidence(dossierId: string, evidence: EvidenceInput) {
    return request<DossierEvidence>(`/dossiers/${dossierId}/evidences`, {
      method: "POST",
      body: JSON.stringify(evidence),
    });
  },
  removeEvidence(dossierId: string, evidenceId: string) {
    return request<StatusData>(
      `/dossiers/${dossierId}/evidences/${evidenceId}`,
      { method: "DELETE" },
    );
  },
  submit(
    dossierId: string,
    idempotencyKey: string,
    acceptedFeePolicyVersion?: number | null,
    expectedFeeTestExemption = false,
  ) {
    return request<DossierSubmission>(`/dossiers/${dossierId}/submit`, {
      method: "POST",
      headers: {
        "Idempotency-Key": idempotencyKey,
        ...(acceptedFeePolicyVersion == null
          ? {}
          : { "X-Fee-Policy-Version": String(acceptedFeePolicyVersion) }),
        "X-Submission-Fee-Test-Exemption": String(expectedFeeTestExemption),
      },
    });
  },
  resubmit(
    dossierId: string,
    idempotencyKey: string,
    acceptedFeePolicyVersion?: number | null,
  ) {
    return request<DossierSubmission>(`/dossiers/${dossierId}/resubmit`, {
      method: "POST",
      headers: {
        "Idempotency-Key": idempotencyKey,
        ...(acceptedFeePolicyVersion == null
          ? {}
          : { "X-Fee-Policy-Version": String(acceptedFeePolicyVersion) }),
      },
    });
  },
  versions(dossierId: string) {
    return request<DossierVersion[]>(`/dossiers/${dossierId}/versions`);
  },
  timeline(dossierId: string) {
    return request<DossierTimelineItem[]>(`/dossiers/${dossierId}/timeline`);
  },
};

export const advertisingApi = {
  placements() {
    return request<AdvertisingPlacement[]>("/advertising/placements");
  },
  packages(placementCode?: string) {
    const query = placementCode
      ? `?placementCode=${encodeURIComponent(placementCode)}`
      : "";
    return request<AdvertisingPackage[]>(`/advertising/packages${query}`);
  },
  campaigns() {
    return request<AdvertisingCampaignSummary[]>("/advertising/campaigns");
  },
  availability(input: {
    placementCode: string;
    packageCode: string;
    startAt: string;
    searchDays?: number;
  }) {
    const query = new URLSearchParams({
      placementCode: input.placementCode,
      packageCode: input.packageCode,
      startAt: input.startAt,
      searchDays: String(input.searchDays ?? 30),
    });
    return request<AdvertisingAvailability>(
      `/advertising/availability?${query.toString()}`,
    );
  },
  quote(packageCode: string) {
    return request<AdvertisingQuote>("/advertising/quotes", {
      method: "POST",
      body: JSON.stringify({ packageCode }),
    });
  },
  createCampaign(input: {
    dossierId: string;
    packageCode: string;
    title: string;
    description: string;
    imageUrl: string | null;
    destinationUrl: string;
  }) {
    return request<AdvertisingCampaignCreated>("/advertising/campaigns", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateCreative(
    campaignId: string,
    input: {
      title: string;
      description: string;
      imageUrl: string | null;
      destinationUrl: string;
    },
  ) {
    return request<AdvertisingCreative>(
      `/advertising/campaigns/${encodeURIComponent(campaignId)}/creative`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  submitCampaign(campaignId: string) {
    return request<unknown>(
      `/advertising/campaigns/${encodeURIComponent(campaignId)}/submit-review`,
      { method: "POST" },
    );
  },
  reserve(
    campaignId: string,
    startAt: string,
    idempotencyKey: string,
    voucherId?: string | null,
  ) {
    return request<AdvertisingReservationCheckout>(
      "/advertising/reservations",
      {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({
          campaignId,
          startAt,
          ...(voucherId ? { voucherId } : {}),
        }),
      },
    );
  },
  reschedule(campaignId: string, startAt: string) {
    return request<AdvertisingCampaignSummary>(
      `/advertising/campaigns/${encodeURIComponent(campaignId)}/reschedule`,
      { method: "POST", body: JSON.stringify({ startAt }) },
    );
  },
  getReservation(reservationId: string) {
    return request<AdvertisingReservationCheckout>(
      `/advertising/reservations/${encodeURIComponent(reservationId)}`,
    );
  },
  listWaitlist() {
    return request<AdvertisingWaitlistEntry[]>("/advertising/waitlist");
  },
  joinWaitlist(campaignId: string, startAt: string) {
    return request<AdvertisingWaitlistEntry>("/advertising/waitlist", {
      method: "POST",
      body: JSON.stringify({ campaignId, startAt }),
    });
  },
  cancelWaitlist(entryId: string) {
    return request<AdvertisingWaitlistEntry>(
      `/advertising/waitlist/${encodeURIComponent(entryId)}`,
      { method: "DELETE" },
    );
  },
  payOrder(orderId: string, idempotencyKey: string) {
    return request<AdvertisingOrder>(
      `/advertising/orders/${encodeURIComponent(orderId)}/pay`,
      { method: "POST", headers: { "Idempotency-Key": idempotencyKey } },
    );
  },
  metrics(campaignId: string) {
    return request<AdvertisingCampaignMetrics>(
      `/advertising/campaigns/${encodeURIComponent(campaignId)}/metrics`,
    );
  },
  reviewQueue() {
    return request<AdvertisingReviewQueueItem[]>(
      "/admin/advertising/campaigns",
    );
  },
  reviewCampaign(
    campaignId: string,
    decision: "APPROVE" | "REJECT" | "CHANGES_REQUESTED",
    reason?: string,
  ) {
    return request<unknown>(
      `/admin/advertising/campaigns/${encodeURIComponent(campaignId)}/review`,
      { method: "POST", body: JSON.stringify({ decision, reason }) },
    );
  },
  pauseCampaign(campaignId: string, reason: string) {
    return request<unknown>(
      `/admin/advertising/campaigns/${encodeURIComponent(campaignId)}/pause`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  adminInventory(startAt: string, endAt: string) {
    const query = new URLSearchParams({ startAt, endAt });
    return request<AdvertisingAdminPlacementInventory[]>(
      `/admin/advertising/inventory?${query.toString()}`,
    );
  },
  reports() {
    return request<AdvertisingPlacementReport[]>("/admin/advertising/reports");
  },
  createPlacement(input: {
    code: string;
    name: string;
    pageLocation: string;
    deliveryMode: AdvertisingPlacement["deliveryMode"];
    capacity: number;
    timezone?: string;
  }) {
    return request<AdvertisingPlacement>("/admin/advertising/placements", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updatePlacement(
    placementId: string,
    input: Partial<
      Pick<
        AdvertisingPlacement,
        "name" | "pageLocation" | "deliveryMode" | "capacity" | "enabled"
      >
    >,
  ) {
    return request<AdvertisingPlacement>(
      `/admin/advertising/placements/${encodeURIComponent(placementId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  createPackage(input: {
    code: string;
    name: string;
    placementId: string;
    durationHours: number;
    rotationWeight: number;
    basePriceVnd: number;
    active?: boolean;
    terms?: string;
  }) {
    return request<AdvertisingPackage>("/admin/advertising/packages", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updatePackage(
    packageId: string,
    input: Partial<
      Pick<
        AdvertisingPackage,
        | "name"
        | "durationHours"
        | "rotationWeight"
        | "basePriceVnd"
        | "active"
        | "terms"
      >
    >,
  ) {
    return request<AdvertisingPackage>(
      `/admin/advertising/packages/${encodeURIComponent(packageId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
};

export const paymentApi = {
  listAdminOrders() {
    return request<AdminPaymentOrder[]>("/admin/payment-orders?limit=50");
  },
  listHistory(filters: PaymentHistoryFilters = {}) {
    const query = paymentHistoryQuery(filters);
    return requestPaginated<AdminPaymentHistoryPage>(
      `/admin/payment-history${query ? `?${query}` : ""}`,
    );
  },
  getAdminHistoryDetail(orderId: string) {
    return request<AdminPaymentHistoryDetail>(
      `/admin/payment-history/${encodeURIComponent(orderId)}`,
    );
  },
  exportHistory(filters: PaymentHistoryFilters = {}) {
    const query = paymentHistoryQuery(filters, false);
    return requestBlob(
      `/admin/payment-history/export${query ? `?${query}` : ""}`,
    );
  },
  listCandidates() {
    return request<PaymentCandidate[]>("/admin/payment-candidates");
  },
  getFeeObligation(dossierId: string) {
    return request<FeeObligation>(`/dossiers/${dossierId}/fee-obligation`);
  },
  createCheckout(obligationId: string, idempotencyKey: string) {
    return request<PaymentOrder>(
      `/billing/obligations/${obligationId}/checkout-sessions`,
      {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
      },
    );
  },
  issue(
    dossierId: string,
    input: {
      amountMinor: number;
      currency: "VND";
      description: string;
      dueAt?: string;
    },
    idempotencyKey: string,
  ) {
    return request<PaymentOrder>(
      `/admin/dossiers/${dossierId}/payment-orders`,
      {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: JSON.stringify(input),
      },
    );
  },
  waive(dossierId: string, reason: string, idempotencyKey: string) {
    return request<PaymentWaiver>(
      `/admin/dossiers/${dossierId}/payment-waiver`,
      {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({ reason }),
      },
    );
  },
  get(orderId: string) {
    return request<PaymentOrder>(`/payment-orders/${orderId}`);
  },
  getByProviderReference(providerOrderId: string) {
    const parameters = new URLSearchParams({ providerOrderId });
    return request<PaymentOrder>(
      `/payment-orders/by-provider-reference?${parameters.toString()}`,
    );
  },
  getActive(dossierId: string) {
    return request<PaymentOrder>(`/dossiers/${dossierId}/active-payment-order`);
  },
  cancel(orderId: string, reason: string) {
    return request<PaymentOrder>(`/payment-orders/${orderId}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  },
  reconcile(orderId: string) {
    return request<PaymentOrder>(`/admin/payment-orders/${orderId}/reconcile`, {
      method: "POST",
    });
  },
};

export const feeApi = {
  listPolicies() {
    return request<import("./types").AdminFeePolicy[]>(
      "/admin/fee-policies?limit=100",
    );
  },
  applySubmissionFee(input: { amountMinor: number }) {
    return request<import("./types").AdminFeePolicy>(
      "/admin/fee-policies/submission/current",
      { method: "PUT", body: JSON.stringify(input) },
    );
  },
  createPolicy(input: {
    feeType: string;
    dossierTypeId?: string | null;
    amountMinor: number;
    startsAt: string;
    endsAt?: string | null;
    displayName?: string;
    reason: string;
  }) {
    return request<import("./types").AdminFeePolicy>("/admin/fee-policies", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  approvePolicy(policyId: string, confirmActivation: boolean) {
    return request<import("./types").AdminFeePolicy>(
      `/admin/fee-policies/${encodeURIComponent(policyId)}/approve`,
      {
        method: "POST",
        body: JSON.stringify({ confirmActivation }),
      },
    );
  },
  cancelPolicy(policyId: string, reason: string) {
    return request<import("./types").AdminFeePolicy>(
      `/admin/fee-policies/${encodeURIComponent(policyId)}/cancel`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  listWaivers() {
    return request<import("./types").AdminFeeWaiver[]>(
      "/admin/fee-waivers?limit=100",
    );
  },
  requestWaiver(input: {
    dossierId: string;
    feeType: string;
    amountMinor: number;
    reason: string;
  }) {
    return request<import("./types").AdminFeeWaiver>("/admin/fee-waivers", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  grantSubmissionWaiver(input: { dossierId: string; reason: string }) {
    return request<import("./types").AdminFeeWaiver>(
      "/admin/fee-waivers/grant",
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  decideWaiver(waiverId: string, approve: boolean, reason: string) {
    const decision = approve ? "approve" : "reject";
    return request<import("./types").AdminFeeWaiver>(
      `/admin/fee-waivers/${encodeURIComponent(waiverId)}/${decision}`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
};

function paymentHistoryQuery(
  filters: PaymentHistoryFilters,
  includePagination = true,
) {
  const query = new URLSearchParams();
  if (filters.testMode) query.set("testMode", filters.testMode);
  if (filters.status) query.set("status", filters.status);
  if (filters.createdFrom) query.set("createdFrom", filters.createdFrom);
  if (filters.createdTo) query.set("createdTo", filters.createdTo);
  if (filters.query?.trim()) query.set("query", filters.query.trim());
  if (includePagination && filters.page)
    query.set("page", String(filters.page));
  if (includePagination && filters.pageSize) {
    query.set("pageSize", String(filters.pageSize));
  }
  return query.toString();
}

export const reviewApi = {
  list(filters: ReviewListFilters = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.status) parameters.set("status", filters.status);
    return requestPaginated<ReviewAssignmentSummary[]>(
      `/reviewer/assignments?${parameters.toString()}`,
    );
  },
  get(assignmentId: string) {
    return request<ReviewAssignmentDetail>(
      `/reviewer/assignments/${assignmentId}`,
    );
  },
  declareConflict(
    assignmentId: string,
    input: { hasConflict: boolean; reason?: string },
  ) {
    return request<ReviewAssignment>(
      `/reviewer/assignments/${encodeURIComponent(assignmentId)}/conflict`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  requestAssistance(
    assignmentId: string,
    input: { reason: string; requestedReviewerCount: number },
  ) {
    return request<ReviewAssistanceRequest>(
      `/reviewer/assignments/${encodeURIComponent(assignmentId)}/assistance-requests`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  saveDraft(assignmentId: string, draft: ReviewDraft, draftToken?: string) {
    return request<ReviewData>(`/reviewer/assignments/${assignmentId}/draft`, {
      method: "PUT",
      headers: draftToken ? { "X-Review-Draft-Token": draftToken } : undefined,
      body: JSON.stringify(draft),
    });
  },
  submit(assignmentId: string, draftToken?: string) {
    return request<ReviewData>(`/reviewer/assignments/${assignmentId}/submit`, {
      method: "POST",
      headers: draftToken ? { "X-Review-Draft-Token": draftToken } : undefined,
    });
  },
};

export const adminReviewApi = {
  list(
    filters: {
      status?: AdminReviewDossierStatus;
      page?: number;
      pageSize?: number;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.status) parameters.set("status", filters.status);
    return requestPaginated<AdminReviewDossierSummary[]>(
      `/admin/review-dossiers?${parameters.toString()}`,
    );
  },
  get(dossierId: string) {
    return request<AdminReviewDossierDetail>(
      `/admin/review-dossiers/${encodeURIComponent(dossierId)}`,
    );
  },
  startPrecheck(dossierId: string, reason: string) {
    return request<{ dossierId: string; status: AdminReviewDossierStatus }>(
      `/admin/dossiers/${encodeURIComponent(dossierId)}/precheck`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  passPrecheck(dossierId: string, reason: string) {
    return request<{ dossierId: string; status: AdminReviewDossierStatus }>(
      `/admin/dossiers/${encodeURIComponent(dossierId)}/pass-precheck`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  requestSupplement(dossierId: string, reason: string) {
    return request<{ dossierId: string; status: Dossier["status"] }>(
      `/admin/dossiers/${encodeURIComponent(dossierId)}/request-supplement`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
  decide(
    dossierId: string,
    decision: AdminDossierDecision,
    reason: string,
    confirmNoConflict: boolean,
  ) {
    return request<{
      dossierId: string;
      status: Dossier["status"];
      councilSessionId: string;
      minutesHash: string;
    }>(`/admin/council/dossiers/${encodeURIComponent(dossierId)}/decision`, {
      method: "POST",
      body: JSON.stringify({ decision, reason, confirmNoConflict }),
    });
  },
  assign(dossierId: string, reviewerUserIds: string[], dueAt?: string) {
    return request<ReviewAssignment[]>(
      `/admin/dossiers/${encodeURIComponent(dossierId)}/assign-reviewers`,
      {
        method: "POST",
        body: JSON.stringify({ reviewerUserIds, dueAt: dueAt || null }),
      },
    );
  },
  approveAssistanceRequest(
    assistanceRequestId: string,
    reviewerUserIds: string[],
    dueAt?: string,
  ) {
    return request<ReviewAssistanceRequest>(
      `/admin/review-assistance-requests/${encodeURIComponent(assistanceRequestId)}/approve`,
      {
        method: "POST",
        body: JSON.stringify({ reviewerUserIds, dueAt: dueAt || null }),
      },
    );
  },
  declineAssistanceRequest(assistanceRequestId: string, reason: string) {
    return request<ReviewAssistanceRequest>(
      `/admin/review-assistance-requests/${encodeURIComponent(assistanceRequestId)}/decline`,
      { method: "POST", body: JSON.stringify({ reason }) },
    );
  },
};

function similarityCaseQuery(filters: SimilarityCaseFilters) {
  const parameters = new URLSearchParams({
    page: String(filters.page ?? 1),
    pageSize: String(filters.pageSize ?? 20),
  });
  if (filters.status) parameters.set("status", filters.status);
  return parameters.toString();
}

export const similarityApi = {
  listReviewer(filters: SimilarityCaseFilters = {}) {
    return requestPaginated<SimilarityCase[]>(
      `/reviewer/similarity-cases?${similarityCaseQuery(filters)}`,
    );
  },
  get(caseId: string) {
    return request<SimilarityCase>(`/reviewer/similarity-cases/${caseId}`);
  },
  resolve(
    caseId: string,
    input: { disposition: SimilarityCaseDisposition; reason: string },
  ) {
    return request<SimilarityCase>(
      `/reviewer/similarity-cases/${caseId}/resolve`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  listAdmin(filters: SimilarityCaseFilters = {}) {
    return requestPaginated<SimilarityCase[]>(
      `/admin/similarity-cases?${similarityCaseQuery(filters)}`,
    );
  },
  assign(caseId: string, reviewerUserId: string) {
    return request<SimilarityCase>(`/admin/similarity-cases/${caseId}/assign`, {
      method: "POST",
      body: JSON.stringify({ reviewerUserId }),
    });
  },
};

export const certificateApi = {
  downloadPdf(certificateId: string, signal?: AbortSignal) {
    return requestBlob(
      `/certificates/${encodeURIComponent(certificateId)}/pdf`,
      true,
      signal,
    );
  },
  downloadVersionPdf(certificateId: string, versionNo: number) {
    return requestBlob(
      `/certificates/${encodeURIComponent(certificateId)}/versions/${versionNo}/pdf`,
    );
  },
  list(page = 1, pageSize = 20, dossierId?: string) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (dossierId) parameters.set("dossierId", dossierId);
    return requestPaginated<Certificate[]>(
      `/certificates?${parameters.toString()}`,
    );
  },
  get(certificateId: string) {
    return request<CertificateDetail>(`/certificates/${certificateId}`);
  },
  versions(certificateId: string) {
    return request<CertificateVersion[]>(
      `/certificates/${certificateId}/versions`,
    );
  },
  requestVersion(
    certificateId: string,
    input: { dossierVersionId: string; reason: string },
  ) {
    return request<CertificateVersion>(
      `/certificates/${certificateId}/version-requests`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
};

export const adminCertificateApi = {
  issuedContent(certificateId: string) {
    return request<CertificateIssuedContent>(
      `/admin/certificates/${encodeURIComponent(certificateId)}/content`,
    );
  },
  requestContentCorrection(
    certificateId: string,
    input: {
      expectedVersionNo: number;
      reason: string;
      content: CertificateContent;
    },
  ) {
    return request<CertificateVersion>(
      `/admin/certificates/${encodeURIComponent(certificateId)}/content-corrections`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  contentDrafts() {
    return request<CertificateContentDraft[]>(
      "/admin/certificates/content-drafts",
    );
  },
  updateContentDraft(dossierId: string, content: CertificateContent) {
    return request<CertificateContentDraft>(
      `/admin/certificates/content-drafts/${encodeURIComponent(dossierId)}`,
      { method: "PUT", body: JSON.stringify(content) },
    );
  },
  confirmContentDraft(dossierId: string) {
    return request<CertificateContentDraft>(
      `/admin/certificates/content-drafts/${encodeURIComponent(dossierId)}/confirm`,
      { method: "POST" },
    );
  },
  configureListing(
    id: string,
    input: { expectedWorkVersion: number; showCertificate: boolean },
  ) {
    return request<{ showCertificate: boolean; publicWorkVersion: number }>(
      `/admin/certificates/${encodeURIComponent(id)}/listing`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  list(
    filters: {
      page?: number;
      pageSize?: number;
      search?: string;
      status?: CertificateStatus;
      publicationStatus?: PublicationStatus;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.publicationStatus)
      parameters.set("publicationStatus", filters.publicationStatus);
    return requestPaginated<AdminCertificate[]>(
      `/admin/certificates?${parameters.toString()}`,
    );
  },
  correctionCandidates(
    filters: { page?: number; pageSize?: number; search?: string } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    return requestPaginated<CertificateCorrectionCandidate[]>(
      `/certificates/correction-candidates?${parameters.toString()}`,
    );
  },
};

export const certificateArchiveApi = {
  list(publicWorkId?: string) {
    const query = publicWorkId
      ? `?publicWorkId=${encodeURIComponent(publicWorkId)}`
      : "";
    return request<CertificateArchiveManagerData[]>(
      `/admin/certificate-archives${query}`,
    );
  },
  create(publicWorkId: string, content: CertificateArchiveContentInput) {
    return request<CertificateArchiveManagerData>(
      "/admin/certificate-archives",
      {
        method: "POST",
        body: JSON.stringify({ publicWorkId, content }),
      },
    );
  },
  update(
    archiveId: string,
    expectedVersion: number,
    content: CertificateArchiveContentInput,
  ) {
    return request<CertificateArchiveManagerData>(
      `/admin/certificate-archives/${encodeURIComponent(archiveId)}`,
      {
        method: "PUT",
        body: JSON.stringify({ expectedVersion, content }),
      },
    );
  },
  publish(archiveId: string, expectedVersion: number) {
    return request<CertificateArchiveManagerData>(
      `/admin/certificate-archives/${encodeURIComponent(archiveId)}/publish`,
      { method: "POST", body: JSON.stringify({ expectedVersion }) },
    );
  },
  hide(archiveId: string, expectedVersion: number) {
    return request<CertificateArchiveManagerData>(
      `/admin/certificate-archives/${encodeURIComponent(archiveId)}/hide`,
      { method: "POST", body: JSON.stringify({ expectedVersion }) },
    );
  },
  archive(archiveId: string, expectedVersion: number, reason: string) {
    return request<CertificateArchiveManagerData>(
      `/admin/certificate-archives/${encodeURIComponent(archiveId)}/archive`,
      {
        method: "POST",
        body: JSON.stringify({ expectedVersion, reason }),
      },
    );
  },
  restore(archiveId: string, expectedVersion: number) {
    return request<CertificateArchiveManagerData>(
      `/admin/certificate-archives/${encodeURIComponent(archiveId)}/restore`,
      { method: "POST", body: JSON.stringify({ expectedVersion }) },
    );
  },
};

export const certificateVersionRequestApi = {
  list(page = 1, pageSize = 20) {
    return requestPaginated<CertificateVersion[]>(
      `/admin/certificate-version-requests?page=${page}&pageSize=${pageSize}`,
    );
  },
  decide(
    versionId: string,
    input:
      | { decision: "APPROVE"; reason?: never }
      | { decision: "REJECT"; reason: string },
  ) {
    return request<CertificateVersion>(
      `/admin/certificate-version-requests/${versionId}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
};

// An explicit signal replaces the GET timeout in requestEnvelope.
// Keep the deadline for catalog reads that can also be cancelled by navigation.
async function readCatalog<T>(
  signal: AbortSignal | undefined,
  read: (init?: RequestInit) => Promise<T>,
): Promise<T> {
  if (!signal) return read();
  // Strict Mode can detach the observer immediately and subscribe again.
  // Skip the abandoned fetch before it reaches the network.
  await Promise.resolve();
  signal.throwIfAborted();
  // A library refresh must recheck visibility even with a warm HTTP cache.
  const init: RequestInit = { cache: "no-store" };
  if (!AbortSignal.any) return read(init);
  const timeout = AbortSignal.timeout(GET_TIMEOUT_MS);
  const combined = AbortSignal.any([signal, timeout]);
  try {
    return await read({ ...init, signal: combined });
  } catch (error) {
    if (timeout.aborted && combined.reason === timeout.reason)
      throw requestTimeoutError();
    throw error;
  }
}

export const publicApi = {
  autocomplete(query: string, signal?: AbortSignal) {
    const parameters = new URLSearchParams({ q: query });
    return request<SearchAutocompleteSuggestion[]>(
      `/public/search/autocomplete?${parameters.toString()}`,
      { signal },
    );
  },
  search(filters: SearchParameters, signal?: AbortSignal) {
    return requestEnvelope<SearchResponse["data"]>(
      `/public/search?${publicSearchParameters(filters, true).toString()}`,
      { signal },
    ) as unknown as Promise<SearchResponse>;
  },
  searchFacets(filters: SearchParameters, signal?: AbortSignal) {
    return request<SearchFacets>(
      `/public/search/facets?${publicSearchParameters(filters, false).toString()}`,
      { signal },
    );
  },
  trending(period: "HOURLY" | "DAILY" = "DAILY", limit = 10) {
    return request<SearchTrendingItem[]>(
      `/public/discovery/trending?period=${period}&limit=${limit}`,
    );
  },
  related(slug: string, limit = 6) {
    return request<SearchRelatedWork[]>(
      `/public/works/${encodeURIComponent(slug)}/related?limit=${limit}`,
    );
  },
  recordSearchClick(requestId: string, workId: string) {
    return request<{ recorded: boolean }>("/public/search/clicks", {
      method: "POST",
      body: JSON.stringify({ requestId, workId }),
    });
  },
  categories() {
    return request<PublicCategory[]>("/public/categories");
  },
  assets(filters: { query?: string; category?: string; page?: number } = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: "12",
    });
    if (filters.query) parameters.set("query", filters.query);
    if (filters.category) parameters.set("category", filters.category);
    return requestPaginated<PublicAsset[]>(
      `/public/assets?${parameters.toString()}`,
    );
  },
  asset(slug: string) {
    return request<PublicAssetDetail>(
      `/public/assets/${encodeURIComponent(slug)}`,
    );
  },
  works(filters: PublicCatalogFilters = {}, signal?: AbortSignal) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 12),
      sort: filters.sort ?? "newest",
    });
    if (filters.query) parameters.set("query", filters.query);
    if (filters.category) parameters.set("category", filters.category);
    if (filters.tag) parameters.set("tag", filters.tag);
    if (filters.publishedFrom) {
      parameters.set(
        "publishedFrom",
        /^\d{4}-\d{2}-\d{2}$/.test(filters.publishedFrom)
          ? `${filters.publishedFrom}T00:00:00Z`
          : filters.publishedFrom,
      );
    }
    if (filters.publishedTo) {
      parameters.set(
        "publishedTo",
        /^\d{4}-\d{2}-\d{2}$/.test(filters.publishedTo)
          ? `${filters.publishedTo}T23:59:59Z`
          : filters.publishedTo,
      );
    }
    return readCatalog(signal, (init) =>
      requestPaginated<PublicCatalogWork[]>(
        `/public/works?${parameters.toString()}`,
        init,
      ),
    );
  },
  featuredWorks(limit = 6, signal?: AbortSignal) {
    return readCatalog(signal, (init) =>
      request<PublicCatalogWork[]>(
        `/public/works/featured?limit=${limit}`,
        init,
      ),
    );
  },
  work(slug: string, signal?: AbortSignal) {
    return readCatalog(signal, (init) =>
      request<PublicWorkDetail>(
        `/public/works/${encodeURIComponent(slug)}`,
        init,
      ),
    );
  },
  recordView(slug: string) {
    return request<void>(
      `/public/works/${encodeURIComponent(slug)}/engagement/views`,
      { method: "POST" },
    );
  },
  recordShare(slug: string, channel: "NATIVE" | "COPY_LINK") {
    return request<{ accepted: boolean }>(
      `/public/works/${encodeURIComponent(slug)}/engagement/shares`,
      {
        method: "POST",
        body: JSON.stringify({ channel }),
      },
    );
  },
  reportWork(
    workId: string,
    input: {
      reason: ContentReportReason;
      description: string | null;
      reporterEmail: string | null;
      captchaToken?: string | null;
    },
  ) {
    return request<ContentReportAccepted>(`/public/works/${workId}/reports`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  tags() {
    return request<PublicWorkTag[]>("/public/tags");
  },
  verifyToken(token: string) {
    return request<Verification>(`/verify/${encodeURIComponent(token)}`);
  },
  verifyNumber(number: string) {
    return request<Verification>(
      `/verify/certificate/${encodeURIComponent(number)}`,
    );
  },
  certificateVersions(number: string) {
    return request<PublicCertificateVersion[]>(
      `/verify/certificate/${encodeURIComponent(number)}/versions`,
    );
  },
  verifyTransaction(transactionHash: string) {
    return request<Verification>(
      `/verify/transaction/${encodeURIComponent(transactionHash)}`,
    );
  },
  verifyDocument(number: string, documentIndex: number, file: Blob) {
    return request<DocumentVerification>(
      `/public/certificates/${encodeURIComponent(number)}/documents/${documentIndex}/verifications`,
      {
        method: "POST",
        body: file,
        headers: { "Content-Type": "application/octet-stream" },
      },
    );
  },
};

export const searchAnalyticsApi = {
  get(filters: { start: string; end: string; category?: string }) {
    const parameters = new URLSearchParams({
      start: filters.start,
      end: filters.end,
    });
    if (filters.category) parameters.set("category", filters.category);
    return request<SearchAnalytics>(
      `/admin/search/analytics?${parameters.toString()}`,
    );
  },
  exportUrl(filters: { start: string; end: string; category?: string }) {
    const parameters = new URLSearchParams({
      start: filters.start,
      end: filters.end,
    });
    if (filters.category) parameters.set("category", filters.category);
    return `${API_ROOT}/admin/search/analytics/export?${parameters.toString()}`;
  },
};

export const hrDepartmentApi = {
  list(filters: { page?: number; pageSize?: number; search?: string } = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    return requestPaginated<Department[]>(
      `/admin/hr/departments?${parameters.toString()}`,
    );
  },
  overview(
    departmentId: string,
    period: { startDate: string; endDate: string },
  ) {
    const parameters = new URLSearchParams(period);
    return request<DepartmentOverview>(
      `/admin/hr/departments/${encodeURIComponent(departmentId)}/overview?${parameters.toString()}`,
    );
  },
  create(input: { code: string; name: string; description?: string | null }) {
    return request<Department>("/admin/hr/departments", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(
    id: string,
    input: {
      name: string;
      description: string | null;
      managerEmployeeId: string | null;
    },
  ) {
    return request<Department>(
      `/admin/hr/departments/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );
  },
  exportXlsx(filters: { search?: string } = {}) {
    const parameters = new URLSearchParams();
    if (filters.search) parameters.set("search", filters.search);
    const query = parameters.size ? `?${parameters.toString()}` : "";
    return requestBlob(`/admin/hr/reports/departments.xlsx${query}`);
  },
};

export const hrEmployeeApi = {
  list(
    filters: {
      page?: number;
      pageSize?: number;
      search?: string;
      departmentId?: string;
      employmentStatus?: EmploymentStatus;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.departmentId)
      parameters.set("departmentId", filters.departmentId);
    if (filters.employmentStatus)
      parameters.set("employmentStatus", filters.employmentStatus);
    return requestPaginated<Employee[]>(
      `/admin/hr/employees?${parameters.toString()}`,
    );
  },
  exportXlsx(
    filters: {
      search?: string;
      departmentId?: string;
      employmentStatus?: EmploymentStatus;
    } = {},
  ) {
    const parameters = new URLSearchParams();
    if (filters.search) parameters.set("search", filters.search);
    if (filters.departmentId)
      parameters.set("departmentId", filters.departmentId);
    if (filters.employmentStatus)
      parameters.set("employmentStatus", filters.employmentStatus);
    const query = parameters.size ? `?${parameters.toString()}` : "";
    return requestBlob(`/admin/hr/reports/employees.xlsx${query}`);
  },
  create(input: {
    employeeCode?: string;
    userId?: string | null;
    fullName?: string;
    email: string;
    phone?: string | null;
    departmentId: string;
    position: string;
    joinDate: string;
    contractType?: string | null;
    baseSalary?: string | null;
  }) {
    return request<Employee>("/admin/hr/employees", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(
    employeeId: string,
    input: Partial<{
      userId: string | null;
      fullName: string;
      email: string;
      phone: string | null;
      departmentId: string;
      position: string;
      employmentStatus: EmploymentStatus;
      contractType: string | null;
      baseSalary: string | null;
    }>,
  ) {
    return request<Employee>(
      `/admin/hr/employees/${encodeURIComponent(employeeId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
};

export const hrSelfApi = {
  listAttendance(filters: { page?: number; pageSize?: number } = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    return requestPaginated<Attendance[]>(
      `/me/hr/attendance?${parameters.toString()}`,
    );
  },
  getWorkdayContext() {
    return request<AttendanceWorkdayContext>(
      "/me/hr/attendance/workday-context",
    );
  },
  listLocationEvidence(attendanceId: string) {
    return request<AttendanceLocationEvidenceReview[]>(
      `/me/hr/attendance/${encodeURIComponent(attendanceId)}/location-evidence`,
    );
  },
  checkIn(input: {
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    clientCapturedAt: string;
    note?: string | null;
  }) {
    return request<Attendance>("/me/hr/attendance/check-in", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  checkOut(input: {
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    clientCapturedAt: string;
  }) {
    return request<Attendance>("/me/hr/attendance/check-out", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  listLeaveRequests(filters: { page?: number; pageSize?: number } = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    return requestPaginated<LeaveRequest[]>(
      `/me/hr/leave-requests?${parameters.toString()}`,
    );
  },
  createLeaveRequest(input: {
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
  }) {
    return request<LeaveRequest>("/me/hr/leave-requests", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  cancelLeaveRequest(leaveRequestId: string) {
    return request<LeaveRequest>(
      `/me/hr/leave-requests/${encodeURIComponent(leaveRequestId)}/cancel`,
      { method: "POST" },
    );
  },
  listOvertimeRequests(filters: { page?: number; pageSize?: number } = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    return requestPaginated<OvertimeRequest[]>(
      `/me/hr/overtime-requests?${parameters.toString()}`,
    );
  },
  createOvertimeRequest(input: {
    startAt: string;
    endAt: string;
    reason: string;
  }) {
    return request<OvertimeRequest>("/me/hr/overtime-requests", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  cancelOvertimeRequest(overtimeRequestId: string) {
    return request<OvertimeRequest>(
      `/me/hr/overtime-requests/${encodeURIComponent(overtimeRequestId)}/cancel`,
      { method: "POST" },
    );
  },
};

export const hrAdminAttendanceApi = {
  list(
    filters: {
      page?: number;
      pageSize?: number;
      search?: string;
      departmentId?: string;
      status?: AttendanceStatus;
      workDateFrom?: string;
      workDateTo?: string;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.departmentId)
      parameters.set("departmentId", filters.departmentId);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.workDateFrom)
      parameters.set("workDateFrom", filters.workDateFrom);
    if (filters.workDateTo) parameters.set("workDateTo", filters.workDateTo);
    return requestPaginated<AdminAttendance[]>(
      `/admin/hr/attendance?${parameters.toString()}`,
    );
  },
  exportXlsx(
    filters: {
      search?: string;
      departmentId?: string;
      status?: AttendanceStatus;
      workDateFrom?: string;
      workDateTo?: string;
    } = {},
  ) {
    const parameters = new URLSearchParams();
    if (filters.search) parameters.set("search", filters.search);
    if (filters.departmentId)
      parameters.set("departmentId", filters.departmentId);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.workDateFrom)
      parameters.set("workDateFrom", filters.workDateFrom);
    if (filters.workDateTo) parameters.set("workDateTo", filters.workDateTo);
    const query = parameters.size ? `?${parameters.toString()}` : "";
    return requestBlob(`/admin/hr/reports/attendance.xlsx${query}`);
  },
  get(attendanceId: string) {
    return request<AdminAttendance>(
      `/admin/hr/attendance/${encodeURIComponent(attendanceId)}`,
    );
  },
  listLocationEvidence(attendanceId: string) {
    return request<AttendanceLocationEvidenceReview[]>(
      `/admin/hr/attendance/${encodeURIComponent(attendanceId)}/location-evidence`,
    );
  },
  update(
    attendanceId: string,
    input: Partial<{
      checkInAt: string | null;
      checkOutAt: string | null;
      status: AttendanceStatus;
      lateMinutes: number;
      earlyLeaveMinutes: number;
      note: string | null;
    }>,
  ) {
    return request<AdminAttendance>(
      `/admin/hr/attendance/${encodeURIComponent(attendanceId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  listLocationExceptions(
    filters: {
      page?: number;
      pageSize?: number;
      status?: AttendanceLocationExceptionStatus;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.status) parameters.set("status", filters.status);
    return requestPaginated<AdminAttendanceLocationException[]>(
      `/admin/hr/attendance-location-exceptions?${parameters.toString()}`,
    );
  },
  decideLocationException(
    exceptionId: string,
    input: {
      status: Extract<
        AttendanceLocationExceptionStatus,
        "APPROVED" | "REJECTED"
      >;
      decisionNote: string;
    },
  ) {
    return request<AttendanceLocationException>(
      `/admin/hr/attendance-location-exceptions/${encodeURIComponent(exceptionId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
};

export const hrAttendanceConfigurationApi = {
  searchAddress(query: string) {
    return request<{ label: string; latitude: number; longitude: number }[]>(
      "/admin/hr/attendance-worksites/address-search",
      {
        method: "POST",
        body: JSON.stringify({ q: query }),
      },
    );
  },
  listWorksites(
    filters: {
      page?: number;
      pageSize?: number;
      search?: string;
      status?: AttendanceWorksiteStatus;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.status) parameters.set("status", filters.status);
    return requestPaginated<AttendanceWorksite[]>(
      `/admin/hr/attendance-worksites?${parameters.toString()}`,
    );
  },
  createWorksite(input: { code: string; name: string }) {
    return request<AttendanceWorksite>("/admin/hr/attendance-worksites", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateWorksite(
    worksiteId: string,
    input: Partial<{ name: string; status: AttendanceWorksiteStatus }>,
  ) {
    return request<AttendanceWorksite>(
      `/admin/hr/attendance-worksites/${encodeURIComponent(worksiteId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  listPolicies(
    worksiteId: string,
    filters: { page?: number; pageSize?: number } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    return requestPaginated<AttendanceWorksitePolicy[]>(
      `/admin/hr/attendance-worksites/${encodeURIComponent(worksiteId)}/policies?${parameters.toString()}`,
    );
  },
  createPolicy(
    worksiteId: string,
    input: {
      effectiveFrom: string;
      effectiveTo?: string | null;
      timezone: string;
      latitude: string;
      longitude: string;
      radiusMeters: number;
      maxAccuracyMeters: number;
    },
  ) {
    return request<AttendanceWorksitePolicy>(
      `/admin/hr/attendance-worksites/${encodeURIComponent(worksiteId)}/policies`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  correctPolicy(
    worksiteId: string,
    policyId: string,
    input: {
      latitude: string;
      longitude: string;
      radiusMeters: number;
      maxAccuracyMeters: number;
      reason: string;
    },
  ) {
    return request<AttendanceWorksitePolicy>(
      `/admin/hr/attendance-worksites/${encodeURIComponent(worksiteId)}/policies/${encodeURIComponent(policyId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  listAssignments(
    filters: {
      page?: number;
      pageSize?: number;
      employeeId?: string;
      worksiteId?: string;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.employeeId) parameters.set("employeeId", filters.employeeId);
    if (filters.worksiteId) parameters.set("worksiteId", filters.worksiteId);
    return requestPaginated<AttendanceAssignment[]>(
      `/admin/hr/attendance-assignments?${parameters.toString()}`,
    );
  },
  createAssignment(input: {
    replaceAssignmentId?: string;
    transferReason?: string;
    employeeId: string;
    worksiteId: string;
    effectiveFrom: string;
    effectiveTo?: string | null;
    scheduleCode: string;
    holidayCalendarCode: string;
    workDays: number[];
    startTime: string;
    endTime: string;
    holidayDates: string[];
  }) {
    return request<AttendanceAssignment>("/admin/hr/attendance-assignments", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateAssignmentEnd(
    assignmentId: string,
    input: { effectiveTo: string; reason: string },
  ) {
    return request<AttendanceAssignment>(
      `/admin/hr/attendance-assignments/${encodeURIComponent(assignmentId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
};

export const hrPayrollApi = {
  exportXlsx(payrollPeriodId: string) {
    return requestBlob(
      `/admin/hr/reports/payroll-periods/${encodeURIComponent(payrollPeriodId)}/xlsx`,
    );
  },
  listPeriods(
    filters: {
      page?: number;
      pageSize?: number;
      worksiteId?: string;
      periodMonth?: string;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.worksiteId) parameters.set("worksiteId", filters.worksiteId);
    if (filters.periodMonth) parameters.set("periodMonth", filters.periodMonth);
    return requestPaginated<PayrollPeriod[]>(
      `/admin/hr/payroll-periods?${parameters.toString()}`,
    );
  },
  createPeriod(input: {
    worksiteId: string;
    periodMonth: string;
    standardWorkdays: number;
  }) {
    return request<PayrollPeriod>("/admin/hr/payroll-periods", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  getPeriod(payrollPeriodId: string) {
    return request<PayrollPeriodDetail>(
      `/admin/hr/payroll-periods/${encodeURIComponent(payrollPeriodId)}`,
    );
  },
  updateEntry(
    payrollPeriodId: string,
    payrollEntryId: string,
    input: Partial<{
      allowance: string;
      socialInsurance: string;
      incomeTax: string;
    }>,
  ) {
    return request<PayrollEntry>(
      `/admin/hr/payroll-periods/${encodeURIComponent(payrollPeriodId)}/entries/${encodeURIComponent(payrollEntryId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  recalculate(payrollPeriodId: string) {
    return request<PayrollEntry[]>(
      `/admin/hr/payroll-periods/${encodeURIComponent(payrollPeriodId)}/calculations`,
      { method: "POST" },
    );
  },
  confirmPeriod(payrollPeriodId: string) {
    return request<PayrollPeriod>(
      `/admin/hr/payroll-periods/${encodeURIComponent(payrollPeriodId)}/confirmation`,
      { method: "POST" },
    );
  },
  markPaid(payrollPeriodId: string) {
    return request<PayrollPeriod>(
      `/admin/hr/payroll-periods/${encodeURIComponent(payrollPeriodId)}/payment`,
      { method: "POST" },
    );
  },
};

export const hrDashboardApi = {
  summary() {
    return request<HrDashboardSummary>("/admin/hr/dashboard-summary");
  },
};

export const hrModeratorDashboardApi = {
  summary() {
    return request<ModeratorHrDashboardSummary>("/me/hr/dashboard-summary");
  },
};

export const hrAdminLeaveApi = {
  list(
    filters: {
      page?: number;
      pageSize?: number;
      search?: string;
      departmentId?: string;
      status?: LeaveRequestStatus;
      startDateFrom?: string;
      startDateTo?: string;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.departmentId)
      parameters.set("departmentId", filters.departmentId);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.startDateFrom)
      parameters.set("startDateFrom", filters.startDateFrom);
    if (filters.startDateTo) parameters.set("startDateTo", filters.startDateTo);
    return requestPaginated<AdminLeaveRequest[]>(
      `/admin/hr/leave-requests?${parameters.toString()}`,
    );
  },
  exportXlsx(
    filters: {
      search?: string;
      departmentId?: string;
      status?: LeaveRequestStatus;
      startDateFrom?: string;
      startDateTo?: string;
    } = {},
  ) {
    const parameters = new URLSearchParams();
    if (filters.search) parameters.set("search", filters.search);
    if (filters.departmentId)
      parameters.set("departmentId", filters.departmentId);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.startDateFrom)
      parameters.set("startDateFrom", filters.startDateFrom);
    if (filters.startDateTo) parameters.set("startDateTo", filters.startDateTo);
    const query = parameters.size ? `?${parameters.toString()}` : "";
    return requestBlob(`/admin/hr/reports/leave.xlsx${query}`);
  },
  decide(
    leaveRequestId: string,
    action: "approve" | "reject",
    input: { decisionNote?: string | null },
  ) {
    return request<AdminLeaveRequest>(
      `/admin/hr/leave-requests/${encodeURIComponent(leaveRequestId)}/${action}`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
};

export const hrAdminOvertimeApi = {
  list(
    filters: {
      page?: number;
      pageSize?: number;
      search?: string;
      departmentId?: string;
      status?: OvertimeRequestStatus;
      startAtFrom?: string;
      startAtTo?: string;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.departmentId)
      parameters.set("departmentId", filters.departmentId);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.startAtFrom) parameters.set("startAtFrom", filters.startAtFrom);
    if (filters.startAtTo) parameters.set("startAtTo", filters.startAtTo);
    return requestPaginated<AdminOvertimeRequest[]>(
      `/admin/hr/overtime-requests?${parameters.toString()}`,
    );
  },
  exportXlsx(
    filters: {
      search?: string;
      departmentId?: string;
      status?: OvertimeRequestStatus;
      startAtFrom?: string;
      startAtTo?: string;
    } = {},
  ) {
    const parameters = new URLSearchParams();
    if (filters.search) parameters.set("search", filters.search);
    if (filters.departmentId)
      parameters.set("departmentId", filters.departmentId);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.startAtFrom) parameters.set("startAtFrom", filters.startAtFrom);
    if (filters.startAtTo) parameters.set("startAtTo", filters.startAtTo);
    const query = parameters.size ? `?${parameters.toString()}` : "";
    return requestBlob(`/admin/hr/reports/overtime.xlsx${query}`);
  },
  decide(
    overtimeRequestId: string,
    action: "approve" | "reject",
    input: { decisionNote?: string | null },
  ) {
    return request<AdminOvertimeRequest>(
      `/admin/hr/overtime-requests/${encodeURIComponent(overtimeRequestId)}/${action}`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
};

export const taskAdminApi = {
  exportXlsx(
    filters: {
      search?: string;
      status?: WorkTaskStatus;
      priority?: WorkTaskPriority;
    } = {},
  ) {
    const parameters = new URLSearchParams();
    if (filters.search) parameters.set("search", filters.search);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.priority) parameters.set("priority", filters.priority);
    const query = parameters.size ? `?${parameters.toString()}` : "";
    return requestBlob(`/admin/hr/reports/tasks.xlsx${query}`);
  },
  list(
    filters: {
      page?: number;
      pageSize?: number;
      search?: string;
      assigneeEmployeeId?: string;
      status?: WorkTaskStatus;
      priority?: WorkTaskPriority;
      sortBy?: "createdAt" | "dueAt";
      sortDirection?: "asc" | "desc";
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
      sortBy: filters.sortBy ?? "createdAt",
      sortDirection: filters.sortDirection ?? "desc",
    });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.assigneeEmployeeId)
      parameters.set("assigneeEmployeeId", filters.assigneeEmployeeId);
    if (filters.status) parameters.set("status", filters.status);
    if (filters.priority) parameters.set("priority", filters.priority);
    return requestPaginated<WorkTask[]>(
      `/admin/tasks?${parameters.toString()}`,
    );
  },
  create(input: {
    title: string;
    description?: string | null;
    dueAt?: string | null;
  }) {
    return request<WorkTask>("/admin/tasks", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(
    taskId: string,
    input: Partial<{
      title: string;
      description: string | null;
      dueAt: string | null;
      assigneeEmployeeId: string | null;
      status: WorkTaskStatus;
      priority: WorkTaskPriority;
    }>,
  ) {
    return request<WorkTask>(`/admin/tasks/${encodeURIComponent(taskId)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
};

export const myTaskApi = {
  list(page = 1, pageSize = 50) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    return requestPaginated<WorkTask[]>(`/me/tasks?${parameters.toString()}`);
  },
  update(
    taskId: string,
    status: Extract<WorkTaskStatus, "IN_PROGRESS" | "DONE">,
  ) {
    return request<WorkTask>(`/me/tasks/${encodeURIComponent(taskId)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};

export const workAllocationAdminApi = {
  list(
    filters: {
      page?: number;
      pageSize?: number;
      state?: "OPEN" | "COMPLETED" | "CANCELLED" | "ALL";
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.state) parameters.set("state", filters.state);
    return requestPaginated<WorkAllocation[]>(
      `/admin/work-allocations?${parameters.toString()}`,
    );
  },
  handoffs(userId: string, page = 1, pageSize = 100) {
    const parameters = new URLSearchParams({
      userId,
      page: String(page),
      pageSize: String(pageSize),
    });
    return requestPaginated<WorkAllocationHandoff[]>(
      `/admin/work-allocations/handoffs?${parameters.toString()}`,
    );
  },
  handoff(
    allocationId: string,
    input: { fromUserId: string; toUserId: string },
  ) {
    return request<WorkAllocation>(
      `/admin/work-allocations/${encodeURIComponent(allocationId)}/handoffs`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  get(allocationId: string) {
    return request<WorkAllocationDetail>(
      `/admin/work-allocations/${encodeURIComponent(allocationId)}`,
    );
  },
  create(input: WorkAllocationCreateInput) {
    return request<WorkAllocation>("/admin/work-allocations", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  activate(
    allocationId: string,
    scopeCoverage: Array<{
      scopeId: string;
      reviewAssignmentIds: string[];
    }>,
  ) {
    return request<WorkAllocation>(
      `/admin/work-allocations/${encodeURIComponent(allocationId)}/activate`,
      {
        method: "POST",
        body: JSON.stringify({ scopeCoverage }),
      },
    );
  },
  complete(allocationId: string) {
    return request<WorkAllocation>(
      `/admin/work-allocations/${encodeURIComponent(allocationId)}/complete`,
      { method: "POST" },
    );
  },
  cancel(allocationId: string) {
    return request<WorkAllocation>(
      `/admin/work-allocations/${encodeURIComponent(allocationId)}/cancel`,
      { method: "POST" },
    );
  },
};

export const workAllocationSelfApi = {
  list(filters: { page?: number; pageSize?: number } = {}) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    return requestPaginated<MyWorkAllocation[]>(
      `/me/work-allocations?${parameters.toString()}`,
    );
  },
  complete(allocationId: string) {
    return request<MyWorkAllocation>(
      `/me/work-allocations/${encodeURIComponent(allocationId)}/complete`,
      { method: "POST" },
    );
  },
};

export const activityApi = {
  list(cursor?: string, pageSize = 20) {
    const parameters = new URLSearchParams({ pageSize: String(pageSize) });
    if (cursor) parameters.set("cursor", cursor);
    return request<ActivityPage>(`/me/activity?${parameters.toString()}`);
  },
};

export const searchHistoryApi = {
  get() {
    return request<SearchHistoryState>("/me/search-history");
  },
  setConsent(isEnabled: boolean) {
    return request<SearchHistoryState>("/me/search-history", {
      method: "PUT",
      body: JSON.stringify({ isEnabled }),
    });
  },
  record(query: string) {
    return request<SearchHistoryRecorded>("/me/search-history", {
      method: "POST",
      body: JSON.stringify({ query }),
    });
  },
  clear() {
    return request<void>("/me/search-history", { method: "DELETE" });
  },
};

function publicSearchParameters(
  filters: SearchParameters,
  includeResultControls: boolean,
): URLSearchParams {
  const parameters = new URLSearchParams();
  if (filters.q) parameters.set("q", filters.q);
  if (filters.category) parameters.set("category", filters.category);
  if (filters.tags.length) parameters.set("tags", filters.tags.join(","));
  if (filters.tagsMode !== "any") parameters.set("tagsMode", filters.tagsMode);
  if (filters.organization)
    parameters.set("organization", filters.organization);
  if (filters.publishedFrom) {
    parameters.set("publishedFrom", `${filters.publishedFrom}T00:00:00Z`);
  }
  if (filters.publishedTo) {
    parameters.set("publishedTo", `${filters.publishedTo}T23:59:59Z`);
  }
  if (filters.hasBlockchainProof !== undefined) {
    parameters.set("hasBlockchainProof", String(filters.hasBlockchainProof));
  }
  if (filters.certificateStatus) {
    parameters.set("certificateStatus", filters.certificateStatus);
  }
  if (includeResultControls) {
    parameters.set("sort", filters.sort);
    parameters.set("pageSize", "20");
    if (filters.cursor) parameters.set("cursor", filters.cursor);
  }
  return parameters;
}

export const contentReportAdminApi = {
  list(status?: ContentReportStatus, page = 1) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    if (status) parameters.set("status", status);
    return requestPaginated<ContentReportAdmin[]>(
      `/admin/content-reports?${parameters.toString()}`,
    );
  },
  transition(
    reportId: string,
    status: ContentReportStatus,
    resolutionNote: string | null,
  ) {
    return request<ContentReportAdmin>(`/admin/content-reports/${reportId}`, {
      method: "PATCH",
      body: JSON.stringify({ status, resolutionNote }),
    });
  },
  suspend(report: ContentReportAdmin, reason: string) {
    return request<ContentReportAdmin>(
      `/admin/content-reports/${report.id}/suspend`,
      {
        method: "POST",
        body: JSON.stringify({
          expectedWorkVersion: report.workVersion,
          reason,
        }),
      },
    );
  },
};

export const communityApi = {
  categories(signal?: AbortSignal) {
    return request<CommunityCategory[]>("/community/categories", { signal });
  },
  posts(filters: CommunityPostFilters = {}, signal?: AbortSignal) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(Math.max(1, Math.min(50, filters.pageSize ?? 20))),
    });
    if (filters.category) parameters.set("category", filters.category);
    if (filters.relatedWorkId)
      parameters.set("relatedWorkId", filters.relatedWorkId);
    if (filters.q?.trim()) parameters.set("q", filters.q.trim());
    if (filters.sort) parameters.set("sort", filters.sort);
    return requestEnvelope<CommunityPostSummary[]>(
      `/community/posts?${parameters.toString()}`,
      { signal },
    ) as unknown as Promise<CommunityPageResponse<CommunityPostSummary[]>>;
  },
  post(slug: string, signal?: AbortSignal) {
    return request<CommunityPostDetail>(
      `/community/posts/${encodeURIComponent(slug)}`,
      { signal },
    );
  },
  comments(
    postId: string,
    page = 1,
    signal?: AbortSignal,
    sort: CommunityCommentSort = "oldest",
  ) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    if (sort !== "oldest") parameters.set("sort", sort);
    return requestCommunityPage<CommunityCommentThread[]>(
      `/community/posts/${encodeURIComponent(postId)}/comments?${parameters.toString()}`,
      signal,
    );
  },
  createComment(postId: string, input: CommunityCommentInput) {
    return request<CommunityCommentCreateResult>(
      `/community/posts/${encodeURIComponent(postId)}/comments`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  updateComment(
    commentId: string,
    input: Pick<CommunityCommentInput, "content">,
  ) {
    return request<CommunityCommentCreateResult>(
      `/community/comments/${encodeURIComponent(commentId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  deleteComment(commentId: string) {
    return request<void>(
      `/community/comments/${encodeURIComponent(commentId)}`,
      {
        method: "DELETE",
      },
    );
  },
  likeComment(commentId: string) {
    return request<CommunityCommentLikeResult>(
      `/community/comments/${encodeURIComponent(commentId)}/like`,
      { method: "PUT" },
    );
  },
  unlikeComment(commentId: string) {
    return request<CommunityCommentLikeResult>(
      `/community/comments/${encodeURIComponent(commentId)}/like`,
      { method: "DELETE" },
    );
  },
  recordPostView(postId: string) {
    return request<void>(
      `/community/posts/${encodeURIComponent(postId)}/views`,
      {
        method: "POST",
      },
    );
  },
  likePost(postId: string) {
    return request<CommunityPostLikeResult>(
      `/community/posts/${encodeURIComponent(postId)}/like`,
      { method: "PUT" },
    );
  },
  unlikePost(postId: string) {
    return request<CommunityPostLikeResult>(
      `/community/posts/${encodeURIComponent(postId)}/like`,
      { method: "DELETE" },
    );
  },
  bookmarkPost(postId: string) {
    return request<CommunityPostBookmarkResult>(
      `/community/posts/${encodeURIComponent(postId)}/bookmark`,
      { method: "PUT" },
    );
  },
  unbookmarkPost(postId: string) {
    return request<CommunityPostBookmarkResult>(
      `/community/posts/${encodeURIComponent(postId)}/bookmark`,
      { method: "DELETE" },
    );
  },
  postFollowState(postId: string, signal?: AbortSignal) {
    return request<CommunityPostFollowResult>(
      `/community/posts/${encodeURIComponent(postId)}/follow`,
      { signal },
    );
  },
  followPost(postId: string) {
    return request<CommunityPostFollowResult>(
      `/community/posts/${encodeURIComponent(postId)}/follow`,
      { method: "PUT" },
    );
  },
  unfollowPost(postId: string) {
    return request<CommunityPostFollowResult>(
      `/community/posts/${encodeURIComponent(postId)}/follow`,
      { method: "DELETE" },
    );
  },
  createPost(input: CommunityPostInput, creationKey?: string) {
    return request<CommunityPostWriteResult>("/community/posts", {
      method: "POST",
      headers: creationKey ? { "Idempotency-Key": creationKey } : undefined,
      body: JSON.stringify(input),
    });
  },
  updatePost(postId: string, input: CommunityPostInput) {
    return request<CommunityPostWriteResult>(
      `/community/posts/${encodeURIComponent(postId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  deletePost(postId: string) {
    return request<void>(`/community/posts/${encodeURIComponent(postId)}`, {
      method: "DELETE",
    });
  },
  submitPost(postId: string) {
    return request<CommunityPostWriteResult>(
      `/community/posts/${encodeURIComponent(postId)}/submit`,
      { method: "POST" },
    );
  },
};

export const communityMemberApi = {
  usernameAvailability(username: string, signal?: AbortSignal) {
    return request<{ available: boolean }>(
      `/community/username-availability?username=${encodeURIComponent(username)}`,
      { signal, cache: "no-store" },
    );
  },
  currentProfile(signal?: AbortSignal) {
    return request<CommunityMemberProfile>("/community/members/me", { signal });
  },
  updateProfile(input: CommunityProfileUpdateInput) {
    return request<CommunityMemberProfile>("/community/members/me", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  myPosts(
    filters: {
      status?: CommunityOwnerPostStatus;
      page?: number;
      pageSize?: number;
    } = {},
    signal?: AbortSignal,
  ) {
    const parameters = new URLSearchParams();
    if (filters.status) parameters.set("status", filters.status);
    parameters.set("page", String(filters.page ?? 1));
    parameters.set(
      "pageSize",
      String(Math.max(1, Math.min(50, filters.pageSize ?? 20))),
    );
    return requestCommunityPage<CommunityOwnerPost[]>(
      `/community/members/me/posts?${parameters.toString()}`,
      signal,
    );
  },
  myPost(postId: string, signal?: AbortSignal) {
    return request<CommunityOwnerPost>(
      `/community/members/me/posts/${encodeURIComponent(postId)}`,
      { signal },
    );
  },
  bookmarks(page = 1, signal?: AbortSignal) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    return requestCommunityPage<CommunityPostSummary[]>(
      `/community/members/me/bookmarks?${parameters.toString()}`,
      signal,
    );
  },
  profile(username: string, signal?: AbortSignal) {
    return request<CommunityMemberProfile>(
      `/community/members/${encodeURIComponent(username)}`,
      { signal },
    );
  },
  portfolio(username: string, signal?: AbortSignal) {
    return request<CommunityPortfolioWork[]>(
      `/community/members/${encodeURIComponent(username)}/portfolio`,
      { signal, cache: "no-store" },
    );
  },
  featuredCertificates(username: string, signal?: AbortSignal) {
    return request<CommunityFeaturedCertificate[]>(
      `/community/members/${encodeURIComponent(username)}/featured-certificates`,
      { signal, cache: "no-store" },
    );
  },
  ownFeaturedCertificates(signal?: AbortSignal) {
    return request<CommunityFeaturedCertificates>(
      "/community/members/me/featured-certificates",
      { signal, cache: "no-store" },
    );
  },
  eligibleFeaturedCertificates(page: number, signal?: AbortSignal) {
    return requestCommunityPage<CommunityFeaturedCertificate[]>(
      `/community/members/me/featured-certificates/eligible?page=${page}`,
      signal,
    );
  },
  saveFeaturedCertificates(certificateIds: string[]) {
    return request<CommunityFeaturedCertificates>(
      "/community/members/me/featured-certificates",
      { method: "PUT", body: JSON.stringify({ certificateIds }) },
    );
  },
  ownPortfolio(signal?: AbortSignal) {
    return request<CommunityPortfolio>("/community/members/me/portfolio", {
      signal,
      cache: "no-store",
    });
  },
  eligiblePortfolioWorks(
    page: number,
    hasPublicCertificate: boolean,
    signal?: AbortSignal,
  ) {
    const parameters = new URLSearchParams({ page: String(page) });
    if (hasPublicCertificate) parameters.set("hasPublicCertificate", "true");
    return requestCommunityPage<CommunityPortfolioWork[]>(
      `/community/members/me/portfolio/eligible-works?${parameters}`,
      signal,
    );
  },
  savePortfolio(workIds: string[]) {
    return request<CommunityPortfolio>("/community/members/me/portfolio", {
      method: "PUT",
      body: JSON.stringify({ workIds }),
    });
  },
  directory(query: string, signal?: AbortSignal) {
    const parameters = new URLSearchParams({
      q: query,
      page: "1",
      pageSize: "20",
    });
    return request<CommunityMemberDirectoryPage>(
      `/community/members/directory?${parameters.toString()}`,
      { signal, cache: "no-store" },
    );
  },
  posts(username: string, page = 1, signal?: AbortSignal) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    return requestCommunityPage<CommunityPostSummary[]>(
      `/community/members/${encodeURIComponent(username)}/posts?${parameters.toString()}`,
      signal,
    );
  },
  followers(username: string, page = 1, signal?: AbortSignal) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    return requestCommunityPage<CommunityMemberCard[]>(
      `/community/members/${encodeURIComponent(username)}/followers?${parameters.toString()}`,
      signal,
    );
  },
  following(username: string, page = 1, signal?: AbortSignal) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    return requestCommunityPage<CommunityMemberCard[]>(
      `/community/members/${encodeURIComponent(username)}/following?${parameters.toString()}`,
      signal,
    );
  },
  follow(memberId: string) {
    return request<CommunityMemberFollowResult>(
      `/community/members/${encodeURIComponent(memberId)}/follow`,
      { method: "PUT" },
    );
  },
  unfollow(memberId: string) {
    return request<CommunityMemberFollowResult>(
      `/community/members/${encodeURIComponent(memberId)}/follow`,
      { method: "DELETE" },
    );
  },
};

export const communityReportApi = {
  reportPost(postId: string, input: CommunityReportSubmissionInput) {
    return request<CommunityReportSubmissionResult>(
      `/community/posts/${encodeURIComponent(postId)}/reports`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  reportComment(commentId: string, input: CommunityReportSubmissionInput) {
    return request<CommunityReportSubmissionResult>(
      `/community/comments/${encodeURIComponent(commentId)}/reports`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
};

export const communityAdminApi = {
  reports(
    filters: {
      page?: number;
      pageSize?: number;
      status?: CommunityReportStatus;
    } = {},
    signal?: AbortSignal,
  ) {
    const parameters = new URLSearchParams({
      status: filters.status ?? "OPEN",
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    return requestCommunityPage<CommunityReport[]>(
      `/admin/community/reports?${parameters.toString()}`,
      signal,
    );
  },
  resolveReport(reportId: string, input: CommunityReportResolutionInput) {
    return request<CommunityReport>(
      `/admin/community/reports/${encodeURIComponent(reportId)}/resolve`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  hidePost(postId: string, input: { reason: string }) {
    return request<CommunityVisibilityResult>(
      `/admin/community/posts/${encodeURIComponent(postId)}/hide`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  restorePost(postId: string, input: { reason: string }) {
    return request<CommunityVisibilityResult>(
      `/admin/community/posts/${encodeURIComponent(postId)}/restore`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  hideComment(commentId: string, input: { reason: string }) {
    return request<CommunityVisibilityResult>(
      `/admin/community/comments/${encodeURIComponent(commentId)}/hide`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  restoreComment(commentId: string, input: { reason: string }) {
    return request<CommunityVisibilityResult>(
      `/admin/community/comments/${encodeURIComponent(commentId)}/restore`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  moderationHistory(
    filters: {
      targetType?: CommunityModerationTargetType;
      targetId?: string;
      page?: number;
      pageSize?: number;
    } = {},
    signal?: AbortSignal,
  ) {
    const parameters = new URLSearchParams();
    if (filters.targetType) parameters.set("targetType", filters.targetType);
    if (filters.targetId) parameters.set("targetId", filters.targetId);
    parameters.set("page", String(filters.page ?? 1));
    parameters.set("pageSize", String(filters.pageSize ?? 20));
    return requestCommunityPage<CommunityModerationEvent[]>(
      `/admin/community/moderation-history?${parameters.toString()}`,
      signal,
    );
  },
  categories(signal?: AbortSignal) {
    return request<CommunityAdminCategory[]>("/admin/community/categories", {
      signal,
    });
  },
  createCategory(input: CommunityAdminCategoryCreateInput) {
    return request<CommunityAdminCategory>("/admin/community/categories", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateCategory(categoryId: string, input: CommunityAdminCategoryUpdateInput) {
    return request<CommunityAdminCategory>(
      `/admin/community/categories/${encodeURIComponent(categoryId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  workspacePosts(
    filters: {
      q?: string;
      status?: CommunityPostStatus;
      page?: number;
      pageSize?: number;
    } = {},
    signal?: AbortSignal,
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(Math.max(1, Math.min(50, filters.pageSize ?? 20))),
    });
    if (filters.q?.trim()) parameters.set("q", filters.q.trim());
    if (filters.status) parameters.set("status", filters.status);
    return requestCommunityPage<CommunityAdminPost[]>(
      `/admin/community/posts?${parameters.toString()}`,
      signal,
    );
  },
  pinPost(postId: string, input: { reason: string }) {
    return request<CommunityAdminPinResult>(
      `/admin/community/posts/${encodeURIComponent(postId)}/pin`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
  unpinPost(postId: string, input: { reason: string }) {
    return request<CommunityAdminPinResult>(
      `/admin/community/posts/${encodeURIComponent(postId)}/unpin`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
  lockPostComments(postId: string, input: { reason: string }) {
    return request<CommunityAdminCommentsLockResult>(
      `/admin/community/posts/${encodeURIComponent(postId)}/comments/lock`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
  unlockPostComments(postId: string, input: { reason: string }) {
    return request<CommunityAdminCommentsLockResult>(
      `/admin/community/posts/${encodeURIComponent(postId)}/comments/unlock`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
  deleteWorkspacePost(postId: string, input: { reason: string }) {
    return request<CommunityAdminPostDeletionResult>(
      `/admin/community/posts/${encodeURIComponent(postId)}`,
      {
        method: "DELETE",
        body: JSON.stringify(input),
      },
    );
  },
  restoreWorkspacePost(postId: string, input: { reason: string }) {
    return request<CommunityAdminPostDeletionResult>(
      `/admin/community/posts/${encodeURIComponent(postId)}/restore`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
  workspaceComments(
    filters: {
      q?: string;
      postId?: string;
      authorUsername?: string;
      visibility?: CommunityCommentVisibility | "ALL";
      page?: number;
      pageSize?: number;
    } = {},
    signal?: AbortSignal,
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(Math.max(1, Math.min(50, filters.pageSize ?? 20))),
    });
    if (filters.q?.trim()) parameters.set("q", filters.q.trim());
    if (filters.postId?.trim()) parameters.set("postId", filters.postId.trim());
    if (filters.authorUsername?.trim())
      parameters.set("authorUsername", filters.authorUsername.trim());
    if (filters.visibility) parameters.set("visibility", filters.visibility);
    return requestCommunityPage<CommunityAdminComment[]>(
      `/admin/community/comments?${parameters.toString()}`,
      signal,
    );
  },
  hideWorkspaceComment(commentId: string, input: { reason: string }) {
    return request<CommunityAdminCommentResult>(
      `/admin/community/comments/${encodeURIComponent(commentId)}/hide`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
  restoreWorkspaceComment(commentId: string, input: { reason: string }) {
    return request<CommunityAdminCommentResult>(
      `/admin/community/comments/${encodeURIComponent(commentId)}/restore`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
  deleteWorkspaceComment(commentId: string, input: { reason: string }) {
    return request<CommunityAdminCommentResult>(
      `/admin/community/comments/${encodeURIComponent(commentId)}/delete`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
  },
  members(
    filters: { q?: string; page?: number; pageSize?: number } = {},
    signal?: AbortSignal,
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(Math.max(1, Math.min(50, filters.pageSize ?? 20))),
    });
    if (filters.q?.trim()) parameters.set("q", filters.q.trim());
    return requestCommunityPage<CommunityAdminMember[]>(
      `/admin/community/members?${parameters.toString()}`,
      signal,
    );
  },
  memberRestrictions(memberId: string, page = 1, signal?: AbortSignal) {
    const parameters = new URLSearchParams({
      page: String(page),
      pageSize: "20",
    });
    return requestCommunityPage<CommunityMemberRestriction[]>(
      `/admin/community/members/${encodeURIComponent(memberId)}/restrictions?${parameters.toString()}`,
      signal,
    );
  },
  createMemberRestriction(
    memberId: string,
    input: CommunityMemberRestrictionCreateInput,
  ) {
    return request<CommunityMemberRestriction>(
      `/admin/community/members/${encodeURIComponent(memberId)}/restrictions`,
      { method: "POST", body: JSON.stringify(input) },
    );
  },
  revokeMemberRestriction(
    memberId: string,
    restrictionId: string,
    input: { reason: string },
  ) {
    return request<CommunityMemberRestriction>(
      `/admin/community/members/${encodeURIComponent(memberId)}/restrictions/${encodeURIComponent(restrictionId)}`,
      { method: "DELETE", body: JSON.stringify(input) },
    );
  },
};

export const publicWorkAdminApi = {
  list(
    filters: {
      query?: string;
      status?: PublicationStatus;
      page?: number;
      pageSize?: number;
    } = {},
  ) {
    const parameters = new URLSearchParams({
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 20),
    });
    if (filters.query) parameters.set("query", filters.query);
    if (filters.status) parameters.set("status", filters.status);
    return requestPaginated<PublicWorkAdmin[]>(
      `/admin/public-works?${parameters.toString()}`,
    );
  },
  get(workId: string) {
    return request<PublicWorkEditor>(`/admin/public-works/${workId}`);
  },
  update(workId: string, input: PublicWorkEditorInput) {
    return request<PublicWorkEditor>(`/admin/public-works/${workId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  deleteDraft(workId: string, expectedVersion: number) {
    return request<void>(`/admin/public-works/${workId}`, {
      method: "DELETE",
      body: JSON.stringify({ expectedVersion }),
    });
  },
  preview(workId: string) {
    return request<PublicWorkPreview>(`/admin/public-works/${workId}/preview`);
  },
  categories() {
    return request<PublicWorkCategory[]>("/admin/public-works/categories");
  },
  tags() {
    return request<PublicWorkTag[]>("/admin/public-works/tags");
  },
  createTag(input: { name: string; slug: string; isActive: boolean }) {
    return request<PublicWorkTag>("/admin/public-works/tags", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  assignTags(workId: string, tagIds: string[]) {
    return request<void>(`/admin/public-works/${workId}/tags`, {
      method: "PUT",
      body: JSON.stringify({ tagIds }),
    });
  },
  media(workId: string) {
    return request<PublicWorkMedia[]>(`/admin/public-works/${workId}/media`);
  },
  mediaCandidates(workId: string) {
    return request<PublicMediaCandidate[]>(
      `/admin/public-works/${workId}/media-candidates`,
    );
  },
  attachMedia(
    workId: string,
    mediaAssetId: string,
    sortOrder: number,
    metadata?: { caption?: string; altText?: string },
  ) {
    return request<PublicWorkMedia>(`/admin/public-works/${workId}/media`, {
      method: "POST",
      body: JSON.stringify({ mediaAssetId, sortOrder, ...metadata }),
    });
  },
  reorderMedia(workId: string, relationIds: string[]) {
    return request<void>(`/admin/public-works/${workId}/media/order`, {
      method: "PUT",
      body: JSON.stringify({ relationIds }),
    });
  },
  configureCover(
    workId: string,
    relationId: string,
    input: { x: number; y: number; zoom: number },
  ) {
    return request<PublicWorkMedia>(
      `/admin/public-works/${workId}/media/${relationId}/cover-presentation`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  removeMedia(workId: string, relationId: string) {
    return request<void>(`/admin/public-works/${workId}/media/${relationId}`, {
      method: "DELETE",
    });
  },
  configureVideo(
    workId: string,
    relationId: string,
    input: PublicVideoPresentationInput,
  ) {
    return request<PublicWorkMedia>(
      `/admin/public-works/${workId}/media/${relationId}/video-presentation`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  },
  publish(workId: string, expectedVersion: number) {
    return request<PublicWorkAdmin>(`/admin/public-works/${workId}/publish`, {
      method: "POST",
      body: JSON.stringify({ expectedVersion, visibility: "PUBLIC" }),
    });
  },
  feature(
    workId: string,
    expectedVersion: number,
    featuredAt: string,
    featuredUntil: string | null,
  ) {
    return request<PublicWorkAdmin>(`/admin/public-works/${workId}/feature`, {
      method: "POST",
      body: JSON.stringify({ expectedVersion, featuredAt, featuredUntil }),
    });
  },
  unfeature(workId: string, expectedVersion: number) {
    return request<PublicWorkAdmin>(`/admin/public-works/${workId}/unfeature`, {
      method: "POST",
      body: JSON.stringify({ expectedVersion }),
    });
  },
  transition(
    workId: string,
    action: "hide" | "suspend" | "archive",
    expectedVersion: number,
    reason?: string,
  ) {
    return request<PublicWorkAdmin>(`/admin/public-works/${workId}/${action}`, {
      method: "POST",
      body: JSON.stringify({ expectedVersion, ...(reason ? { reason } : {}) }),
    });
  },
};
