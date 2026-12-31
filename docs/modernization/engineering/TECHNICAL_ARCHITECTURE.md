# Kiến trúc và bằng chứng source

Snapshot working tree main tại dba9011ae2c26cb147f25e7df9208209336b85b8 + thay
đổi chưa commit, 12/12/2026. Production revision không xác minh. Xem
[trạng thái](../PROGRESS.md).

## Đường đi một yêu cầu

1. Nginx chuyển tới Next App Router hoặc FastAPI. frontend/src/app/layout.tsx
   đặt theme trước paint, các route group mang shell riêng. Server page không
   bảo đảm toàn cây là RSC. UI tương tác qua providers/app-providers.tsx,
   lib/api/client.ts và lib/auth/user-context.tsx. README frontend còn nhắc
   src/services trong khi client hiện nằm ở lib/api.
2. /works dùng lib/api/public-catalog-server.ts khởi tạo song song danh sách và
   featured ở trang đầu không filter. /works/[slug] có public-work-server.ts
   no-store. Không ghép dữ liệu người xem vào cache danh mục.
   [Chi tiết cache](CACHE_STRATEGY.md).
3. backend/app/main.py đăng ký router. HTTP validation → dependencies principal
   → module nghiệp vụ → repository qua AsyncSession. db/session.py bật
   pool_pre_ping, recycle 300 và expire_on_commit=False. Tách URL pool và direct
   Alembic. Đo checkout, số kết nối mỗi process và hàng chờ trước khi chỉnh
   pool.
4. modules/public/catalog_repository.py:609 dùng offset/limit và order động theo
   sort. Trang sâu cần so rows scanned, buffer và plan theo bộ lọc.
   community/repository.py:882–885 dùng selectinload ảnh và tag, không kết luận
   có N+1. So query count khi tăng page size, dùng EXPLAIN trên staging. Không
   sửa migration đã áp dụng.
5. workers/celery_app.py retry broker khi khởi động. advertising_tasks.py cấu
   hình retry OperationalError có jitter/backoff. Không suy rộng policy cho mọi
   task. Ghi job ID giả, created/start/end, retry count và side effect sau
   timeout. Đối chiếu scheduler, Redis và provider ngoài DB transaction.
6. contracts/src/CertificateRegistry.sol và THVProofRegistry.sol cùng tồn tại.
   Đối chiếu
   modules/blockchain/{proof_registry_service,human_signing_service,verification}.py
   với ABI, chain ID, release manifest. Không suy ra contract active từ tên.
   Tách bản quét lưu trữ, chứng nhận điện tử và digest. Không đẩy tài liệu hoặc
   PII lên chain.

## Nợ và đối chiếu lịch sử

- [Audit tháng 12](../../full-stack-audit-2026-12.md) từng thiếu cặp cold/warm.
  P01 bổ sung cho /, không so trực tiếp các lần khác mạng. Redis AOF vẫn có
  trong compose, eviction thực chưa biết. Thay đổi PNG nguồn trước đây không đo
  lượng tải.
- [Audit UI](../../ui-redesign-audit.md) từng ghi menu mobile ẩn. Mẫu / 390 nay
  có thanh dưới, chưa dùng để kết luận dashboard đã sửa.
  [Thiết kế THV](../../thv-design-system.md) yêu cầu đỏ vàng nhưng
  globals.css:2699–2734 vẫn có literal xanh. Cần xác định component còn dùng
  trước khi thay.
- [Bàn giao QA](../../handoffs/multi-role-qa.md) mô tả mock. Không thay thế kiểm
  thử cấp quyền thật. [Kế hoạch cũ](../../thv-ui-migration-plan.md) dùng để truy
  lịch sử, không tự chuyển trạng thái sang DONE.
- Mối ghép cần xem xét gồm CSS global với module, các tệp ảnh cùng nội dung và
  hai đường auth server/client. Phân biệt code trùng với trách nhiệm khác nhau
  trước hợp nhất. 10 test \*.test.mjs ở tests/ bổ sung cho thống kê Python và TS
  bên dưới.

## Phụ lục kiểm kê manifest

Frontend runtime `@hookform/resolvers@5.5.3`, `@tanstack/react-query@5.101.4`,
`@types/leaflet@^1.9.21`, `class-variance-authority@0.7.1`, `clsx@2.1.1`,
`firebase@^12.17.1`, `hls.js@^1.6.13`, `leaflet@^1.9.4`, `lucide-react@1.27.0`,
`next@16.4.5`, `pdfjs-dist@^6.4.299`, `react@19.2.8`, `react-dom@19.2.8`,
`react-hook-form@7.82.0`, `react-leaflet@^5.0.0`, `tailwind-merge@3.6.0`,
`tw-animate-css@1.4.0`, `viem@2.38.5`, `wagmi@2.15.0`, `zod@4.6.7`

Dev `@axe-core/playwright@^4.10.2`, `@playwright/test@1.62.0`,
`@tailwindcss/postcss@4.3.3`, `@testing-library/dom@10.4.1`,
`@testing-library/react@16.3.2`, `@testing-library/user-event@14.6.1`,
`@types/node@24.10.1`, `@types/react@19.2.17`, `@types/react-dom@19.2.3`,
`@vitejs/plugin-react@6.0.4`, `eslint@9.39.5`, `eslint-config-next@16.4.5`,
`jsdom@30.0.1`, `tailwindcss@4.3.3`, `typescript@5.9.3`, `vite@8.3.5`,
`vitest@4.1.12`

