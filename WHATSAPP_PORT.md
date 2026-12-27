# WhatsApp chats: moved from So7baFit into JOE13

Source: `E:\.env\Me\So7baFit` (frontend Next 15 + NestJS backend).
Target: this app, one Next.js application (screen in the dashboard, backend behind `app/api`).

Only the **chats** tab (`/dashboard/whatsapp?tab=chats`) came over, with everything it opens:
chats, groups, channels, accounts (QR link), settings, profile, daily tickets,
contacts, demo mode, AI replies and AI agent, transcription of voice notes, number lookup,
translate, stickers, library, schedules, voice tools, page lock.
The other tabs (wallet, quran, adhkar, learn, outfit, reports, board, fake chat, reading,
prompts, online, statuses, calls, documents, email memo) are hidden and their code was not copied.

## Layout

| Part | Where | Notes |
|---|---|---|
| Page | `app/[locale]/dashboard/(app)/whatsapp/page.js` | Dashboard page "WhatsApp" (sidebar link in `components/dashboard/Shell.jsx`). |
| Screen | `components/whatsapp/` | So7baFit `frontend/src` files, same paths, copied as they are. Changes are listed in `scripts/whatsapp-port/wa-front.cjs` (edits) and `wa-front-overlay/` (replaced files). `joe13/WhatsAppScreen.jsx` is the frame: login, fonts, providers. |
| Styles | `components/whatsapp/whatsapp.css` | So7baFit's Tailwind 4 build, every rule limited to `html.wa-root` (only while the page is open). Generated; do not edit. |
| HTTP API | `app/api/v1/[...path]/route.js` | Same addresses as So7baFit (`/api/v1/...`). Loads `lib/whatsapp` with a native import, so it is one shared instance and not bundled. |
| Backend | `lib/whatsapp/` | So7baFit's Nest modules turned into plain JavaScript: WhatsApp, AI, AI free, AI reply suggestions/agent, transcription, phone intelligence, habits, daily tickets, WhatsApp demo, Meta translate (translate route only). `runtime/` replaces Nest (dependency injection, routing, guards, validation, socket gateway, cron). `module.js` lists what starts and in which order. |
| Live updates | `server.mjs` | socket.io needs the HTTP server itself. `npm run dev` / `npm start` run this file: Next and socket.io on one port. `npm run dev:next` is plain `next dev` (no live updates). |
| Login | `lib/whatsapp/joe13/session.js` | The dashboard cookie `j13_dash` is exchanged at `/api/v1/joe13/session` for the token the screen expects. Users are JOE13 `dash_users`. The token carries the login session (`sid`) and stops working when that session ends. |
| Port tools | `scripts/whatsapp-port/` | Re-run these to bring a newer So7baFit version over (see below). |

## Running

- `npm run dev` (development) or `npm run build` then `npm start` (production).
- Needs `DATABASE_URL` (the same database as the dashboard).
- On first start the backend creates its tables (`whatsapp_*`, `ai_*`, `habit_trackers`, `daily_tickets`, `transcriptions`, `phone_*`, demo tables) with TypeORM synchronize, as So7baFit does, and adds the columns `role`, `status`, `phone`, `coach_id`, `avatar_url`, `admin_id`, `tenant_id` to `dash_users`. Set `WHATSAPP_DB_SYNC=false` to stop schema changes after that.
- Keys: if `JWT_SECRET`, `WHATSAPP_MEDIA_SIGNING_SECRET` or `WHATSAPP_SESSION_ENCRYPTION_KEY` are not set, they are created once in `storage/whatsapp-keys.json`. **Back that file up** (or set the variables): linked numbers cannot be read without the same keys.
- Files: linked sessions in `storage/whatsapp-sessions`, media in `storage/whatsapp-media` (`/storage` is in `.gitignore`).
- Optional, as in So7baFit: `REDIS_HOST` (runs without it), AI provider keys (Gemini, etc.) for the AI parts, transcription provider keys.
- The WhatsApp connection (Baileys) stays open inside the server process, so this needs a server that stays on (VPS, PM2). It cannot run on Vercel.
- Linking a number: WhatsApp page → Accounts → scan the QR with the phone.

