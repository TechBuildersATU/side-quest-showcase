# Side Quest

The event app of **ATÜ TechBuilders**. Guests join by scanning a QR code on the big screen,
meet each other through ten small tasks and race on a live leaderboard. Built for our Quiz Night
on 12 December 2026.

> **This repository is a showcase.** It holds screenshots, an overview of how the app works and
> a few code samples. The full source code lives in a private repository.

![The big screen: live leaderboard, join QR code and open tasks](docs/screenshots/big-screen.webp)

The app speaks Turkish (it was made for a Turkish university club); the code and the documents
are in English. A [Turkish summary](#türkçe) closes this page. The names in the screenshots are
sample data.

## Contents

- [How a night works](#how-a-night-works)
- [The ten tasks](#the-ten-tasks)
- [Screenshots](#screenshots)
- [Built for a real room](#built-for-a-real-room)
- [Tech stack](#tech-stack)
- [Quality](#quality)
- [Code samples](#code-samples)
- [Türkçe](#türkçe)

## How a night works

1. **Join in seconds.** Guests scan the QR code on the big screen, choose a display name and a
   PIN. No email address, no app store. The join code changes every two minutes, so only people
   in the room can sign up.
2. **The room moves together.** The organisers switch the whole night between stages: waiting,
   free time (tasks open), focus (eyes on the stage), quiz, the Signal game and closing. Every
   phone and the big screen change colour and content within a second.
3. **Tasks need real people.** Almost every task is finished by finding someone in the room and
   scanning their QR code. On most tasks, faster finishers get a speed bonus.
4. **A live leaderboard, then a reveal.** The board updates as points come in. Before the finale
   the organisers hide it, and the winners are revealed step by step on the big screen.

## The ten tasks

| #   | Task                                                    | What you do                                                                |
| --- | ------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | **Complete your profile** _(Profilini tamamla)_         | Answer five short questions. Other tasks ask about these answers later.    |
| 2   | **Find your emoji match** _(Emoji eşini bul)_           | Find the person who has the same emoji and scan their QR code.             |
| 3   | **Duel: sliding puzzle** _(Kapışma: kayan puzzle)_      | Scan someone and solve the same sliding puzzle at the same time.           |
| 4   | **The staff question** _(Görevlinin sorusu)_            | Find the staff member you were given, answer their question, get a code.  |
| 5   | **Item hunt** _(Eşya avı)_                              | Find three given items in the venue and photograph them.                   |
| 6   | **Green or red?** _(Yeşil mi, kırmızı mı?)_             | Everyone chooses at once. If the number of greens is odd, green wins.      |
| 7   | **Hit the average** _(Ortalamayı tuttur)_               | Write a number from 0 to 300. The one closest to the room's average wins.  |
| 8   | **Meet three people** _(Üç kişiyle tanış)_              | Scan three people and answer questions about them.                         |
| 9   | **Photo with new friends** _(Yeni tanışıklarla fotoğraf)_ | Take a photo with at least three people you just met and upload it.     |
| 10  | **Bingo swap** _(Tombala takası)_                       | Find the two numbers missing from your card and give away your extras.     |

Tasks 6 and 7 are played by the whole room at once, started by the organisers. Photos are
checked by staff before they score.

## Screenshots

<p>
  <img src="docs/screenshots/login.webp" width="24%" alt="Join screen">
  <img src="docs/screenshots/home.webp" width="24%" alt="Home: points, rank and tasks you can do now">
  <img src="docs/screenshots/tasks.webp" width="24%" alt="Task list">
  <img src="docs/screenshots/task-emoji.webp" width="24%" alt="Task 2: find your emoji match">
</p>
<p>
  <img src="docs/screenshots/task-duel.webp" width="24%" alt="Task 3: sliding puzzle duel">
  <img src="docs/screenshots/board.webp" width="24%" alt="Leaderboard: top five and your own row">
  <img src="docs/screenshots/profile-qr.webp" width="24%" alt="Personal QR code with a backup code">
  <img src="docs/screenshots/quiz-curtain.webp" width="24%" alt="Quiz stage: the curtain">
</p>
<p>
  <img src="docs/screenshots/admin-live.webp" width="24%" alt="Admin panel: live control">
  <img src="docs/screenshots/big-screen-waiting.webp" width="73%" alt="Big screen while guests arrive">
</p>

From left to right: joining, home, task list, the emoji task, the puzzle duel, the leaderboard,
the personal QR code, the quiz curtain, the admin's live control, and the big screen while
guests arrive.

## Built for a real room

- **Live without refreshing.** Stage changes, the leaderboard, duel moves and announcements are
  pushed from the database to every phone over Supabase Realtime, on private channels only.
  We load-tested it with 75 simulated phones before the night.
- **Proof that you met someone.** Each guest's QR code changes every 30 seconds and is signed
  on the server, so a screenshot sent to a friend stops working within a minute. A short backup code
  covers phones whose camera will not focus.
- **The server keeps the rules.** Points, task rules, permissions and limits live in Postgres
  functions behind row-level security. The browser can only ask; it can not award itself points.
- **A panel for the organisers.** Stage control, announcements, which tasks are open, photo
  review, manual points, the hidden leaderboard and the award reveal, feature switches for
  emergencies, a CSV export, and three roles: owner, admins and staff.
- **A big screen mode** for the projector: stage, leaderboard, the join QR code and open tasks.
- **Privacy by design.** No email address is collected. Task photos are deleted automatically
  five days after the event by a scheduled function.
- **Checked before launch.** A security review with secret scanning (gitleaks) and static
  analysis (semgrep), and hardened sign-in.

```mermaid
flowchart LR
  U["Guests' phones<br/>big screen<br/>organisers and staff"] -->|requests| A["Next.js app on Vercel"]
  A -->|database functions| D[("Supabase Postgres<br/>rules, row-level security, cron")]
  D -->|Realtime broadcast| U
  A --> F[("Storage<br/>task photos")]
  C[Scheduled function] -->|deletes photos after 5 days| F
```

## Tech stack

| Area      | Tools                                                                          |
| --------- | ------------------------------------------------------------------------------ |
| Framework | Next.js 16, React 19, TypeScript                                               |
| UI        | Tailwind CSS 4, Base UI, the "Jeton" design system, our own task icons          |
| Backend   | Supabase: Postgres, Auth, Realtime, Storage, Edge Functions, pg_cron           |
| Hosting   | Vercel, with a preview deployment for every pull request                       |
| Quality   | Biome, Vitest, Playwright, pgTAP, GitHub Actions                               |

## Quality

- **1,000+ database tests** (pgTAP) for the rules, permissions and edge cases in Postgres.
- **750+ unit tests** (Vitest), including property-based tests.
- **40+ end-to-end tests** (Playwright) on a phone screen.
- **A full rehearsal in code.** A script plays a whole night with guests, staff and an admin
  against a development database and checks 104 steps. Separate runs cover crisis scenarios and
  sessions that expire in the middle of the night.
- Separate development and production databases, and CI on every pull request.

## Code samples

[`samples/design-tokens`](samples/design-tokens) holds the core of the "Jeton" design system.
Every stage of the night is a level with its own colour field, and the text colours depend on
the level they sit on.

- [`tokens.css`](samples/design-tokens/tokens.css) and
  [`levels.css`](samples/design-tokens/levels.css): the palette, the six levels and the paper
  surfaces.
- [`tokens.test.ts`](samples/design-tokens/tokens.test.ts): reads those CSS files and checks
  every text colour against both ends of every level's gradient and against paper. Anything
  under WCAG AA (4.5:1 for text, 3:1 for field edges) fails the build.
- [`color.ts`](samples/design-tokens/color.ts): the WCAG contrast ratio the test uses.

The samples are shown as they are in the private repository; import paths point to that
repository's layout.

## Signal

The team game of the night, **Signal**, is a separate project. For 30 minutes the room plays in
teams of four on their phones. Every player sees only one piece of each puzzle and the app has no
chat, so teams have to talk face to face. Four rounds lead to a final vault that needs the
answers of the first three. Side Quest opens the game when the organisers switch to the Signal
stage. Screenshots and code samples are in its own showcase:
[signal-showcase](https://github.com/TechBuildersATU/signal-showcase).

## Türkçe

**Side Quest**, ATÜ TechBuilders'ın etkinlik uygulaması. Katılımcılar büyük ekrandaki QR kodu
okutup bir ad ve PIN ile girer; e-posta ya da uygulama indirmek gerekmez. Gece boyunca on kısa
görevle salondaki insanlarla tanışır, canlı tabloda yarışırlar. Uygulama 12 Aralık 2026'daki
Quiz Night için yapıldı.

Bu repo bir **vitrin**: ekran görüntüleri, uygulamanın nasıl çalıştığı ve birkaç örnek kod
içerir. Kaynak kod kapalı bir repoda duruyor. Görsellerdeki isimler örnek veridir.

Sorular ve sponsorluk için: [techbuilders@atu.edu.tr](mailto:techbuilders@atu.edu.tr) veya
[atutechbuilders@gmail.com](mailto:atutechbuilders@gmail.com)

---

© 2026 ATÜ TechBuilders. Screenshots and samples are shared so people can see our work; the
full source code is not open.