Backend `alembic==1.18.5`, `argon2-cffi==25.1.0`, `asyncpg==0.31.0`,
`celery[redis]==5.6.3`, `cryptography==50.0.0`, `email-validator==2.3.0`,
`fastapi==0.139.2`, `firebase-admin==7.5.0`, `httpx==0.28.1`, `openpyxl==3.1.5`,
`Pillow==13.0.0`, `pydantic==2.13.4`, `pydantic-settings==2.14.2`,
`PyJWT==2.14.0`, `qrcode[pil]==8.2`, `redis==8.0.1`, `reportlab==5.0.0`,
`SQLAlchemy==2.0.51`, `uvicorn[standard]==0.52.0`, `web3==7.16.0`,
`XlsxWriter==3.2.9`

Dev `aiosqlite==0.22.1`, `mypy==2.3.0`, `PyYAML==6.0.3`, `pytest==8.4.2`,
`ruff==0.16.0`, `types-PyYAML==6.0.12.20260518`, `types-qrcode==8.2.0.20260518`,
`types-reportlab==4.5.1.20260712`

## Mô hình và lịch sử DB

182 script Python trong backend/alembic/versions. Thống kê source, không phản
ánh schema VPS. Index() là khai báo tường minh, không gồm unique tự sinh hay SQL
thô. Bảng theo **tablename**.

| Module                 | .py | Index | Bảng                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------- | --- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| advertising            | 7   | 9     | advertising_placements, advertising_packages, advertising_campaigns, advertising_creatives, advertising_reservations, advertising_bookings, advertising_discount_policies, advertising_orders, advertising_audit_logs, advertising_delivery_stats, advertising_delivery_events, advertising_waitlist_entries                                                                                          |
| affiliate              | 5   | 7     | affiliate_profiles, affiliate_referral_code_aliases, affiliate_referral_clicks, affiliate_attributions, affiliate_commission_rule_sets, affiliate_commission_rates, affiliate_commissions                                                                                                                                                                                                             |
| audit                  | 6   | 4     | audit_logs                                                                                                                                                                                                                                                                                                                                                                                            |
| auth                   | 25  | 16    | users, roles, auth_identities, staff_invitations, privileged_actions, permissions, role_permissions, user_permissions, user_permission_revisions, user_roles, auth_sessions, verification_tokens                                                                                                                                                                                                      |
| billing                | 10  | 9     | price_catalog_versions, price_catalog_entries, fee_policies, fee_policy_events, fee_waivers, fee_obligations                                                                                                                                                                                                                                                                                          |
| blockchain             | 25  | 11    | certificates, certificate_content_drafts, document_blockchain_evidences, blockchain_transactions, blockchain_wallet_links, blockchain_wallet_challenges, blockchain_transaction_intents, certificate_versions                                                                                                                                                                                         |
| certificate_archives   | 5   | 3     | certificate_archives, certificate_archive_revisions, certificate_archive_pages                                                                                                                                                                                                                                                                                                                        |
| certificates           | 14  | 0     | —                                                                                                                                                                                                                                                                                                                                                                                                     |
| cms                    | 9   | 5     | cms_categories, cms_posts, cms_pages, cms_banners, cms_guide_articles, cms_guide_feedback, cms_versions                                                                                                                                                                                                                                                                                               |
| community              | 20  | 28    | community_profiles, community_usernames, community_categories, community_tags, community_posts, community_post_tags, community_post_media, community_moderation_logs, community_comments, community_member_restrictions, community_reports, community_settings, community_moderation_events, community_likes, community_bookmarks, community_follows, community_post_follows, community_comment_likes |
| council                | 9   | 3     | council_sessions, council_cases, council_session_members, council_case_conflicts, council_votes                                                                                                                                                                                                                                                                                                       |
| dossiers               | 18  | 8     | categories, dossier_types, dossier_type_versions, dossier_preparations, dossiers, dossier_versions, dossier_content_claims, document_hash_anchors, document_hash_claims, document_hash_adjudications, dossier_status_history, dossier_evidences                                                                                                                                                       |
| engagement             | 24  | 7     | public_work_engagement_daily, engagement_analytics_snapshots, engagement_velocity_snapshots, engagement_velocity_snapshot_items, public_work_favorites, public_work_share_events, public_share_links                                                                                                                                                                                                  |
| events                 | 3   | 4     | community_events, community_event_registrations, membership_event_entitlement_policies, membership_event_entitlement_usage                                                                                                                                                                                                                                                                            |
| historical_nominations | 7   | 12    | historical_nominations, historical_related_people, historical_nomination_party_roles, historical_awards, historical_public_content_drafts, historical_nomination_media, historical_nomination_versions, historical_nomination_content_versions, historical_import_batches, historical_import_rows                                                                                                     |
| hr                     | 11  | 17    | departments, employees, attendance_worksites, attendance_worksite_policies, attendance_assignments, attendance, attendance_location_evidence, attendance_location_exceptions, leave_requests, overtime_requests, payroll_periods, payroll_entries                                                                                                                                                     |
| media                  | 15  | 5     | media_cleanup_jobs, media_assets                                                                                                                                                                                                                                                                                                                                                                      |
| memberships            | 6   | 6     | membership_plans, user_memberships, membership_purchases, membership_diamond_applications, community_chat_messages, membership_chat_room_access, membership_benefit_requests                                                                                                                                                                                                                          |
| notifications          | 9   | 1     | notifications, notification_deliveries                                                                                                                                                                                                                                                                                                                                                                |
| operations             | 8   | 3     | job_executions, job_attempts                                                                                                                                                                                                                                                                                                                                                                          |
| organizations          | 8   | 1     | organizations, organization_members                                                                                                                                                                                                                                                                                                                                                                   |
| payments               | 11  | 4     | payment_orders, payment_events, payment_status_history                                                                                                                                                                                                                                                                                                                                                |
| projects               | 0   | 0     | —                                                                                                                                                                                                                                                                                                                                                                                                     |
| promotions             | 18  | 2     | voucher_reservations, voucher_adjustments, promotion_audience_previews, promotion_distribution_jobs, promotion_expiry_reminders, promotion_media_assets, voucher_campaigns, voucher_claims, voucher_presentation_states                                                                                                                                                                               |
| public                 | 37  | 7     | public_works, public_work_slug_history, public_tags, public_work_tags, public_work_media, content_reports                                                                                                                                                                                                                                                                                             |
| ranking                | 26  | 5     | ranking_snapshots, ranking_snapshot_items, trending_snapshots, trending_snapshot_items                                                                                                                                                                                                                                                                                                                |
| reviews                | 12  | 7     | review_assignments, review_assistance_requests, reviews, similarity_review_cases                                                                                                                                                                                                                                                                                                                      |
| search                 | 24  | 6     | search_events, search_trending_snapshots, search_suppressed_phrases, search_analytics_snapshots, search_history_preferences, search_history_entries                                                                                                                                                                                                                                                   |
| supplements            | 5   | 2     | supplement_requests, supplement_responses                                                                                                                                                                                                                                                                                                                                                             |
| tasks                  | 4   | 5     | tasks, task_checklist_items, task_comments, task_attachments, task_activities                                                                                                                                                                                                                                                                                                                         |
| users                  | 9   | 0     | user_profiles                                                                                                                                                                                                                                                                                                                                                                                         |
| voting                 | 18  | 9     | voting_campaigns, campaign_works, votes, vote_aggregates, vote_events, campaign_events                                                                                                                                                                                                                                                                                                                |
| wallet                 | 5   | 9     | wallets, wallet_topups, wallet_journals, wallet_topup_events, finance_accounts, finance_journals, finance_entries, finance_settings, supported_banks, financial_identity_verifications, wallet_bank_accounts, withdrawal_requests, withdrawal_approvals, withdrawal_events, payout_attempts                                                                                                           |
| work_allocations       | 4   | 6     | work_allocations, work_scopes, allocation_members, work_scope_review_assignments                                                                                                                                                                                                                                                                                                                      |

