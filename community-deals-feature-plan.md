# CouponPush Community: deal submission, profiles, questions and chat

Date: 30 October 2026  
Status: Proposed product and implementation plan. No feature implementation or production changes are included in this document.  
Primary entry: `https://couponpush.com/submit-deal/`

## 1. Product goal

Build a shopper community where people discover useful deals, submit coupons, ask buying questions and help each other. An approved community deal can appear in CouponPush's normal store/category listings and be shared through one public link.

The main journey is:

**Discover CouponPush > create profile > verify email > submit a deal > receive review feedback > approval and publication > share the deal > discuss it > report whether it still works.**

The community also supports two independent journeys:

- **Need help > search existing questions > ask a question > receive answers > select a helpful answer > return when notified.**
- **Join a room > read the conversation > ask a quick question or reply > share an approved coupon card > turn a useful conversation into a lasting question thread.**

Success means shoppers find useful, accurate offers and return to help others. SEO is a possible result of original public content; publishing more URLs by itself is not the goal.

## 2. Recommended first-release decisions

These are proposed defaults, so the plan is actionable without another discovery round.

| Decision | Proposed behavior |
| --- | --- |
| Membership | Free shopper accounts; browsing public deals and questions requires no login |
| Posting | Verified email required for submissions, answers, votes and chat |
| Profiles | Public handle, display name, optional avatar/bio and contribution history; private email and saved items |
| Deal approval | Every new deal and material edit requires an authorized reviewer before publication |
| Community formats | Deal discussions, lasting question threads, and member chat rooms |
| Chat access | Signed-in members can read rooms; posting depends on verification and moderation status |
| Private messaging | A later, separate feature; first release delivers group-room chat |
| Launch topics | Amazon, Flipkart, Myntra and general shopping help; add categories only when activity supports them |
| Affiliate handling | Store the submitted source separately; only CouponPush controls monetized outbound links |
| Evidence | Approval, member reports and checkout testing are separate labels |
| Rewards | Useful contribution counts first; cash rewards, referral payments and competitive leaderboards need a later abuse review |
| Rollout | Invite-only beta before opening registration broadly; all requested core features are included before full launch |

## 3. Fit with the current project

Repository inspection shows a Next.js static export on Cloudflare, a separate PHP/MySQL API, an existing PHP admin panel, and a locally implemented brand-account workspace. Production availability of that brand workspace has not been assumed.

| Existing area | Plan for the community |
| --- | --- |
| `frontend-next/src/components/layout/Header.tsx` | Add Community and Submit a Deal entry points on desktop/mobile |
| `frontend-next/next.config.ts` | Preserve static export for the existing site; interactive account shells use authenticated APIs |
| `frontend-next/public/canonical-origin.mjs` | Extend the existing Worker for the new public community HTML routes |
| `api/`, `includes/`, MySQL | Add member, moderation, submission, question and room services |
| `admin/` | Add Community queues, member management and a moderation audit trail |
| `api/partners.php`, `includes/partners.php` | Review reusable session/mail patterns; keep shopper permissions separate from brand/admin privileges |
| `frontend-next/src/lib/offer-evidence.ts` | Preserve the existing distinction between merchant claims and actual checkout testing |
| `frontend-next/src/lib/routes.ts` | Teach deal links to use the canonical community URL when the offer came from this feature |

Use the current stack initially. A new database platform or authentication vendor is not required by this plan. Confirm the live schema, PHP capabilities, email delivery and hosting limits during the foundation phase.

## 4. Pages and navigation

| Route | Purpose | Search policy |
| --- | --- | --- |
| `/community/` | Public home: latest deals, useful questions, followed topics after login | Index when curated and useful |
| `/submit-deal/` | Explain submission, then open the deal composer | Index the public explanation; drafts remain private |
| `/community/deals/` | Browse community deals by store/category/status | Index the main listing; control filter combinations |
| `/community/deals/{id}/{slug}/` | Canonical approved deal, conditions, contributor and discussion | Quality-gated indexing |
| `/community/questions/` | Search/browse questions; Ask a Question action | Index curated listing |
| `/community/questions/{id}/{slug}/` | One question, answers and accepted answer | Quality-gated indexing |
| `/community/rooms/` | Choose rooms and see unread activity | `noindex`; membership utility |
| `/community/rooms/{slug}/` | Member group conversation | Authenticated and `noindex` |
| `/members/{handle}/` | Public profile and approved contributions | `noindex` initially |
| `/account/` | Own dashboard, submissions, saved items and notifications | Authenticated and `noindex` |
| `/account/settings/` | Profile, password, privacy and notification settings | Authenticated and `noindex` |
| `/sign-in/`, `/sign-up/`, `/verify-email/`, `/reset-password/` | Account access and recovery | `noindex` |
| `/community/guidelines/` | Posting, evidence, commercial-disclosure and moderation rules | Index |

