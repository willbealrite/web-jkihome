<!-- markdownlint-disable MD013 -->

# JKI Home Church Backend API Documentation

> Source-reviewed documentation for `willbealrite/web-jkihome`, branch `main`. Contracts below are derived from source inspection, not live API tests. Verify behavior in the deployed environment.

## API conventions

- API prefix: `/api/v1`; health endpoint is `/api/health`.
- Admin APIs generally require `Authorization: Bearer <accessToken>`.
- Authentication uses short-lived access tokens and an HttpOnly refresh cookie.
- JSON and URL-encoded body limits: 1 MB.
- CORS uses configured `CLIENT_ORIGIN` with credentials enabled.
- Public APIs generally expose published/active content; admin APIs expose management data.
- Response envelopes differ by module. Gallery uses `success/data`; other modules often use `status/message/data`.

## Health

### GET `/api/health`

Returns status, message and timestamp.

## Admin authentication

Base: `/api/v1/admin/auth`

- POST `/login`: body email/password; returns admin, accessToken, tokenType Bearer, expiresIn (900 sec); refresh cookie is set separately. Invalid credentials: 401.
- POST `/refresh`: refresh-cookie rotation, session extension, reuse detection/revocation; invalid/missing token: 401.
- GET `/me`: Bearer token; returns admin id/name/email.
- POST `/logout`: revokes current session/tokens and clears cookie.
- GET `/sessions`: up to 50 recent sessions, with active/current and session metadata.
- DELETE `/sessions/:id`: revoke session; current session rejected (400), already revoked (409), missing (404).
- POST `/change-password`: currentPassword/newPassword/confirmPassword; minimum 12 characters, up to 72 UTF-8 bytes; must differ and confirmation match. Revokes sessions/tokens and clears cookie.

Auth/security source details: HS256 JWT, access TTL 15m, refresh TTL 7d, issuer `jki-home-api`, audience `jki-home-admin`; refresh token SHA-256 stored; bcrypt cost 12. Cookie `__Secure-jki_refresh`, HttpOnly, Secure, SameSite Strict, path `/api/v1/admin/auth`. Reviewed rate limits: login 5 failures/15m, refresh 30/15m, password change 5/15m. CSRF/origin guard compares origin to configured client origin for applicable mutation requests and login.

## Themes

### Theme public endpoints

- GET `/api/v1/themes/current`: current annual/monthly theme for Asia/Jakarta context. Annual theme must be published for current year; monthly theme must be published for current month/year and linked to published annual theme. Missing themes may be null.

### Theme admin endpoints

- GET `/api/v1/admin/themes/annual`
- GET `/api/v1/admin/themes/annual/:id`
- POST `/api/v1/admin/themes/annual`
- PATCH `/api/v1/admin/themes/annual/:id`
- GET `/api/v1/admin/themes/monthly`
- GET `/api/v1/admin/themes/monthly/:id`
- POST `/api/v1/admin/themes/monthly`
- PATCH `/api/v1/admin/themes/monthly/:id`

Fields include title (required, max 200), optional description, bible_verse (max 255); monthly includes annual_theme_id and month (1–12). Statuses: DRAFT, SCHEDULED, PUBLISHED, ARCHIVED. SCHEDULED requires scheduled_at. Archived entries cannot be updated. Publishing lifecycle maintains published_at. Mutations are activity-logged.

## Devotionals

### Devotional public endpoints

- GET `/api/v1/devotionals/today`
- GET `/api/v1/devotionals`
- GET `/api/v1/devotionals/:slug`

Today may return null if none published for the Asia/Jakarta date. List paging defaults page 1/limit 10, max limit 50, optional from/to. Published entries only. Detail is published-only.

### Devotional admin endpoints

- GET `/api/v1/admin/devotionals`
- GET `/api/v1/admin/devotionals/:id`
- POST `/api/v1/admin/devotionals`
- PATCH `/api/v1/admin/devotionals/:id`