## Not included, on purpose

- Phone push notifications (So7baFit's service worker and `/reminders/push/*`): the service worker would take over the whole site. The screen only turns them on if `NEXT_PUBLIC_WHATSAPP_WEB_PUSH` is set, and the backend has no push routes yet.
- Notification centre: `NotificationService` only logs.
- Email memo chat and the documents tab (separate So7baFit modules).
- "View as" a staff member (super admin impersonation).
- Meta (Cloud API) WhatsApp: only its translate route.

## Differences from So7baFit worth knowing

- No side rail of its own. The sections (Chats, Settings, Profile, Groups, AI replies, Linked numbers) are under "WhatsApp" in the dashboard sidebar (`components/dashboard/Shell.jsx`); the two talk with the window events in `components/whatsapp/joe13/dashboard-nav.js`.
- The language link is at the bottom of the dashboard sidebar, for every dashboard page. WhatsApp's light / dark switch is next to "New ticket" (`joe13/ThemeSwitch.jsx`); on phones it is in the ⋯ menu.
- Colours are the dashboard's blue and navy instead of WhatsApp's green, online / connected / sent marks included. `whatsapp.css` and the palette in the scripts are changed by `scripts/whatsapp-port/wa-theme.cjs`; own rules are in `joe13/joe13.css`.
- Light / dark is one choice for the whole dashboard (`j13-theme`, `<html data-theme>`); `theme.jsx` follows it.
- Hidden in the chats screen (`wa-front-edits-3.cjs`): the Habits chat, the "collapse chat list" button and "Have WhatsApp open now" (set `SHOW_TEAM_PRESENCE` to true in `whatsapp-workspace.jsx` to bring it back).
- Hidden too (`wa-front-edits-4.cjs`): Save as important, Add to tasks, Save to library, Keep in touch, the Important filter, AI image, Saved library, and the Habits board in the empty chat pane. Their code and API are still there.
- No stories (`wa-front-edits-5.cjs`): "View stories privately" in Privacy and "Add to story" on videos are gone.
- Profile and Linked numbers are JOE13's own pages: `joe13/ProfilePage.jsx`, `joe13/NumbersPage.jsx`, `joe13/number-parts.jsx`.
- The dashboard's general element rules in `dashboard.css` stop at `.joe13-wa`; without that they override the font and colour of WhatsApp's buttons, links and lists.
- Text boxes show focus with a thin blue border only, no ring or glow (`dashboard.css`, end of `joe13/joe13.css`).
- No demo mode in the screen: the Settings tab is gone and `DemoModeProvider.jsx` never turns it on, whatever was saved. (Its tables and API are still there, unused.)
- AI settings are only under "AI replies": what was in Settings is its "Reply suggestions" tab.
- Groups is in the sidebar, and on the phone bar, only when the selected number is linked or has saved chats.
- With no groups, the Groups page is one message, without the list and the details box (`wa-front-edits-5.cjs`).
- No Games button.
- With no number linked and no saved chats, the QR code fills the page (`joe13/LinkScreen.jsx`). Styles: `joe13/joe13.css`. The page shows one loading screen (`joe13/OpeningScreen.jsx`) until it knows whether to show the chats or the code (`openScreen` in `whatsapp-workspace.jsx`).
- If the backend's first start fails (database not reachable yet), the next request starts it again and live updates still work.
- Not brought over yet: So7baFit's alerts for assigned chats (`whatsapp-assignment-alerts`, `AssignmentAlertsPanel.jsx`), added there on 2026-12-23.
- lucide-react 1.20 (JOE13's) instead of 0.539: all 253 icons the screen uses exist in both.
- next-intl 3.26 and React 18.3 (JOE13's) instead of 4.x and React 19.
- New numbers link as "Ubuntu, Chrome", not "Mac OS, Desktop": WhatsApp refuses the desktop name before sending a QR (error 428, tested 2026-12-23). The full chat archive is still requested, but the phone may send only recent chats. `WHATSAPP_LINK_AS_DESKTOP=1` brings the old name back.
- The AI agent's ready-made setup and starter answers describe JOE13 (from the website, no prices), not So7baFit's gym: `lib/whatsapp/src/ai-reply-suggestions/agent/ai-agent-defaults.js`.
- The free AI assistant's background text is `lib/whatsapp/joe13/PROJECT_KNOWLEDGE.md`.
- Playing TikTok / Instagram / Facebook links needs yt-dlp in `tools/` (not in git). On a new server run `npm run yt-dlp:install`.
- Includes So7baFit's change of 2026-12-23: HTML and SVG files can be sent, and are only ever downloaded, never opened from this site.
- framer-motion needs `motion-dom` 12.23.23 (pinned in `overrides`).
- The tab icon is swapped by hiding JOE13's icons (`rel` changed) instead of removing them, and the page has no own icons (React owns those tags).
- Google fonts are added by `WhatsAppScreen` on open and removed on leaving.

## Message kinds outside the main reader (the same in So7baFit since 2026-12-23)

- `lib/whatsapp/src/whatsapp/utils/whatsapp-message-kinds.js`, converted from So7baFit's `backend/src/whatsapp/utils/whatsapp-message-kinds.ts` (tests: `providers/baileys-ai-reply.spec.ts` there): Meta AI replies (`richResponseMessage`: text, code, tables, pictures), invites, products, orders, poll results and some wrappers.
- Meta AI pictures are plain links that stop working after about a month. They are saved in `storage/whatsapp-media` when the message arrives, or when its chat is opened. The links are kept in `raw.richImages`; only WhatsApp's own servers are contacted.
- Meta AI writes its reply as edits of one message: the text is replaced, without an "edited" mark.
- Messages saved as "not supported" are read again at server start, when their chat is opened, and by "get it again", which asks the phone only if the saved copy cannot be read.
- `lib/whatsapp` is loaded once, so a change there works only after the server is restarted, in development too.
- `placeholderMessage`, and a Meta AI reply with no text and no picture left, have nothing to show: the chat says to open them on the phone.

## Campaigns (JOE13's own, not from So7baFit)

- Pages: `/dashboard/whatsapp/campaigns`, `/new`, `/[id]`; components in `components/dashboard/whatsapp/`.
- Backend: `lib/whatsapp/joe13/campaigns.js` (tables `wa_campaigns`, `wa_campaign_contacts`, `wa_templates`, API under `/api/v1/joe13/`, sender) and `campaign-text.js` (the message text, shared with the preview).
- The sender runs inside the WhatsApp process: one message per linked number per gap, only in the chosen hours (Riyadh) and days, up to the daily limit; 3 tries, 10 minutes apart; it pauses the campaign after 5 failures in a row.
- "Send now" is saved as every hour of every day (0 to 24); the daily limit and the gap still apply. Running campaigns of one number take turns.
- It shares the do-not-call list with the calling agents. Whoever replies "إيقاف" / STOP is added to it. Nothing about stopping is added to the message itself.
- "Test" campaigns make up results and send nothing.
- The report (`/dashboard/reports`) reads these tables through `lib/reports/whatsapp.mjs`, added to the same API as `reports/whatsapp`.

## Official numbers (Meta WhatsApp Cloud API, JOE13's own)

A number can be linked from the phone (QR code, Baileys) or be an official number at Meta. Both are rows in `whatsapp_accounts`; an official one has `provider_name = 'meta'`. Chats, campaigns, AI replies and reports read the same tables, so they work for both.

- Page: `/dashboard/whatsapp/meta` (`components/dashboard/whatsapp/Meta.jsx`, `TemplateEditor.jsx`, `official.jsx`, `Kinds.jsx`). Admins enter the Phone Number ID, WABA ID, permanent token and app secret, test them, then turn the number on.
- Backend: `lib/whatsapp/joe13/meta/` (Graph calls, settings, webhook, templates, error texts) and `lib/whatsapp/src/whatsapp/providers/meta-cloud.provider.js`. API under `/api/v1/joe13/meta`.
- Settings are in `wa_meta_accounts`. The token and app secret are encrypted with the WhatsApp session key (see Keys above) and are never sent back to the browser. On a server with other keys the number shows "saved on another server": enter them again there.
- Receiving needs a public **https** address: Meta calls `/api/v1/joe13/meta/webhook`. "Link receiving automatically" sets it for this account only; by hand, use the Callback URL and verify token shown on the page (also before a number is added; the token is made from the session key, so it is one per server). On plain http, sending works but replies, deliveries and reads do not arrive.
- Meta's 24-hour rule: free text only within 24 hours of the customer's last message, otherwise an approved template. The chat shows which applies (`components/whatsapp/joe13/OfficialWindow.jsx`).
- Campaigns from an official number always send a template. Its variables come from fixed text, the customer's name, or a column of the uploaded list. No gap between messages by default; a refused token or a payment problem pauses the campaign and keeps the people who were not sent to.
- `META_GRAPH_API_VERSION` changes the Graph API version (default in `graph.js`). Meta retires each version after about two years.
- Edits in the copied screen, to redo after bringing a newer So7baFit version over: `whatsapp-workspace.jsx` (search `officialNumber`, and `readWhatsAppDeepLink`), `WaMessageMenus.jsx` (`official`), `WaChatListControls.jsx` (`nameOf`), the number switcher above the chat list (`j13-switch`), `wa-send-failure.js` (`explainMeta`); in the backend, `whatsapp-provider-manager`, `whatsapp-accounts` and `whatsapp-sync` services.

## Teams (JOE13's own rules)

- Roles are in `dash_users.role`: `super_admin`, `admin`, `coach` (an employee). `admin_id` is the admin an employee works under. Accounts are managed on `/dashboard/users` (`lib/agent/users.js`).
- An admin assigns chats only to their own active employees. Employees get view and use on all their admin's numbers by themselves (`lib/whatsapp/joe13/team.js`) and see only the chats assigned to them.
- An employee who starts a chat with a new customer keeps it. A chat that already has messages must be assigned by the admin.
- Moving an employee to another admin closes the old numbers; their chats there go back to unassigned. A suspended employee keeps their chats until they are reassigned.
- Suspending or resetting an account ends its sessions, tokens and open sockets at once (`userChanged` in `lib/whatsapp/index.js`).
- A super admin does not see the chats of other admins' numbers.

## Bringing a newer So7baFit version over

From `scripts/whatsapp-port/` (So7baFit at `E:\.env\Me\So7baFit`):

1. `node wa-graph2.cjs <So7baFit>/frontend/src wa-front-files.txt` (screen file list)
2. `sh wa-rebuild.sh` (backend: convert, patch, module list; writes `wa-out` and a test `lib`)
3. (`wa-front-edits-2.cjs` to `-6.cjs` hold more edits, read by `wa-front.cjs`.) `node wa-front.cjs <So7baFit>/frontend/src <stage> wa-front-files.txt wa-front-overlay`, then `node wa-css.cjs <So7baFit>/frontend <stage>`
4. `node wa-install.cjs <JOE13 copy>` into a copy first, then `node wa-theme.cjs <JOE13 copy>` once for the colours, build and test there, then into the project.

## Progress

- [x] Mapped the source
- [x] Backend: 219 files, 298 routes, 109 services; boots in under 1 s; checked against a test database (login, validation, errors, page lock, socket)
- [x] Screen: 259 scripts + 46 stylesheets; every API call it makes has a backend route (except the two listed above)
- [x] Built (`next build`) and tested in a copy: chats list, Habits chat, Arabic and English, socket, leaving the page puts the dashboard back as it was
- [x] Campaigns: tested with a pretend number (send, delivered, read, reply, stop, not on WhatsApp, retry, daily limit, pause, edit, export)
- [x] Official numbers: tested against a pretend Meta server only
- [ ] Official numbers with a real Meta account
- [ ] Link a real number and test sending/receiving (needs the company phone to scan the QR)
- [ ] AI parts with real provider keys