The public community home has visible **Submit a Deal**, **Ask a Question** and **Join Chat** actions. A signed-in header offers notifications and a profile menu. Mobile uses the existing navigation system and keeps these actions easy to reach.

## 5. Account and profile workflow

1. A visitor browses freely. Saving, posting or voting prompts sign-in and preserves the intended action.
2. Signup collects email, password, display name and a unique public handle, plus acceptance of community terms. Marketing consent is separate and optional.
3. Explain that the handle and public contributions are visible; the email address is private.
4. Send a verification email. Show delivery, resend, expired-link, already-verified and temporary-failure states.
5. The member verifies the address, chooses optional interests and arrives at the intended deal, question, room or draft.
6. Optional profile setup adds avatar and a short bio. A legal name, phone number and identity document are not required for ordinary participation.
7. The dashboard shows My submissions, My questions, Saved, Following, Notifications and Settings.
8. Sign-in, sign-out, password reset, active-session revocation and account deletion are available from launch.

Verification links are single-use, stored as hashes and expire. Proposed defaults are 30-minute validity and a 60-second resend cooldown. Verification and reset endpoints use generic responses to limit account enumeration.

Save text drafts through interrupted login or email verification. Upload only after authentication. Password-reset or suspension revokes existing sessions. Validate return destinations as internal paths.

**Account boundary:** create a public member identity with its own session and authorization rules. Existing admin/editor users are never public signup accounts. Existing brand credentials are not silently reused. Later account linking requires explicit reauthentication of both identities; matching an email string is insufficient.

**Profile controls:** allow display-name, bio and avatar changes; reserve impersonation-sensitive handles; moderate abusive profiles. Keep a stable member ID. Handle changes redirect old public profile URLs where appropriate. Public profiles expose only approved content, accurate contribution counts and optional disclosed commercial affiliations.

## 6. Submit a deal: complete member workflow

### Step A: paste the source

The member opens `/submit-deal/`, signs in if needed and pastes an Amazon, Flipkart, Myntra or other supported merchant link. Ask whether this is a product deal, coupon code or general store offer.

Normalize safe merchant URLs, identify known stores and search for duplicates. If a likely match exists, show it before the member writes everything. Offer **Open existing deal**, **Add an update** or **Continue with a different offer**.

Fetching a preview is optional assistance. A failed preview must leave a working manual form. All fetched prices/images are suggestions to review, never automatic evidence that an offer is current.

### Step B: describe the offer

| Field | Rule |
| --- | --- |
| Deal type | Product deal, coupon code or store offer |
| Title | Required; merchant/model/benefit clearly described; proposed 20-140 characters |
| Store and category | Required; select existing values; unknown store goes to admin review |
| Destination/source URL | Required official merchant or supported marketplace URL; preserve original and normalized forms |
| Coupon code | Required only for coupon-code submissions; store the original spelling for copying |
| Current price | Required for a product-price claim, in INR; optional for code-only offers |
| Reference price | Optional; requires a stated source/basis; never invent an MRP or historical price |
| Discount | Calculate only from supported values; show conditions/caps for percentage coupons |
| Why it is useful | Required original explanation, including the relevant variant/use case |
| Eligibility and costs | Minimum spend, maximum saving, app/new-user conditions, bank/card requirements, delivery and regional limits where known |
| Timing | Known start/end or an explicit Unknown expiry choice; do not fabricate expiry |
| Product variant | Capacity/size/colour/model when relevant to the price |
| Supporting image | Optional rights-permitted product image or redacted evidence; no payment/account details |
| Evidence note | What the member observed and when; distinguish a listing from a checkout attempt |
| Relationship | Required disclosure of seller/brand employment, sponsorship or personal referral interest |

Permit English and Hinglish text in the first release with Unicode support; merchant/model/code text stays accurate. Language expansion can follow real usage.

### Step C: preview and submit

1. Autosave the draft, show save status and allow an explicit Save and exit action.
2. Validate required fields, supported links, date order, price logic and duplicate candidates.
3. Show the exact public card and detail-page preview, including eligibility and affiliate disclosure.
4. Ask the member to confirm accuracy and permission to share the content. Submission does not imply a review deadline.
5. Submit once using an idempotency key. A double tap or retry must not create two deals.
6. Freeze the submitted revision and show a reference number, submission time and **Pending review**.
7. Notify the member when a reviewer requests changes, rejects, approves or publishes it.

Pending drafts are visible only to the author and authorized reviewers. They have no public share URL. Members can withdraw a pending submission and revise it; reviewers cannot approve a withdrawn revision.

## 7. Review and approval workflow