List filters include page/limit, status, from/to, monthly_theme_id and search. Statuses: DRAFT, SCHEDULED, PUBLISHED, ARCHIVED. Create supports optional monthly_theme_id, title (required max 200), date, bible_verse (required max 255), content, reflection and prayer. Slug generated uniquely. Updates are partial; archived cannot be updated; published-to-draft/scheduled transition is rejected. Duplicate date: 409. State/theme errors handled by service.

## Speaker flyers

- GET `/api/v1/speaker-flyers`
- GET `/api/v1/speaker-flyers/admin`
- POST `/api/v1/speaker-flyers/admin`
- PATCH `/api/v1/speaker-flyers/admin/:id`
- DELETE `/api/v1/speaker-flyers/admin/:id`

Pagination defaults page 1/limit 20, limit 1–100. Public view shows active flyer and active IMAGE media. Create requires media_id UUID for active IMAGE. Update is_active. Delete removes flyer record only, not media.

## Service schedules

- GET `/api/v1/service-schedules`
- GET `/api/v1/admin/service-schedules`
- POST `/api/v1/admin/service-schedules`
- PATCH `/api/v1/admin/service-schedules/reorder`
- PATCH `/api/v1/admin/service-schedules/:id`
- DELETE `/api/v1/admin/service-schedules/:id`

Public returns active items ordered by display_order/id; admin returns all. Create requires title (max 200) and schedule_info. Update supports title/schedule_info/is_active. Reorder requires nonempty items array of UUID id and nonnegative integer display_order; IDs must be unique. Delete is permanent. Mutations use locking and activity logs.

## Sermons

- GET `/api/v1/sermons`
- GET `/api/v1/admin/sermons`
- POST `/api/v1/admin/sermons`
- DELETE `/api/v1/admin/sermons/:id`

Public list is published-only with published_at, ordered preached_at descending. Create requires title (max 200), supported youtube_url and preached_at date. Video ID extracted, slug unique and published immediately. Delete removes speaker relationships and sermon transactionally.

## Gallery

### Public

- GET `/api/v1/gallery`
- GET `/api/v1/gallery/:slug`

Published albums only. List includes category, cover, photo count and album metadata. Detail includes active IMAGE photos ordered by sort order.

### Admin

- GET `/api/v1/admin/gallery/categories`
- GET `/api/v1/admin/gallery/albums`
- GET `/api/v1/admin/gallery/albums/:id`
- POST `/api/v1/admin/gallery/albums`
- PUT `/api/v1/admin/gallery/albums/:id`
- DELETE `/api/v1/admin/gallery/albums/:id`
- POST `/api/v1/admin/gallery/albums/:id/media`
- DELETE `/api/v1/admin/gallery/albums/:id/media`
- PUT `/api/v1/admin/gallery/albums/:id/media/order`
- PUT `/api/v1/admin/gallery/albums/:id/cover`
- PUT `/api/v1/admin/gallery/media/:id`

Album creation fields: title (required max 200), category_id UUID, optional description (max 5000/null), event_date, status (DRAFT/SCHEDULED/PUBLISHED/ARCHIVED), scheduled_at. Updates are partial; title change regenerates slug. Published status maintains published_at. Delete removes album and associations, not assets. Add media uses media_ids UUID array; media must be active IMAGE, duplicates rejected. Remove uses photo_ids. Order and cover IDs must belong to the album. Photo metadata update supports caption, nullable alt_text (max 255), sort_order. Gallery response envelope is `success/data`.

## Announcements

- GET `/api/v1/announcements`
- GET `/api/v1/announcements/:slug`
- GET `/api/v1/admin/announcements/categories`
- GET `/api/v1/admin/announcements`
- GET `/api/v1/admin/announcements/:id`
- POST `/api/v1/admin/announcements`
- PATCH `/api/v1/admin/announcements/:id`
- DELETE `/api/v1/admin/announcements/:id`

Statuses: DRAFT, SCHEDULED, PUBLISHED, ARCHIVED. Fields include title (max 200), category_id UUID, content (max 50000), image_media_id UUID/null, event_date and scheduled_at. Image must be active IMAGE. Slug is generated uniquely.