## Chuỗi migration

Dòng theo tên tệp. +/− đếm lệnh create_index/drop_index trực tiếp, không suy ra
index còn sống.

| Script                                            | Revision                                          | Cha                                               | +/− |
| ------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------- | --- |
| `0001_baseline`                                   | '0001_baseline'                                   | None                                              | 0/0 |
| `0002_auth_schema`                                | '0002_auth_schema'                                | '0001_baseline'                                   | 4/0 |
| `0003_registration_outbox`                        | '0003_registration_outbox'                        | '0002_auth_schema'                                | 1/0 |
| `0004_user_profiles`                              | '0004_user_profiles'                              | '0003_registration_outbox'                        | 0/0 |
| `0005_organizations`                              | '0005_organizations'                              | '0004_user_profiles'                              | 1/0 |
| `0006_media_assets`                               | '0006_media_assets'                               | '0005_organizations'                              | 2/0 |
| `0007_dossiers`                                   | '0007_dossiers'                                   | '0006_media_assets'                               | 3/0 |
| `0008_dossier_evidences`                          | '0008_dossier_evidences'                          | '0007_dossiers'                                   | 1/0 |
| `0009_reviews`                                    | '0009_reviews'                                    | '0008_dossier_evidences'                          | 2/0 |
| `0010_council`                                    | '0010_council'                                    | '0009_reviews'                                    | 3/0 |
| `0011_payments`                                   | '0011_payments'                                   | '0010_council'                                    | 2/2 |
| `0012_blockchain`                                 | '0012_blockchain'                                 | '0011_payments'                                   | 2/2 |
| `0013_cms_audit_notifications_accounts`           | '0013_operations'                                 | '0012_blockchain'                                 | 5/5 |
| `0014_public_catalog`                             | '0014_public_catalog'                             | '0013_operations'                                 | 3/3 |
| `0015_public_taxonomy`                            | '0015_public_taxonomy'                            | '0014_public_catalog'                             | 0/0 |
| `0016_public_media`                               | '0016_public_media'                               | '0015_public_taxonomy'                            | 2/2 |
| `0017_content_reports`                            | '0017_content_reports'                            | '0016_public_media'                               | 2/2 |
| `0018_search_foundation`                          | '0018_search_foundation'                          | '0017_content_reports'                            | 6/4 |
| `0019_oauth_identities`                           | '0019_oauth_identities'                           | '0018_search_foundation'                          | 2/3 |
| `0020_search_history`                             | '0020_search_history'                             | '0019_oauth_identities'                           | 2/2 |
| `0021_search_discovery`                           | '0021_search_discovery'                           | '0020_search_history'                             | 4/4 |
| `0022_voting_foundation`                          | '0022_voting_foundation'                          | '0021_search_discovery'                           | 8/8 |
| `0023_voting_permissions`                         | '0023_voting_permissions'                         | '0022_voting_foundation'                          | 0/0 |
| `0024_vote_aggregates`                            | '0024_vote_aggregates'                            | '0023_voting_permissions'                         | 1/1 |
| `0025_voting_vote_permissions`                    | '0025_voting_vote_permissions'                    | '0024_vote_aggregates'                            | 0/0 |
| `0026_ranking_snapshots`                          | '0026_ranking_snapshots'                          | '0025_voting_vote_permissions'                    | 2/2 |
| `0027_category_ranking`                           | '0027_category_ranking'                           | '0026_ranking_snapshots'                          | 1/1 |
| `0028_trending_snapshots`                         | '0028_trending_snapshots'                         | '0027_category_ranking'                           | 2/2 |
| `0029_ranking_publication`                        | '0029_ranking_publication'                        | '0028_trending_snapshots'                         | 1/1 |
| `0030_public_work_engagement_daily`               | '0030_engagement_daily'                           | '0029_ranking_publication'                        | 1/1 |
| `0031_public_work_favorites`                      | '0031_public_work_favorites'                      | '0030_engagement_daily'                           | 1/1 |
| `0032_public_share_links`                         | '0032_public_share_links'                         | '0031_public_work_favorites'                      | 1/1 |
| `0033_public_work_share_events`                   | '0033_public_work_share_events'                   | '0032_public_share_links'                         | 1/1 |
| `0034_engagement_analytics_snapshots`             | '0034_engagement_analytics'                       | '0033_public_work_share_events'                   | 1/1 |
| `0035_engagement_velocity_snapshots`              | '0035_engagement_velocity'                        | '0034_engagement_analytics'                       | 2/2 |
| `0036_dossier_content_claims`                     | '0036_dossier_content_claims'                     | '0035_engagement_velocity'                        | 1/1 |
| `0037_firebase_auth_provider`                     | '0037_firebase_auth_provider'                     | '0036_dossier_content_claims'                     | 0/0 |
| `0038_staff_invitations`                          | '0038_staff_invitations'                          | '0037_firebase_auth_provider'                     | 2/2 |
| `0039_staff_mfa_sessions`                         | '0039_staff_mfa_sessions'                         | '0038_staff_invitations'                          | 0/0 |
| `0040_payment_cancelled_status`                   | '0040_payment_cancelled_status'                   | '0039_staff_mfa_sessions'                         | 0/0 |
| `0041_blockchain_receipt_provenance`              | '0041_blockchain_receipt_proof'                   | '0040_payment_cancelled_status'                   | 0/0 |
| `0042_authorization_permissions`                  | '0042_authorization_permissions'                  | '0041_blockchain_receipt_proof'                   | 0/0 |
| `0043_staff_privileged_actions`                   | '0043_staff_privileged_actions'                   | '0042_authorization_permissions'                  | 2/2 |
| `0044_secure_media_inspection`                    | '0044_secure_media_inspection'                    | '0043_staff_privileged_actions'                   | 0/0 |
| `0045_trusted_media_provenance`                   | '0045_trusted_media_provenance'                   | '0044_secure_media_inspection'                    | 0/0 |
| `0046_similarity_review_cases`                    | '0046_similarity_review_cases'                    | '0045_trusted_media_provenance'                   | 2/2 |
| `0047_certificate_version_lifecycle`              | '0047_certificate_versioning'                     | '0046_similarity_review_cases'                    | 2/2 |
| `0048_audit_integrity`                            | '0048_audit_integrity'                            | '0047_certificate_versioning'                     | 2/2 |
| `0049_durable_jobs`                               | '0049_durable_jobs'                               | '0048_audit_integrity'                            | 3/3 |
| `0050_job_operations_permission`                  | '0050_job_operations_permission'                  | '0049_durable_jobs'                               | 0/0 |
| `0051_private_media_encryption`                   | '0051_private_media_encryption'                   | '0050_job_operations_permission'                  | 0/0 |
| `0052_document_hash_claims`                       | '0052_document_hash_claims'                       | '0051_private_media_encryption'                   | 3/3 |
| `0053_document_blockchain_evidence`               | '0053_document_chain_evidence'                    | '0052_document_hash_claims'                       | 2/2 |
| `0054_dynamic_dossier_types`                      | '0054_dynamic_dossier_types'                      | '0053_document_chain_evidence'                    | 1/1 |
| `0055_seed_default_dossier_types`                 | '0055_seed_default_dossier_types'                 | '0054_dynamic_dossier_types'                      | 0/0 |
| `0056_review_assessment_findings`                 | '0056_review_assessment_findings'                 | '0055_seed_default_dossier_types'                 | 0/0 |
| `0057_blockchain_human_signing`                   | '0057_blockchain_human_signing'                   | '0056_review_assessment_findings'                 | 5/5 |
| `0058_four_product_roles`                         | '0058_four_product_roles'                         | '0057_blockchain_human_signing'                   | 0/0 |
| `0059_document_rule_visibility`                   | '0059_document_rule_visibility'                   | '0058_four_product_roles'                         | 0/0 |
| `0060_certificate_version_qr`                     | '0060_certificate_version_qr'                     | '0059_document_rule_visibility'                   | 0/0 |
| `0061_restrict_moderator_permissions`             | '0061_moderator_permissions'                      | '0060_certificate_version_qr'                     | 0/0 |
| `0062_user_permissions`                           | '0062_user_permissions'                           | '0061_moderator_permissions'                      | 2/2 |
| `0063_admin_permission_catalog`                   | '0063_admin_permission_catalog'                   | '0062_user_permissions'                           | 0/0 |
| `0064_admin_user_indexes`                         | '0064_admin_user_indexes'                         | '0063_admin_permission_catalog'                   | 4/4 |
| `0065_payment_issue_permission`                   | '0065_payment_issue_permission'                   | '0064_admin_user_indexes'                         | 0/0 |
| `0066_type_specific_review_rubric`                | '0066_type_specific_review_rubric'                | '0065_payment_issue_permission'                   | 0/0 |
| `0067_billing_price_catalog`                      | '0067_billing_price_catalog'                      | '0066_type_specific_review_rubric'                | 2/2 |
| `0068_fee_obligations`                            | '0068_fee_obligations'                            | '0067_billing_price_catalog'                      | 1/1 |
| `0069_billing_checkout_link`                      | '0069_billing_checkout_link'                      | '0068_fee_obligations'                            | 0/0 |
| `0070_start_reviews_immediately`                  | '0070_start_reviews_immediately'                  | '0069_billing_checkout_link'                      | 0/0 |
| `0071_flexible_dossier_evidence`                  | '0071_flexible_dossier_evidence'                  | '0070_start_reviews_immediately'                  | 0/0 |
| `0072_review_evidence_assessments`                | '0072_review_evidence_assessments'                | '0071_flexible_dossier_evidence'                  | 0/0 |
| `0073_verdict_based_reviews`                      | '0073_verdict_based_reviews'                      | '0072_review_evidence_assessments'                | 0/0 |
| `0074_expand_video_evidence_limit`                | '0074_expand_video_evidence_limit'                | '0073_verdict_based_reviews'                      | 0/0 |
| `0075_public_video_presentation`                  | '0075_public_video_presentation'                  | '0074_expand_video_evidence_limit'                | 0/0 |
| `0076_large_video_evidence_limit`                 | '0076_large_video_evidence_limit'                 | '0075_public_video_presentation'                  | 0/0 |
| `0077_publication_presentation`                   | '0077_publication_presentation'                   | '0076_large_video_evidence_limit'                 | 0/0 |
| `0078_editorial_covers`                           | '0078_editorial_covers'                           | '0077_publication_presentation'                   | 0/0 |
| `0079_backfill_category_slugs`                    | '0079_backfill_category_slugs'                    | '0078_editorial_covers'                           | 0/0 |
| `0080_video_renditions`                           | '0080_video_renditions'                           | '0079_backfill_category_slugs'                    | 0/0 |
| `0081_pre_generate_video_posters`                 | '0081_pre_generate_video_posters'                 | '0080_video_renditions'                           | 0/0 |
| `0082_hr_foundation`                              | '0082_hr_foundation'                              | '0081_pre_generate_video_posters'                 | 3/3 |
| `0083_attendance_foundation`                      | '0083_attendance_foundation'                      | '0082_hr_foundation'                              | 2/2 |
| `0084_leave_foundation`                           | '0084_leave_foundation'                           | '0083_attendance_foundation'                      | 2/2 |
| `0085_overtime_foundation`                        | '0085_overtime_foundation'                        | '0084_leave_foundation'                           | 2/2 |
| `0086_task_foundation`                            | '0086_task_foundation'                            | '0085_overtime_foundation'                        | 5/5 |
| `0087_review_assistance`                          | '0087_review_assistance'                          | '0086_task_foundation'                            | 2/2 |
| `0088_global_attendance_foundation`               | '0088_global_attendance'                          | '0087_review_assistance'                          | 3/3 |
| `0089_global_attendance_admin`                    | '0089_global_attendance_admin'                    | '0088_global_attendance'                          | 0/0 |
| `0090_global_attendance_decisions`                | '0090_global_attendance_decisions'                | '0089_global_attendance_admin'                    | 2/2 |
| `0091_attendance_location_retention`              | '0091_location_retention'                         | '0090_global_attendance_decisions'                | 1/1 |
| `0092_work_allocation_foundation`                 | '0092_work_allocation_foundation'                 | '0091_location_retention'                         | 4/4 |
| `0093_work_allocation_review_bridge`              | '0093_allocation_review'                          | '0092_work_allocation_foundation'                 | 2/2 |
| `0094_payroll_foundation`                         | '0094_payroll_foundation'                         | '0093_allocation_review'                          | 2/2 |
| `0095_attendance_work_schedule`                   | '0095_attendance_work_schedule'                   | '0094_payroll_foundation'                         | 0/0 |
| `0096_attendance_worked_duration`                 | '0096_attendance_worked_duration'                 | '0095_attendance_work_schedule'                   | 0/0 |
| `0097_seed_public_work_categories`                | '0097_seed_public_work_categories'                | '0096_attendance_worked_duration'                 | 0/0 |
| `0098_certificate_content_drafts`                 | '0098_certificate_content_drafts'                 | '0097_seed_public_work_categories'                | 0/0 |
| `0099_work_allocation_completion`                 | '0099_work_allocation_completion'                 | '0098_certificate_content_drafts'                 | 0/0 |
| `0100_video_poster_cache`                         | '0100_video_poster_cache'                         | '0099_work_allocation_completion'                 | 0/0 |
| `0101_community_foundation`                       | '0101_community_foundation'                       | '0100_video_poster_cache'                         | 5/5 |
| `0102_community_engagement`                       | '0102_community_engagement'                       | '0101_community_foundation'                       | 6/6 |
| `0103_community_reports_admin`                    | '0103_community_reports_admin'                    | '0102_community_engagement'                       | 5/5 |
| `0104_community_related_work`                     | '0104_community_related_work'                     | '0103_community_reports_admin'                    | 0/0 |
| `0105_community_post_media`                       | '0105_community_post_media'                       | '0104_community_related_work'                     | 1/1 |
| `0106_community_post_tags_feed_owner_reads`       | '0106_community_post_tags'                        | '0105_community_post_media'                       | 1/1 |
| `0107_community_write_limits`                     | '0107_community_write_limits'                     | '0106_community_post_tags'                        | 0/0 |
| `0108_community_interactions_profiles_views`      | '0108_community_interactions'                     | '0107_community_write_limits'                     | 2/2 |
| `0109_community_admin_workspaces`                 | '0109_community_admin_workspaces'                 | '0108_community_interactions'                     | 2/2 |
| `0110_community_profile_avatar_media`             | '0110_community_avatar_media'                     | '0109_community_admin_workspaces'                 | 2/1 |
| `0111_public_profile_identity`                    | '0111_public_profile_identity'                    | '0110_community_avatar_media'                     | 0/0 |
| `0112_cms_guide_articles`                         | '0112_cms_guide_articles'                         | '0111_public_profile_identity'                    | 3/3 |
| `0113_help_center_role_audit`                     | '0113_help_center_role_audit'                     | '0112_cms_guide_articles'                         | 0/0 |
| `0114_guide_docs_search_and_faq`                  | '0114_guide_docs_search_and_faq'                  | '0113_help_center_role_audit'                     | 0/0 |
| `0115_public_guide_plain_language`                | '0115_public_guide_plain_language'                | '0114_guide_docs_search_and_faq'                  | 0/0 |
| `0116_role_workflow_guides`                       | '0116_role_workflow_guides'                       | '0115_public_guide_plain_language'                | 0/0 |
| `0117_guide_role_plain_language`                  | '0117_guide_role_plain_language'                  | '0116_role_workflow_guides'                       | 0/0 |
| `0118_personal_account_guide`                     | '0118_personal_account_guide'                     | '0117_guide_role_plain_language'                  | 0/0 |
| `0119_detailed_business_workflow_guides`          | '0119_business_guides'                            | '0118_personal_account_guide'                     | 0/0 |
| `0120_correct_admin_user_guide`                   | '0120_correct_admin_user_guide'                   | '0119_business_guides'                            | 0/0 |
| `0121_guide_plain_terms`                          | '0121_guide_plain_terms'                          | '0120_correct_admin_user_guide'                   | 0/0 |
| `0122_plain_role_guides_and_author`               | '0122_plain_guides_author'                        | '0121_guide_plain_terms'                          | 0/0 |
| `0123_rename_fee_guides`                          | '0123_rename_fee_guides'                          | '0122_plain_guides_author'                        | 0/0 |
| `0124_department_lead`                            | '0124_department_lead'                            | '0123_rename_fee_guides'                          | 0/0 |
| `0125_neutral_payment_guides`                     | '0125_neutral_payment_guides'                     | '0124_department_lead'                            | 0/0 |
| `0126_payment_initiator_status_history`           | '0126_payment_initiator_status_history'           | '0125_neutral_payment_guides'                     | 1/1 |
| `0127_internal_wallet`                            | '0127_internal_wallet'                            | '0126_payment_initiator_status_history'           | 2/0 |
| `0128_community_membership`                       | '0128_community_membership'                       | '0127_internal_wallet'                            | 3/0 |
| `0129_membership_tiers_and_diamond_applications`  | '0129_membership_tiers_and_diamond_applications'  | '0128_community_membership'                       | 3/3 |
| `0130_community_events`                           | '0130_community_events'                           | '0129_membership_tiers_and_diamond_applications'  | 4/4 |
| `0131_membership_plan_benefits`                   | '0131_membership_plan_benefits'                   | '0130_community_events'                           | 0/0 |
| `0132_membership_catalog_content`                 | '0132_membership_catalog_content'                 | '0131_membership_plan_benefits'                   | 0/0 |
| `0133_membership_benefit_requests`                | '0133_membership_benefit_requests'                | '0132_membership_catalog_content'                 | 2/2 |
| `0134_membership_professional_profiles`           | '0134_membership_professional_profiles'           | '0133_membership_benefit_requests'                | 0/0 |
| `0135_membership_event_priority_windows`          | '0135_membership_event_priority_windows'          | '0134_membership_professional_profiles'           | 0/0 |
| `0136_advertising_inventory`                      | '0136_advertising_inventory'                      | '0135_membership_event_priority_windows'          | 6/6 |
| `0137_advertising_checkout`                       | '0137_advertising_checkout'                       | '0136_advertising_inventory'                      | 1/1 |
| `0138_advertising_delivery`                       | '0138_advertising_delivery'                       | '0137_advertising_checkout'                       | 4/4 |
| `0139_expand_artwork_type_options`                | '0139_expand_artwork_type_options'                | '0138_advertising_delivery'                       | 0/0 |
| `0140_membership_chat_room_access`                | '0140_membership_chat_room_access'                | '0139_expand_artwork_type_options'                | 1/1 |
| `0141_membership_chat_history`                    | '0141_membership_chat_history'                    | '0140_membership_chat_room_access'                | 2/2 |
| `0142_auth_session_idle_timeout`                  | '0142_auth_session_idle_timeout'                  | '0141_membership_chat_history'                    | 0/0 |
| `0143_submission_fee_policy`                      | '0143_submission_fee_policy'                      | '0142_auth_session_idle_timeout'                  | 0/0 |
| `0144_dossier_preparations`                       | '0144_dossier_preparations'                       | '0143_submission_fee_policy'                      | 0/0 |
| `0145_login_vouchers`                             | '0145_login_vouchers'                             | '0144_dossier_preparations'                       | 1/1 |
| `0146_promotion_management`                       | '0146_promotion_management'                       | '0145_login_vouchers'                             | 0/0 |
| `0147_promotion_checkout`                         | '0147_promotion_checkout'                         | '0146_promotion_management'                       | 3/0 |
| `0148_promotion_distribution_media`               | '0148_promotion_distribution_media'               | '0147_promotion_checkout'                         | 3/0 |
| `0149_review_evidence_policy`                     | '0149_review_evidence_policy'                     | '0148_promotion_distribution_media'               | 0/0 |
| `0150_dossier_applicant_claims`                   | '0150_dossier_applicant_claims'                   | '0149_review_evidence_policy'                     | 0/0 |
| `0151_type_narrative_schemas`                     | '0151_type_narrative_schemas'                     | '0150_dossier_applicant_claims'                   | 0/0 |
| `0152_structured_supplements`                     | '0152_structured_supplements'                     | '0151_type_narrative_schemas'                     | 2/0 |
| `0153_finance_ledger`                             | '0153_finance_ledger'                             | '0152_structured_supplements'                     | 3/3 |
| `0154_wallet_withdrawals`                         | '0154_wallet_withdrawals'                         | '0153_finance_ledger'                             | 6/0 |
| `0155_finance_permissions`                        | '0155_finance_permissions'                        | '0154_wallet_withdrawals'                         | 0/0 |
| `0156_affiliate_foundation`                       | '0156_affiliate_foundation'                       | '0155_finance_permissions'                        | 6/6 |
| `0157_wallet_topup_terms`                         | '0157_wallet_topup_terms'                         | '0156_affiliate_foundation'                       | 0/0 |
| `0158_community_post_follows`                     | '0158_community_post_follows'                     | '0157_wallet_topup_terms'                         | 2/2 |
| `0159_media_upload_sessions`                      | '0159_media_upload_sessions'                      | '0158_community_post_follows'                     | 1/1 |
| `0160_dynamic_dossier_fees`                       | '0160_dynamic_dossier_fees'                       | '0159_media_upload_sessions'                      | 5/5 |
| `0161_global_dossier_submission_fee`              | '0161_global_dossier_submission_fee'              | '0160_dynamic_dossier_fees'                       | 1/1 |
| `0162_pending_submission_snapshots`               | '0162_pending_submission_snapshots'               | '0161_global_dossier_submission_fee'              | 0/0 |
| `0163_test_account_isolation`                     | '0163_test_account_isolation'                     | '0162_pending_submission_snapshots'               | 0/0 |
| `0164_affiliate_short_codes_and_two_levels`       | '0164_affiliate_short_codes_and_two_levels'       | '0163_test_account_isolation'                     | 1/1 |
| `0165_submission_fee_test_exemption`              | '0165_submission_fee_test_exemption'              | '0164_affiliate_short_codes_and_two_levels'       | 0/0 |
| `0166_data_manager_role`                          | '0166_data_manager_role'                          | '0165_submission_fee_test_exemption'              | 0/0 |
| `0167_historical_nominations`                     | '0167_historical_nominations'                     | '0166_data_manager_role'                          | 9/1 |
| `0168_historical_public_content_drafts`           | '0168_historical_public_content_drafts'           | '0167_historical_nominations'                     | 0/0 |
| `0169_historical_record_workspace`                | '0169_historical_record_workspace'                | '0168_historical_public_content_drafts'           | 1/1 |
| `0170_data_manager_self_publish`                  | '0170_data_manager_self_publish'                  | '0169_historical_record_workspace'                | 0/0 |
| `0171_data_manager_content_capabilities`          | '0171_data_manager_content_capabilities'          | '0170_data_manager_self_publish'                  | 0/0 |
| `0172_certificate_archives`                       | '0172_certificate_archives'                       | '0171_data_manager_content_capabilities'          | 3/3 |
| `0173_data_manager_legacy_records`                | '0173_data_manager_legacy_records'                | '0172_certificate_archives'                       | 0/0 |
| `0174_historical_dossier_types`                   | '0174_historical_dossier_types'                   | '0173_data_manager_legacy_records'                | 0/0 |
| `0175_data_manager_no_record_review`              | '0175_data_manager_no_record_review'              | '0174_historical_dossier_types'                   | 0/0 |
| `0176_data_manager_record_codes_and_draft_delete` | '0176_data_manager_record_codes_and_draft_delete' | '0175_data_manager_no_record_review'              | 2/2 |
| `0177_media_cleanup_jobs`                         | '0177_media_cleanup_jobs'                         | '0176_data_manager_record_codes_and_draft_delete' | 1/0 |
| `0178_community_usernames`                        | '0178_community_usernames'                        | '0177_media_cleanup_jobs'                         | 1/0 |
| `0179_community_portfolio`                        | '0179_community_portfolio'                        | '0178_community_usernames'                        | 0/0 |
| `0180_featured_certificates`                      | '0180_featured_certificates'                      | '0179_community_portfolio'                        | 0/0 |
| `0181_community_profile_cover`                    | '0181_community_profile_cover'                    | '0180_featured_certificates'                      | 0/0 |
| `0182_restore_sqlite_username_index`              | '0182_sqlite_username_index'                      | '0181_community_profile_cover'                    | 1/1 |

