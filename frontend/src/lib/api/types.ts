import type { ListResponseMeta } from "./api-contract-types";
export type * from "./api-contract-types";
export type * from "./advertising-types";
export type * from "./membership-types";
export type * from "./community-types";
export type * from "./wallet-types";
export type * from "./affiliate-types";
export type * from "./payment-types";
export type * from "./billing-types";
export type * from "./historical-nomination-types";

export type DepartmentStatus = "ACTIVE" | "INACTIVE";

export interface Department {
  id: string;
  code: string;
  name: string;
  description: string | null;
  managerEmployeeId?: string | null;
  status: DepartmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentMemberWorkload {
  employeeId: string;
  userId: string | null;
  fullName: string;
  position: string;
  employmentStatus: EmploymentStatus;
  openTaskCount: number;
  overdueTaskCount: number;
  completedTaskCount: number;
  openReviewCount: number;
  overdueReviewCount: number;
}

export interface DepartmentOverview {
  departmentId: string;
  memberCount: number;
  activeMemberCount: number;
  onLeaveMemberCount: number;
  openTaskCount: number;
  overdueTaskCount: number;
  overdueReviewCount: number;
  completedTaskCount: number;
  averageTaskCompletionHours: number | null;
  pendingLeaveCount: number;
  pendingOvertimeCount: number;
  pendingAttendanceCount: number;
  members: DepartmentMemberWorkload[];
}

export type EmploymentStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "ON_LEAVE"
  | "TERMINATED";

export interface Employee {
  id: string;
  employeeCode: string;
  userId: string | null;
  fullName: string;
  email: string;
  phone: string | null;
  departmentId: string;
  departmentName: string;
  position: string;
  employmentStatus: EmploymentStatus;
  joinDate: string;
  contractType: string | null;
  baseSalary: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AttendanceStatus =
  | "IN_PROGRESS"
  | "INCOMPLETE"
  | "PRESENT"
  | "LATE"
  | "ABSENT"
  | "LEAVE"
  | "HALF_DAY"
  | "OT"
  | "PENDING"
  | "REJECTED";

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  workDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  status: AttendanceStatus;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceWorkdayContext {
  workDate: string | null;
  timezone: string | null;
}

export interface AdminAttendance extends Attendance {
  employeeCode: string;
  departmentName: string;
}

export type AttendanceLocationExceptionStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";
export type AttendanceLocationEventType = "CHECK_IN" | "CHECK_OUT";
export type AttendanceLocationOutcome =
  | "ACCEPTED"
  | "OUTSIDE_WORKSITE"
  | "LOW_ACCURACY"
  | "LOCATION_UNAVAILABLE"
  | "EXCEPTION_APPROVED";

export interface AttendanceLocationEvidenceReview {
  id: string;
  eventType: AttendanceLocationEventType;
  worksitePolicyId: string;
  worksiteCode: string;
  worksiteName: string;
  clientCapturedAt: string;
  receivedAt: string;
  latitude: string | null;
  longitude: string | null;
  accuracyMeters: string;
  distanceMeters: string;
  effectiveTimezone: string;
  permittedRadiusMeters: number;
  maxAccuracyMeters: number;
  outcome: AttendanceLocationOutcome;
}

export interface AttendanceLocationException {
  id: string;
  attendanceId: string;
  locationEvidenceId: string;
  status: AttendanceLocationExceptionStatus;
  requestedByUserId: string;
  decisionNote: string | null;
  reviewedByUserId: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAttendanceLocationException
  extends AttendanceLocationException {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  workDate: string;
  attendanceStatus: AttendanceStatus;
  evidence: AttendanceLocationEvidenceReview;
}

export type AttendanceWorksiteStatus = "ACTIVE" | "INACTIVE";

export interface AttendanceWorksite {
  id: string;
  code: string;
  name: string;
  status: AttendanceWorksiteStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceWorksitePolicy {
  id: string;
  worksiteId: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  timezone: string;
  latitude: string;
  longitude: string;
  radiusMeters: number;
  maxAccuracyMeters: number;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceAssignment {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  worksiteId: string;
  worksiteCode: string;
  worksiteName: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  scheduleCode: string;
  holidayCalendarCode: string;
  workDays: number[] | null;
  startTime: string | null;
  endTime: string | null;
  holidayDates: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export type LeaveRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveRequestStatus;
  decisionNote: string | null;
  reviewedByUserId: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLeaveRequest extends LeaveRequest {
  employeeCode: string;
  departmentName: string;
}

export type OvertimeRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export interface OvertimeRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  startAt: string;
  endAt: string;
  reason: string;
  status: OvertimeRequestStatus;
  decisionNote: string | null;
  reviewedByUserId: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOvertimeRequest extends OvertimeRequest {
  employeeCode: string;
  departmentName: string;
}

export type PayrollPeriodStatus = "DRAFT" | "CONFIRMED" | "PAID";

export interface PayrollPeriod {
  id: string;
  worksiteId: string;
  periodMonth: string;
  currency: "VND";
  standardWorkdays: number;
  status: PayrollPeriodStatus;
  calculatedAt: string | null;
  confirmedAt: string | null;
  confirmedByUserId: string | null;
  paidAt: string | null;
  paidByUserId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollEntry {
  id: string;
  payrollPeriodId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  baseSalary: string;
  attendanceWorkdays: string;
  approvedOvertimeHours: string;
  allowance: string;
  socialInsurance: string;
  incomeTax: string;
  dailySalary: string;
  overtimeSalary: string;
  grossPay: string;
  totalDeductions: string;
  netPay: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollPeriodDetail extends PayrollPeriod {
  entries: PayrollEntry[];
}

export interface HrDashboardSummary {
  activeEmployeeCount: number;
  attendancePendingCount: number;
  locationExceptionPendingCount: number;
  leavePendingCount: number;
  overtimePendingCount: number;
  payrollDraftCount: number;
  updatedAt: string;
}

export interface ModeratorHrDashboardSummary {
  profileLinked: boolean;
  workDate: string | null;
  timezone: string | null;
  attendanceStatus: AttendanceStatus | null;
  checkInAt: string | null;
  checkOutAt: string | null;
  leavePendingCount: number;
  overtimePendingCount: number;
  updatedAt: string;
}

export type WorkTaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
export type WorkTaskPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface WorkTask {
  id: string;
  title: string;
  description: string | null;
  status: WorkTaskStatus;
  priority: WorkTaskPriority;
  assigneeEmployeeId: string | null;
  createdByUserId: string;
  dueAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type WorkAllocationKind = "GENERIC" | "DOSSIER_REVIEW";
export type WorkAllocationStatus =
  | "DRAFT"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";
export type WorkAllocationPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type AllocationResponsibility = "LEAD" | "CONTRIBUTOR" | "REVIEWER";
export type WorkScopeType = "EVIDENCE" | "GROUP";

export interface WorkAllocation {
  id: string;
  kind: WorkAllocationKind;
  objective: string;
  description: string | null;
  dossierId: string | null;
  dossierVersionId: string | null;
  dueAt: string | null;
  priority: WorkAllocationPriority;
  status: WorkAllocationStatus;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkAllocationHandoff {
  allocationId: string;
  objective: string;
  dueAt: string | null;
  responsibility: AllocationResponsibility;
}

export interface MyWorkAllocation extends WorkAllocation {
  myCompletedAt: string | null;
  myResponsibility: AllocationResponsibility;
}

export interface WorkScope {
  id: string;
  allocationId: string;
  scopeType: WorkScopeType;
  dossierEvidenceId: string | null;
  dossierEvidenceTitle: string | null;
  groupLabel: string | null;
  requiresDualReview: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AllocationMember {
  id: string;
  allocationId: string;
  userId: string;
  responsibility: AllocationResponsibility;
  assignedByUserId: string;
  isActive: boolean;
  deactivatedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkScopeCoverage {
  scopeId: string;
  reviewAssignmentIds: string[];
  reviewerUserIds: string[];
}

export interface WorkAllocationDetail extends WorkAllocation {
  scopes: WorkScope[];
  members: AllocationMember[];
  scopeCoverage: WorkScopeCoverage[];
}

export interface WorkScopeInput {
  scopeType: WorkScopeType;
  dossierEvidenceId?: string | null;
  groupLabel?: string | null;
  requiresDualReview?: boolean;
}

export interface WorkAllocationCreateInput {
  kind: WorkAllocationKind;
  objective: string;
  description?: string | null;
  dossierId?: string | null;
  dossierVersionId?: string | null;
  dueAt?: string | null;
  priority?: WorkAllocationPriority;
  scopes?: WorkScopeInput[];
  members?: Array<{
    userId: string;
    responsibility: AllocationResponsibility;
  }>;
}

export interface AuthUser {
  id: string;
  email: string;
  roles: string[];
  permissions?: string[];
  accountType: AccountType | null;
  isEmployee?: boolean;
  isTestAccount?: boolean;
  accountSetup?: AccountSetupStatus;
}

export interface AccountSetupStatus {
  required: boolean;
  usernameRequired: boolean;
  passwordRequired: boolean;
}

export type AdminUserStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "DELETED";
export type AdminUserProvider = "GOOGLE" | "FIREBASE";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string | null;
  status: AdminUserStatus;
  isTestAccount: boolean;
  submissionFeeTestExemption: boolean;
  submissionFeeTestExemptionChangedAt: string | null;
  submissionFeeTestExemptionChangedByUserId: string | null;
  isEmailVerified: boolean;
  providers: AdminUserProvider[];
  roles: string[];
  createdAt: string;
  lastLoginAt: string | null;
  disabledAt: string | null;
  deletedAt: string | null;
}

export interface AdminUserListFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: AdminUserStatus;
  provider?: AdminUserProvider;
  verified?: boolean;
  createdFrom?: string;
  createdTo?: string;
  sortBy?: "createdAt" | "email" | "lastLoginAt" | "status";
  sortOrder?: "asc" | "desc";
}

export type StaffAccountRole = "MODERATOR" | "DATA_MANAGER";
export type StaffAccountStatus = "ACTIVE" | "SUSPENDED" | "DISABLED";

export interface StaffAccount {
  id: string;
  email: string;
  role: string;
  status: StaffAccountStatus;
  createdAt: string | null;
  lastLoginAt: string | null;
  openReviewCount?: number;
  openTaskCount?: number;
}

export interface PrivilegedAction {
  id: string;
  targetUserId: string;
  action: "ROLE_CHANGE" | "MFA_RECOVERY";
  status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
  requestedRole: StaffAccountRole | "SUPER_ADMIN" | null;
  requestedByUserId: string;
  approvedByUserId: string | null;
  reason: string;
  expiresAt: string;
  resolvedAt: string | null;
}

export type StaffInvitationStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REVOKED"
  | "EXPIRED";

export interface StaffInvitation {
  id: string;
  email: string;
  role: StaffAccountRole | "USER";
  organizationId: string | null;
  status: StaffInvitationStatus;
  expiresAt: string;
  createdAt: string | null;
  isTestAccount?: boolean;
}

export type AccountType =
  | "PUBLIC_USER"
  | "INDIVIDUAL_APPLICANT"
  | "ORGANIZATION_APPLICANT";

export interface OperationsMetrics {
  dossierFunnel: Record<string, number>;
  overdueReviews: number;
  reviewerWorkload: Array<{
    reviewerEmail: string;
    activeAssignments: number;
  }>;
  paymentFailures: number;
  blockchainFailures: number;
  publicCatalogCacheHitRatio: number;
  publicCatalogCacheOperations: Record<string, number>;
  jobStatusCounts: Record<string, number>;
  oldestQueuedJobAgeSeconds: number;
  jobRetryFailures: number;
  deadLetteredJobsByTask: Record<string, number>;
}

export type DurableJobStatus =
  | "QUEUED"
  | "RUNNING"
  | "SUCCEEDED"
  | "DEAD_LETTERED"
  | "CANCELLED";

export interface DurableJobSummary {
  id: string;
  taskName: string;
  queueName: string;
  resourceType: string;
  resourceId: string;
  status: DurableJobStatus;
  totalAttempts: number;
  maxAttempts: number;
  replayCount: number;
  version: number;
  scheduledAt: string;
  lastErrorCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobActionInput {
  expectedVersion: number;
  reason: string;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

export type AnnouncementAudience = "ALL" | "USERS" | "EMPLOYEES" | "INDIVIDUAL";

export interface AnnouncementTarget {
  audience: AnnouncementAudience;
  recipientUserId?: string;
}

export interface AnnouncementSendInput extends AnnouncementTarget {
  campaignId: string;
  title: string;
  body: string;
}

export interface AnnouncementReceipt {
  campaignId: string;
  recipientCount: number;
}

export interface AuditLogItem {
  id: string;
  actorUserId: string | null;
  actorType: "USER" | "SERVICE" | "ANONYMOUS";
  actorService: string | null;
  action: string;
  resourceType: string;
  resourceId: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  requestId: string | null;
  integrityStatus: "VERIFIED" | "TAMPERED" | "UNSEALED" | "KEY_UNAVAILABLE";
  retentionUntil: string | null;
  createdAt: string;
}

export interface AuditIntegrityCheck {
  scanned: number;
  total: number;
  isComplete: boolean;
  counts: Record<AuditLogItem["integrityStatus"], number>;
}

export interface AuditListFilters {
  page?: number;
  pageSize?: number;
  actorUserId?: string;
  action?: string;
  resourceType?: string;
  resourceId?: string;
  createdFrom?: string;
  createdTo?: string;
  includeAccessEvents?: boolean;
}

export interface LoginData {
  user: AuthUser;
}

export interface MessageData {
  message: string;
}

export interface StatusData {
  status: string;
}

export interface UserProfile {
  userId: string;
  email: string;
  fullName: string | null;
  displayName?: string | null;
  phone: string | null;
  avatarMediaId: string | null;
  avatarUrl?: string | null;
  locale: string;
  timezone: string;
  employment?: {
    employeeCode: string;
    departmentName: string;
    position: string;
    employmentStatus: string;
    joinDate: string;
  } | null;
}

export interface ProfileUpdate {
  fullName: string | null;
  displayName?: string | null;
  phone: string | null;
  locale: string;
  timezone: string;
}

export interface ProfileAvatarUpdate {
  avatarMediaId: string;
}

export type MediaPurpose =
  | "AVATAR"
  | "COMMUNITY_COVER"
  | "COMMUNITY_POST"
  | "DOSSIER_EVIDENCE"
  | "PUBLIC_COVER"
  | "HISTORICAL_NOMINATION"
  | "CERTIFICATE_ARCHIVE_SCAN";
export type MediaConfidentiality = "PRIVATE" | "PUBLIC";
export type MediaStatus =
  | "PENDING"
  | "ACTIVE"
  | "QUARANTINED"
  | "REJECTED"
  | "DELETED";

export interface MediaUploadIntent {
  dossierId?: string;
  sessionId?: string;
  confidentiality: MediaConfidentiality;
  purpose: MediaPurpose;
  filename: string;
  mimeType: string;
  size: number;
}

export interface MediaUploadAuthorization {
  mediaId: string;
  publicId: string;
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  signature: string;
  parameters: Record<string, string>;
  expiresAt: number;
  existingAsset?: MediaAsset | null;
}

export interface MediaUploadCompletion {
  mediaId: string;
  publicId: string;
  version: number;
  signature: string;
}

export interface MediaAsset {
  id: string;
  status: MediaStatus;
  mimeType: string;
  bytes: number;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  inspectionAttempts?: number;
  inspectionReasonCode?: string | null;
  inspectedAt?: string | null;
}

export interface SignedDelivery {
  url: string;
  expiresAt: number;
}

export type OrganizationStatus = "ACTIVE" | "ARCHIVED";
export type MembershipRole = "OWNER" | "ORG_MANAGER" | "MEMBER";
export type MembershipStatus = "INVITED" | "ACTIVE";

export interface Organization {
  id: string;
  code: string;
  legalName: string;
  displayName: string;
  taxCode: string | null;
  status: OrganizationStatus;
  ownerUserId: string;
  currentRole: MembershipRole;
  canManageMembers: boolean;
}

export interface OrganizationMember {
  userId: string;
  email: string;
  roleCode: MembershipRole;
  status: MembershipStatus;
  joinedAt: string | null;
}

export interface OrganizationInput {
  code: string;
  legalName: string;
  displayName: string;
  taxCode: string | null;
}

export interface MemberInput {
  email: string;
  roleCode: Exclude<MembershipRole, "OWNER">;
  status: MembershipStatus;
}

export type DossierStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "PRECHECK"
  | "NEEDS_SUPPLEMENT"
  | "UNDER_REVIEW"
  | "COUNCIL_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "PAYMENT_PENDING"
  | "PAID"
  | "ANCHOR_PENDING"
  | "ANCHORED"
  | "CERTIFICATE_ISSUED"
  | "PUBLISHED"
  | "REVOKED"
  | "CANCELLED";

export type DossierVisibility = "PRIVATE" | "UNLISTED" | "PUBLIC";

export interface PaymentWaiver {
  dossierId: string;
  status: DossierStatus;
  reason: string;
}

export type EvidenceAccessScope =
  | "PRIVATE"
  | "INTERNAL"
  | "PUBLIC_PREVIEW"
  | "PUBLIC";

export interface Dossier {
  claims?: DossierClaim[];
  claimsRevision?: number;
  submissionFeePolicyMode?: string;
  submissionFeeTestExempted?: boolean;
  submissionFeeRequired?: boolean;
  submissionFeePaidAt?: string | null;
  submissionFeeWaivedAt?: string | null;
  isTest?: boolean;
  id: string;
  code: string;
  ownerUserId: string;
  organizationId: string | null;
  categoryId: string;
  dossierTypeId: string | null;
  dossierTypeVersionId: string | null;
  formData: Record<string, unknown>;
  title: string;
  slug: string | null;
  summary: string | null;
  status: DossierStatus;
  visibility: DossierVisibility;
  currentVersionNo: number;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  canEdit: boolean;
}

export interface DossierEvidence {
  id: string;
  dossierId: string;
  dossierVersionId: string | null;
  mediaAssetId: string;
  evidenceType: string;
  evidenceRole: string | null;
  accessScope: EvidenceAccessScope;
  title: string;
  description: string | null;
  issuedAt: string | null;
  displayOrder: number;
  isPublic: boolean;
  filename?: string;
  mimeType: string;
  bytes: number;
  sha256: string;
}

export interface DossierDocumentRule {
  key: string;
  label: string;
  documentType: string;
  required: boolean;
  allowedMimeTypes: string[];
  maxBytes: number;
  maxCount: number;
  defaultVisibility: EvidenceAccessScope;
}

export interface DossierDetail extends Dossier {
  claimCriteria?: Array<{ key: string; label: string }>;
  evidences: DossierEvidence[];
  documentRules: DossierDocumentRule[];
}

export interface DossierClaim {
  id: string;
  criterionKey: string;
  statement: string;
  evidenceMediaIds: string[];
}

export interface DossierInput {
  preparationRevision?: number;
  categoryId: string;
  organizationId?: string | null;
  title: string;
  slug?: string | null;
  summary?: string | null;
  visibility: DossierVisibility;
  dossierTypeVersionId?: string | null;
  formData?: Record<string, unknown> | null;
}

export interface DossierPreparationPayload {
  dossierTypeVersionId: string | null;
  step: 0 | 1 | 2 | 3;
  values: { title: string; summary: string; visibility: DossierVisibility };
  formData: Record<string, unknown>;
}

export interface DossierPreparationState {
  ownerUserId: string;
  revision: number;
  payload: DossierPreparationPayload | null;
  updatedAt: string | null;
}

export interface DossierTypeField {
  key: string;
  type:
    | "text"
    | "textarea"
    | "number"
    | "date"
    | "datetime"
    | "select"
    | "multiselect"
    | "radio"
    | "checkbox"
    | "currency"
    | "email"
    | "phone"
    | "address"
    | "person"
    | "organization"
    | "file";
  label?: string;
  helpText?: string;
  placeholder?: string;
  required?: boolean;
  options?: Array<string | { value: string; label?: string }>;
}

export interface DossierTypeDefinition {
  description?: string;
  fields: DossierTypeField[];
  reviewRubric?: ReviewRubric;
  documentRules?: Array<{
    key: string;
    label?: string;
    documentType: string;
    required?: boolean;
    allowedMimeTypes: string[];
    maxBytes: number;
    maxCount?: number;
    defaultVisibility?: EvidenceAccessScope;
  }>;
  requirements?: Array<{
    key: string;
    label?: string;
    required?: boolean;
    fileRoles: string[];
  }>;
  reviewChecklist?: Array<{ key: string; label?: string; required?: boolean }>;
}

export interface DossierTypeVersion {
  id: string;
  dossierTypeId: string;
  versionNo: number;
  schema: DossierTypeDefinition;
}

export interface DossierType {
  id: string;
  categoryId: string;
  code: string;
  name: string;
  isActive: boolean;
  currentVersion: DossierTypeVersion;
}

export interface DossierSummary {
  total: number;
  actionNeeded: number;
  inProgress: number;
  completed: number;
  byStatus: Partial<Record<DossierStatus, number>>;
}

export type DossierPatch = Partial<
  Pick<
    DossierInput,
    | "categoryId"
    | "organizationId"
    | "title"
    | "slug"
    | "summary"
    | "visibility"
  >
> & { formData?: Record<string, unknown> };

export interface EvidenceInput {
  mediaAssetId: string;
  evidenceType: string;
  evidenceRole?: string | null;
  title: string;
  description?: string | null;
  issuedAt?: string | null;
  displayOrder?: number;
  isPublic?: boolean;
}

export interface DossierVersion {
  id: string;
  dossierId: string;
  versionNo: number;
  snapshotJson: Record<string, unknown>;
  canonicalHash: string;
  submittedBy: string;
  submittedAt: string | null;
}

export interface DossierTimelineItem {
  id: string;
  dossierId: string;
  fromStatus: DossierStatus;
  toStatus: DossierStatus;
  actorUserId: string;
  reasonCode: string | null;
  note: string | null;
  createdAt: string;
}

export interface DossierSubmission {
  dossier: Dossier;
  version: DossierVersion;
}

export interface DossierListFilters {
  categoryId?: string;
  page?: number;
  pageSize?: number;
  status?: DossierStatus;
}

export type ReviewAssignmentStatus =
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "CONFLICTED"
  | "SUBMITTED"
  | "CANCELLED";

export type ReviewAssistanceRequestStatus = "PENDING" | "APPROVED" | "DECLINED";

export type ReviewRecommendation = "APPROVE" | "SUPPLEMENT" | "REJECT";
export type ReviewFindingSeverity =
  | "INFO"
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";
export type ReviewFindingAction = "NOTE" | "SUPPLEMENT" | "ESCALATE";

export interface ReviewFinding {
  id: string;
  severity: ReviewFindingSeverity;
  criterion:
    | "truth"
    | "transparency"
    | "ownership"
    | "professionalism"
    | "respect";
  evidenceMediaIds: string[];
  title: string;
  description: string;
  action: ReviewFindingAction;
}

export interface ReviewAssignment {
  id: string;
  dossierId: string;
  dossierVersionId: string;
  reviewerUserId: string;
  assignedBy: string;
  dueAt: string | null;
  status: ReviewAssignmentStatus;
  conflictDeclaredAt: string | null;
  conflictReason: string | null;
}

export interface ReviewAssistanceRequest {
  id: string;
  assignmentId: string;
  requestedByUserId: string;
  requestedReviewerCount: number;
  reason: string;
  status: ReviewAssistanceRequestStatus;
  createdAt: string;
  reviewedByUserId: string | null;
  decisionReason: string | null;
  reviewedAt: string | null;
}

export interface ReviewAssignmentSummary {
  assignment: ReviewAssignment;
  dossierCode: string;
  dossierTitle: string;
  versionNo: number;
  submittedAt?: string | null;
}

export interface ReviewEvidenceSnapshot {
  id: string;
  mediaAssetId: string;
  evidenceType: string;
  evidenceRole?: string | null;
  title: string;
  description: string | null;
  issuedAt: string | null;
  displayOrder: number;
  isPublic: boolean;
  media: {
    mimeType: string;
    bytes: number;
    sha256: string;
  };
}

export interface ReviewRubric {
  minimumIndependentReviews?: number;
  version: string;
  title: string;
  assessmentMethod?: "SCORED" | "VERDICT";
  evidencePolicyVersion?: "2026.1";
  gates: Array<{
    key: string;
    label: string;
    description?: string;
    required?: boolean;
  }>;
  criteria: Array<{
    key: string;
    label: string;
    description: string;
    weight?: number;
    allowNotApplicable?: boolean;
    verificationRequired?: boolean;
  }>;
  thresholds?: { approveMin: number; rejectBelow: number };
}

export interface ReviewGateAnswer {
  outcome: "UNASSESSED" | "PASS" | "FAIL" | "NOT_APPLICABLE";
  rationale: string;
  evidenceMediaIds: string[];
}

export interface SpecialistCriterionAnswer {
  score: number;
  rationale: string;
  evidenceMediaIds: string[];
}

export type CriterionVerdictOutcome =
  | "MEETS"
  | "NEEDS_CLARIFICATION"
  | "DOES_NOT_MEET"
  | "INSUFFICIENT_BASIS"
  | "NOT_APPLICABLE";

export interface CriterionVerdict {
  outcome: CriterionVerdictOutcome | null;
  rationale: string;
  evidenceMediaIds: string[];
}

export interface ReviewSnapshot {
  schemaVersion: number;
  dossier: {
    claims?: DossierClaim[];
    id: string;
    code: string;
    title: string;
    summary?: string | null;
    dossierType?: {
      code?: string;
      name?: string;
      versionNo?: number;
      documentRules?: DossierDocumentRule[];
      reviewRubric?: ReviewRubric;
    };
  };
  evidences: ReviewEvidenceSnapshot[];
}

export interface ReviewDraft {
  truthScore: number | null;
  transparencyScore: number | null;
  ownershipScore: number | null;
  professionalismScore: number | null;
  respectScore: number | null;
  criterionComments: Record<string, string>;
  criterionEvidence: Record<string, string[]>;
  findings: ReviewFinding[];
  checklistAnswers: Record<string, boolean>;
  applicantFeedback: string | null;
  recommendation: ReviewRecommendation | null;
  privateNote: string | null;
  gateAnswers: Record<string, ReviewGateAnswer>;
  specialistAnswers: Record<string, SpecialistCriterionAnswer>;
  criterionVerdicts?: Record<string, CriterionVerdict>;
  evidenceAssessments?: Record<string, EvidenceAssessment>;
}

export type EvidenceAssessmentStatus =
  | "UNREVIEWED"
  | "VALID"
  | "NEEDS_CLARIFICATION"
  | "NOT_RELEVANT";

export interface EvidenceAssessment {
  status: EvidenceAssessmentStatus;
  note: string;
  verification?: EvidenceVerification | null;
}

export interface EvidenceVerification {
  outcome:
    | "UNVERIFIED"
    | "VERIFIED"
    | "PARTIAL"
    | "INSUFFICIENT"
    | "CONTRADICTED"
    | "UNVERIFIABLE";
  method: string;
  source: string;
  scope: string;
  limitations: string;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
}

export interface ReviewCompletionIssue {
  code: string;
  section: "documents" | "conditions" | "criteria" | "report";
  field: string;
  message: string;
  entityId?: string | null;
  label?: string | null;
  severity?: string;
  blocking?: boolean;
  resolved?: boolean;
}

export interface ReviewReadiness {
  readyToSubmit: boolean;
  issues: ReviewCompletionIssue[];
  blockingCount?: number;
}

export interface ReviewData extends ReviewDraft {
  readiness?: ReviewReadiness | null;
  draftToken?: string;
  id: string;
  assignmentId: string;
  totalScore: number | null;
  rubricVersion: string | null;
  specialistScore: number | null;
  submittedAt: string | null;
}

export interface DossierWorkflowProgress {
  status: DossierStatus;
  submissionFeePolicyMode?: string;
  submissionFeeRequired?: boolean;
  submissionFeePaidAt?: string | null;
  submissionFeeWaivedAt?: string | null;
  submissionFeeTestExempted?: boolean;
  isTest?: boolean;
  history: Pick<
    DossierTimelineItem,
    "fromStatus" | "toStatus" | "createdAt" | "note"
  >[];
}

export interface ReviewAssignmentDetail extends ReviewAssignmentSummary {
  readiness?: ReviewReadiness | null;
  workflowProgress?: DossierWorkflowProgress | null;
  canonicalHash: string | null;
  snapshotJson: ReviewSnapshot | null;
  review: ReviewData | null;
  assistanceRequests?: ReviewAssistanceRequest[];
}

export type AdminReviewDossierStatus =
  | "SUBMITTED"
  | "PRECHECK"
  | "UNDER_REVIEW";

export interface AdminReviewDossierSummary {
  dossierId: string;
  dossierCode: string;
  dossierTitle: string;
  status: AdminReviewDossierStatus;
  versionNo: number;
  submittedAt: string | null;
  assignmentCount: number;
}

export interface AdminReviewDossierDetail extends AdminReviewDossierSummary {
  workflowProgress?: DossierWorkflowProgress | null;
  canonicalHash: string;
  snapshotJson: ReviewSnapshot;
  assignments: AdminReviewAssignment[];
  assistanceRequests?: AdminReviewAssistanceRequest[];
}

export interface AdminReviewAssignment {
  assignment: ReviewAssignment;
  reviewerEmail: string;
  review: ReviewData | null;
}

export interface AdminReviewAssistanceRequest {
  request: ReviewAssistanceRequest;
  requesterEmail: string;
}

export type AdminDossierDecision = "APPROVE" | "REJECT" | "REQUEST_MORE_INFO";

export interface ReviewListFilters {
  page?: number;
  pageSize?: number;
  status?: ReviewAssignmentStatus;
}

export type SimilarityCaseStatus = "OPEN" | "ASSIGNED" | "RESOLVED";
export type SimilaritySignalType = "TEXT" | "IMAGE";
export type SimilarityCaseDisposition = "DISTINCT" | "RELATED" | "SAME_WORK";

export interface SimilarityAssetSummary {
  dossierId: string;
  dossierCode: string;
  dossierTitle: string;
  versionNo: number;
  evidenceMediaIds: string[];
}

export interface SimilarityCase {
  id: string;
  leftDossierVersionId: string;
  rightDossierVersionId: string;
  leftAsset: SimilarityAssetSummary | null;
  rightAsset: SimilarityAssetSummary | null;
  signalType: SimilaritySignalType;
  textScore: number | null;
  imageDistance: number | null;
  policyVersion: string;
  status: SimilarityCaseStatus;
  assignedReviewerUserId: string | null;
  disposition: SimilarityCaseDisposition | null;
  resolutionReason: string | null;
  createdAt: string;
  assignedAt: string | null;
  resolvedAt: string | null;
}

export interface SimilarityCaseFilters {
  page?: number;
  pageSize?: number;
  status?: SimilarityCaseStatus;
}

export type CertificateStatus = "ACTIVE" | "EXPIRED" | "REVOKED";
export type BlockchainTransactionStatus =
  | "CREATED"
  | "SIGNING"
  | "BROADCAST"
  | "CONFIRMED"
  | "FAILED"
  | "REPLACED";

export type BlockchainWalletLinkStatus = "ACTIVE" | "REVOKED";
export type BlockchainIntentStatus =
  | "PREPARED"
  | "SUBMITTED"
  | "EXPIRED"
  | "CANCELLED";

export interface BlockchainWalletChallenge {
  id: string;
  message: string;
  nonce: string;
  expiresAt: string;
}

export interface BlockchainWalletLink {
  id: string;
  walletAddress: string;
  chainId: number;
  status: BlockchainWalletLinkStatus;
  verifiedAt: string;
}

export interface BlockchainSigningStatus {
  transactionId: string;
  status: BlockchainTransactionStatus;
  txHash: string | null;
  confirmations: number;
  errorCode: string | null;
  errorMessage: string | null;
  confirmedAt: string | null;
}

export interface THVProofRegistryQueueItem {
  transactionId: string | null;
  dossierId: string;
  dossierCode: string;
  dossierTitle: string;
  version: number;
  proofHash: string;
  status: BlockchainTransactionStatus;
  txHash: string | null;
  confirmations: number;
  errorCode: string | null;
  createdAt: string;
}

export interface THVProofRegistryIntent {
  intentId: string;
  transactionId: string;
  dossierId: string;
  dossierCode: string;
  dossierTitle: string;
  version: number;
  assetId: string;
  proofHash: string;
  network: string;
  chainId: number;
  contractAddress: string;
  transactionRequest: Record<string, string>;
  estimatedGas: number;
  gasPriceWei: number;
  walletBalanceWei: number;
  expiresAt: string;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  dossierId: string;
  dossierCode: string;
  assetTitle: string;
  categoryName: string;
  currentVersionNo: number;
  status: CertificateStatus;
  issuedAt: string;
  expiresAt: string | null;
  pdfReady: boolean;
  network: string | null;
  contractAddress: string | null;
  transactionHash: string | null;
  blockchainStatus: BlockchainTransactionStatus | null;
  confirmations: number;
}

export interface AdminCertificate {
  certificate: Certificate;
  publicWorkId: string | null;
  publicSlug: string | null;
  publicationStatus: PublicationStatus | null;
  visibility: PublicWorkVisibility | null;
  isDiscoverable: boolean;
  showCertificate?: boolean;
  publicWorkVersion?: number | null;
}

export interface CertificateCorrectionCandidate {
  id: string;
  certificateNumber: string;
  dossierCode: string;
  assetTitle: string;
  currentVersionNo: number;
  blockchainStatus: BlockchainTransactionStatus | null;
  hasTransactionHash: boolean;
}

export interface CertificateContent {
  title: string;
  summary: string;
  subject: string;
  category: string;
}

export interface CertificateContentDraft {
  dossierId: string;
  dossierCode: string;
  dossierTitle: string;
  dossierStatus: string;
  content: CertificateContent;
  confirmedAt: string | null;
}

export interface CertificateIssuedContent {
  certificateId: string;
  certificateNumber: string;
  currentVersionNo: number;
  content: CertificateContent;
}

export interface CertificateDetail {
  certificate: Certificate;
  metadata: Record<string, unknown>;
  metadataHash: string;
  qrPayload: string;
}

export type CertificateVersionStatus =
  | "PENDING_APPROVAL"
  | "REJECTED"
  | "ANCHOR_PENDING"
  | "FAILED"
  | "ACTIVE"
  | "SUPERSEDED"
  | "REVOKED";

export interface CertificateVersion {
  id: string;
  certificateId: string;
  versionNo: number;
  dossierVersionId: string;
  predecessorVersionId: string | null;
  status: CertificateVersionStatus;
  changeReason: string | null;
  requestedBy: string | null;
  requestedAt: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  rejectionReason: string | null;
  metadataHash: string;
  blockchainTransactionId: string | null;
  pdfReady: boolean;
  createdAt: string;
  qrPayload?: string | null;
  content?: CertificateContent | null;
}

export interface PublicCategory {
  id: string;
  parentId: string | null;
  code: string;
  name: string;
  slug: string | null;
  description: string | null;
  assetCount: number;
}

export interface PublicAsset {
  slug: string;
  title: string;
  summary: string | null;
  categoryCode: string;
  categoryName: string;
  certificateNumber: string;
  certificateStatus: CertificateStatus;
  issuedAt: string;
  transactionHash: string | null;
}

export interface PublicAssetDetail {
  asset: PublicAsset;
  metadata: Record<string, unknown>;
  network: string | null;
  contractAddress: string | null;
  confirmations: number;
}

export type VerificationStatus =
  | "VALID"
  | "MISMATCH"
  | "REVOKED"
  | "EXPIRED"
  | "PENDING"
  | "NOT_FOUND";

export interface Verification {
  status: VerificationStatus;
  checkedAt: string;
  certificateNumber: string | null;
  assetTitle: string | null;
  assetSummary?: string | null;
  isCurrentVersion?: boolean;
  categoryName: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  version: number | null;
  network: string | null;
  contractAddress: string | null;
  transactionHash: string | null;
  confirmations: number;
  confirmedAt: string | null;
  explorerUrl: string | null;
  dossierCode?: string | null;
  metadataHash?: string | null;
  blockNumber?: number | null;
  issuerLabel?: string | null;
  signerWalletAddress?: string | null;
  eventName?: string | null;
  networkAvailable?: boolean | null;
  recognizedSubject?: string | null;
  documents?: PublicEvidenceProof[];
  publicWorkSlug?: string | null;
  publicAuthorDisplayName?: string | null;
}

export interface PublicEvidenceProof {
  title: string;
  evidenceType: string;
  sha256: string;
}

export type DocumentVerificationStatus =
  | "MATCH"
  | "NO_MATCH"
  | "PENDING_CONFIRMATION"
  | "CHAIN_UNAVAILABLE"
  | "NOT_FOUND"
  | "NOT_AUTHORIZED";

export interface DocumentVerification {
  status: DocumentVerificationStatus;
  checkedAt: string;
}

export interface PublicCertificateVersion {
  versionNo: number;
  status: "ACTIVE" | "SUPERSEDED" | "REVOKED";
  metadataHash: string;
  transactionHash: string | null;
  blockNumber: number | null;
  confirmedAt: string | null;
  createdAt: string;
  issuerLabel: string;
  documents: PublicEvidenceProof[];
}

export type PublicationStatus =
  | "DRAFT"
  | "PENDING_PUBLICATION"
  | "PUBLISHED"
  | "HIDDEN"
  | "SUSPENDED"
  | "ARCHIVED";
export type PublicWorkVisibility = "PRIVATE" | "UNLISTED" | "PUBLIC";
export type PublicMediaKind = "IMAGE" | "AUDIO" | "VIDEO" | "DOCUMENT";
export type DerivativeStatus = "PENDING" | "PROCESSING" | "READY" | "FAILED";
export type VideoControlsPreset = "FULL" | "MINIMAL" | "NONE";
export type VideoFitMode = "CONTAIN" | "COVER";
export type VideoQualityProfile = "DATA_SAVER" | "BALANCED" | "HIGH";

export interface PublicationChecklistItem {
  code: string;
  passed: boolean;
}

export interface PublicWorkAdmin {
  id: string;
  dossierId: string | null;
  dossierCode?: string | null;
  certificateId: string | null;
  slug: string;
  title: string;
  shortDescription: string;
  publicationStatus: PublicationStatus;
  visibility: PublicWorkVisibility;
  publishedAt: string | null;
  scheduledPublishAt: string | null;
  featuredAt: string | null;
  featuredUntil: string | null;
  version: number;
}

export interface PublicWorkEditor extends PublicWorkAdmin {
  dossierCode: string;
  fullDescription: string | null;
  authorDisplayName: string | null;
  categoryId: string;
  categoryName: string;
  tagIds: string[];
  thumbnailMediaId: string | null;
  checklist: PublicationChecklistItem[];
  sourceVersionNo: number;
  sourceFields: Array<{ key: string; label: string; value: string }>;
}

export interface PublicWorkEditorInput {
  expectedVersion: number;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string | null;
  authorDisplayName: string | null;
  categoryId: string;
  tagIds: string[];
  visibility: PublicWorkVisibility;
  thumbnailMediaId: string | null;
}

export interface PublicWorkCategory {
  id: string;
  parentId: string | null;
  code: string;
  name: string;
  slug: string | null;
  description: string | null;
  isActive: boolean;
  displayOrder: number;
}

export interface PublicWorkTag {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface PublicWorkMedia {
  id: string;
  mediaAssetId: string;
  mediaKind: PublicMediaKind;
  sortOrder: number;
  caption: string | null;
  altText: string | null;
  derivativeStatus: DerivativeStatus;
  derivativeMimeType: string | null;
  derivativeWidth: number | null;
  derivativeHeight: number | null;
  durationMs: number | null;
  attemptCount: number;
  failureCode: string | null;
  posterMediaAssetId: string | null;
  posterTimeMs?: number | null;
  coverX?: number;
  coverY?: number;
  coverZoom?: number;
  videoControlsPreset: VideoControlsPreset;
  videoFitMode: VideoFitMode;
  videoQualityProfile: VideoQualityProfile;
  videoMaxWidth: number;
  videoAutoplay: boolean;
  videoLoop: boolean;
  videoMuted: boolean;
}

export interface PublicVideoPresentationInput {
  posterMediaAssetId: string | null;
  posterTimeMs?: number | null;
  controlsPreset: VideoControlsPreset;
  fitMode: VideoFitMode;
  qualityProfile: VideoQualityProfile;
  maxWidth: 640 | 960 | 1280 | 1920;
  autoplay: boolean;
  loop: boolean;
  muted: boolean;
}

export interface PublicMediaCandidate {
  mediaAssetId: string;
  kind: PublicMediaKind;
  title: string;
  filename: string;
  mimeType: string;
  bytes: number;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  evidenceRole: string | null;
  accessScope: EvidenceAccessScope;
  alreadyAttached: boolean;
}

export interface PublicWorkPreviewMedia {
  id: string;
  kind: PublicMediaKind;
  sortOrder: number;
  caption: string | null;
  altText: string | null;
  url: string | null;
  mimeType: string | null;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  isThumbnail: boolean;
  posterUrl: string | null;
  streamingUrl?: string | null;
  controlsPreset: VideoControlsPreset;
  fitMode: VideoFitMode;
  autoplay: boolean;
  loop: boolean;
  muted: boolean;
}

export interface PublicWorkPreview {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string | null;
  authorDisplayName: string | null;
  categoryName: string;
  media: PublicWorkPreviewMedia[];
  canPublish: boolean;
  certificate?: PublicWorkDetail["certificate"];
  proof?: PublicWorkDetail["proof"];
}

export type PublicWorkSort = "newest" | "featured" | "popular";

export interface PublicCatalogTag {
  name: string;
  slug: string;
}

export interface PublicCatalogWork {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  authorDisplayName: string | null;
  categoryName: string;
  categorySlug: string;
  tags: PublicCatalogTag[];
  publishedAt: string;
  isFeatured: boolean;
  thumbnailUrl: string | null;
  thumbnailAltText: string | null;
  isHistorical?: boolean;
  historicalYear?: number | null;
}

export interface PublicCatalogFilters {
  query?: string;
  category?: string;
  tag?: string;
  publishedFrom?: string;
  publishedTo?: string;
  sort?: PublicWorkSort;
  page?: number;
  pageSize?: number;
}

export interface PublicCatalogPage {
  success: true;
  data: PublicCatalogWork[];
  meta: ListResponseMeta;
}

export interface PublicCatalogInitialData {
  /** Start of this server read, not the publication time of a work. */
  requestedAt?: number;
  featured?: PublicCatalogWork[];
  works?: PublicCatalogPage;
}

export type SearchAutocompleteKind = "work" | "category" | "tag";

export interface SearchAutocompleteSuggestion {
  kind: SearchAutocompleteKind;
  label: string;
  slug: string;
}

export type SearchSort = "relevance" | "newest" | "oldest" | "most_viewed";
export type SearchTagMode = "any" | "all";

export interface SearchParameters {
  q?: string;
  category?: string;
  tags: string[];
  tagsMode: SearchTagMode;
  organization?: string;
  publishedFrom?: string;
  publishedTo?: string;
  hasBlockchainProof?: boolean;
  certificateStatus?: CertificateStatus;
  sort: SearchSort;
  cursor?: string;
}

export interface SearchResultWork {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  authorDisplayName: string | null;
  categoryName: string;
  categorySlug: string;
  certificateNumber: string | null;
  certificateStatus: CertificateStatus | null;
  publishedAt: string;
}

export interface SearchResponse {
  success: true;
  data: SearchResultWork[];
  meta: {
    requestId: string;
    nextCursor: string | null;
    durationMs: number;
    version: string;
  };
}

export interface SearchFacetValue {
  slug: string;
  label: string;
  count: number;
}

export interface SearchFacets {
  categories: SearchFacetValue[];
  tags: SearchFacetValue[];
  approximate: boolean;
}

export interface SearchHistoryItem {
  id: string;
  displayQuery: string;
  searchedAt: string;
}

export interface SearchHistoryState {
  isEnabled: boolean;
  items: SearchHistoryItem[];
}

export interface SearchHistoryRecorded {
  recorded: boolean;
}

export interface SearchTrendingItem {
  queryHash: string;
  query: string;
  searchCount: number;
}

export interface SearchRelatedWork {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  categoryName: string;
  categorySlug: string;
  publishedAt: string;
}

export interface SearchAnalyticsPoint {
  periodStart: string;
  categorySlug: string | null;
  searchCount: number;
  zeroResultCount: number;
  clickCount: number;
  latencyP95Ms: number;
}

export interface SearchAnalytics {
  searchCount: number;
  zeroResultCount: number;
  clickCount: number;
  clickThroughRate: number;
  zeroResultRate: number;
  latencyP95Ms: number;
  points: SearchAnalyticsPoint[];
  privacyMode: "aggregate-only";
}

export interface PublicCertificateSummary {
  certificateNumber: string;
  status: CertificateStatus;
  issuedAt: string;
  expiresAt: string | null;
}

export interface PublicProofSummary {
  network: string;
  transactionHash: string | null;
  status: BlockchainTransactionStatus;
  confirmations: number;
  confirmedAt: string | null;
}

export interface PublicWorkDetailMedia {
  id: string;
  kind: PublicMediaKind;
  sortOrder: number;
  caption: string | null;
  altText: string | null;
  url: string | null;
  mimeType: string | null;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  isThumbnail: boolean;
  posterUrl: string | null;
  streamingUrl?: string | null;
  controlsPreset: VideoControlsPreset;
  fitMode: VideoFitMode;
  autoplay: boolean;
  loop: boolean;
  muted: boolean;
}

export interface CertificateArchivePage {
  mediaAssetId: string;
  sortOrder: number;
  caption: string | null;
  altText: string;
  url: string | null;
  mimeType: string | null;
  width: number | null;
  height: number | null;
}

export interface CertificateArchiveContent {
  title: string;
  awardName: string | null;
  certificateNumber: string | null;
  recipientDisplayName: string | null;
  issuerName: string | null;
  awardClass: string | null;
  issuedAt: string | null;
  issuedYear: number | null;
  publicNote: string | null;
  rightsConfirmed: boolean;
  privacyReviewed: boolean;
  pages: CertificateArchivePage[];
}

export type CertificateArchiveContentInput = Omit<
  CertificateArchiveContent,
  "pages"
> & {
  pages: Array<
    Pick<CertificateArchivePage, "mediaAssetId" | "caption" | "altText">
  >;
};

export interface CertificateArchiveManagerData {
  id: string;
  publicWorkId: string;
  publicWorkTitle: string;
  status: "DRAFT" | "PUBLISHED" | "HIDDEN" | "ARCHIVED";
  version: number;
  draftVersionNo: number;
  publishedVersionNo: number | null;
  draft: CertificateArchiveContent;
  published: CertificateArchiveContent | null;
  updatedAt: string;
}

export interface PublicCertificateArchivePage {
  id: string;
  sortOrder: number;
  caption: string | null;
  altText: string;
  url: string;
  mimeType: string;
  width: number | null;
  height: number | null;
}

export interface PublicCertificateArchive {
  id: string;
  title: string;
  awardName: string | null;
  certificateNumber: string | null;
  recipientDisplayName: string | null;
  issuerName: string | null;
  awardClass: string | null;
  issuedAt: string | null;
  issuedYear: number | null;
  publicNote: string | null;
  pages: PublicCertificateArchivePage[];
}

export interface PublicWorkDetail {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string | null;
  authorDisplayName: string | null;
  organizationDisplayName: string | null;
  categoryName: string;
  categorySlug: string;
  tags: PublicCatalogTag[];
  publishedAt: string;
  visibility: PublicWorkVisibility;
  certificate: PublicCertificateSummary | null;
  proof: PublicProofSummary | null;
  certificateArchives?: PublicCertificateArchive[];
  media: PublicWorkDetailMedia[];
  relatedWorks: PublicCatalogWork[];
  canonicalSlug: string;
  redirected: boolean;
  isHistorical?: boolean;
  historicalYear?: number | null;
}

export type ContentReportReason =
  | "COPYRIGHT"
  | "INCORRECT_INFORMATION"
  | "INAPPROPRIATE_CONTENT"
  | "OTHER";

export type ContentReportStatus =
  | "OPEN"
  | "UNDER_REVIEW"
  | "RESOLVED"
  | "DISMISSED"
  | "SUSPENDED";

export interface ContentReportAccepted {
  id: string;
  status: ContentReportStatus;
}

export interface ContentReportAdmin {
  id: string;
  publicWorkId: string;
  workTitle: string;
  workSlug: string;
  workVersion: number;
  reason: ContentReportReason;
  description: string | null;
  status: ContentReportStatus;
  reporterType: "USER" | "ANONYMOUS";
  hasContactEmail: boolean;
  assignedToUserId: string | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