1. An authorized reviewer opens the queue and claims an item to avoid conflicting work.
2. Review the destination, exact model/variant, code, arithmetic, conditions, image rights, disclosure and duplicate candidates.
3. Compare claims with the available source. Record the evidence URL, observation time and method used.
4. Choose **Request changes**, **Reject**, **Merge as duplicate** or **Approve**. Require a reason for every non-approval and material moderator edit.
5. Requested changes return the item to the member with field-level feedback. Resubmission creates a new immutable revision.
6. Approval records the approved revision and creates/updates one catalog offer plus its community detail record in a transaction.
7. Publication work updates public visibility, invalidates relevant caches and verifies the canonical URL and discovery listings.
8. Only then show **Published**, notify the author and enable public sharing.

Reviewer approval means the submission meets publishing rules. It does not mean the coupon was redeemed. A checkout-tested label requires the existing explicit evidence contract, including an actual method, source and date. A member's own success report remains a dated member report.

Price/code/merchant URL/eligibility edits require review. The previous approved revision stays public until its replacement is approved, unless it is unsafe or misleading; then hide or expire it immediately. An author can flag an offer expired without waiting for a full rewrite.

When two members submit the same offer, retain the earliest appropriate source attribution, credit useful later updates and explain the merge. Do not create multiple indexable pages for identical listings or colour variations without a meaningful difference.

## 8. Publication, catalog integration and sharing

Each published community deal has one permanent canonical URL under `/community/deals/{id}/{slug}/`. The numeric ID is stable; title changes redirect the former slug. This page contains the deal explanation, source, conditions, contributor, evidence labels and conversation.

An approved record can appear in its normal store and category feeds with a **Community submitted** label. Homepage featuring remains an editorial decision. Store/category integration must use the same offer ID and canonical destination, preserving brand rotation and existing deduplication rules.

For community-origin offers, API responses carry their canonical public path and attribution. Update card routing and click tracking accordingly. If an alternate `/coupon/{catalog-id}/` URL is produced, redirect it to the community canonical page rather than index two copies. Existing editorial coupon URLs keep their present behavior.

Share actions: native share sheet where supported, copy link, WhatsApp, Telegram and X. Sharing creates a link preview with a truthful title, price/conditions and cover image. It does not automatically post to CouponPush's social accounts.

Offer optional links to follow **X `@couponpush`** and **Telegram `@deal_push`**. Membership does not subscribe a user to either service.

When the offer expires, retain a useful page with an obvious Expired label, visible dates and related active offers. Disable misleading copy/get-deal actions. Review thin or obsolete expired pages for `noindex` or removal; use 404/410 for removed spam where appropriate. Do not redirect every expired deal to the homepage.

## 9. Discover, save and discuss a deal

1. A visitor enters through search, a share link, a store/category page or the community home.
2. The card shows title, merchant, supported price/benefit, key restriction, expiry status, contributor and evidence label.
3. The detail page exposes conditions before the outbound action. **Copy code** copies the exact code and displays confirmation; **Get deal** opens the validated merchant destination.
4. Signed-in members save the deal, follow its discussion, mark it helpful or post a comment/question.
5. Members can report **Worked for me**, **Did not work**, **Price changed**, **Expired**, **Duplicate** or **Suspicious**. A success report includes time and optional conditions, without requiring purchase evidence containing private details.
6. Show recent report counts as member feedback, never as a fabricated success percentage or an independent test result.
7. The author/reviewer responds, investigates conflicting reports and updates the approved record when necessary.

One active helpful vote and one current outcome report per member per offer; changes replace the prior response. Saving a deal and individual shopping activity are private. Comments use one level of replies initially to keep mobile reading manageable.

## 10. Ask questions and receive answers

1. Choose **Ask a Question** from the community, a store, a deal or a room.
2. Enter a specific title, the situation, budget/eligibility when relevant and a store/topic. Search suggests existing questions before posting.
3. Attach an approved deal card if useful. Warn against sharing order numbers, phone numbers, OTPs or account screenshots.
4. Preview and post. New-member or flagged content enters moderation; the author sees the pending state.
5. Published questions accept separate answers and clarification replies. Relevant subscribers receive in-app notifications.
6. The asker can mark one answer accepted and can change the selection. Other members can mark answers helpful.
7. Staff may close duplicate questions and link to the useful thread. A staff recommendation is labeled as staff guidance, not an answer accepted by the asker.
8. If a deal expires, the question remains useful when its subject still matters; linked cards display current deal status.

Distinguish **Open**, **Has answers**, **Accepted answer**, **Closed** and **Removed**. Closing a thread prevents new replies but does not erase its existing useful content. An unanswered question gets no invented accepted answer.