## API v1, jobs và tests

Đếm decorator HTTP tĩnh theo file backend/app/api/v1. Chưa resolve prefix hoặc
include động. Đối chiếu OpenAPI qua CI trước khi đổi hợp đồng.

| Router                            | Số  | Method                                    |
| --------------------------------- | --- | ----------------------------------------- |
| `admin_notifications.py`          | 2   | post 2                                    |
| `admin_promotions.py`             | 16  | get 9, post 6, patch 1                    |
| `admin_users.py`                  | 4   | get 2, patch 2                            |
| `advertising.py`                  | 31  | get 13, post 13, patch 4, delete 1        |
| `affiliate.py`                    | 18  | get 9, post 9                             |
| `audit.py`                        | 3   | get 2, post 1                             |
| `auth.py`                         | 20  | post 17, get 2, delete 1                  |
| `billing.py`                      | 10  | get 2, post 7, put 1                      |
| `blockchain.py`                   | 4   | get 2, post 2                             |
| `blockchain_signing.py`           | 9   | post 4, get 4, delete 1                   |
| `certificate_archives.py`         | 8   | get 2, post 5, put 1                      |
| `certificate_revocations.py`      | 8   | get 3, put 1, post 3, patch 1             |
| `certificate_version_requests.py` | 2   | get 1, patch 1                            |
| `certificates.py`                 | 8   | get 7, post 1                             |
| `checkout_vouchers.py`            | 2   | post 2                                    |
| `cms.py`                          | 33  | get 12, post 9, put 5, patch 2, delete 5  |
| `community.py`                    | 13  | get 9, post 2, patch 1, delete 1          |
| `community_admin.py`              | 23  | post 14, get 6, delete 2, patch 1         |
| `community_engagement.py`         | 33  | get 16, post 2, patch 2, delete 6, put 7  |
| `content_reports.py`              | 3   | get 1, patch 1, post 1                    |
| `council.py`                      | 11  | post 8, get 3                             |
| `dossiers.py`                     | 23  | get 9, put 2, post 8, patch 2, delete 2   |
| `engagement.py`                   | 5   | put 1, delete 2, get 2                    |
| `events.py`                       | 9   | get 3, post 4, delete 1, patch 1          |
| `health.py`                       | 2   | get 2                                     |
| `historical_nominations.py`       | 37  | get 15, post 16, delete 2, put 2, patch 2 |
| `hr.py`                           | 57  | post 20, get 29, patch 8                  |
| `media.py`                        | 7   | post 3, get 3, delete 1                   |
| `memberships.py`                  | 24  | get 11, delete 3, patch 1, post 9         |
| `nomination_archive.py`           | 3   | get 3                                     |
| `notifications.py`                | 4   | get 2, patch 2                            |
| `operations.py`                   | 5   | get 3, post 2                             |
| `organizations.py`                | 8   | post 2, get 3, patch 1, delete 2          |
| `payments.py`                     | 18  | get 10, post 8                            |
| `promotion_distribution.py`       | 7   | post 3, get 4                             |
| `promotion_media.py`              | 4   | get 2, post 1, delete 1                   |
| `proof_registry.py`               | 6   | get 4, post 2                             |
| `public.py`                       | 22  | get 18, post 4                            |
| `public_works_admin.py`           | 26  | post 10, get 7, patch 5, put 2, delete 2  |
| `reviews.py`                      | 19  | get 7, post 11, put 1                     |
| `search.py`                       | 3   | get 3                                     |
| `search_discovery.py`             | 6   | get 4, post 1, put 1                      |
| `search_history.py`               | 4   | get 1, put 1, post 1, delete 1            |
| `share_redirect.py`               | 1   | get 1                                     |
| `staff_accounts.py`               | 7   | get 3, patch 1, put 1, post 2             |
| `staff_invitations.py`            | 6   | post 5, get 1                             |
| `supplements.py`                  | 4   | get 1, post 2, put 1                      |
| `tasks.py`                        | 14  | get 7, patch 3, post 4                    |
| `users.py`                        | 2   | get 1, patch 1                            |
| `vouchers.py`                     | 6   | get 3, post 3                             |
| `wallet.py`                       | 7   | get 2, post 5                             |
| `wallet_withdrawals.py`           | 21  | get 9, post 9, patch 2, delete 1          |
| `work_allocations.py`             | 10  | get 4, post 6                             |

