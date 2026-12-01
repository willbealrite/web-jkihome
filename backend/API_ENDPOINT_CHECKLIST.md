<!-- markdownlint-disable MD013 -->

# JKI Home Church API Endpoint Checklist

> Source-reviewed inventory for `willbealrite/web-jkihome`, branch `main`. No live API tests were performed during this source review.

Use each endpoint checkbox to track integration and testing. For each endpoint, verify frontend integration, request/response in the target environment, and error cases.

## Health

- [ ] GET `/api/health`

## Admin authentication

- [ ] POST `/api/v1/admin/auth/login`
- [ ] POST `/api/v1/admin/auth/refresh`
- [ ] GET `/api/v1/admin/auth/me`
- [ ] POST `/api/v1/admin/auth/logout`
- [ ] GET `/api/v1/admin/auth/sessions`
- [ ] DELETE `/api/v1/admin/auth/sessions/:id`
- [ ] POST `/api/v1/admin/auth/change-password`

## Dashboard

- [ ] GET `/api/v1/admin/dashboard`

## Themes

- [ ] GET `/api/v1/themes/current`
- [ ] GET `/api/v1/admin/themes/annual`
- [ ] GET `/api/v1/admin/themes/annual/:id`
- [ ] POST `/api/v1/admin/themes/annual`
- [ ] PATCH `/api/v1/admin/themes/annual/:id`
- [ ] GET `/api/v1/admin/themes/monthly`
- [ ] GET `/api/v1/admin/themes/monthly/:id`
- [ ] POST `/api/v1/admin/themes/monthly`
- [ ] PATCH `/api/v1/admin/themes/monthly/:id`

## Devotionals

- [ ] GET `/api/v1/devotionals/today`
- [ ] GET `/api/v1/devotionals`
- [ ] GET `/api/v1/devotionals/:slug`
- [ ] GET `/api/v1/admin/devotionals`
- [ ] GET `/api/v1/admin/devotionals/:id`
- [ ] POST `/api/v1/admin/devotionals`
- [ ] PATCH `/api/v1/admin/devotionals/:id`

## Speaker flyers

- [ ] GET `/api/v1/speaker-flyers`
- [ ] GET `/api/v1/speaker-flyers/admin`
- [ ] POST `/api/v1/speaker-flyers/admin`
- [ ] PATCH `/api/v1/speaker-flyers/admin/:id`
- [ ] DELETE `/api/v1/speaker-flyers/admin/:id`

## Service schedules

- [ ] GET `/api/v1/service-schedules`
- [ ] GET `/api/v1/admin/service-schedules`
- [ ] POST `/api/v1/admin/service-schedules`
- [ ] PATCH `/api/v1/admin/service-schedules/reorder`
- [ ] PATCH `/api/v1/admin/service-schedules/:id`
- [ ] DELETE `/api/v1/admin/service-schedules/:id`

## Sermons

- [ ] GET `/api/v1/sermons`
- [ ] GET `/api/v1/admin/sermons`
- [ ] POST `/api/v1/admin/sermons`
- [ ] DELETE `/api/v1/admin/sermons/:id`

## Gallery

- [ ] GET `/api/v1/gallery`
- [ ] GET `/api/v1/gallery/:slug`
- [ ] GET `/api/v1/admin/gallery/categories`
- [ ] GET `/api/v1/admin/gallery/albums`
- [ ] GET `/api/v1/admin/gallery/albums/:id`
- [ ] POST `/api/v1/admin/gallery/albums`
- [ ] PUT `/api/v1/admin/gallery/albums/:id`
- [ ] DELETE `/api/v1/admin/gallery/albums/:id`
- [ ] POST `/api/v1/admin/gallery/albums/:id/media` — add photos
- [ ] DELETE `/api/v1/admin/gallery/albums/:id/media` — remove photos
- [ ] PUT `/api/v1/admin/gallery/albums/:id/media/order` — reorder
- [ ] PUT `/api/v1/admin/gallery/albums/:id/cover` — set cover
- [ ] PUT `/api/v1/admin/gallery/media/:id` — photo metadata

## Announcements

- [ ] GET `/api/v1/announcements`
- [ ] GET `/api/v1/announcements/:slug`
- [ ] GET `/api/v1/admin/announcements/categories`
- [ ] GET `/api/v1/admin/announcements`
- [ ] GET `/api/v1/admin/announcements/:id`
- [ ] POST `/api/v1/admin/announcements`
- [ ] PATCH `/api/v1/admin/announcements/:id`
- [ ] DELETE `/api/v1/admin/announcements/:id`

## Homepage settings

- [ ] GET `/api/v1/homepage-settings`
- [ ] GET `/api/v1/admin/homepage-settings`
- [ ] PATCH `/api/v1/admin/homepage-settings`

## Church settings

- [ ] GET `/api/v1/church-settings`
- [ ] GET `/api/v1/admin/church-settings`
- [ ] PATCH `/api/v1/admin/church-settings`

## Church documents

- [ ] GET `/api/v1/church-documents`
- [ ] GET `/api/v1/admin/church-documents`
- [ ] GET `/api/v1/admin/church-documents/:id`
- [ ] POST `/api/v1/admin/church-documents` — multipart upload
- [ ] PATCH `/api/v1/admin/church-documents/:id`
- [ ] DELETE `/api/v1/admin/church-documents/:id`

## Media

- [ ] GET `/api/v1/admin/media`
- [ ] POST `/api/v1/admin/media/upload`
- [ ] GET `/api/v1/admin/media/:id`
- [ ] DELETE `/api/v1/admin/media/:id`
- [ ] POST `/api/v1/admin/media/:id/retry-deletion`

## Integration-wide verification

- [ ] Confirm deployment API base URL and CLIENT_ORIGIN.
- [ ] Verify login, Bearer token and refresh-cookie flow.
- [ ] Verify logout, session revocation and password-change behavior.
- [ ] Verify public visibility (published/active only).
- [ ] Verify pagination/filter query contracts.
- [ ] Verify module response envelopes (Gallery `success/data`; others may use `status/message/data`).
- [ ] Verify module-specific validation errors and status codes.
- [ ] Verify upload fields, file restrictions and error behavior.
- [ ] Verify scheduled publishing behavior in the deployment.
- [ ] Verify media reference protection and deletion/retry lifecycle.
- [ ] Verify 404 and centralized error handling.
- [ ] Run live integration tests; source review alone is not test coverage.

## Provisional inventory

The initial source-review inventory counted **76 route-level endpoints**, including health and admin/public routes. This number is provisional and is not live-test coverage.