Example topics: "Does this Myntra code need a minimum order value?", "Which power bank fits a Rs.1,500 budget?", and "Why does this advertised Flipkart price change at checkout?" These are suggested community prompts, not claims that users already asked them.

## 11. Community chat rooms

Chat provides short ongoing conversations. Question threads preserve information that people should be able to find later.

1. The member chooses a room, reads its purpose/rules and joins. Proposed launch rooms are Shopping Help, Amazon Deals, Flipkart Deals and Fashion Coupons.
2. Show recent messages, an unread divider, pinned guidance and a clear **Report** action. Room membership and notifications are independently configurable.
3. A verified member sends plain text, replies to a message, mentions a consenting member or inserts an approved deal card.
4. First messages from new members and suspicious links wait for review. Trusted members can post routine messages directly, with post-publication moderation. All new deal submissions still require approval.
5. Messages show Sending, Sent, Failed or Awaiting review. Retrying uses the same client message ID. Reconnection resumes from the last acknowledged cursor.
6. Incoming messages show a New messages prompt while the member is reading older messages; do not force scrolling. Provide a jump-to-latest control.
7. Members can edit briefly with an Edited marker, delete their own message subject to retention rules, mute a room or block another member. Moderators retain restricted audit history where needed.
8. **Turn into a question** opens a draft, allows the member to select their own text and creates a link back to the public thread. Do not copy other members' chat into a public page without permission.

For the initial PHP deployment, use cursor-based short polling only while a room is open: proposed starting interval five seconds with backoff, paused in background tabs. Persist messages server-side. This is near-live group chat; typing indicators, read receipts and private DMs are later enhancements. At 100 open rooms/tabs, five-second polling is roughly 20 read requests/second before other traffic, so load testing decides the supported beta cap. Move transport to a suitable realtime service if measured load requires it; keep authorization and moderation on the backend.

Room messages are member-only, excluded from search and subject to a documented retention policy. Proposed retention: 90 days for ordinary room messages, with separately authorized limited retention for reports/appeals. Room descriptions explain who can read messages. Blocking hides a member's content for the blocker and prevents mentions; it cannot prevent that person reading other public pages.

## 12. Share coupons inside the community

Use **Share a coupon/deal** in rooms, questions and discussions:

1. Search existing approved deals by store, title or code.
2. Insert a structured card linking to the existing canonical deal; use live status so an expired code does not keep appearing active.
3. If the deal does not exist, open the normal submission form with the room/thread context preserved.
4. Show the author's pending submission privately. Publish a room/thread card only after approval and publication; ask whether to post it back to that context.
5. Replies discuss the offer; **Copy code** and **Get deal** keep the standard tracking/disclosure behavior.

Unreviewed merchant links or code promotions in free text cannot bypass submission moderation. Permit ordinary discussion of coupon terms while detecting/reviewing promotional links and repeated code drops. Do not allow private, single-use, account-bound, leaked or employee-only codes to be published as general public offers. Personal referrals require explicit labeling and a separate approved policy; they are excluded by default initially.

## 13. Trust, roles and permissions

| Role/status | Capabilities |
| --- | --- |
| Visitor | Read public deals/questions/profiles and share public links |
| Unverified member | Maintain own profile/drafts and request verification; no public contributions |
| Verified new member | Submit deals, ask/answer, save, vote and join rooms; initial contributions moderated |
| Trusted contributor | Routine questions/replies/chat may publish directly within limits; deal approval rules still apply |
| Moderator | Review discussions/chat/profiles, handle reports, apply temporary restrictions and recommend deal decisions |
| Deal reviewer | Explicit permission to approve deal revisions; granted separately from ordinary moderator access |
| Administrator | Manage permissions, final suspensions/appeals, publication controls and commercial configuration |
| Disclosed brand representative | A member with an accurately labeled relationship; no automatic approval privileges |

Suggested trust eligibility is at least three approved useful contributions, no active abuse restriction and a minimum account age, followed by an explicit system/staff decision. These are adjustable beta settings, not proof a person is honest. Revocation is possible. Popularity or upvotes alone never grant deal-review powers.

Start profiles with Approved deals, Helpful answers and Join date. Count only retained legitimate contributions; reverse counts after spam removal. Avoid competitive points until fraud controls and moderator capacity are established.

## 14. Notifications and return visits

| Trigger | Delivery and control |
| --- | --- |
| Verification/password reset/security change | Transactional email; never bundled with marketing |
| Submission needs changes/rejected/published | In-app and account email, with useful reason/link |
| Answer to my question or reply to my comment | In-app; optional email digest |
| Mention | In-app, subject to mute/block preferences |
| Accepted/helpful answer | In-app; avoid one email per reaction |
| Followed store/topic has approved new deals | Opt-in digest, configurable frequency |
| Saved deal expires or materially changes | Optional in-app update; avoid promising guaranteed price alerts |
| Moderation decision/appeal result | Private notice with applicable rule and next step |

