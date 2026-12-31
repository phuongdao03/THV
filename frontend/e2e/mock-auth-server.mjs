import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const mockPort = Number(process.env.E2E_MOCK_PORT ?? 4010);
const mockCheckoutUrl = `http://127.0.0.1:${mockPort}/mock-checkout`;
const guidePreviewArticles = process.env.GUIDE_PREVIEW_DATA_PATH
  ? JSON.parse(readFileSync(process.env.GUIDE_PREVIEW_DATA_PATH, "utf8"))
  : null;
const guidePreviewFeedback = [];

function previewSearchText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}

const user = {
  id: "c57912cc-714c-4ab5-9fd9-1c5b38cd902b",
  email: "owner@tinhhoaviet.org.vn",
  roles: ["USER"],
  accountType: "INDIVIDUAL_APPLICANT",
};
const applicantUser = {
  id: "e57912cc-714c-4ab5-9fd9-1c5b38cd902b",
  email: "applicant@tinhhoaviet.org.vn",
  roles: ["USER"],
  accountType: "INDIVIDUAL_APPLICANT",
};
const testApplicantUser = {
  ...applicantUser,
  isTestAccount: false,
  submissionFeeTestExemption: true,
};
const onboardingUser = {
  id: "b57912cc-714c-4ab5-9fd9-1c5b38cd902b",
  email: "new.member@gmail.com",
  roles: ["VIEWER"],
  accountType: "PUBLIC_USER",
  accountSetup: {
    required: true,
    usernameRequired: true,
    passwordRequired: true,
  },
};
const completedOnboardingUser = {
  ...onboardingUser,
  accountSetup: {
    required: false,
    usernameRequired: false,
    passwordRequired: false,
  },
};
const reviewerUser = {
  id: "f57912cc-714c-4ab5-9fd9-1c5b38cd902b",
  email: "reviewer@tinhhoaviet.org.vn",
  roles: ["MODERATOR"],
  accountType: null,
};
const superAdminUser = {
  id: "a57912cc-714c-4ab5-9fd9-1c5b38cd902b",
  email: "superadmin@tinhhoaviet.org.vn",
  roles: ["SUPER_ADMIN"],
  permissions: ["users.read", "users.suspend"],
  accountType: null,
};
const dataManagerUser = {
  id: "d57912cc-714c-4ab5-9fd9-1c5b38cd902b",
  email: "data-manager@tinhhoaviet.org.vn",
  roles: ["DATA_MANAGER"],
  permissions: [
    "historical.records.read",
    "historical.records.manage",
    "historical.documents.manage",
    "public_content.works.manage",
    "certificate_content.edit",
    "certificate_archives.manage",
  ],
  accountType: null,
};
const historicalNominationPreview = {
  id: "e57912cc-714c-4ab5-9fd9-1c5b38cd902b",
  code: "THV-LS-2026-0000000000000001",
  subjectType: "PERSON",
  subjectName: "Nghệ nhân Nguyễn An",
  title: "Gìn giữ nghề thủ công truyền thống",
  summary: "Hồ sơ minh họa trong môi trường local.",
  description: null,
  categoryId: null,
  nominationYear: 2020,
  nominatedAt: null,
  historicalResult: "Được ghi nhận trong tư liệu lưu trữ",
  sourceKind: "ARCHIVE",
  sourceLabel: "Tư liệu lưu trữ",
  sourceReference: null,
  sourceRecordedAt: null,
  provenanceNotes: null,
  verificationStatus: "DRAFT",
  archiveStatus: "ACTIVE",
  archiveReason: null,
  publicationStatus: "NOT_PUBLISHED",
  missingFieldsJson: [],
  submittedAt: null,
  verifiedAt: null,
  verificationReason: null,
  createdAt: "2026-11-14T00:00:00Z",
  updatedAt: "2026-11-14T00:00:00Z",
  mediaCount: 0,
  photoVideoCount: 0,
  documentCount: 0,
  awardCount: 0,
};
const adminUser = {
  id: "b57912cc-714c-4ab5-9fd9-1c5b38cd902b",
  email: "an@example.com",
  fullName: "Nguyễn Văn An",
  status: "ACTIVE",
  isEmailVerified: true,
  isTestAccount: false,
  submissionFeeTestExemption: false,
  submissionFeeTestExemptionChangedAt: null,
  submissionFeeTestExemptionChangedByUserId: null,
  providers: ["GOOGLE"],
  roles: ["USER"],
  createdAt: "2026-08-20T09:00:00Z",
  lastLoginAt: "2026-08-29T09:00:00Z",
  disabledAt: null,
  deletedAt: null,
};
const signingTransactionId = "3eaec2d2-c99a-42c9-8f1e-71462ba01ea0";
let blockchainWallet = null;
let blockchainChallenge = null;
let blockchainIntent = null;
let blockchainSigningStatus = {
  transactionId: signingTransactionId,
  status: "CREATED",
  txHash: null,
  confirmations: 0,
  errorCode: null,
  errorMessage: null,
  confirmedAt: null,
};
const consumedInvitationTokens = new Set();
const organizationId = "9155dbf5-bb3e-449d-8bf0-9572cc642cac";
const avatarMediaId = "6a0bb388-3c26-4417-aed8-3ca05c212d1f";
const dossierId = "9155dbf5-bb3e-449d-8bf0-9572cc642cac";
const evidenceId = "5f81fa20-ec0a-4393-a90c-bf9c6285766d";
const categoryId = "4d28db19-1507-5a45-a50d-cd0aa83029ec";
const dossierTypes = [
  {
    id: "a4d28db1-1507-5a45-a50d-cd0aa83029ec",
    categoryId,
    code: "CULTURAL_WORK",
    name: "Tác phẩm văn hóa",
    isActive: true,
    currentVersion: {
      id: "b4d28db1-1507-5a45-a50d-cd0aa83029ec",
      dossierTypeId: "a4d28db1-1507-5a45-a50d-cd0aa83029ec",
      versionNo: 1,
      schema: {
        fields: [
          {
            key: "rightsHolder",
            type: "text",
            label: "Chủ sở hữu hoặc tác giả",
            required: true,
          },
          {
            key: "workFormat",
            type: "select",
            label: "Loại hình tác phẩm",
            required: true,
            options: [
              { value: "VISUAL_IDENTITY", label: "Bộ nhận diện" },
              { value: "DIGITAL_CONTENT", label: "Nội dung số" },
              { value: "PUBLICATION", label: "Ấn phẩm" },
            ],
          },
        ],
      },
    },
  },
  {
    id: "c4d28db1-1507-5a45-a50d-cd0aa83029ec",
    categoryId,
    code: "TRADEMARK",
    name: "Nhãn hiệu và thương hiệu",
    isActive: true,
    currentVersion: {
      id: "d4d28db1-1507-5a45-a50d-cd0aa83029ec",
      dossierTypeId: "c4d28db1-1507-5a45-a50d-cd0aa83029ec",
      versionNo: 1,
      schema: {
        fields: [
          {
            key: "rightsHolder",
            type: "text",
            label: "Chủ sở hữu nhãn hiệu",
            required: true,
          },
          {
            key: "useScope",
            type: "textarea",
            label: "Phạm vi sử dụng",
            required: false,
          },
        ],
      },
    },
  },
];
const defaultDossierTypes = [
  [
    "10000000-0000-4000-8000-000000000003",
    "20000000-0000-4000-8000-000000000003",
    "ARTWORK",
    "Tác phẩm nghệ thuật",
    "Dành cho mỹ thuật, nhiếp ảnh, âm nhạc, sân khấu, múa, văn học, điện ảnh, kiến trúc, thiết kế, thủ công và tác phẩm đa phương tiện.",
    [
      {
        key: "creator",
        type: "text",
        label: "Tác giả / nhóm tác giả",
        required: true,
      },
      {
        key: "artForm",
        type: "select",
        label: "Loại hình",
        required: true,
        options: [
          { value: "VISUAL_ART", label: "Mỹ thuật" },
          { value: "PHOTOGRAPHY", label: "Nhiếp ảnh" },
          { value: "MUSIC", label: "Âm nhạc" },
          { value: "THEATRE", label: "Sân khấu" },
          { value: "DANCE", label: "Múa" },
          { value: "LITERATURE", label: "Văn học" },
          { value: "FILM", label: "Điện ảnh" },
          { value: "ARCHITECTURE", label: "Kiến trúc" },
          { value: "DESIGN", label: "Thiết kế" },
          { value: "CRAFT", label: "Thủ công mỹ nghệ" },
          { value: "MULTIMEDIA", label: "Tác phẩm đa phương tiện" },
          { value: "OTHER", label: "Loại hình khác" },
        ],
      },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000004",
    "20000000-0000-4000-8000-000000000004",
    "DOCUMENT",
    "Tài liệu và tư liệu",
    "Dành cho bản thảo, tư liệu nghiên cứu, hồ sơ lưu trữ và tài liệu số.",
    [
      {
        key: "custodian",
        type: "text",
        label: "Đơn vị hoặc cá nhân lưu giữ",
        required: true,
      },
      {
        key: "documentDate",
        type: "date",
        label: "Ngày lập tài liệu",
        required: false,
      },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000005",
    "20000000-0000-4000-8000-000000000005",
    "CERTIFICATE",
    "Văn bằng, chứng nhận",
    "Ghi nhận văn bằng, giải thưởng, chứng nhận hoặc xác nhận chuyên môn.",
    [
      {
        key: "issuer",
        type: "text",
        label: "Cơ quan / tổ chức cấp",
        required: true,
      },
      { key: "issuedAt", type: "date", label: "Ngày cấp", required: true },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000006",
    "20000000-0000-4000-8000-000000000006",
    "PERSON",
    "Cá nhân tiêu biểu",
    "Hồ sơ giới thiệu một cá nhân, thành tựu và đóng góp đã được kiểm chứng.",
    [
      { key: "fullName", type: "text", label: "Họ và tên", required: true },
      {
        key: "contribution",
        type: "textarea",
        label: "Đóng góp tiêu biểu",
        required: true,
      },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000007",
    "20000000-0000-4000-8000-000000000007",
    "ORGANIZATION",
    "Tổ chức, doanh nghiệp",
    "Hồ sơ về tổ chức, doanh nghiệp, đơn vị cộng đồng hoặc sáng tạo.",
    [
      {
        key: "legalRepresentative",
        type: "text",
        label: "Người đại diện",
        required: true,
      },
      {
        key: "registrationNumber",
        type: "text",
        label: "Mã số đăng ký",
        required: false,
      },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000008",
    "20000000-0000-4000-8000-000000000008",
    "PRODUCT",
    "Sản phẩm và giải pháp",
    "Dành cho sản phẩm, dịch vụ, giải pháp công nghệ hoặc mô hình có giá trị thực tiễn.",
    [
      {
        key: "provider",
        type: "text",
        label: "Đơn vị phát triển",
        required: true,
      },
      {
        key: "solutionArea",
        type: "select",
        label: "Lĩnh vực",
        required: true,
        options: [
          { value: "TECHNOLOGY", label: "Công nghệ" },
          { value: "CULTURE", label: "Văn hóa" },
          { value: "COMMUNITY", label: "Cộng đồng" },
        ],
      },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000009",
    "20000000-0000-4000-8000-000000000009",
    "CULTURAL_HERITAGE",
    "Di sản văn hóa",
    "Ghi nhận di sản vật thể, phi vật thể, tri thức bản địa hoặc không gian văn hóa.",
    [
      {
        key: "heritageCommunity",
        type: "text",
        label: "Cộng đồng / chủ thể thực hành",
        required: true,
      },
      {
        key: "location",
        type: "text",
        label: "Địa điểm hoặc phạm vi phân bố",
        required: false,
      },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000010",
    "20000000-0000-4000-8000-000000000010",
    "INITIATIVE",
    "Sáng kiến",
    "Dành cho ý tưởng, sáng kiến cải tiến hoặc đề án mang lại giá trị cộng đồng.",
    [
      {
        key: "proposer",
        type: "text",
        label: "Tác giả sáng kiến",
        required: true,
      },
      {
        key: "impact",
        type: "textarea",
        label: "Giá trị và tác động",
        required: true,
      },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000011",
    "20000000-0000-4000-8000-000000000011",
    "INTELLECTUAL_ASSET",
    "Tài sản trí tuệ số",
    "Xác lập bằng chứng nguồn gốc cho tài sản số, dữ liệu, thiết kế và nội dung trực tuyến.",
    [
      {
        key: "rightsHolder",
        type: "text",
        label: "Chủ sở hữu",
        required: true,
      },
      {
        key: "assetFormat",
        type: "select",
        label: "Định dạng tài sản",
        required: true,
        options: [
          { value: "SOFTWARE", label: "Phần mềm" },
          { value: "DATASET", label: "Dữ liệu" },
          { value: "DIGITAL_CONTENT", label: "Nội dung số" },
        ],
      },
    ],
  ],
  [
    "10000000-0000-4000-8000-000000000012",
    "20000000-0000-4000-8000-000000000012",
    "OTHER",
    "Loại hồ sơ khác",
    "Dùng khi hồ sơ chưa thuộc nhóm có sẵn; cán bộ sẽ hướng dẫn phân loại tiếp theo.",
    [
      {
        key: "applicantRole",
        type: "text",
        label: "Người gửi hồ sơ",
        required: true,
      },
      {
        key: "classificationNote",
        type: "textarea",
        label: "Đề xuất phân loại",
        required: true,
      },
    ],
  ],
].map(([id, versionId, code, name, description, fields]) => ({
  id,
  categoryId,
  code,
  name,
  isActive: true,
  currentVersion: {
    id: versionId,
    dossierTypeId: id,
    versionNo: 1,
    schema: { description, fields },
  },
}));
dossierTypes.push(...defaultDossierTypes);
const reviewAssignmentId = "4155dbf5-bb3e-449d-8bf0-9572cc642cac";
const reviewVersionId = "8155dbf5-bb3e-449d-8bf0-9572cc642cac";
const reviewMediaId = "7155dbf5-bb3e-449d-8bf0-9572cc642cac";
const similarityCaseId = "3155dbf5-bb3e-449d-8bf0-9572cc642cac";
const councilSessionId = "9255dbf5-bb3e-449d-8bf0-9572cc642cac";
const councilCaseId = "9355dbf5-bb3e-449d-8bf0-9572cc642cac";
const paymentOrderId = "a255dbf5-bb3e-449d-8bf0-9572cc642cac";
const profile = {
  userId: user.id,
  email: user.email,
  fullName: "Nguyễn Minh Anh",
  phone: "+84901234567",
  avatarMediaId: null,
  locale: "vi-VN",
  timezone: "Asia/Ho_Chi_Minh",
};
const organization = {
  id: organizationId,
  code: "THV-LAB",
  legalName: "Công ty TNHH THV Lab",
  displayName: "THV Lab",
  taxCode: "0312345678",
  status: "ACTIVE",
  ownerUserId: user.id,
  currentRole: "OWNER",
  canManageMembers: true,
};
const members = [
  {
    userId: user.id,
    email: user.email,
    roleCode: "OWNER",
    status: "ACTIVE",
    joinedAt: "2026-07-30T08:00:00Z",
  },
  {
    userId: "5f81fa20-ec0a-4393-a90c-bf9c6285766d",
    email: "member@tinhhoaviet.org.vn",
    roleCode: "MEMBER",
    status: "INVITED",
    joinedAt: null,
  },
];
let dossier = null;
const dossierPreparations = new Map();
let evidences = [];
let versions = [];
let timeline = [];
let reviewAssignmentStatus = "IN_PROGRESS";
let review = null;
let reviewEvidencePolicyEnabled = false;
let similarityCaseStatus = "ASSIGNED";
let similarityResolution = null;
let councilSessionStatus = "DRAFT";
let councilAttendance = null;
let councilConflict = null;
let councilVote = null;
let paymentOrder = null;
let paymentStatusReads = 0;
let paymentScenario = "paid";
let cmsPosts = [];
const durableJobId = "b255dbf5-bb3e-449d-8bf0-9572cc642cac";
const initialDurableJob = {
  id: durableJobId,
  taskName: "blockchain.broadcast",
  queueName: "blockchain",
  resourceType: "blockchain_transaction",
  resourceId: "c255dbf5-bb3e-449d-8bf0-9572cc642cac",
  status: "DEAD_LETTERED",
  totalAttempts: 6,
  maxAttempts: 6,
  replayCount: 0,
  version: 7,
  scheduledAt: "2026-08-11T10:00:00Z",
  lastErrorCode: "BLOCKCHAIN_TRANSIENT",
  createdAt: "2026-08-11T10:00:00Z",
  updatedAt: "2026-08-11T10:05:00Z",
};
let durableJob = { ...initialDurableJob };
const publicWorkId = "d255dbf5-bb3e-449d-8bf0-9572cc642cac";
const initialPublicWork = {
  id: publicWorkId,
  dossierId,
  certificateId: "7eaec2d2-c99a-42c9-8f1e-71462ba01ea0",
  slug: "di-san-so-tinh-hoa-viet",
  title: "Di sản số THV",
  shortDescription: "Tác phẩm số đã hoàn tất quy trình xác lập minh bạch.",
  fullDescription: "Một bản giới thiệu công khai chỉ chứa dữ liệu được duyệt.",
  authorDisplayName: "Trung tâm Đề cử Tinh Hoa Việt",
  categoryId,
  categoryName: "Thương hiệu",
  tagIds: [],
  thumbnailMediaId: null,
  publicationStatus: "DRAFT",
  visibility: "PUBLIC",
  publishedAt: null,
  scheduledPublishAt: null,
  featuredAt: null,
  featuredUntil: null,
  version: 1,
  checklist: [{ code: "TITLE_REQUIRED", passed: true }],
  sourceVersionNo: 1,
  sourceFields: [
    { key: "title", label: "Tiêu đề hồ sơ", value: "Di sản số THV" },
    {
      key: "summary",
      label: "Mô tả hồ sơ",
      value: "Tác phẩm số đã hoàn tất quy trình xác lập minh bạch.",
    },
  ],
};
let publicWork = { ...initialPublicWork };

const attendanceWorksiteId = "6c2d3c10-7e3d-4b21-8b10-2c8f8de1e901";
const attendancePolicyId = "7d3e4d20-8f4e-4c32-9c21-3d9f9ef2f012";
const attendanceEmployeeId = "8e4f5e30-9a5f-4d43-ad32-4eafa0f30023";
const attendanceRecordId = "9f506f40-ab6f-4e54-be43-5fb0b1041134";
const attendanceExceptionId = "a0617050-bc7f-4f65-cf54-60c1c2152245";
const attendanceEvidenceId = "b1728160-cd8f-4076-d065-71d2d3263356";
const demoAttendanceWorksite = {
  id: attendanceWorksiteId,
  code: "DEMO-SG",
  name: "Điểm làm việc Singapore (minh họa)",
  status: "ACTIVE",
  createdAt: "2026-09-01T00:00:00Z",
  updatedAt: "2026-09-01T00:00:00Z",
};
const demoAttendancePolicy = {
  id: attendancePolicyId,
  worksiteId: attendanceWorksiteId,
  effectiveFrom: "2026-09-01",
  effectiveTo: null,
  timezone: "Asia/Singapore",
  latitude: "1.352100",
  longitude: "103.819800",
  radiusMeters: 250,
  maxAccuracyMeters: 35,
  createdAt: "2026-09-01T00:00:00Z",
  updatedAt: "2026-09-01T00:00:00Z",
};
const demoAttendanceEmployee = {
  id: attendanceEmployeeId,
  employeeCode: "DEMO-001",
  userId: reviewerUser.id,
  fullName: "Avery Patel",
  email: reviewerUser.email,
  phone: null,
  departmentId: "c2839270-de9f-4187-e176-82e3e4374467",
  departmentName: "Điều hành quốc tế",
  position: "Chuyên viên thẩm định",
  employmentStatus: "ACTIVE",
  joinDate: "2026-08-01",
  contractType: "FULL_TIME",
  baseSalary: null,
  createdAt: "2026-08-01T00:00:00Z",
  updatedAt: "2026-09-01T00:00:00Z",
};
let demoAssignedTask = {
  id: "a4838150-9ba2-4e53-975f-a11ab5b89a01",
  title: "Chuẩn bị biên bản bàn giao hồ sơ",
  description: "Kiểm tra danh sách tài liệu và bổ sung ghi chú còn thiếu.",
  status: "IN_PROGRESS",
  priority: "MEDIUM",
  assigneeEmployeeId: demoAttendanceEmployee.id,
  createdByUserId: superAdminUser.id,
  dueAt: "2026-10-23T17:00:00Z",
  completedAt: null,
  createdAt: "2026-10-18T09:00:00Z",
  updatedAt: "2026-10-19T09:00:00Z",
};
const demoPersonalAttendance = {
  id: attendanceRecordId,
  employeeId: attendanceEmployeeId,
  employeeName: demoAttendanceEmployee.fullName,
  workDate: "2026-09-22",
  checkInAt: "2026-09-22T00:30:00Z",
  checkOutAt: null,
  status: "PRESENT",
  lateMinutes: 0,
  earlyLeaveMinutes: 0,
  note: "Phiên làm việc minh họa",
  createdAt: "2026-09-22T00:30:00Z",
  updatedAt: "2026-09-22T00:30:00Z",
};
const demoLocationEvidence = {
  id: attendanceEvidenceId,
  eventType: "CHECK_IN",
  worksitePolicyId: attendancePolicyId,
  worksiteCode: demoAttendanceWorksite.code,
  worksiteName: demoAttendanceWorksite.name,
  clientCapturedAt: "2026-09-22T00:29:57Z",
  receivedAt: "2026-09-22T00:30:00Z",
  latitude: "1.352100",
  longitude: "103.819800",
  accuracyMeters: "12.40",
  distanceMeters: "0.00",
  effectiveTimezone: "Asia/Singapore",
  permittedRadiusMeters: 250,
  maxAccuracyMeters: 35,
  outcome: "ACCEPTED",
};
const demoPendingAttendance = {
  ...demoPersonalAttendance,
  id: "c2839270-de9f-4187-e176-82e3e4374467",
  employeeId: "d394a381-ea0f-4298-f287-93f4f5485578",
  employeeName: "Jordan Lee",
  workDate: "2026-09-22",
  checkInAt: "2026-09-22T00:42:00Z",
  status: "PENDING",
  note: null,
  employeeCode: "DEMO-002",
  departmentName: "Điều hành quốc tế",
};
const demoPendingEvidence = {
  ...demoLocationEvidence,
  id: "d394a381-ea0f-4298-f287-93f4f5485578",
  latitude: "1.356500",
  longitude: "103.825100",
  accuracyMeters: "18.00",
  distanceMeters: "840.00",
  outcome: "OUTSIDE_WORKSITE",
};
const demoAttendanceException = {
  id: attendanceExceptionId,
  attendanceId: demoPendingAttendance.id,
  locationEvidenceId: demoPendingEvidence.id,
  status: "PENDING",
  requestedByUserId: reviewerUser.id,
  decisionNote: null,
  reviewedByUserId: null,
  reviewedAt: null,
  createdAt: "2026-09-22T00:42:00Z",
  updatedAt: "2026-09-22T00:42:00Z",
  employeeId: demoPendingAttendance.employeeId,
  employeeCode: demoPendingAttendance.employeeCode,
  employeeName: demoPendingAttendance.employeeName,
  workDate: demoPendingAttendance.workDate,
  attendanceStatus: "PENDING",
  evidence: demoPendingEvidence,
};

function envelope(data) {
  return JSON.stringify({
    success: true,
    data,
    meta: { request_id: "e2e-request" },
  });
}

function paginatedEnvelope(
  data,
  { page = 1, pageSize = 20, total = data.length } = {},
) {
  return JSON.stringify({
    success: true,
    data,
    meta: {
      requestId: "e2e-request",
      page,
      pageSize,
      total,
    },
  });
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
  }
  return body ? JSON.parse(body) : {};
}

function error(status, code, message) {
  return {
    status,
    body: JSON.stringify({
      success: false,
      error: {
        code,
        message,
        details: {},
        request_id: "e2e-request",
      },
    }),
  };
}

function send(response, status, body, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "application/json",
    ...headers,
  });
  response.end(body);
}

let interruptedUploadBytes = 0;
const server = createServer(async (request, response) => {
  const path = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
  const cookieHeader = request.headers.cookie ?? "";
  const authenticated =
    cookieHeader.includes("cns_access=e2e-access") ||
    cookieHeader.includes("cns_access=e2e-super-admin-access") ||
    cookieHeader.includes("cns_e2e_persona=super-admin");
  const superAdminAuthenticated =
    cookieHeader.includes("cns_access=e2e-super-admin-access") ||
    cookieHeader.includes("cns_e2e_persona=super-admin");
  const sessionPersona = cookieHeader
    .split("; ")
    .find((cookie) => cookie.startsWith("cns_e2e_persona="))
    ?.split("=")[1];
  const csrfProtected =
    authenticated && request.headers["x-csrf-token"] === "e2e-csrf";
  const preparationOwner =
    sessionPersona === "applicant" ? applicantUser.id : user.id;
  if (
    request.method === "GET" &&
    path === "/api/v1/vouchers/offer" &&
    authenticated
  ) {
    send(response, 200, envelope(null));
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/reset-preparation") {
    dossierPreparations.clear();
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (path === "/api/v1/dossiers/preparation" && authenticated) {
    const current = dossierPreparations.get(preparationOwner) ?? {
      revision: 0,
      payload: null,
      updatedAt: null,
    };
    if (request.method === "GET") {
      send(
        response,
        200,
        envelope({
          ownerUserId: preparationOwner,
          revision: current.revision,
          payload: current.payload,
          updatedAt: current.updatedAt,
        }),
      );
      return;
    }
    if (request.method === "PUT" && csrfProtected) {
      const input = await readJson(request);
      if (input.ownerUserId !== preparationOwner) {
        const failure = error(
          403,
          "DOSSIER_FORBIDDEN",
          "Preparation belongs to another account.",
        );
        send(response, failure.status, failure.body);
        return;
      }
      if (input.expectedRevision !== current.revision) {
        const failure = error(
          409,
          "DOSSIER_PREPARATION_CONFLICT",
          "Preparation changed on another device.",
        );
        send(response, failure.status, failure.body);
        return;
      }
      const next = {
        ...current,
        revision: current.revision + 1,
        payload: input.payload,
        updatedAt: new Date().toISOString(),
      };
      dossierPreparations.set(preparationOwner, next);
      send(
        response,
        200,
        envelope({
          ownerUserId: preparationOwner,
          revision: next.revision,
          payload: next.payload,
          updatedAt: next.updatedAt,
        }),
      );
      return;
    }
  }
  if (
    guidePreviewArticles &&
    request.method === "POST" &&
    /^\/api\/v1\/public\/guide\/articles\/[^/]+\/feedback$/.test(path)
  ) {
    const slug = decodeURIComponent(path.split("/")[6]);
    const article = guidePreviewArticles.find(
      (item) =>
        item.slug === slug &&
        item.status === "PUBLISHED" &&
        item.audiences.includes("PUBLIC"),
    );
    if (!article) {
      send(response, 404, error(404, "NOT_FOUND", "Guide not found").body);
      return;
    }
    const payload = await readJson(request);
    guidePreviewFeedback.push({
      id: `preview-feedback-${guidePreviewFeedback.length + 1}`,
      articleId: article.id,
      helpful: Boolean(payload.helpful),
      comment: payload.comment ?? null,
      createdAt: new Date().toISOString(),
    });
    send(response, 200, envelope({ accepted: true }));
    return;
  }
  if (guidePreviewArticles && request.method === "GET") {
    const isPublic = path.startsWith("/api/v1/public/guide/articles");
    const isAccount = path.startsWith("/api/v1/guide/articles");
    const isAdmin = path.startsWith("/api/v1/admin/cms/guide-articles");
    if (isPublic || isAccount || isAdmin) {
      if ((isAccount || isAdmin) && !authenticated) {
        send(
          response,
          401,
          error(401, "UNAUTHORIZED", "Sign in required").body,
        );
        return;
      }
      if (isAdmin && !superAdminAuthenticated) {
        send(response, 403, error(403, "FORBIDDEN", "Access denied").body);
        return;
      }
      const prefix = isPublic
        ? "/api/v1/public/guide/articles"
        : isAdmin
          ? "/api/v1/admin/cms/guide-articles"
          : "/api/v1/guide/articles";
      const slug = path.slice(prefix.length).replace(/^\//, "");
      if (isAdmin && slug.endsWith("/feedback")) {
        const articleId = slug.slice(0, -"/feedback".length);
        const query = new URL(request.url ?? "/", "http://127.0.0.1")
          .searchParams;
        const page = Math.max(1, Number(query.get("page") ?? 1));
        const pageSize = Math.max(1, Number(query.get("pageSize") ?? 20));
        const rows = guidePreviewFeedback
          .filter((item) => item.articleId === articleId)
          .reverse();
        send(
          response,
          200,
          JSON.stringify({
            success: true,
            data: rows.slice((page - 1) * pageSize, page * pageSize),
            meta: {
              requestId: "guide-preview",
              page,
              pageSize,
              total: rows.length,
            },
          }),
        );
        return;
      }
      const audiences = isPublic
        ? ["PUBLIC"]
        : sessionPersona === "reviewer"
          ? ["PUBLIC", "MODERATOR"]
          : sessionPersona === "super-admin"
            ? ["PUBLIC", "SUPER_ADMIN"]
            : sessionPersona === "public"
              ? ["PUBLIC", "VIEWER"]
              : ["PUBLIC", "USER"];
      const visible = guidePreviewArticles.filter(
        (article) =>
          (isAdmin || article.status === "PUBLISHED") &&
          (isAdmin ||
            article.audiences.some((item) => audiences.includes(item))),
      );
      if (slug) {
        const article = visible.find(
          (item) => item.slug === decodeURIComponent(slug),
        );
        if (!article) {
          send(response, 404, error(404, "NOT_FOUND", "Guide not found").body);
          return;
        }
        send(response, 200, envelope(article));
        return;
      }
      const query = new URL(request.url ?? "/", "http://127.0.0.1")
        .searchParams;
      const term = previewSearchText(query.get("q")?.trim() ?? "");
      const filtered = visible.filter(
        (article) =>
          (!query.get("category") ||
            article.category === query.get("category")) &&
          (!term ||
            previewSearchText(
              `${article.title} ${article.summary} ${article.bodyHtml.replace(/<[^>]+>/g, " ")}`,
            ).includes(term)),
      );
      const page = Math.max(1, Number(query.get("page") ?? 1));
      const pageSize = Math.max(1, Number(query.get("pageSize") ?? 20));
      send(
        response,
        200,
        JSON.stringify({
          success: true,
          data: filtered.slice((page - 1) * pageSize, page * pageSize),
          meta: {
            requestId: "guide-preview",
            page,
            pageSize,
            total: filtered.length,
          },
        }),
      );
      return;
    }
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/me/work-allocations" &&
    authenticated &&
    sessionPersona === "reviewer"
  ) {
    send(
      response,
      200,
      paginatedEnvelope([
        {
          id: "e2e-review-allocation",
          kind: "DOSSIER_REVIEW",
          objective: "Thẩm định hồ sơ thương hiệu THV",
          description: "Đánh giá tài liệu trong hồ sơ được phân công.",
          dossierId: "e2e-dossier",
          dossierVersionId: "e2e-version",
          dueAt: "2026-10-02T10:00:00Z",
          priority: "HIGH",
          status: "ACTIVE",
          createdByUserId: "e2e-super-admin",
          createdAt: "2026-09-20T08:00:00Z",
          updatedAt: "2026-09-20T08:00:00Z",
        },
      ]),
    );
    return;
  }
  const publicAsset = {
    slug: "video-chao-mung-tinh-hoa-viet",
    title: "Video chào mừng thương hiệu Đề cử Tinh Hoa Việt",
    summary:
      "Tác phẩm giới thiệu chương trình Đề cử Tinh Hoa Việt, lan tỏa giá trị văn hóa và tinh thần sáng tạo Việt Nam.",
    categoryCode: "BRAND",
    categoryName: "Thương hiệu",
    certificateNumber: "THV-2026-7EAEC2D2C99A",
    certificateStatus: "ACTIVE",
    issuedAt: "2026-07-31T00:00:00Z",
    transactionHash: `0x${"34".repeat(32)}`,
  };
  const catalogWork = {
    id: "32324c61-89fd-44c2-b803-67d8cf5f203e",
    slug: "video-chao-mung-tinh-hoa-viet",
    title: "Video chào mừng thương hiệu Đề cử Tinh Hoa Việt",
    shortDescription:
      "Hệ thống nhận diện thương hiệu đã được công bố minh bạch.",
    authorDisplayName: "Trung tâm Đề cử Tinh Hoa Việt",
    categoryName: "Thương hiệu",
    categorySlug: "brand",
    tags: [{ name: "Tiêu biểu", slug: "featured" }],
    publishedAt: "2026-07-31T00:00:00Z",
    isFeatured: true,
    thumbnailUrl: null,
    thumbnailAltText: null,
  };
  const catalogDetail = {
    ...catalogWork,
    fullDescription:
      "Một câu chuyện công khai dài hơn về giá trị đã được xác lập.",
    organizationDisplayName: "Đề cử Tinh Hoa Việt",
    visibility: "PUBLIC",
    certificate: {
      certificateNumber: "THV-2026-7EAEC2D2C99A",
      status: "ACTIVE",
      issuedAt: "2026-07-31T00:00:00Z",
      expiresAt: null,
    },
    proof: {
      network: "polygon",
      transactionHash: publicAsset.transactionHash,
      status: "CONFIRMED",
      confirmations: 3,
      confirmedAt: "2026-07-31T10:00:00Z",
    },
    media: [],
    relatedWorks: [],
    canonicalSlug: catalogWork.slug,
    redirected: false,
  };
  if (
    request.method === "GET" &&
    path === "/api/v1/me/hr/attendance" &&
    authenticated &&
    sessionPersona === "reviewer"
  ) {
    send(response, 200, paginatedEnvelope([demoPersonalAttendance]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/me/tasks" &&
    authenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope(
        sessionPersona === "reviewer" ? [demoAssignedTask] : [],
      ),
    );
    return;
  }
  if (
    request.method === "PATCH" &&
    path === `/api/v1/me/tasks/${demoAssignedTask.id}` &&
    authenticated &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    if (payload.status === "IN_PROGRESS" || payload.status === "DONE") {
      demoAssignedTask = {
        ...demoAssignedTask,
        status: payload.status,
        completedAt:
          payload.status === "DONE" ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString(),
      };
    }
    send(response, 200, envelope(demoAssignedTask));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/me/hr/attendance/workday-context" &&
    authenticated &&
    sessionPersona === "reviewer"
  ) {
    send(
      response,
      200,
      envelope({ workDate: "2026-09-22", timezone: "Asia/Singapore" }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path ===
      `/api/v1/me/hr/attendance/${attendanceRecordId}/location-evidence` &&
    authenticated &&
    sessionPersona === "reviewer"
  ) {
    send(response, 200, envelope([demoLocationEvidence]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/hr/departments" &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope([
        {
          id: demoAttendanceEmployee.departmentId,
          code: "GLOBAL-OPS",
          name: demoAttendanceEmployee.departmentName,
          description: "Dữ liệu xem trước cục bộ",
          managerEmployeeId: demoAttendanceEmployee.id,
          status: "ACTIVE",
          createdAt: "2026-08-01T00:00:00Z",
          updatedAt: "2026-08-01T00:00:00Z",
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path ===
      `/api/v1/admin/hr/departments/${demoAttendanceEmployee.departmentId}/overview` &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      envelope({
        departmentId: demoAttendanceEmployee.departmentId,
        memberCount: 1,
        activeMemberCount: 1,
        onLeaveMemberCount: 0,
        openTaskCount: 3,
        overdueTaskCount: 1,
        overdueReviewCount: 1,
        completedTaskCount: 8,
        averageTaskCompletionHours: 18.5,
        pendingLeaveCount: 1,
        pendingOvertimeCount: 0,
        pendingAttendanceCount: 1,
        members: [
          {
            employeeId: demoAttendanceEmployee.id,
            userId: demoAttendanceEmployee.userId,
            fullName: demoAttendanceEmployee.fullName,
            position: demoAttendanceEmployee.position,
            employmentStatus: "ACTIVE",
            openTaskCount: 3,
            overdueTaskCount: 1,
            completedTaskCount: 8,
            openReviewCount: 2,
            overdueReviewCount: 1,
          },
        ],
      }),
    );
    return;
  }
  if (
    request.method === "PATCH" &&
    path ===
      `/api/v1/admin/hr/departments/${demoAttendanceEmployee.departmentId}` &&
    superAdminAuthenticated &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    demoAttendanceEmployee.departmentName = payload.name;
    send(
      response,
      200,
      envelope({
        id: demoAttendanceEmployee.departmentId,
        code: "GLOBAL-OPS",
        name: payload.name,
        description: payload.description ?? null,
        managerEmployeeId: demoAttendanceEmployee.id,
        status: "ACTIVE",
        createdAt: "2026-08-01T00:00:00Z",
        updatedAt: "2026-09-24T00:00:00Z",
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/hr/employees" &&
    superAdminAuthenticated
  ) {
    send(response, 200, paginatedEnvelope([demoAttendanceEmployee]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/staff-accounts" &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope([
        {
          id: reviewerUser.id,
          email: reviewerUser.email,
          role: "MODERATOR",
          status: "ACTIVE",
          createdAt: "2026-08-01T00:00:00Z",
          lastLoginAt: "2026-10-18T09:00:00Z",
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/hr/attendance" &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope([
        {
          ...demoPersonalAttendance,
          employeeCode: demoAttendanceEmployee.employeeCode,
          departmentName: demoAttendanceEmployee.departmentName,
        },
        demoPendingAttendance,
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path ===
      `/api/v1/admin/hr/attendance/${demoPersonalAttendance.id}/location-evidence` &&
    superAdminAuthenticated
  ) {
    send(response, 200, envelope([demoLocationEvidence]));
    return;
  }
  if (
    request.method === "GET" &&
    path ===
      `/api/v1/admin/hr/attendance/${demoPendingAttendance.id}/location-evidence` &&
    superAdminAuthenticated
  ) {
    send(response, 200, envelope([demoPendingEvidence]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/hr/attendance-location-exceptions" &&
    superAdminAuthenticated
  ) {
    send(response, 200, paginatedEnvelope([demoAttendanceException]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/hr/attendance-worksites" &&
    superAdminAuthenticated
  ) {
    send(response, 200, paginatedEnvelope([demoAttendanceWorksite]));
    return;
  }
  if (
    request.method === "GET" &&
    path ===
      `/api/v1/admin/hr/attendance-worksites/${attendanceWorksiteId}/policies` &&
    superAdminAuthenticated
  ) {
    send(response, 200, paginatedEnvelope([demoAttendancePolicy]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/hr/attendance-assignments" &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope([
        {
          id: "e4a5b492-fb1f-43a9-0398-a4f5f6596689",
          employeeId: demoAttendanceEmployee.id,
          employeeCode: demoAttendanceEmployee.employeeCode,
          employeeName: demoAttendanceEmployee.fullName,
          worksiteId: attendanceWorksiteId,
          worksiteCode: demoAttendanceWorksite.code,
          worksiteName: demoAttendanceWorksite.name,
          effectiveFrom: "2026-09-01",
          effectiveTo: null,
          scheduleCode: "MON_FRI_8H",
          holidayCalendarCode: "SG-2026",
          createdAt: "2026-09-01T00:00:00Z",
          updatedAt: "2026-09-01T00:00:00Z",
        },
      ]),
    );
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/seo/sitemap") {
    send(
      response,
      200,
      envelope({
        generation: "e2e-public-sitemap",
        total: 1,
        pageSize: 10000,
        pageCount: 1,
        generatedAt: "2026-07-31T10:00:00Z",
      }),
    );
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/seo/sitemap/1") {
    send(
      response,
      200,
      envelope([
        {
          slug: catalogWork.slug,
          lastModified: "2026-07-31T10:00:00Z",
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/public/works/video-mau/media/cover"
  ) {
    response.writeHead(200, { "Content-Type": "image/webp" });
    response.end(
      readFileSync(
        new URL(
          "../public/assets/institution/gallery-06-large.webp",
          import.meta.url,
        ),
      ),
    );
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/works") {
    const params = new URL(request.url, "http://127.0.0.1").searchParams;
    if (params.get("query") === "video") {
      // Keep the work with a detail fixture on the second catalog page.
      const items = Array.from({ length: 12 }, (_, index) => ({
        ...catalogWork,
        id: `32324c61-89fd-44c2-b803-${String(index + 1).padStart(12, "0")}`,
        slug: `video-mau-${index + 1}`,
        title: `Video mẫu ${index + 1}`,
        isFeatured: false,
      }));
      items.push(catalogWork);
      const covered = items.map((item, index) => ({
        ...item,
        thumbnailUrl: `/api/v1/public/works/video-mau/media/cover?cover=true&item=${index + 1}`,
        thumbnailAltText: item.title,
      }));
      const page = Number(params.get("page") ?? 1);
      const pageSize = Number(params.get("pageSize") ?? 12);
      send(
        response,
        200,
        paginatedEnvelope(
          covered.slice((page - 1) * pageSize, page * pageSize),
          {
            page,
            pageSize,
            total: items.length,
          },
        ),
      );
      return;
    }
    send(response, 200, paginatedEnvelope([catalogWork]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/public/search/autocomplete"
  ) {
    send(
      response,
      200,
      envelope([
        {
          kind: "work",
          label: catalogWork.title,
          slug: catalogWork.slug,
        },
        { kind: "category", label: "Thương hiệu", slug: "brand" },
      ]),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/auth/firebase/verification-email"
  ) {
    const payload = await readJson(request);
    if (payload.idToken !== "e2e-unverified-token") {
      const failure = error(
        400,
        "EMAIL_VERIFICATION_IDENTITY_INVALID",
        "Invalid identity.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    send(response, 202, envelope({ message: "Verification email sent." }));
    return;
  }
  if (request.method === "POST" && path === "/api/v1/auth/firebase/exchange") {
    const payload = await readJson(request);
    let authenticatedUser;
    let persona = "user";
    if (payload.idToken === "e2e-onboarding-token") {
      authenticatedUser = onboardingUser;
      persona = "onboarding";
    } else if (payload.idToken === "e2e-super-admin-token") {
      authenticatedUser = superAdminUser;
      persona = "super-admin";
      durableJob = { ...initialDurableJob };
    } else if (payload.idToken === "e2e-admin-token") {
      authenticatedUser = superAdminUser;
      persona = "super-admin";
    } else if (payload.idToken === "e2e-reviewer-token") {
      authenticatedUser = reviewerUser;
      persona = "reviewer";
    } else if (payload.idToken === "e2e-applicant-token") {
      persona = payload.accountType === "PUBLIC_USER" ? "public" : "applicant";
      authenticatedUser = {
        ...applicantUser,
        accountType: payload.accountType,
        roles: payload.accountType === "PUBLIC_USER" ? ["VIEWER"] : ["USER"],
      };
    } else {
      const failure = error(
        401,
        "OAUTH_IDENTITY_INVALID",
        "Identity cannot be verified.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    const accessToken =
      payload.idToken === "e2e-super-admin-token"
        ? "e2e-super-admin-access"
        : "e2e-access";
    send(response, 200, envelope({ user: authenticatedUser }), {
      "Set-Cookie": [
        `cns_access=${accessToken}; Path=/; HttpOnly; SameSite=Lax`,
        "cns_refresh=e2e-refresh; Path=/; HttpOnly; SameSite=Lax",
        "cns_csrf=e2e-csrf; Path=/; SameSite=Lax",
        `cns_e2e_persona=${persona}; Path=/; SameSite=Lax`,
      ],
    });
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/auth/applicant-upgrade" &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    if (
      !["INDIVIDUAL_APPLICANT", "ORGANIZATION_APPLICANT"].includes(
        payload.accountType,
      )
    ) {
      const failure = error(
        422,
        "APPLICANT_ACCOUNT_TYPE_INVALID",
        "Applicant account type is required.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    send(
      response,
      200,
      envelope({
        ...applicantUser,
        accountType: payload.accountType,
        roles: ["USER"],
      }),
      {
        "Set-Cookie": ["cns_e2e_persona=applicant; Path=/; SameSite=Lax"],
      },
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/users" &&
    superAdminAuthenticated
  ) {
    send(response, 200, paginatedEnvelope([adminUser]));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/admin/notifications/preview" &&
    superAdminAuthenticated &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    send(
      response,
      200,
      envelope({ recipientCount: payload.audience === "INDIVIDUAL" ? 1 : 2 }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/admin/notifications" &&
    superAdminAuthenticated &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    send(
      response,
      200,
      envelope({ campaignId: payload.campaignId, recipientCount: 1 }),
    );
    return;
  }
  if (
    request.method === "PATCH" &&
    path === `/api/v1/admin/users/${adminUser.id}/status` &&
    superAdminAuthenticated &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    send(response, 200, envelope({ ...adminUser, status: payload.status }));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/auth/staff-invitations/accept"
  ) {
    const payload = await readJson(request);
    if (payload.idToken !== "e2e-staff-invitation-token") {
      const failure = error(
        403,
        "INVITATION_IDENTITY_MISMATCH",
        "Invitation cannot be accepted.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    if (consumedInvitationTokens.has(payload.invitationToken)) {
      const failure = error(
        409,
        "INVITATION_ALREADY_USED",
        "Invitation cannot be accepted.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    consumedInvitationTokens.add(payload.invitationToken);
    send(response, 202, envelope({ status: "ACTIVE" }));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/auth/logout" &&
    request.headers["x-csrf-token"] === "e2e-csrf"
  ) {
    response.writeHead(204, {
      "Set-Cookie": [
        "cns_access=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax",
        "cns_refresh=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax",
        "cns_csrf=; Path=/; Max-Age=0; SameSite=Lax",
        "cns_e2e_persona=; Path=/; Max-Age=0; SameSite=Lax",
      ],
      "X-Request-Id": "e2e-logout",
    });
    response.end();
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/search/facets") {
    send(
      response,
      200,
      envelope({
        categories: [{ slug: "brand", label: "Thương hiệu", count: 1 }],
        tags: [{ slug: "featured", label: "Tiêu biểu", count: 1 }],
        approximate: false,
      }),
    );
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/search") {
    send(
      response,
      200,
      JSON.stringify({
        success: true,
        data: [
          {
            id: catalogWork.id,
            slug: catalogWork.slug,
            title: catalogWork.title,
            shortDescription: catalogWork.shortDescription,
            authorDisplayName: catalogWork.authorDisplayName,
            categoryName: catalogWork.categoryName,
            categorySlug: catalogWork.categorySlug,
            certificateNumber: "THV-2026-7EAEC2D2C99A",
            certificateStatus: "ACTIVE",
            publishedAt: catalogWork.publishedAt,
          },
        ],
        meta: {
          requestId: "e2e-search-request",
          nextCursor: "e2e-next-cursor",
          durationMs: 14,
          version: "search-v1",
        },
      }),
    );
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/works/featured") {
    send(response, 200, envelope([catalogWork]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/public/works/video-chao-mung-tinh-hoa-viet/qr"
  ) {
    const png = readFileSync(
      new URL("./fixtures/certificate-preview-qr.png", import.meta.url),
    );
    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Location":
        "http://127.0.0.1:3100/works/video-chao-mung-tinh-hoa-viet",
      "Content-Type": "image/png",
    });
    response.end(png);
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/public/works/${catalogWork.id}/reports`
  ) {
    send(
      response,
      201,
      envelope({
        id: "105ac997-68a2-40d1-8194-a2181d0a9c32",
        status: "OPEN",
      }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    [
      "/api/v1/public/works/video-chao-mung-tinh-hoa-viet/engagement/views",
      "/api/v1/public/works/chia-se-rieng/engagement/views",
    ].includes(path)
  ) {
    response.writeHead(204, { "X-Request-Id": "e2e-request" });
    response.end();
    return;
  }
  if (
    request.method === "POST" &&
    path ===
      "/api/v1/public/works/video-chao-mung-tinh-hoa-viet/engagement/shares"
  ) {
    send(response, 202, envelope({ accepted: true }));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/public/works/bo-nhan-dien-cu"
  ) {
    response.writeHead(308, {
      Location: "/api/v1/public/works/video-chao-mung-tinh-hoa-viet",
    });
    response.end();
    return;
  }
  if (request.method === "GET" && path === "/api/v1/community/posts") {
    const searchParams = new URL(request.url ?? "/", "http://127.0.0.1")
      .searchParams;
    send(
      response,
      200,
      paginatedEnvelope([], {
        page: Number(searchParams.get("page") ?? 1),
        pageSize: Number(searchParams.get("pageSize") ?? 20),
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/public/works/${publicWork.slug}`
  ) {
    if (
      publicWork.publicationStatus !== "PUBLISHED" ||
      !["PUBLIC", "UNLISTED"].includes(publicWork.visibility)
    ) {
      send(
        response,
        404,
        JSON.stringify({ detail: "Public work was not found." }),
      );
      return;
    }
    send(
      response,
      200,
      envelope({
        ...catalogDetail,
        id: publicWork.id,
        slug: publicWork.slug,
        canonicalSlug: publicWork.slug,
        title: publicWork.title,
        shortDescription: publicWork.shortDescription,
        fullDescription: publicWork.fullDescription,
        authorDisplayName: publicWork.authorDisplayName,
        categoryName: publicWork.categoryName,
        publishedAt: publicWork.publishedAt,
        visibility: publicWork.visibility,
        certificate: null,
        proof: null,
        tags: [],
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/public/works/video-chao-mung-tinh-hoa-viet"
  ) {
    send(response, 200, envelope(catalogDetail), {
      "Cache-Control": "no-store",
    });
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/public/works/chia-se-rieng"
  ) {
    send(
      response,
      200,
      envelope({
        ...catalogDetail,
        id: "42324c61-89fd-44c2-b803-67d8cf5f203e",
        slug: "chia-se-rieng",
        title: "Tác phẩm chia sẻ riêng",
        visibility: "UNLISTED",
        canonicalSlug: "chia-se-rieng",
      }),
      {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    );
    return;
  }
  if (
    request.method === "GET" &&
    [
      "/api/v1/public/works/tai-san-rieng-tu",
      "/api/v1/public/works/tai-san-da-dinh-chi",
      "/api/v1/public/works/11111111-1111-4111-8111-111111111111",
    ].includes(path)
  ) {
    const missing = error(404, "HTTP_ERROR", "Public work was not found.");
    send(response, missing.status, missing.body, {
      "Cache-Control": "no-store",
    });
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/tags") {
    send(
      response,
      200,
      envelope([
        {
          id: "44ecb5a4-41b5-4c99-892b-8c0757af1c68",
          name: "Tiêu biểu",
          slug: "featured",
          isActive: true,
        },
      ]),
    );
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/assets") {
    send(response, 200, paginatedEnvelope([publicAsset]));
    return;
  }
  if (request.method === "GET" && path === "/api/v1/public/categories") {
    send(
      response,
      200,
      envelope([
        {
          id: categoryId,
          code: "BRAND",
          name: "Thương hiệu",
          slug: "brand",
          description: "Tài sản thương hiệu.",
          assetCount: 1,
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/public/assets/video-chao-mung-tinh-hoa-viet"
  ) {
    send(
      response,
      200,
      envelope({
        asset: publicAsset,
        metadata: {
          schemaVersion: 1,
          asset: { title: publicAsset.title },
        },
        network: "polygon",
        contractAddress: `0x${"12".repeat(20)}`,
        confirmations: 3,
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/verify/certificate/THV-2026-7EAEC2D2C99A"
  ) {
    send(
      response,
      200,
      envelope({
        status: "VALID",
        checkedAt: "2026-07-31T10:00:00Z",
        certificateNumber: publicAsset.certificateNumber,
        assetTitle: publicAsset.title,
        categoryName: publicAsset.categoryName,
        issuedAt: publicAsset.issuedAt,
        expiresAt: null,
        version: 1,
        network: "polygon",
        contractAddress: `0x${"12".repeat(20)}`,
        transactionHash: publicAsset.transactionHash,
        confirmations: 3,
        confirmedAt: "2026-07-31T10:00:00Z",
        explorerUrl: null,
        publicWorkSlug: publicAsset.slug,
        dossierCode: "THV-2026-DEMO0001",
        metadataHash: "ab".repeat(32),
        blockNumber: 123456,
        issuerLabel: "Đề cử Tinh Hoa Việt",
        recognizedSubject: "Trung tâm Đề cử Tinh Hoa Việt",
        documents: [
          {
            title: "Hồ sơ công khai",
            evidenceType: "PDF",
            sha256:
              "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
          },
        ],
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/verify/certificate/THV-2026-7EAEC2D2C99A/versions"
  ) {
    send(
      response,
      200,
      envelope([
        {
          versionNo: 1,
          status: "ACTIVE",
          metadataHash: "ab".repeat(32),
          transactionHash: publicAsset.transactionHash,
          blockNumber: 123456,
          confirmedAt: "2026-07-31T10:00:00Z",
          createdAt: "2026-07-31T09:00:00Z",
          issuerLabel: "Đề cử Tinh Hoa Việt",
          documents: [],
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/verify/certificate/THV-2026-7EAEC2D2C99A/qr"
  ) {
    const png = readFileSync(
      new URL("./fixtures/certificate-preview-qr.png", import.meta.url),
    );
    response.writeHead(200, {
      "Cache-Control": "public, max-age=86400, immutable",
      "Content-Type": "image/png",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(png);
    return;
  }
  const demoCertificate = {
    id: "7eaec2d2-c99a-42c9-8f1e-71462ba01ea0",
    certificateNumber: publicAsset.certificateNumber,
    dossierId,
    dossierCode: "THV-2026-DEMO0001",
    assetTitle: publicAsset.title,
    categoryName: publicAsset.categoryName,
    currentVersionNo: 1,
    status: "ACTIVE",
    issuedAt: publicAsset.issuedAt,
    expiresAt: "2027-07-31T00:00:00Z",
    pdfReady: true,
    network: "polygon",
    contractAddress: `0x${"12".repeat(20)}`,
    transactionHash: publicAsset.transactionHash,
    blockchainStatus: "CONFIRMED",
    confirmations: 3,
  };
  if (
    request.method === "GET" &&
    path === `/api/v1/certificates/${demoCertificate.id}/pdf` &&
    authenticated
  ) {
    const pdf = readFileSync(
      new URL("./fixtures/certificate-preview.pdf", import.meta.url),
    );
    response.writeHead(200, {
      "Cache-Control": "private, no-store",
      "Content-Disposition": "inline; filename=certificate-preview.pdf",
      "Content-Type": "application/pdf",
      "Content-Length": pdf.length,
      "X-Content-Type-Options": "nosniff",
    });
    response.end(pdf);
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/certificates/${demoCertificate.id}/qr` &&
    authenticated
  ) {
    const png = readFileSync(
      new URL("./fixtures/certificate-preview-qr.png", import.meta.url),
    );
    response.writeHead(200, {
      "Cache-Control": "private, no-store",
      "Content-Type": "image/png",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(png);
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/certificates" &&
    authenticated
  ) {
    send(response, 200, paginatedEnvelope([demoCertificate]));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/certificates/${demoCertificate.id}` &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope({
        certificate: demoCertificate,
        metadata: {
          schemaVersion: 1,
          asset: {
            title: publicAsset.title,
            summary: publicAsset.summary,
            category: "Tài sản trí tuệ số",
            subject: "Trung tâm Đề cử Tinh Hoa Việt",
          },
        },
        metadataHash: "ab".repeat(32),
        qrPayload: "/verify/demo-token",
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/certificates/${demoCertificate.id}/versions` &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope([
        {
          id: "8eaec2d2-c99a-42c9-8f1e-71462ba01ea0",
          certificateId: demoCertificate.id,
          versionNo: 1,
          dossierVersionId: reviewVersionId,
          predecessorVersionId: null,
          status: "ACTIVE",
          changeReason: null,
          requestedBy: null,
          requestedAt: null,
          decidedBy: null,
          decidedAt: null,
          rejectionReason: null,
          metadataHash: "ab".repeat(32),
          blockchainTransactionId: "9eaec2d2-c99a-42c9-8f1e-71462ba01ea0",
          pdfReady: true,
          createdAt: "2026-07-31T10:00:00Z",
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/certificates/${demoCertificate.id}/download` &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope({
        url: "http://127.0.0.1:3100/verify/demo-token",
        expiresAt: Math.floor(Date.now() / 1000) + 300,
      }),
    );
    return;
  }
  if (request.method === "GET" && path === "/api/v1/verify/demo-token") {
    send(
      response,
      200,
      envelope({
        status: "VALID",
        checkedAt: "2026-07-31T10:00:00Z",
        certificateNumber: publicAsset.certificateNumber,
        assetTitle: publicAsset.title,
        categoryName: publicAsset.categoryName,
        issuedAt: publicAsset.issuedAt,
        expiresAt: "2027-07-31T00:00:00Z",
        version: 1,
        network: "polygon",
        contractAddress: `0x${"12".repeat(20)}`,
        transactionHash: publicAsset.transactionHash,
        confirmations: 3,
        confirmedAt: "2026-07-31T10:00:00Z",
        explorerUrl: null,
        publicWorkSlug: publicAsset.slug,
        dossierCode: "THV-2026-DEMO0001",
        metadataHash: "ab".repeat(32),
        blockNumber: 123456,
        issuerLabel: "Đề cử Tinh Hoa Việt",
        recognizedSubject: "Trung tâm Đề cử Tinh Hoa Việt",
        documents: [
          {
            title: "Hồ sơ công khai",
            evidenceType: "PDF",
            sha256:
              "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
          },
        ],
      }),
    );
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/reset-payment") {
    dossier = {
      id: dossierId,
      code: "THV-2026-PAYMENT001",
      ownerUserId: user.id,
      organizationId: null,
      categoryId,
      title: "Hồ sơ thương hiệu đã được duyệt",
      slug: null,
      summary: "Hồ sơ sẵn sàng thanh toán phí xác lập.",
      status: "APPROVED",
      submissionFeePolicyMode: "LEGACY",
      visibility: "PRIVATE",
      currentVersionNo: 1,
      submittedAt: "2026-07-31T08:00:00Z",
      createdAt: "2026-07-31T08:00:00Z",
      updatedAt: "2026-08-01T08:00:00Z",
      canEdit: false,
    };
    evidences = [];
    versions = [];
    timeline = [];
    paymentOrder = null;
    paymentStatusReads = 0;
    paymentScenario = "paid";
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/reset-cms") {
    publicWork = { ...initialPublicWork };
    cmsPosts = [];
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/shutdown") {
    send(response, 200, envelope({ status: "stopping" }));
    setImmediate(close);
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/e2e/reset-certificate-versions"
  ) {
    versions = [];
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/e2e/reset-staff-invitations"
  ) {
    consumedInvitationTokens.clear();
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/reset-payment-expired") {
    paymentScenario = "expired";
    paymentStatusReads = 0;
    paymentOrder = {
      id: paymentOrderId,
      orderCode: "PAY-2026-E2E00002",
      dossierId,
      provider: "mock",
      providerOrderId: "mock-provider-expired",
      amountMinor: 1000000,
      currency: "VND",
      status: "EXPIRED",
      expiresAt: "2026-08-01T08:15:00Z",
      paidAt: null,
      checkoutUrl: null,
      qrPayload: null,
      createdAt: "2026-08-01T08:00:00Z",
      updatedAt: "2026-08-01T08:16:00Z",
    };
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/reset-payment-outage") {
    paymentScenario = "outage";
    paymentStatusReads = 0;
    paymentOrder = {
      id: paymentOrderId,
      orderCode: "PAY-2026-E2E00003",
      dossierId,
      provider: "mock",
      providerOrderId: "mock-provider-outage",
      amountMinor: 1000000,
      currency: "VND",
      status: "PENDING",
      expiresAt: "2026-08-01T08:15:00Z",
      paidAt: null,
      checkoutUrl: mockCheckoutUrl,
      qrPayload: "THV|PAY-2026-E2E00003",
      createdAt: "2026-08-01T08:00:00Z",
      updatedAt: "2026-08-01T08:00:00Z",
    };
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (
    request.method === "POST" &&
    [
      "/api/e2e/reset-payment-pending",
      "/api/e2e/reset-payment-confirmed",
    ].includes(path)
  ) {
    const confirmedScenario = path.endsWith("-confirmed");
    paymentScenario = confirmedScenario ? "paid" : "pending";
    paymentStatusReads = 0;
    dossier = { ...dossier, status: "PAYMENT_PENDING" };
    paymentOrder = {
      id: paymentOrderId,
      orderCode: "PAY-2026-E2E00004",
      dossierId,
      provider: "payos",
      providerOrderId: confirmedScenario
        ? "payos-provider-confirmed"
        : "payos-provider-pending",
      amountMinor: 1000000,
      currency: "VND",
      status: "PENDING",
      expiresAt: "2026-09-01T08:15:00Z",
      paidAt: null,
      checkoutUrl: confirmedScenario
        ? "https://pay.payos.vn/web/payos-provider-confirmed"
        : "https://pay.payos.vn/web/payos-provider-pending",
      qrPayload: confirmedScenario
        ? "THV|PAY-2026-E2E00005"
        : "THV|PAY-2026-E2E00004",
      createdAt: "2026-08-30T08:00:00Z",
      updatedAt: "2026-08-30T08:00:00Z",
    };
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/reset-needs-supplement") {
    interruptedUploadBytes = 0;
    dossier = {
      id: dossierId,
      code: "THV-2026-SUPPLEMENT001",
      ownerUserId: user.id,
      organizationId: null,
      categoryId,
      title: "Hồ sơ cần bổ sung",
      slug: null,
      summary: "Cần bổ sung bằng chứng nguồn gốc.",
      status: "NEEDS_SUPPLEMENT",
      visibility: "PRIVATE",
      currentVersionNo: 1,
      submittedAt: "2026-07-31T08:00:00Z",
      createdAt: "2026-07-31T08:00:00Z",
      updatedAt: "2026-08-01T08:00:00Z",
      canEdit: true,
    };
    evidences = [];
    versions = [];
    timeline = [];
    paymentOrder = null;
    paymentStatusReads = 0;
    paymentScenario = "paid";
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/reset-operations-job") {
    durableJob = { ...initialDurableJob };
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/e2e/reset-blockchain-signing"
  ) {
    blockchainWallet = {
      id: "5eaec2d2-c99a-42c9-8f1e-71462ba01ea0",
      walletAddress: "0x3434343434343434343434343434343434343434",
      chainId: 137,
      status: "ACTIVE",
      verifiedAt: "2026-08-23T10:00:00Z",
    };
    blockchainChallenge = null;
    blockchainIntent = null;
    blockchainSigningStatus = {
      transactionId: signingTransactionId,
      status: "CREATED",
      txHash: null,
      confirmations: 0,
      errorCode: null,
      errorMessage: null,
      confirmedAt: null,
    };
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/e2e/confirm-blockchain-signing"
  ) {
    if (
      blockchainSigningStatus.status !== "BROADCAST" ||
      !blockchainSigningStatus.txHash
    ) {
      const failure = error(
        409,
        "SIGNING_NOT_BROADCAST",
        "No transaction is awaiting confirmation.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    blockchainSigningStatus = {
      ...blockchainSigningStatus,
      status: "CONFIRMED",
      confirmations: 2,
      confirmedAt: "2026-08-23T10:05:00Z",
    };
    send(response, 200, envelope(blockchainSigningStatus));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/admin/blockchain/transactions/failure-e2e/retry" &&
    authenticated
  ) {
    send(response, 202, envelope({ id: "failure-e2e", status: "QUEUED" }));
    return;
  }
  if (request.method === "GET" && path === "/api/v1/blockchain/wallet") {
    if (!superAdminAuthenticated) {
      const failure = error(
        403,
        "BLOCKCHAIN_SIGNER_FORBIDDEN",
        "Super Admin only.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    send(response, 200, envelope(blockchainWallet));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/blockchain/wallet-challenges" &&
    superAdminAuthenticated &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    blockchainChallenge = {
      id: "4eaec2d2-c99a-42c9-8f1e-71462ba01ea0",
      message: `THV wallet verification for ${payload.walletAddress}`,
      nonce: "e2e-wallet-nonce",
      expiresAt: "2026-12-31T23:59:59Z",
      walletAddress: payload.walletAddress,
      chainId: payload.chainId,
    };
    send(response, 200, envelope(blockchainChallenge));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/blockchain/wallet-links" &&
    superAdminAuthenticated &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    if (
      !blockchainChallenge ||
      payload.challengeId !== blockchainChallenge.id
    ) {
      const failure = error(
        409,
        "WALLET_CHALLENGE_INVALID",
        "Challenge is unavailable.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    blockchainWallet = {
      id: "5eaec2d2-c99a-42c9-8f1e-71462ba01ea0",
      walletAddress: blockchainChallenge.walletAddress,
      chainId: blockchainChallenge.chainId,
      status: "ACTIVE",
      verifiedAt: "2026-08-23T10:00:00Z",
    };
    send(response, 200, envelope(blockchainWallet));
    return;
  }
  if (
    request.method === "DELETE" &&
    path === "/api/v1/blockchain/wallet" &&
    superAdminAuthenticated &&
    csrfProtected &&
    blockchainWallet
  ) {
    blockchainWallet = { ...blockchainWallet, status: "REVOKED" };
    send(response, 200, envelope(blockchainWallet));
    blockchainWallet = null;
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/blockchain/proof-registry/signing-queue" &&
    superAdminAuthenticated &&
    blockchainWallet
  ) {
    send(
      response,
      200,
      envelope([
        {
          transactionId: signingTransactionId,
          dossierId,
          dossierCode: "HS-2026-SIGN001",
          dossierTitle: "Hồ sơ đã được duyệt chờ ký",
          version: 1,
          proofHash: `0x${"a".repeat(64)}`,
          status: blockchainSigningStatus.status,
          txHash: blockchainSigningStatus.txHash,
          confirmations: blockchainSigningStatus.confirmations,
          errorCode: null,
          createdAt: "2026-08-23T09:00:00Z",
        },
      ]),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/payment-orders/${paymentOrderId}/cancel` &&
    csrfProtected &&
    paymentOrder
  ) {
    const payload = await readJson(request);
    if (
      typeof payload.reason !== "string" ||
      payload.reason.trim().length < 5
    ) {
      const failure = error(422, "VALIDATION_ERROR", "Reason is required.");
      send(response, failure.status, failure.body);
      return;
    }
    paymentOrder = {
      ...paymentOrder,
      status: "CANCELLED",
      checkoutUrl: null,
      qrPayload: null,
      updatedAt: "2026-08-30T08:05:00Z",
    };
    dossier = { ...dossier, status: "APPROVED" };
    send(response, 200, envelope(paymentOrder));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/__archived/thv-proof/${signingTransactionId}/context` &&
    superAdminAuthenticated &&
    blockchainWallet
  ) {
    send(
      response,
      200,
      envelope({
        transactionId: signingTransactionId,
        dossierId,
        dossierCode: "HS-2026-SIGN001",
        dossierTitle: "Hồ sơ đã được duyệt chờ ký",
        dossierVersionNo: 1,
        certificateNumber: "THV-2026-SIGN001",
        method: "recordProof",
        proofHash: "a".repeat(64),
        network: "local",
        chainId: blockchainWallet.chainId,
        contractAddress: "0x0000000000000000000000000000000000000001",
        status: blockchainSigningStatus.status,
      }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path ===
      `/api/v1/blockchain/proof-registry/dossiers/${dossierId}/versions/1/intents` &&
    superAdminAuthenticated &&
    csrfProtected &&
    blockchainWallet
  ) {
    const payload = await readJson(request);
    if (payload.connectedWallet !== blockchainWallet.walletAddress) {
      const failure = error(
        403,
        "WALLET_MISMATCH",
        "Connected wallet is not verified.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    blockchainIntent = {
      intentId: "6eaec2d2-c99a-42c9-8f1e-71462ba01ea0",
      transactionId: signingTransactionId,
      dossierId,
      dossierCode: "HS-2026-SIGN001",
      dossierTitle: "THV proof signing dossier",
      version: 1,
      assetId: `0x${"b".repeat(64)}`,
      proofHash: `0x${"a".repeat(64)}`,
      network: "polygon",
      chainId: blockchainWallet.chainId,
      contractAddress: "0x4B7fFF9e719a55cA3792cF96fbb229611e505b5F",
      transactionRequest: {
        to: "0x4B7fFF9e719a55cA3792cF96fbb229611e505b5F",
        data: "0x",
        chainId: String(blockchainWallet.chainId),
        value: "0",
      },
      expiresAt: "2026-12-31T23:59:59Z",
      estimatedGas: 21000,
      gasPriceWei: 1000000000,
      walletBalanceWei: 1000000000000000000,
    };
    send(response, 200, envelope(blockchainIntent));
    return;
  }
  if (
    request.method === "POST" &&
    path ===
      `/api/v1/blockchain/proof-registry/transactions/${signingTransactionId}/submissions` &&
    superAdminAuthenticated &&
    csrfProtected &&
    blockchainWallet
  ) {
    const payload = await readJson(request);
    if (!blockchainIntent || payload.intentId !== blockchainIntent.intentId) {
      const failure = error(
        409,
        "SIGNING_INTENT_INVALID",
        "Intent is unavailable.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    blockchainSigningStatus = {
      ...blockchainSigningStatus,
      status: "BROADCAST",
      txHash: payload.transactionHash,
    };
    send(response, 200, envelope(blockchainSigningStatus));
    return;
  }
  if (
    request.method === "GET" &&
    path ===
      `/api/v1/blockchain/proof-registry/transactions/${signingTransactionId}/status` &&
    superAdminAuthenticated &&
    blockchainWallet
  ) {
    send(response, 200, envelope(blockchainSigningStatus));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/payment-candidates" &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      envelope(
        dossier?.status === "APPROVED" &&
          dossier?.submissionFeePolicyMode === "LEGACY"
          ? [
              {
                dossierId: dossier.id,
                dossierCode: dossier.code,
                dossierTitle: dossier.title,
                versionNo: dossier.currentVersionNo,
              },
            ]
          : [],
      ),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/admin/dossiers/${dossierId}/payment-orders`
  ) {
    const payload = await readJson(request);
    dossier = { ...dossier, status: "PAID" };
    paymentOrder = {
      id: paymentOrderId,
      orderCode: "PAY-2026-E2E00001",
      dossierId,
      provider: "wallet",
      providerOrderId: null,
      amountMinor: payload.amountMinor,
      currency: "VND",
      status: "PAID",
      expiresAt: "2026-08-01T08:15:00Z",
      paidAt: "2026-08-01T08:03:00Z",
      checkoutUrl: null,
      qrPayload: null,
      createdAt: "2026-08-01T08:00:00Z",
      updatedAt: "2026-08-01T08:00:00Z",
      description: payload.description,
      dueAt: payload.dueAt ?? null,
      issuedByUserId: superAdminUser.id,
      issuedAt: "2026-08-01T08:00:00Z",
    };
    send(response, 201, envelope(paymentOrder));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/payment-orders/${paymentOrderId}` &&
    authenticated &&
    paymentOrder
  ) {
    if (paymentScenario === "outage") {
      send(
        response,
        503,
        JSON.stringify({
          success: false,
          error: {
            code: "PAYMENT_PROVIDER_UNAVAILABLE",
            message: "Unavailable",
          },
        }),
      );
      return;
    }
    paymentStatusReads += 1;
    if (paymentScenario === "paid" && paymentStatusReads >= 2) {
      paymentOrder = {
        ...paymentOrder,
        status: "PAID",
        paidAt: "2026-08-01T08:03:00Z",
        checkoutUrl: null,
        qrPayload: null,
        updatedAt: "2026-08-01T08:03:00Z",
      };
      dossier = { ...dossier, status: "PAID" };
    }
    send(response, 200, envelope(paymentOrder));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/dossiers/${dossierId}/active-payment-order` &&
    authenticated
  ) {
    if (
      !paymentOrder ||
      !["PENDING", "PROCESSING"].includes(paymentOrder.status)
    ) {
      const missing = error(
        404,
        "PAYMENT_ORDER_NOT_FOUND",
        "No active payment order.",
      );
      send(response, missing.status, missing.body);
      return;
    }
    send(response, 200, envelope(paymentOrder));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/dossiers/${dossierId}/fee-obligation` &&
    authenticated
  ) {
    if (!paymentOrder) {
      const missing = error(
        404,
        "FEE_OBLIGATION_NOT_FOUND",
        "No fee obligation.",
      );
      send(response, missing.status, missing.body);
      return;
    }
    send(
      response,
      200,
      envelope({
        id: "fee-obligation-e2e",
        dossierId,
        serviceCode: "CERTIFICATE_ISSUANCE",
        description:
          paymentOrder.description ?? "Phí xác lập và phát hành chứng thư",
        amountMinor: paymentOrder.amountMinor,
        currency: paymentOrder.currency,
        taxMode: "UNSPECIFIED",
        status: paymentOrder.status === "PAID" ? "PAID" : "OPEN",
        dueAt: paymentOrder.dueAt ?? "2026-08-15T08:00:00Z",
        paidAt: paymentOrder.paidAt,
      }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path.startsWith("/api/v1/billing/obligations/") &&
    path.endsWith("/checkout-sessions") &&
    authenticated &&
    paymentOrder
  ) {
    paymentOrder = {
      ...paymentOrder,
      checkoutUrl: paymentOrder.checkoutUrl ?? mockCheckoutUrl,
      qrPayload: paymentOrder.qrPayload ?? `THV|${paymentOrder.orderCode}`,
      updatedAt: "2026-08-01T08:00:00Z",
    };
    send(response, 201, envelope(paymentOrder));
    return;
  }
  if (request.method === "GET" && path === "/mock-checkout") {
    response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Mock payment checkout");
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/dossiers/${dossierId}/supplement-requests` &&
    request.headers.cookie?.includes("cns_access=e2e-access")
  ) {
    send(response, 200, envelope([]));
    return;
  }
  const reviewAssignment = {
    id: reviewAssignmentId,
    dossierId,
    dossierVersionId: reviewVersionId,
    reviewerUserId: user.id,
    assignedBy: user.id,
    dueAt: "2026-08-08T08:00:00Z",
    status: reviewAssignmentStatus,
    conflictDeclaredAt:
      reviewAssignmentStatus === "ASSIGNED" ? null : "2026-08-02T08:00:00Z",
    conflictReason: null,
  };
  const reviewSnapshot = {
    schemaVersion: 2,
    dossier: {
      id: dossierId,
      code: "HS-2026-REVIEW01",
      title: "Hồ sơ thương hiệu THV",
      summary: "Hồ sơ kiểm thử thẩm định theo kết luận.",
      dossierType: {
        code: "TRADEMARK_PROFILE",
        name: "Hồ sơ thương hiệu",
        versionNo: 2,
        documentRules: [
          {
            key: "ownership_document",
            label: "Tài liệu về quyền sử dụng hoặc đại diện nhãn hiệu",
            documentType: "OWNERSHIP_DOCUMENT",
            required: false,
            allowedMimeTypes: ["application/pdf"],
            maxBytes: 10_485_760,
            maxCount: 10,
            defaultVisibility: "PRIVATE",
          },
        ],
        reviewRubric: {
          version: "2026.2",
          title: "Tiêu chí thẩm định hồ sơ thương hiệu",
          assessmentMethod: "VERDICT",
          ...(reviewEvidencePolicyEnabled
            ? { evidencePolicyVersion: "2026.1" }
            : {}),
          gates: [],
          criteria: [
            {
              key: "ownership_basis",
              label: "Căn cứ quyền sử dụng nhãn hiệu",
              description:
                "Tài liệu thể hiện căn cứ để người nộp sử dụng hoặc đại diện cho nhãn hiệu trong hồ sơ.",
            },
            {
              key: "information_consistency",
              label: "Thông tin nhất quán",
              description:
                "Thông tin chính giữa biểu mẫu và tài liệu gửi kèm không mâu thuẫn.",
            },
            {
              key: "verification_readiness",
              label: "Đủ căn cứ xác minh",
              description:
                "Tài liệu hiện có đủ rõ ràng để nền tảng đưa ra kết luận thẩm định.",
            },
          ],
        },
      },
    },
    evidences: [
      {
        id: evidenceId,
        mediaAssetId: reviewMediaId,
        evidenceType: "OWNERSHIP_DOCUMENT",
        title: "Bằng chứng về quyền sử dụng nhãn hiệu",
        description: "Tệp đính kèm đã được kiểm tra checksum.",
        issuedAt: "2026-07-20T08:00:00Z",
        displayOrder: 0,
        isPublic: false,
        media: {
          mimeType: "application/pdf",
          bytes: 2048,
          sha256: "a".repeat(64),
        },
      },
    ],
  };
  if (reviewEvidencePolicyEnabled) {
    for (const criterion of reviewSnapshot.dossier.dossierType.reviewRubric
      .criteria) {
      criterion.allowNotApplicable = false;
      criterion.verificationRequired = true;
    }
  }
  const reviewReadiness = (draft) => {
    const issues = [];
    const document = reviewSnapshot.evidences[0];
    const assessment = draft?.evidenceAssessments?.[document.mediaAssetId];
    const addDocumentIssue = (code, field) =>
      issues.push({
        code,
        section: "documents",
        field,
        entityId: document.mediaAssetId,
        label: document.title,
      });
    if (!assessment || assessment.status === "UNREVIEWED") {
      addDocumentIssue("DOCUMENT_ASSESSMENT_INCOMPLETE", "status");
    }
    if (
      assessment?.status === "NEEDS_CLARIFICATION" &&
      assessment.note.trim().length < 10
    ) {
      addDocumentIssue("DOCUMENT_CLARIFICATION_MISSING", "note");
    }
    if (
      assessment?.verification &&
      assessment.verification.outcome !== "UNVERIFIED"
    ) {
      for (const field of ["method", "source", "scope", "limitations"]) {
        if (!assessment.verification[field]?.trim())
          addDocumentIssue("VERIFICATION_FIELD_MISSING", field);
      }
    }
    for (const { key, label } of reviewSnapshot.dossier.dossierType.reviewRubric
      .criteria) {
      const answer = draft?.criterionVerdicts?.[key];
      const addCriterionIssue = (code, field) =>
        issues.push({ code, section: "criteria", field, entityId: key, label });
      if (!answer?.outcome) {
        addCriterionIssue("CRITERION_OUTCOME_MISSING", "outcome");
        continue;
      }
      if (answer.rationale.trim().length < 20)
        addCriterionIssue("CRITERION_RATIONALE_MISSING", "rationale");
      if (
        !["NOT_APPLICABLE", "INSUFFICIENT_BASIS"].includes(answer.outcome) &&
        !answer.evidenceMediaIds?.length
      ) {
        addCriterionIssue("CRITERION_EVIDENCE_MISSING", "evidence");
      }
      if (
        reviewEvidencePolicyEnabled &&
        answer.outcome === "MEETS" &&
        answer.evidenceMediaIds?.length &&
        assessment?.verification?.outcome !== "VERIFIED"
      ) {
        addCriterionIssue("CRITERION_VERIFICATION_REQUIRED", "evidence");
      }
    }
    if (
      ["REJECT", "SUPPLEMENT"].includes(draft?.recommendation) &&
      (draft?.applicantFeedback?.trim().length ?? 0) < 20
    ) {
      issues.push({
        code: "APPLICANT_FEEDBACK_MISSING",
        section: "report",
        field: "feedback",
      });
    }
    return {
      readyToSubmit: issues.length === 0 && Boolean(draft?.recommendation),
      issues,
    };
  };
  const councilSession = {
    id: councilSessionId,
    code: "HD-2026-E2E",
    title: "Phiên xét duyệt thương hiệu số",
    scheduledAt: "2026-08-03T08:00:00Z",
    status: councilSessionStatus,
    quorumRequired: 1,
    openedAt: ["OPEN", "CLOSED"].includes(councilSessionStatus)
      ? "2026-08-03T08:05:00Z"
      : null,
    closedAt: councilSessionStatus === "CLOSED" ? "2026-08-03T08:15:00Z" : null,
    minutesHash: councilSessionStatus === "CLOSED" ? "c".repeat(64) : null,
    memberCount: 1,
    attendanceCount: councilAttendance ? 1 : 0,
  };
  const councilCase = {
    id: councilCaseId,
    sessionId: councilSessionId,
    dossierId,
    dossierVersionId: reviewVersionId,
    dossierCode: "HS-2026-COUNCIL",
    dossierTitle: "Hồ sơ thương hiệu số THV",
    versionNo: 1,
    decision: councilSessionStatus === "CLOSED" ? "APPROVE" : null,
  };
  const councilResult =
    councilSessionStatus === "CLOSED"
      ? {
          caseId: councilCaseId,
          dossierId,
          dossierVersionId: reviewVersionId,
          decision: "APPROVE",
          quorumMet: true,
          validVoteCount: 1,
          voteCounts: {
            APPROVE: 1,
            REJECT: 0,
            ABSTAIN: 0,
            REQUEST_MORE_INFO: 0,
          },
        }
      : null;
  if (request.method === "POST" && path === "/api/e2e/reset-council") {
    councilSessionStatus = "DRAFT";
    councilAttendance = null;
    councilConflict = null;
    councilVote = null;
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/council/sessions" &&
    authenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope([
        {
          session: councilSession,
          myAttendanceConfirmedAt: councilAttendance,
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/council/sessions/${councilSessionId}` &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope({
        session: councilSession,
        myAttendanceConfirmedAt: councilAttendance,
        cases: [
          {
            case: councilCase,
            myConflict: councilConflict,
            myVote: councilVote,
            result: councilResult,
          },
        ],
      }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/council/sessions/${councilSessionId}/attendance` &&
    csrfProtected &&
    councilSessionStatus === "DRAFT"
  ) {
    councilAttendance = "2026-08-03T08:01:00Z";
    send(
      response,
      200,
      envelope({
        id: "9455dbf5-bb3e-449d-8bf0-9572cc642cac",
        sessionId: councilSessionId,
        memberUserId: user.id,
        attendanceConfirmedAt: councilAttendance,
      }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/admin/council/sessions/${councilSessionId}/open` &&
    csrfProtected &&
    councilAttendance
  ) {
    councilSessionStatus = "OPEN";
    send(response, 200, envelope({ ...councilSession, status: "OPEN" }));
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/council/cases/${councilCaseId}/conflict` &&
    csrfProtected &&
    councilSessionStatus === "OPEN"
  ) {
    const input = await readJson(request);
    councilConflict = {
      id: "9555dbf5-bb3e-449d-8bf0-9572cc642cac",
      caseId: councilCaseId,
      memberUserId: user.id,
      hasConflict: input.hasConflict,
      reason: input.reason,
      declaredAt: "2026-08-03T08:06:00Z",
    };
    send(response, 200, envelope(councilConflict));
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/council/cases/${councilCaseId}/vote` &&
    csrfProtected &&
    councilSessionStatus === "OPEN" &&
    councilConflict?.hasConflict === false
  ) {
    const input = await readJson(request);
    councilVote = {
      id: "9655dbf5-bb3e-449d-8bf0-9572cc642cac",
      caseId: councilCaseId,
      memberUserId: user.id,
      choice: input.choice,
      reason: input.reason,
      votedAt: "2026-08-03T08:10:00Z",
    };
    send(response, 200, envelope(councilVote));
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/admin/council/sessions/${councilSessionId}/close` &&
    csrfProtected &&
    councilVote
  ) {
    councilSessionStatus = "CLOSED";
    send(
      response,
      200,
      envelope({
        ...councilSession,
        status: "CLOSED",
        closedAt: "2026-08-03T08:15:00Z",
        minutesHash: "c".repeat(64),
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/council/sessions/${councilSessionId}/minutes` &&
    authenticated &&
    councilSessionStatus === "CLOSED"
  ) {
    send(
      response,
      200,
      envelope({
        sessionId: councilSessionId,
        sessionCode: "HD-2026-E2E",
        closedAt: "2026-08-03T08:15:00Z",
        quorumRequired: 1,
        minutesHash: "c".repeat(64),
        cases: [councilResult],
      }),
    );
    return;
  }
  if (request.method === "POST" && path === "/api/e2e/reset-review") {
    const options = await readJson(request);
    reviewEvidencePolicyEnabled = options.verificationPolicy === true;
    reviewAssignmentStatus = "IN_PROGRESS";
    review = null;
    similarityCaseStatus = "ASSIGNED";
    similarityResolution = null;
    send(response, 200, envelope({ status: "reset" }));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/reviewer/similarity-cases" &&
    authenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope([
        {
          id: similarityCaseId,
          leftDossierVersionId: "8155dbf5-bb3e-449d-8bf0-9572cc642cac",
          rightDossierVersionId: "8255dbf5-bb3e-449d-8bf0-9572cc642cac",
          leftAsset: {
            dossierId: "9155dbf5-bb3e-449d-8bf0-9572cc642cac",
            dossierCode: "HS-2026-001",
            dossierTitle: "Bình minh trên sông",
            versionNo: 1,
            evidenceMediaIds: [reviewMediaId],
          },
          rightAsset: {
            dossierId: "9255dbf5-bb3e-449d-8bf0-9572cc642cac",
            dossierCode: "HS-2026-002",
            dossierTitle: "Bình minh bên sông",
            versionNo: 1,
            evidenceMediaIds: [reviewMediaId],
          },
          signalType: "TEXT",
          textScore: 0.91,
          imageDistance: null,
          policyVersion: "near-duplicate-v1",
          status: similarityCaseStatus,
          assignedReviewerUserId: reviewerUser.id,
          disposition: similarityResolution?.disposition ?? null,
          resolutionReason: similarityResolution?.reason ?? null,
          createdAt: "2026-08-10T10:00:00Z",
          assignedAt: "2026-08-10T11:00:00Z",
          resolvedAt: similarityResolution ? "2026-08-10T12:00:00Z" : null,
        },
      ]),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/reviewer/similarity-cases/${similarityCaseId}/resolve` &&
    csrfProtected
  ) {
    similarityResolution = await readJson(request);
    similarityCaseStatus = "RESOLVED";
    send(
      response,
      200,
      envelope({
        id: similarityCaseId,
        status: similarityCaseStatus,
        disposition: similarityResolution.disposition,
        resolutionReason: similarityResolution.reason,
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/reviewer/assignments" &&
    authenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope([
        {
          assignment: reviewAssignment,
          dossierCode: "HS-2026-REVIEW01",
          dossierTitle: "Hồ sơ thương hiệu THV",
          versionNo: 1,
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/reviewer/assignments/${reviewAssignmentId}` &&
    authenticated
  ) {
    const visible = ["IN_PROGRESS", "SUBMITTED"].includes(
      reviewAssignmentStatus,
    );
    send(
      response,
      200,
      envelope({
        assignment: reviewAssignment,
        dossierCode: "HS-2026-REVIEW01",
        dossierTitle: "Hồ sơ thương hiệu THV",
        versionNo: 1,
        canonicalHash: visible ? "b".repeat(64) : null,
        snapshotJson: visible ? reviewSnapshot : null,
        readiness:
          reviewAssignmentStatus === "IN_PROGRESS"
            ? reviewReadiness(review)
            : null,
        review,
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/admin/review-dossiers/${dossierId}` &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      envelope({
        dossierId,
        dossierCode: "HS-2026-REVIEW01",
        dossierTitle: "Hồ sơ thương hiệu THV",
        status: "UNDER_REVIEW",
        versionNo: 1,
        submittedAt: "2026-08-01T08:00:00Z",
        assignmentCount: 1,
        canonicalHash: "b".repeat(64),
        snapshotJson: reviewSnapshot,
        assignments: [
          {
            assignment: {
              ...reviewAssignment,
              reviewerUserId: reviewerUser.id,
            },
            reviewerEmail: reviewerUser.email,
            review,
          },
        ],
        assistanceRequests: [],
      }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/reviewer/assignments/${reviewAssignmentId}/conflict` &&
    csrfProtected
  ) {
    const input = await readJson(request);
    reviewAssignmentStatus = input.hasConflict ? "CONFLICTED" : "IN_PROGRESS";
    send(
      response,
      200,
      envelope({
        ...reviewAssignment,
        status: reviewAssignmentStatus,
        conflictDeclaredAt: "2026-08-02T08:00:00Z",
        conflictReason: input.reason ?? null,
      }),
    );
    return;
  }
  if (
    request.method === "PUT" &&
    path === `/api/v1/reviewer/assignments/${reviewAssignmentId}/draft` &&
    csrfProtected &&
    reviewAssignmentStatus === "IN_PROGRESS"
  ) {
    const input = await readJson(request);
    const scores = [
      input.truthScore,
      input.transparencyScore,
      input.ownershipScore,
      input.professionalismScore,
      input.respectScore,
    ];
    review = {
      id: "3155dbf5-bb3e-449d-8bf0-9572cc642cac",
      assignmentId: reviewAssignmentId,
      ...input,
      readiness: reviewReadiness(input),
      totalScore: scores.every((score) => Number.isInteger(score))
        ? scores.reduce((total, score) => total + score, 0)
        : null,
      submittedAt: null,
    };
    send(response, 200, envelope(review));
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/reviewer/assignments/${reviewAssignmentId}/submit` &&
    csrfProtected &&
    review &&
    review.totalScore === null &&
    review.recommendation === "APPROVE" &&
    Object.values(review.criterionVerdicts ?? {}).length === 3 &&
    Object.values(review.criterionVerdicts ?? {}).every(
      (answer) =>
        answer.outcome === "MEETS" &&
        answer.rationale.trim().length >= 20 &&
        answer.evidenceMediaIds?.includes(reviewMediaId),
    ) &&
    review.evidenceAssessments?.[reviewMediaId]?.status === "VALID"
  ) {
    reviewAssignmentStatus = "SUBMITTED";
    review = { ...review, submittedAt: "2026-08-02T09:00:00Z" };
    send(response, 200, envelope(review));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/media/${reviewMediaId}/signed-url` &&
    authenticated &&
    (["IN_PROGRESS", "SUBMITTED"].includes(reviewAssignmentStatus) ||
      ["ASSIGNED", "RESOLVED"].includes(similarityCaseStatus))
  ) {
    send(
      response,
      200,
      envelope({
        url: `http://127.0.0.1:${mockPort}/mock-evidence.pdf`,
        expiresAt: 1785657900,
      }),
    );
    return;
  }
  if (request.method === "GET" && path === "/mock-evidence.pdf") {
    response.writeHead(200, { "Content-Type": "application/pdf" });
    response.end("%PDF-1.4\n%%EOF");
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/dossiers/types" &&
    authenticated
  ) {
    send(response, 200, envelope(dossierTypes));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/dossiers" &&
    request.headers.cookie?.includes("cns_access=e2e-access")
  ) {
    send(response, 200, paginatedEnvelope(dossier ? [dossier] : []));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/dossiers" &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    request.headers["x-csrf-token"] === "e2e-csrf"
  ) {
    const input = await readJson(request);
    const dossierType = dossierTypes.find(
      (item) => item.currentVersion.id === input.dossierTypeVersionId,
    );
    const preparation = dossierPreparations.get(preparationOwner);
    if (input.preparationRevision !== undefined) {
      if (
        preparation?.consumedRevision === input.preparationRevision &&
        preparation.createdDossier
      ) {
        send(response, 201, envelope(preparation.createdDossier));
        return;
      }
      if (
        !preparation ||
        preparation.revision !== input.preparationRevision ||
        !preparation.payload
      ) {
        const failure = error(
          409,
          "DOSSIER_PREPARATION_CONFLICT",
          "Preparation changed before draft creation.",
        );
        send(response, failure.status, failure.body);
        return;
      }
    }
    if (!dossierType || dossierType.categoryId !== input.categoryId) {
      const failure = error(
        422,
        "DOSSIER_TYPE_VERSION_INVALID",
        "The dossier type version is not available.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    dossier = {
      id: dossierId,
      code: "THV-2026-E2E000000001",
      ownerUserId: user.id,
      organizationId: input.organizationId ?? null,
      categoryId: input.categoryId,
      dossierTypeVersionId: input.dossierTypeVersionId,
      documentRules: dossierType.currentVersion.documentRules ?? [],
      formData: input.formData ?? {},
      title: input.title,
      slug: null,
      summary: input.summary ?? null,
      status: "DRAFT",
      visibility: input.visibility ?? "PRIVATE",
      currentVersionNo: 0,
      submittedAt: null,
      createdAt: "2026-07-31T08:00:00Z",
      updatedAt: "2026-07-31T08:00:00Z",
      canEdit: true,
    };
    evidences = [];
    versions = [];
    timeline = [];
    if (input.preparationRevision !== undefined && preparation) {
      dossierPreparations.set(preparationOwner, {
        ...preparation,
        revision: preparation.revision + 1,
        payload: null,
        consumedRevision: input.preparationRevision,
        createdDossier: { ...dossier },
      });
    }
    send(response, 201, envelope(dossier));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/dossiers/${dossierId}/submission-fee` &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    dossier?.status === "DRAFT"
  ) {
    send(
      response,
      200,
      envelope({
        feeRequired: true,
        feeAvailable: true,
        amountMinor: 5_000_000,
        currency: "VND",
        description: "Phí nộp hồ sơ kiểm thử",
        policyId: "b4d28db1-1507-5a45-a50d-cd0aa83029ec",
        policyVersionNo: 1,
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/dossiers/${dossierId}` &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    dossier
  ) {
    send(response, 200, envelope({ documentRules: [], ...dossier, evidences }));
    return;
  }
  if (
    request.method === "PATCH" &&
    path === `/api/v1/dossiers/${dossierId}` &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    request.headers["x-csrf-token"] === "e2e-csrf" &&
    dossier
  ) {
    const input = await readJson(request);
    dossier = {
      ...dossier,
      ...input,
      updatedAt: "2026-07-31T08:01:00Z",
    };
    send(response, 200, envelope(dossier));
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/dossiers/${dossierId}/evidences` &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    request.headers["x-csrf-token"] === "e2e-csrf"
  ) {
    const input = await readJson(request);
    const evidence = {
      id: evidenceId,
      dossierId,
      dossierVersionId: null,
      mediaAssetId: input.mediaAssetId,
      evidenceType: input.evidenceType,
      title: input.title,
      description: input.description ?? null,
      issuedAt: input.issuedAt ?? null,
      displayOrder: input.displayOrder ?? 0,
      isPublic: input.isPublic ?? false,
      mimeType: "image/png",
      bytes: 68,
      sha256: "a".repeat(64),
    };
    evidences = [evidence];
    send(response, 201, envelope(evidence));
    return;
  }
  if (
    request.method === "POST" &&
    (path === `/api/v1/dossiers/${dossierId}/submit` ||
      path === `/api/v1/dossiers/${dossierId}/resubmit`) &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    request.headers["x-csrf-token"] === "e2e-csrf" &&
    request.headers["idempotency-key"] &&
    dossier
  ) {
    const resubmitting = path.endsWith("/resubmit");
    if (
      resubmitting
        ? dossier.status !== "NEEDS_SUPPLEMENT" || !evidences.length
        : request.headers["x-fee-policy-version"] !== "1"
    ) {
      send(
        response,
        409,
        error(409, "DOSSIER_CONFLICT", "Submission is unavailable.").body,
      );
      return;
    }
    const version = {
      id: "0bb644bb-b373-42e4-ae68-d2b2af28678e",
      dossierId,
      versionNo: resubmitting ? dossier.currentVersionNo + 1 : 1,
      snapshotJson: { schemaVersion: 1 },
      canonicalHash: "b".repeat(64),
      submittedBy: user.id,
      submittedAt: resubmitting
        ? "2026-08-02T08:02:00Z"
        : "2026-07-31T08:02:00Z",
    };
    dossier = {
      ...dossier,
      status: "SUBMITTED",
      currentVersionNo: version.versionNo,
      submittedAt: version.submittedAt,
      canEdit: false,
    };
    evidences = evidences.map((item) => ({
      ...item,
      dossierVersionId: version.id,
    }));
    versions = [...versions, version];
    timeline = [
      ...timeline,
      {
        id: "8db15a26-acbf-41f6-adc7-2d9fdd305551",
        dossierId,
        fromStatus: resubmitting ? "NEEDS_SUPPLEMENT" : "DRAFT",
        toStatus: "SUBMITTED",
        actorUserId: user.id,
        reasonCode: resubmitting ? "APPLICANT_RESUBMIT" : "APPLICANT_SUBMIT",
        note: null,
        createdAt: version.submittedAt,
      },
    ];
    send(response, 200, envelope({ dossier, version }));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/dossiers/${dossierId}/versions` &&
    request.headers.cookie?.includes("cns_access=e2e-access")
  ) {
    send(response, 200, envelope(versions));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/dossiers/${dossierId}/timeline` &&
    request.headers.cookie?.includes("cns_access=e2e-access")
  ) {
    send(response, 200, envelope(timeline));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/memberships/me" &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope({
        tier: "MEMBER",
        memberNumber: "THV-E2E",
        status: "FREE",
        expiresAt: null,
        plans: [],
        purchases: [],
      }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/auth/activity" &&
    authenticated
  ) {
    send(response, 200, envelope({ status: "active" }));
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/auth/onboarding" &&
    csrfProtected &&
    sessionPersona === "onboarding"
  ) {
    const payload = await readJson(request);
    if (
      typeof payload.username !== "string" ||
      typeof payload.password !== "string" ||
      payload.password.length < 12
    ) {
      const failure = error(
        422,
        "ACCOUNT_SETUP_INVALID",
        "Setup is incomplete.",
      );
      send(response, failure.status, failure.body);
      return;
    }
    send(response, 200, envelope(completedOnboardingUser), {
      "Set-Cookie": "cns_e2e_persona=onboarding-complete; Path=/; SameSite=Lax",
    });
    return;
  }
  if (request.method === "GET" && path === "/api/v1/auth/me" && authenticated) {
    if (sessionPersona === "applicant-reviewer") {
      send(
        response,
        200,
        envelope({ ...applicantUser, roles: ["USER", "MODERATOR"] }),
      );
      return;
    }
    if (sessionPersona === "attendance-only") {
      send(
        response,
        200,
        envelope({
          ...user,
          isEmployee: true,
          permissions: ["hr.attendance.read"],
        }),
      );
      return;
    }
    send(
      response,
      200,
      envelope(
        superAdminAuthenticated
          ? superAdminUser
          : sessionPersona === "data-manager"
            ? dataManagerUser
            : sessionPersona === "reviewer"
              ? reviewerUser
              : sessionPersona === "test-applicant"
                ? testApplicantUser
                : sessionPersona === "onboarding"
                  ? onboardingUser
                  : sessionPersona === "onboarding-complete"
                    ? completedOnboardingUser
                    : sessionPersona === "applicant"
                      ? applicantUser
                      : sessionPersona === "public"
                        ? {
                            ...applicantUser,
                            accountType: "PUBLIC_USER",
                            roles: ["VIEWER"],
                          }
                        : user,
      ),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/historical-nominations/dashboard-summary" &&
    sessionPersona === "data-manager" &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope({
        totalRecords: 1,
        draftCount: 1,
        waitingReviewCount: 0,
        needsCorrectionCount: 0,
        verifiedCount: 0,
        publishedCount: 0,
        recentActivity: [
          {
            recordId: historicalNominationPreview.id,
            recordCode: historicalNominationPreview.code,
            title: historicalNominationPreview.title,
            action: "historical_nomination.created",
            occurredAt: historicalNominationPreview.updatedAt,
          },
        ],
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/historical-nominations" &&
    sessionPersona === "data-manager" &&
    authenticated
  ) {
    send(response, 200, envelope([historicalNominationPreview]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/historical-nominations/mine" &&
    authenticated
  ) {
    send(response, 200, paginatedEnvelope([], { page: 1, pageSize: 10 }));
    return;
  }
  const historicalRecordPath = `/api/v1/historical-nominations/${historicalNominationPreview.id}`;
  if (
    request.method === "GET" &&
    path === historicalRecordPath &&
    sessionPersona === "data-manager" &&
    authenticated
  ) {
    send(response, 200, envelope(historicalNominationPreview));
    return;
  }
  if (
    request.method === "GET" &&
    [
      `${historicalRecordPath}/people`,
      `${historicalRecordPath}/awards`,
      `${historicalRecordPath}/media`,
    ].includes(path) &&
    sessionPersona === "data-manager" &&
    authenticated
  ) {
    send(response, 200, envelope([]));
    return;
  }
  if (
    request.method === "GET" &&
    path === `${historicalRecordPath}/activity` &&
    sessionPersona === "data-manager" &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope([
        {
          id: "historical-activity-preview",
          actorUserId: dataManagerUser.id,
          action: "historical_nomination.created",
          changedFields: [],
          occurredAt: historicalNominationPreview.updatedAt,
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === `${historicalRecordPath}/public-content-draft` &&
    sessionPersona === "data-manager" &&
    authenticated
  ) {
    send(response, 200, envelope(null));
    return;
  }
  if (
    request.method === "GET" &&
    [
      "/api/v1/historical-nominations/media-library",
      "/api/v1/historical-nominations/awards-library",
    ].includes(path) &&
    sessionPersona === "data-manager" &&
    authenticated
  ) {
    send(response, 200, paginatedEnvelope([]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/hr/dashboard-summary" &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      envelope({
        activeEmployeeCount: 8,
        attendancePendingCount: 2,
        locationExceptionPendingCount: 1,
        leavePendingCount: 3,
        overtimePendingCount: 4,
        payrollDraftCount: 1,
        updatedAt: "2026-09-22T00:42:00Z",
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/me/hr/dashboard-summary" &&
    authenticated &&
    sessionPersona === "reviewer"
  ) {
    send(
      response,
      200,
      envelope({
        profileLinked: true,
        workDate: "2026-09-22",
        timezone: "Asia/Ho_Chi_Minh",
        attendanceStatus: "PRESENT",
        checkInAt: "2026-09-22T01:30:00Z",
        checkOutAt: null,
        leavePendingCount: 1,
        overtimePendingCount: 2,
        updatedAt: "2026-09-22T01:42:00Z",
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/notifications/unread-count" &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope({
        unreadCount: superAdminAuthenticated
          ? 3
          : sessionPersona === "reviewer"
            ? 1
            : 0,
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/notifications" &&
    authenticated
  ) {
    send(
      response,
      200,
      paginatedEnvelope(
        superAdminAuthenticated
          ? [
              {
                id: "f5b6c5a3-0c2f-44ba-14a9-b506076a7790",
                type: "HR_ATTENDANCE_LOCATION_REVIEW_REQUIRED",
                title: "Cần xác minh chấm công",
                body: "Một lượt chấm công cần được xác minh vị trí trước khi chốt trạng thái.",
                data: {
                  attendanceId: demoPendingAttendance.id,
                  actionPath: "/admin/attendance",
                },
                readAt: null,
                createdAt: "2026-09-22T00:42:00Z",
              },
              {
                id: "4be6e26c-691f-49c5-9ed5-9eb1e81c84bf",
                type: "HR_LEAVE_REQUEST_CREATED",
                title: "Đơn nghỉ phép mới",
                body: "Có một yêu cầu nghỉ phép mới cần được xem xét.",
                data: {
                  leaveRequestId: "e73f36f5-1c6b-478e-8f42-4a22ed733ef6",
                  actionPath: "/admin/leave",
                },
                readAt: null,
                createdAt: "2026-09-22T00:41:00Z",
              },
              {
                id: "756b923e-aee4-4d4b-b572-3f37e903d89d",
                type: "HR_OVERTIME_REQUEST_CREATED",
                title: "Yêu cầu tăng ca mới",
                body: "Có một yêu cầu tăng ca mới cần được xem xét.",
                data: {
                  overtimeRequestId: "53b6749b-cb8e-4794-92a1-b151d7ddc91a",
                  actionPath: "/admin/overtime",
                },
                readAt: null,
                createdAt: "2026-09-22T00:40:00Z",
              },
            ]
          : sessionPersona === "reviewer"
            ? [
                {
                  id: "b68fccaf-e6d7-4c5d-83f8-2ee396217d38",
                  type: "WORK_ALLOCATION_ASSIGNED",
                  title: "Phân công công việc mới",
                  body: "Bạn có công việc mới cần thực hiện.",
                  data: { actionPath: "/work-allocations" },
                  readAt: null,
                  createdAt: "2026-09-22T00:39:00Z",
                },
              ]
            : [],
      ),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/operations/metrics" &&
    superAdminAuthenticated
  ) {
    send(
      response,
      200,
      envelope({
        dossierFunnel: { UNDER_REVIEW: 4, PAYMENT_PENDING: 2 },
        overdueReviews: 1,
        reviewerWorkload: [],
        paymentFailures: 0,
        blockchainFailures: 1,
        publicCatalogCacheHitRatio: 1,
        publicCatalogCacheOperations: {},
        jobStatusCounts: { DEAD_LETTERED: 1 },
        oldestQueuedJobAgeSeconds: 0,
        jobRetryFailures: 1,
        deadLetteredJobsByTask: { "blockchain.broadcast": 1 },
      }),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/operations/jobs" &&
    superAdminAuthenticated
  ) {
    send(response, 200, paginatedEnvelope([durableJob]));
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/admin/operations/jobs/${durableJobId}/replays` &&
    superAdminAuthenticated &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    if (
      durableJob.status !== "DEAD_LETTERED" ||
      payload.expectedVersion !== durableJob.version ||
      typeof payload.reason !== "string" ||
      payload.reason.trim().length < 10
    ) {
      const failure = error(409, "JOB_VERSION_CONFLICT", "Job changed.");
      send(response, failure.status, failure.body);
      return;
    }
    durableJob = {
      ...durableJob,
      status: "QUEUED",
      replayCount: durableJob.replayCount + 1,
      version: durableJob.version + 1,
      scheduledAt: "2026-08-11T10:10:00Z",
      updatedAt: "2026-08-11T10:10:00Z",
    };
    send(response, 200, envelope(durableJob));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/cms/posts" &&
    authenticated
  ) {
    send(response, 200, paginatedEnvelope(cmsPosts));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/public-works" &&
    authenticated
  ) {
    send(response, 200, paginatedEnvelope([publicWork]));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/public-works/categories" &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope([
        {
          id: categoryId,
          parentId: null,
          code: "BRAND",
          name: "Thương hiệu",
          slug: "thuong-hieu",
          description: null,
          isActive: true,
          displayOrder: 0,
        },
      ]),
    );
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/admin/public-works/tags" &&
    authenticated
  ) {
    send(response, 200, envelope([]));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/admin/public-works/${publicWorkId}` &&
    authenticated
  ) {
    send(response, 200, envelope(publicWork));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/admin/public-works/${publicWorkId}/media` &&
    authenticated
  ) {
    send(response, 200, envelope([]));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/admin/public-works/${publicWorkId}/media-candidates` &&
    authenticated
  ) {
    send(response, 200, envelope([]));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/admin/public-works/${publicWorkId}/preview` &&
    authenticated
  ) {
    send(
      response,
      200,
      envelope({
        slug: publicWork.slug,
        title: publicWork.title,
        shortDescription: publicWork.shortDescription,
        fullDescription: publicWork.fullDescription,
        authorDisplayName: publicWork.authorDisplayName,
        categoryName: publicWork.categoryName,
        media: [],
        canPublish: true,
      }),
    );
    return;
  }
  if (
    request.method === "PATCH" &&
    path === `/api/v1/admin/public-works/${publicWorkId}` &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    publicWork = { ...publicWork, ...payload, version: publicWork.version + 1 };
    send(response, 200, envelope(publicWork));
    return;
  }
  if (
    request.method === "PUT" &&
    path === `/api/v1/admin/public-works/${publicWorkId}/tags` &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    publicWork = { ...publicWork, tagIds: payload.tagIds };
    response.writeHead(204, { "X-Request-Id": "e2e-request" });
    response.end();
    return;
  }
  if (
    request.method === "POST" &&
    path === `/api/v1/admin/public-works/${publicWorkId}/publish` &&
    csrfProtected
  ) {
    publicWork = {
      ...publicWork,
      publicationStatus: "PUBLISHED",
      publishedAt: "2026-07-31T10:05:00Z",
      version: publicWork.version + 1,
    };
    send(response, 200, envelope(publicWork));
    return;
  }
  if (request.method === "POST" && csrfProtected) {
    const restriction = {
      [`/api/v1/admin/public-works/${publicWorkId}/hide`]: "HIDDEN",
      [`/api/v1/admin/public-works/${publicWorkId}/suspend`]: "SUSPENDED",
      [`/api/v1/admin/public-works/${publicWorkId}/archive`]: "ARCHIVED",
    }[path];
    if (restriction) {
      publicWork = {
        ...publicWork,
        publicationStatus: restriction,
        version: publicWork.version + 1,
      };
      send(response, 200, envelope(publicWork));
      return;
    }
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/admin/cms/posts" &&
    csrfProtected
  ) {
    const payload = await readJson(request);
    const post = {
      id: "c255dbf5-bb3e-449d-8bf0-9572cc642cac",
      ...payload,
      categoryId: payload.categoryId ?? null,
      status: "DRAFT",
      version: 1,
      publishedAt: null,
      createdAt: "2026-07-31T10:00:00Z",
      updatedAt: "2026-07-31T10:00:00Z",
    };
    cmsPosts = [post];
    send(response, 201, envelope(post));
    return;
  }
  if (
    request.method === "POST" &&
    path ===
      "/api/v1/admin/cms/posts/c255dbf5-bb3e-449d-8bf0-9572cc642cac/publish" &&
    csrfProtected
  ) {
    cmsPosts = cmsPosts.map((post) => ({
      ...post,
      status: "PUBLISHED",
      version: 2,
      publishedAt: "2026-07-31T10:05:00Z",
    }));
    send(response, 200, envelope(cmsPosts[0]));
    return;
  }
  for (const resource of ["pages", "banners", "categories"]) {
    if (
      request.method === "GET" &&
      path === `/api/v1/admin/cms/${resource}` &&
      authenticated
    ) {
      send(response, 200, envelope([]));
      return;
    }
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/media/upload-signature" &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    request.headers["x-csrf-token"] === "e2e-csrf"
  ) {
    send(
      response,
      200,
      envelope({
        mediaId: avatarMediaId,
        publicId: `users/${user.id}/avatar`,
        uploadUrl: "/api/cloudinary/upload",
        cloudName: "cns-e2e",
        apiKey: "e2e-api-key",
        signature: "a".repeat(40),
        parameters: {
          folder: `users/${user.id}`,
          public_id: "avatar",
          timestamp: "1785402000",
        },
        expiresAt: 1785402300,
      }),
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/cloudinary/interrupt-upload"
  ) {
    // Drop the upstream socket inside the file part. Retain only the byte count.
    request.on("data", (chunk) => {
      interruptedUploadBytes += chunk.length;
      if (interruptedUploadBytes >= 16384) request.destroy();
    });
    request.once("end", () => response.destroy());
    return;
  }
  if (request.method === "GET" && path === "/api/e2e/interrupted-upload") {
    send(response, 200, JSON.stringify({ received: interruptedUploadBytes }));
    return;
  }
  if (request.method === "POST" && path === "/api/cloudinary/upload") {
    // A successful retry must finish streaming before the mock acknowledges it.
    let received = 0;
    try {
      for await (const chunk of request) received += chunk.length;
    } catch (error) {
      if (request.aborted) return;
      throw error;
    }
    send(
      response,
      200,
      JSON.stringify({
        public_id: `users/${user.id}/avatar`,
        signature: "b".repeat(40),
        version: 1,
      }),
      { "X-E2E-Upload-Bytes": String(received) },
    );
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/media/complete" &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    request.headers["x-csrf-token"] === "e2e-csrf"
  ) {
    send(
      response,
      200,
      envelope({
        id: avatarMediaId,
        status: "ACTIVE",
        mimeType: "image/png",
        bytes: 68,
        width: 1,
        height: 1,
        durationMs: null,
      }),
    );
    return;
  }
  if (
    request.method === "PATCH" &&
    path === "/api/v1/users/me" &&
    request.headers.cookie?.includes("cns_access=e2e-access") &&
    request.headers["x-csrf-token"] === "e2e-csrf"
  ) {
    send(response, 200, envelope({ ...profile, avatarMediaId }));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/users/me" &&
    request.headers.cookie?.includes("cns_access=e2e-access")
  ) {
    send(response, 200, envelope(profile));
    return;
  }
  if (
    request.method === "GET" &&
    path === "/api/v1/organizations" &&
    request.headers.cookie?.includes("cns_access=e2e-access")
  ) {
    send(response, 200, envelope([organization]));
    return;
  }
  const advertisingCollections = [
    "/api/v1/advertising/campaigns",
    "/api/v1/advertising/waitlist",
    "/api/v1/advertising/placements",
    "/api/v1/advertising/packages",
    "/api/v1/admin/advertising/campaigns",
    "/api/v1/admin/advertising/placements",
    "/api/v1/admin/advertising/inventory",
    "/api/v1/admin/advertising/reports",
  ];
  if (
    request.method === "GET" &&
    advertisingCollections.includes(path) &&
    authenticated
  ) {
    if (path.startsWith("/api/v1/admin/") && !superAdminAuthenticated) {
      send(response, 403, error(403, "FORBIDDEN", "Access denied").body);
      return;
    }
    send(response, 200, envelope([]));
    return;
  }
  if (
    request.method === "GET" &&
    path === `/api/v1/organizations/${organizationId}/members` &&
    request.headers.cookie?.includes("cns_access=e2e-access")
  ) {
    send(response, 200, envelope(members));
    return;
  }
  if (
    request.method === "POST" &&
    ["/api/v1/auth/login", "/api/v1/auth/username-login"].includes(path)
  ) {
    const credentials = await readJson(request);
    if (
      (credentials.email !== "owner@tinhhoaviet.org.vn" &&
        credentials.username !== "owner_thv") ||
      credentials.password !== "correct horse battery staple"
    ) {
      const failure = error(401, "INVALID_CREDENTIALS", "Sai thông tin.");
      send(response, failure.status, failure.body);
      return;
    }
    publicWork = { ...initialPublicWork };
    send(response, 200, envelope({ user }), {
      "Set-Cookie": [
        "cns_access=e2e-access; Path=/; HttpOnly; SameSite=Lax",
        "cns_refresh=e2e-refresh; Path=/; HttpOnly; SameSite=Lax",
        "cns_csrf=e2e-csrf; Path=/; SameSite=Lax",
      ],
    });
    return;
  }
  if (
    request.method === "POST" &&
    path === "/api/v1/auth/refresh" &&
    request.headers.cookie?.includes("cns_refresh=e2e-refresh") &&
    request.headers.cookie?.includes("cns_csrf=e2e-csrf") &&
    request.headers["x-csrf-token"] === "e2e-csrf"
  ) {
    const refreshedAccess =
      request.headers.cookie.includes("cns_access=e2e-super-admin-access") ||
      request.headers.cookie.includes("cns_e2e_persona=super-admin")
        ? "e2e-super-admin-access"
        : "e2e-access";
    send(response, 200, envelope({ status: "refreshed" }), {
      "Set-Cookie": [
        `cns_access=${refreshedAccess}; Path=/; HttpOnly; SameSite=Lax`,
        "cns_refresh=e2e-refresh; Path=/; HttpOnly; SameSite=Lax",
        "cns_csrf=e2e-csrf; Path=/; SameSite=Lax",
      ],
    });
    return;
  }

  if (request.method === "GET" && authenticated) {
    const demoBanks = [
      { bankBin: "970436", bankName: "Ngân hàng TMCP Ngoại thương Việt Nam" },
      { bankBin: "970422", bankName: "Ngân hàng TMCP Quân đội" },
      { bankBin: "970407", bankName: "Ngân hàng TMCP Kỹ thương Việt Nam" },
      {
        bankBin: "970418",
        bankName: "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam",
      },
      { bankBin: "970415", bankName: "Ngân hàng TMCP Công thương Việt Nam" },
      {
        bankBin: "970405",
        bankName: "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam",
      },
      { bankBin: "970416", bankName: "Ngân hàng TMCP Á Châu" },
      { bankBin: "970423", bankName: "Ngân hàng TMCP Tiên Phong" },
      { bankBin: "970432", bankName: "Ngân hàng TMCP Việt Nam Thịnh Vượng" },
      { bankBin: "970403", bankName: "Ngân hàng TMCP Sài Gòn Thương Tín" },
    ];
    const [demoBank] = demoBanks;
    const demoBankAccount = {
      id: "demo-bank-account-01",
      ...demoBank,
      accountNumberMasked: "•••• 6789",
      accountName: "NGUYEN VAN A",
      verificationStatus: "VERIFIED",
      isDefault: true,
      isActive: true,
    };
    const demoData = {
      "/api/v1/vouchers/mine": [],
      "/api/v1/dossiers/summary": {
        total: dossier ? 1 : 0,
        actionNeeded: Number(
          ["DRAFT", "NEEDS_SUPPLEMENT", "PAYMENT_PENDING"].includes(
            dossier?.status,
          ),
        ),
        inProgress: Number(
          [
            "SUBMITTED",
            "PRECHECK",
            "UNDER_REVIEW",
            "COUNCIL_REVIEW",
            "APPROVED",
            "PAID",
            "ANCHOR_PENDING",
            "ANCHORED",
          ].includes(dossier?.status),
        ),
        completed: Number(
          [
            "CERTIFICATE_ISSUED",
            "PUBLISHED",
            "REJECTED",
            "REVOKED",
            "CANCELLED",
          ].includes(dossier?.status),
        ),
        byStatus: dossier ? { [dossier.status]: 1 } : {},
      },
      "/api/v1/wallet": {
        balanceMinor: 1_250_000,
        currency: "VND",
        provider: "mock",
        transactions: [
          {
            id: "demo-wallet-transaction-01",
            walletDelta: 1_000_000,
            balanceAfter: 1_250_000,
            kind: "TOPUP",
            description: "Nạp ví minh họa",
            createdAt: "2026-11-27T08:15:00Z",
          },
          {
            id: "demo-wallet-transaction-02",
            walletDelta: -250_000,
            balanceAfter: 250_000,
            kind: "PAYMENT",
            description: "Thanh toán dịch vụ minh họa",
            createdAt: "2026-11-25T13:45:00Z",
          },
        ],
        topups: [
          {
            id: "demo-topup-01",
            orderCode: "NAP-DEMO-001",
            amountMinor: 1_000_000,
            status: "PAID",
            checkoutUrl: null,
            qrPayload: null,
            bankBin: null,
            bankAccountNumber: null,
            bankAccountName: null,
            transferDescription: null,
            createdAt: "2026-11-27T08:10:00Z",
            expiresAt: "2026-11-27T08:20:00Z",
            paidAt: "2026-11-27T08:15:00Z",
          },
        ],
      },
      "/api/v1/affiliate/me": {
        referralCode: "THV-DEMO-2026",
        referralUrl: "https://example.invalid/ref/THV-DEMO-2026",
        status: "ACTIVE",
        clickCount: 24,
        attributedUserCount: 6,
        createdAt: "2026-10-01T00:00:00Z",
        pendingCommissionMinor: 150_000,
        onHoldCommissionMinor: 50_000,
        availableBalanceMinor: 850_000,
        reservedBalanceMinor: 0,
        lifetimeEarnedMinor: 1_200_000,
        totalWithdrawnMinor: 300_000,
        totalReversedMinor: 0,
      },
      "/api/v1/wallet/banks": demoBanks,
      "/api/v1/wallet/bank-accounts": [demoBankAccount],
      "/api/v1/wallet/withdrawal-settings": {
        enabled: true,
        minimumAmountMinor: 50_000,
        maximumAmountMinor: 5_000_000,
        dailyLimitMinor: 10_000_000,
        dailyCountLimit: 3,
        feeMode: "FIXED",
        feeValue: 5_000,
        manualApprovalRequired: true,
        twoPersonThresholdMinor: 5_000_000,
        payoutLiveEnabled: false,
      },
      "/api/v1/wallet/withdrawals": [
        {
          id: "demo-withdrawal-01",
          providerReference: "RUT-DEMO-2026-001",
          bankNameSnapshot: demoBank.bankName,
          accountNumberMasked: "•••• 6789",
          amountMinor: 500_000,
          feeMinor: 5_000,
          netAmountMinor: 495_000,
          status: "PENDING_REVIEW",
          createdAt: "2026-11-28T09:30:00Z",
          approvedAt: null,
          rejectedAt: null,
          succeededAt: null,
          rejectionReason: null,
        },
      ],
    };
    if (Object.hasOwn(demoData, path)) {
      send(response, 200, envelope(demoData[path]));
      return;
    }
  }

  const failure = error(401, "UNAUTHENTICATED", "Authentication is required.");
  send(response, failure.status, failure.body);
});

server.listen(mockPort, "127.0.0.1");

function close() {
  server.close(() => process.exit(0));
  server.closeAllConnections?.();
  setTimeout(() => process.exit(0), 1_000).unref();
}

process.on("SIGINT", close);
process.on("SIGTERM", close);