## Homepage settings

- GET `/api/v1/homepage-settings`
- GET `/api/v1/admin/homepage-settings`
- PATCH `/api/v1/admin/homepage-settings`

Singleton settings. Visibility keys: hero, annualTheme, serviceSchedule, dailyDevotional, featuredSermon, gallery, announcements, aboutChurch, contactLocation. Hero: title, description, backgroundImageMediaId, CTA text/url. Also featuredAnnouncementId. Featured announcement must be published and hero image active IMAGE. Partial update and activity logging.

## Church settings

- GET `/api/v1/church-settings`
- GET `/api/v1/admin/church-settings`
- PATCH `/api/v1/admin/church-settings`

Singleton fields include churchName, shortDescription, foundingYear, history, vision, mission, coreValues, ministries, address, phone, whatsapp, email, googleMapsUrl, socialMedia, affiliationName, affiliationLogoMediaId, affiliationDescription and affiliationWebsite. Validation covers URLs/email, coreValues/ministries arrays, supported social keys and active IMAGE affiliation logo.

## Church documents

- GET `/api/v1/church-documents`
- GET `/api/v1/admin/church-documents`
- GET `/api/v1/admin/church-documents/:id`
- POST `/api/v1/admin/church-documents`
- PATCH `/api/v1/admin/church-documents/:id`
- DELETE `/api/v1/admin/church-documents/:id`

Multipart field `document`; max 10 MB, one file. JPEG/PNG/WebP/PDF supported; images up to 40MP sanitized with Sharp; PDF signature checked. Fields: title (required max 200), document_type (required max 50), optional description (max 5000/null), status and scheduled_at. Public shows published entries with active media. Document record deletion does not itself mean asset deletion.

## Media management

- GET `/api/v1/admin/media`
- POST `/api/v1/admin/media/upload`
- GET `/api/v1/admin/media/:id`
- DELETE `/api/v1/admin/media/:id`
- POST `/api/v1/admin/media/:id/retry-deletion`

Upload multipart `image`; JPEG/PNG/WebP, 5 MB and 40MP, signature checking and Sharp re-encoding. Listing supports paging, search, ACTIVE/DELETE_PENDING, IMAGE/RAW, sort_by (created_at/file_name/file_size), order asc/desc. Deletion checks references and enters DELETE_PENDING. Worker batch 10, interval 60s, claim timeout 5m, automatic retry delays 1/5/15m; manual retry after exhaustion. Media record is removed after storage deletion succeeds or asset is absent.

## Background workers

Theme publisher processes annual themes, monthly themes (only when linked annual theme is published), and scheduled devotionals. Interval 60 seconds, batch limit 50 per content type, transaction and SKIP LOCKED row locks, activity logs. Media deletion worker interval 60s, batch 10, claim tokens and retries. Workers prevent overlapping runs within process. Startup checks database, starts HTTP server and workers; shutdown stops intervals and closes server/database pool.

## Global error handling and validation

Global error envelope: `{ "status": "error", "message": "..." }`. Server errors are masked and logged. Multer file-size errors map to 413, other Multer errors to 400. Not-found requests flow to error handler (404). Generic validation middleware may return an errors array; module validators may differ in status and shape.

## Runtime configuration

Environment checks NODE_ENV, PORT, DB settings, JWT secrets (minimum 32 characters, distinct), CLIENT_ORIGIN and optional Cloudinary settings. Database pool max 10, idle timeout 30s, connection timeout 5s. `server.js` currently uses process.env.PORT with 3000 fallback while validated env config also exports port.

## Integration cautions

- Confirm deployment base URL and environment settings.
- Browser clients must handle Bearer tokens and refresh-cookie credentials.
- Date-sensitive theme/devotional logic uses Asia/Jakarta in reviewed paths; scheduler uses database NOW().
- Module response envelopes and validation behaviors are not uniform.
- Source review is not live testing or production monitoring.