Provide unread/read states, mark-all-read and per-topic/room preferences. Queue emails with retries and deduplication. Notification links re-check permissions. An email failure does not undo a saved submission or successful approval. Unsubscribe from optional emails without deleting the account. Web push can follow later with explicit browser permission.

## 15. State model and failure handling

Keep editorial review, public publication and offer availability separate.

| Object | States and transitions |
| --- | --- |
| Account | Unverified > Active; Active > Restricted/Suspended; deletion has a defined completion process |
| Submission revision | Draft > Pending review > Changes requested > Resubmitted; or Approved, Rejected, Withdrawn, Duplicate |
| Publication | Not published > Queued > Publishing > Published; failures become Retry required |
| Offer availability | Scheduled, Active, Expired, Withdrawn, Removed |
| Question | Pending moderation > Open > Has answers > Accepted answer; optional Closed/Removed |
| Message/comment | Pending, Visible, Edited, Hidden or Removed |
| Appeal | Submitted > Assigned > Decided > Notified |

Important recovery behavior:

- Network loss preserves a draft; duplicate taps/retries do not duplicate content or votes.
- Expired sessions ask for sign-in and restore the intended action without exposing private drafts.
- Reviewer conflict returns a stale-version message and requires reloading the current revision.
- An unknown store enters a review queue rather than silently creating a public store page.
- Scheduled offers become active only at their stated time, with times stored in UTC and displayed in the shopper's appropriate timezone, initially IST.
- An offer expiring during review cannot be published as active.
- Publication failure leaves the offer approved but not falsely marked Published; the reviewer sees retry/error details.
- A removed or suspended author's pending work cannot publish through a previously queued job without rechecking policy.
- Empty feeds/rooms show useful actions and clearly labeled staff examples, never invented member activity.

## 16. Admin and moderator workspace

Add Community to the existing admin navigation, with queues for Deals, Requested changes, Questions/replies, Chat reports, Profiles, Appeals and Publication failures.

Deal review shows original source, normalized destination, claimed values, evidence, duplicate matches, revision diff, member history and commercial disclosure. Moderation review shows the reported item in context, reporter reason, prior actions and relevant audit history.

Moderators can warn, hide an item, lock a conversation, mute room posting temporarily or request administrator suspension. Publish a clear reason and appeal route privately to the affected member. Escalate credible safety/privacy threats and exposed personal information promptly; record actions without repeating sensitive details in notifications.

Require authorization on every backend action, atomic decisions and an audit record containing actor, object, version, action, reason and time. Bulk actions require a reviewable selection and support reversal when appropriate. Do not give every existing editor community approval permission automatically.

## 17. SEO and public-content policy

The strongest potential search assets are detailed original deals with conditions, and real shopping questions with helpful answers. Member chat and empty profiles are not acquisition pages.

1. Review each public deal for original context, accurate restrictions, safe sources and useful content before permitting indexing. A repeated merchant title, pasted description or code-only page is insufficient.
2. Keep unanswered/low-value questions `noindex` until a quality review finds them useful; require a substantive answer for the initial indexing gate. Already-public content can remain useful to members while excluded from Search.
3. Serve approved public content and metadata in the initial HTML, accessible without login. Do not rely on a blank JavaScript shell for the canonical deal/question body.
4. Give every public object one canonical URL. Normalize duplicate slugs and tracking parameters. Use real pagination with crawlable links; control empty store/topic/filter combinations.
5. Include only approved, index-eligible canonical URLs in a community sitemap. Change `lastmod` for meaningful content changes, not votes, views, build times or routine chat activity.
6. Keep dashboards, drafts, account flows, member-only rooms, internal search and notification pages out of indexing. `noindex` is not access control; private content also requires backend authorization. Do not block crawling of a public page before its `noindex` can be read.
7. Mark untrusted user links `rel="ugc"`; paid/affiliate links use `sponsored`, combining values where appropriate. Validate and moderate destinations separately from link attributes.
8. Use `DiscussionForumPosting` for eligible discussion pages and `QAPage` for actual single-question/multiple-user-answer pages that meet Google's rules. Choose the model matching the page; do not manufacture answers, ratings, votes, author credentials or product review stars.
9. Link relevant approved community deals from existing store/category pages and useful questions from genuinely related guides. Avoid automatically generating every merchant x category x price combination.
10. Measure indexing and query performance through Search Console after launch. Natural sharing and rankings are opportunities, not guaranteed outcomes of adding submissions.