Workers `__init__`, `advertising_tasks`, `affiliate_tasks`,
`attendance_location_tasks`, `blockchain_tasks`, `celery_app`,
`certificate_tasks`, `community_retention_tasks`, `dispatcher`, `durable`,
`engagement_tasks`, `engagement_velocity_tasks`, `job_intents`,
`media_cleanup_tasks`, `media_inspection_tasks`, `notification_tasks`,
`payment_tasks`, `payout_tasks`, `promotion_tasks`, `proof_registry_tasks`,
`public_media_tasks`, `public_work_tasks`, `ranking_tasks`,
`search_discovery_tasks`, `search_history_tasks`, `similarity_tasks`,
`trending_tasks`, `voting_aggregate_tasks`, `voting_lifecycle_tasks`

- backend/app/tests `test*.py` → 389 file
- frontend/src `*.test.*` → 266 file
- frontend/e2e `*.spec.ts` → 64 file
- contracts/test `*.sol` → 5 file
- tests `*.test.mjs` → 10 file

## Dấu hiệu nợ giao diện

| CSS từ frontend/src                            | Byte nguồn | !important | gradient | shadow | blur | safe area | reduced motion |
| ---------------------------------------------- | ---------- | ---------- | -------- | ------ | ---- | --------- | -------------- |
| `app/globals.css`                              | 309611     | 243        | 72       | 100    | 22   | 23        | 14             |
| `components/layout/navigation.css`             | 8568       | 0          | 0        | 3      | 0    | 9         | 2              |
| `components/membership/community-chat.css`     | 6548       | 0          | 0        | 0      | 0    | 2         | 0              |
| `components/membership/member-card.module.css` | 820        | 0          | 1        | 1      | 0    | 0         | 0              |
| `components/promotions/promotions.module.css`  | 6467       | 1          | 0        | 0      | 0    | 0         | 1              |
| `components/public/home-editorial.css`         | 27099      | 9          | 0        | 3      | 0    | 4         | 1              |