These choices follow [Google's user-generated spam guidance](https://developers.google.com/search/docs/monitor-debug/prevent-abuse), [outbound-link guidance](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links), and the separate [discussion forum](https://developers.google.com/search/docs/appearance/structured-data/discussion-forum) and [Q&A](https://developers.google.com/search/docs/appearance/structured-data/qapage) documentation.

## 18. Technical delivery architecture

Recommended approach: keep existing static pages, add authenticated interactive shells, and render the new public community content through PHP behind the existing Cloudflare Worker.

```text
Shopper browser
  -> Existing static Next.js UI for navigation, forms and private account shells
  -> Authenticated PHP member/community API for all writes and private reads
  -> Cloudflare Worker -> fixed PHP public renderer for public community URLs
                           -> approved MySQL data only
                           -> initial HTML, metadata, canonical and eligible schema

Admin PHP workspace -> review service -> transactional approval + publish job
Publish job -> catalog mapping + cache invalidation + URL/discovery verification
Background jobs -> email, expiry, moderation tasks and cleanup
```

The existing Worker already runs before assets. Add explicit allowlisted handlers for community deal/question/listing routes; preserve HTTPS/host canonicalization, existing aliases and static fallback for other pages. The Worker must never proxy an arbitrary user-supplied destination. Public HTML is the same for users and crawlers, not bot-specific rendering. Validate this routing pattern against [Cloudflare's asset HTML behavior](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) during the foundation spike.

Authenticated member APIs remain on the API origin with host-scoped Secure/HttpOnly cookies, credentialed requests, exact allowed origins and CSRF protection. Avoid public auth-token storage in localStorage. Rate-limit by account and IP as appropriate. Public renderer requests contain no user cookies and return approved content only.

Cache only anonymous approved HTML. Keep member-specific saves/votes/notifications as private API state. Start with a short public cache lifetime, for example 60 seconds, plus invalidation on publication, expiry and removal. Never publicly cache drafts, profile settings, session responses or moderation queues. On origin failure, return a suitable temporary error rather than accidentally exposing a stale removed revision. Source-of-truth moderation visibility is checked during publication and reads.

This avoids requiring a full frontend deployment for every new deal or answer. Existing static homepage/category pages still need their normal snapshot refresh to change. For immediate in-site discovery, add a labeled live community module backed by approved API results; preserve existing curated listings and brand rotation. SEO discovery also comes through the server-rendered community listings/sitemap. Track snapshot updates separately from community URL publication.

Run publication, expiry, mail and cleanup jobs through a hosting-supported scheduler, with observable retry queues. No persistent PHP WebSocket process is assumed. Evaluate realtime transport only after polling load measurements.

## 19. Proposed data model

Logical entities below are design proposals, not database migrations. Adapt types/indexes to the current MySQL schema during implementation.

| Entity | Purpose and important relationships |
| --- | --- |
| `member_accounts` | Email, password hash, verification, status, session version and terms acceptance; separate privileged identity |
| `member_profiles` | Stable account ID, unique normalized handle, display name, bio, avatar and public settings |
| `member_tokens` / `member_sessions` | Hashed verification/reset tokens and revocable sessions |
| `community_submissions` / `submission_revisions` | Author, type, source, claimed values, disclosure, review state and immutable submitted versions |
| `community_deals` | Approved revision, canonical slug, author attribution, availability and catalog coupon mapping |
| `deal_evidence` | Source, observed time, method, actor and limits; separate reviewer/member observations |
| `questions` / `answers` | Topic, author, body, visibility, accepted-answer relationship and version history |
| `comments` | Explicit deal/answer parent relationships and reply linkage |
| `rooms` / `room_memberships` / `room_messages` | Room access, mute preferences, messages, reply IDs, moderation state and client idempotency ID |
| `reactions` / `deal_outcome_reports` | Unique member/object reactions and dated worked/failed/expired reports |
| `saved_items` / `follows` | Private saves and explicit member/store/topic/thread subscriptions |
| `reports` / `moderation_actions` / `appeals` | Abuse review, decisions, restrictions and history |
| `notifications` / `mail_outbox` | Delivery state, deduplication and preferences |
| `publication_jobs` / `audit_events` | Reliable publication, retries and attributable changes |
| `media_assets` | Owner, visibility, processing state, safe derivatives and attachment permissions |

Use uniqueness for handles, revision numbers, member/object reactions, follows, message client IDs and catalog mappings. Index moderation queues, published listings, thread answers, room message cursors and unread notifications. Use foreign keys/explicit lifecycle rules, transactions and version checks. Keep private source evidence separate from public image derivatives.

## 20. API capability map

Endpoint names are illustrative; align with the project's PHP endpoint conventions. Every write checks authentication, permissions, CSRF, validation, current version and rate limits on the server.

| Area | Required operations |
| --- | --- |
| Accounts | Signup, verify, resend, login, logout, reset, session, revoke sessions, export/delete request |
| Profile | Read public profile, update own fields/avatar, settings and privacy |
| Submissions | Create/save draft, duplicate check, preview, submit, withdraw, revise, list own history |
| Public deals | Cursor/page listing, canonical detail, safe outbound/copy interactions and related offers |
| Questions | Search, create, edit revision, answer, clarify, accept/unaccept and follow |
| Discussion | Comment, reply, edit/delete own, react, save and report outcome |
| Rooms | List/join/leave, read since cursor, send/retry, reply, edit/delete and mute |
| Sharing | Search approved coupon cards and insert an authorized reference |
| Notifications | List/unread, mark read, preferences and digest controls |
| Moderation | Queue, claim, review, request changes, approve/reject/merge, restrict, appeal and publication retry |

Use consistent field errors and status codes. Public list/detail APIs never return pending revisions or private member fields. Pagination and message-history requests are bounded. Outbound tracking accepts only a published offer ID and its validated stored destination, never an arbitrary redirect URL.

## 21. Abuse prevention and privacy controls

These controls are part of the requested community workflow because open submission, profiles and chat otherwise create publishing and moderation problems.

- Verify email; start with conservative configurable daily posting limits and progressive friction for suspicious activity. Proposed beta limits: five deal submissions/day for new members, three new questions/day and one chat message per three seconds, with separate sustained-volume limits. Tune from actual behavior; do not rely only on shared IP limits.
- First contributions and risky links require review; a report alone does not automatically convict an author. Prioritize exposed personal details, malware and scam reports.
- Accept plain text or a tightly sanitized markup subset. Reject executable HTML and unsafe links; check authorization for every object read/write to prevent access to another member's drafts.
- Images: allowlist JPEG/PNG/WebP, inspect actual content, enforce size/pixel limits, re-encode and strip metadata. Use randomized filenames and non-executable storage. Proposed upload limit: three images/deal, 5 MB each before processing; avatars use a smaller limit. Keep evidence private until deliberately redacted and approved for public use.
- Link previews run in a controlled fetcher with merchant/domain allowlists, DNS/IP checks, redirect revalidation, time/size limits and no internal-network access. Never fetch arbitrary user URLs directly from privileged infrastructure.
- Keep email, IP/security logs, order evidence, saved lists and notification preferences private. Collect no payment credentials or shopping-account passwords. Provide report, mute, block, appeal and deletion controls.
- Document retention by data class before beta. Deletion removes the public profile and private account data as applicable; useful public contributions may be deleted or anonymized under the published policy. Retain restricted abuse/audit evidence only for a defined justified period. Obtain appropriate privacy/terms review before launch rather than assuming a legal retention period here.

Implementation references: [OWASP authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) and [file-upload controls](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html). These are engineering references, not a completed security audit.

## 22. Phased implementation and release gates

| Phase | Deliverables | Exit gate |
| --- | --- | --- |
| 0. Foundation | Confirm hosting/schema/mail; decide public renderer contract; prototype Worker routing; moderation staffing and rules; wireframes/data/API contracts | A new public test object renders real HTML, a private object cannot leak, and deployment/rollback are demonstrated |
| 1. Member accounts | Registration, verification, recovery, profiles, settings, dashboard and permission model | Ownership/session/privacy tests pass; mail delivery and failure recovery work |
| 2. Deal submission | Draft composer, deduplication, images, evidence, queue, immutable revisions, approval and publication | One member submission completes the full review-to-live path; duplicate retries and failed publishing recover safely |
| 3. Community discussion | Deal comments, questions/answers, accepted answer, saves/follows, reports and notifications | Member-to-member help works with moderation, permissions and notification controls |
| 4. Room chat and coupon sharing | Initial rooms, cursor polling, retries, mute/block/report and approved deal cards | Reconnection/order/idempotency work; load test supports an explicit beta concurrency cap |
| 5. SEO and integrated discovery | Public renderer polish, canonical mapping, sitemap/schema, store/category community modules and analytics | Crawlable approved pages, no private leakage or duplicate canonical deal pages; existing site checks pass |
| 6. Invite beta and full launch | Real invited contributors, moderator coverage, feedback fixes, staged signup rollout and operational monitoring | All requested core journeys pass; staffed moderation and rollback are ready |

Sequence describes dependencies, not a promised calendar or cost. Estimate delivery after phase 0 against available engineering and moderation capacity. Deal submission can be tested privately earlier; the complete feature includes profiles, questions, group chat and community coupon sharing.

Later options: OAuth sign-in, private messaging, instant push transport, web push, multilingual discovery, trusted contributor rewards and richer personalization. Each should follow evidence of use and sufficient moderation capacity.

## 23. Launch and ongoing operations

Start with genuine staff-labeled deals/questions and invited shoppers; do not invent members, votes or conversations. Keep a small number of active rooms. Invite people who can answer questions as well as submit deals.

Assign an owner for deal review, community moderation, publication failures, email delivery and abuse escalation. Show actual queue status without promising a review SLA until coverage supports one. Maintain separate feature flags for signup, submissions, question posting, room posting and public community indexing.

Before opening broadly: configure backups and recovery, verify scheduled jobs, test queue retries, confirm email deliverability, set posting/load limits, publish guidelines/privacy/terms, and prepare an escalation contact.

If posting abuse or service failure occurs, pause the affected write feature while preserving safe public reading. For a data leak or unsafe public content, remove affected visibility, invalidate caches and follow the incident process. Deploy compatible backend/schema changes before exposing dependent frontend actions; take backups before migrations and avoid destructive rollback of member content.

## 24. Measurement plan

| Question | Measurement |
| --- | --- |
| Are visitors becoming contributors? | Signup started/completed, email verified, profile setup and first legitimate contribution |
| Does submission work? | Draft-to-submit conversion, requested changes, approval/rejection reasons, review time and publication failures |
| Are deals useful? | Saves, helpful votes, outbound clicks, dated outcome reports and expired-offer frequency |
| Does the community help? | Questions answered, time to first useful response, accepted answers and seven-/30-day contributor return rate |
| Is chat sustainable? | Active room members, message delivery/retry failure, moderation backlog and API load at concurrency |
| Is the content safe to index? | Approved/index-eligible URLs, indexed ratio, impressions/clicks/queries, duplicate/excluded pages and spam reports |
| Is sharing useful? | Share-button use and privacy-respecting referred visits; distinguish copy/share intent from confirmed external delivery |

Suggested event names: `community_signup_completed`, `email_verified`, `deal_draft_saved`, `deal_submitted`, `deal_review_decided`, `deal_published`, `deal_saved`, `deal_outbound_clicked`, `question_posted`, `answer_posted`, `answer_accepted`, `room_joined`, `room_message_sent`, `content_reported` and `share_link_copied`.

Exclude staff/test accounts and known bots from product reporting. Record no email, password, code-containing private draft or message body in analytics payloads. Outbound clicks do not establish purchases or coupon redemption. Establish baseline targets during beta rather than inventing traffic or revenue forecasts.

## 25. Acceptance scenarios before full launch

- A visitor can read a public deal/question without an account, but cannot read someone else's drafts or member-only chat through either page or API.
- A member can register, verify, recover access, create a profile, delete/change an avatar and manage session/notification settings.
- A draft survives an interrupted login/network request; double submission creates one review item.
- A submitted Amazon/Flipkart/Myntra deal can be requested for changes, resubmitted, approved and published with its source and author intact.
- A duplicate merges into one canonical offer; catalog cards and shared links point to that same public page.
- An approval or revision race, expired offer, suspended author and failed publish job are handled without false Published status.
- A member can ask a question, another can answer, the asker can accept it and both get the correct private notifications.
- A member can join a room, reconnect without lost/duplicated messages, mute/block/report and share an approved coupon card.
- A new coupon shared through chat enters normal review; the room never leaks its pending draft or private evidence.
- Votes/reports cannot be duplicated by retry, and report counts never become unsupported checkout-tested claims.
- Removed content disappears from pages, feeds, notifications/previews where possible and public caches; expired deal cards update visibly.
- Public HTML contains the visible approved content and matching metadata/schema. Private/untrusted utility pages stay out of the sitemap/indexing.
- Malicious uploads, unsafe URL previews, script payloads, CSRF and cross-account object access are rejected in meaningful security tests.
- Mobile forms, chat controls, readable tables/cards, keyboard navigation, focus/error states and slow-network recovery work.
- A load test establishes the supported room concurrency and public-page latency; existing catalog/blog/brand flows still pass their relevant checks.
- A named moderator can work the queues, explain a decision, handle an appeal and pause posting when needed.

## 26. Decisions to confirm during implementation

The plan can start from the proposed defaults. Confirm these before their dependent release, rather than blocking the planning deliverable:

1. Who staffs review/moderation and who receives deal-approval permissions?
2. What beta membership/concurrency cap can the actual PHP hosting sustain?
3. Which live email sender, scheduler and media storage are available?
4. Will personal referrals ever be permitted, and under what separate disclosure rules?
5. What privacy/retention policy applies to chat, evidence, appeals and account deletion?
6. Should legacy brand accounts be linked to member profiles in a later release?

The first build should begin with the foundation and member/submission workflows, then add questions and chat against the same identity, moderation and notification model.
