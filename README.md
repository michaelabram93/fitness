# Michael’s 60-Day Fitness Challenge – Setup and User Guide

Version 1.0 · prepared 31 December 2026 · programme dates: Friday 1 January to Monday 1 March 2027

---

## 1. What you have

| File | What it is | Use it for |
|---|---|---|
| `michaels-60-day-fitness-challenge.zip` | The installable phone app (a Progressive Web App): all source files, icons, offline support, automated tests and this guide (as `README.md`) | Putting the app on your phone – section 3 |
| `Michaels-60-Day-Fitness-Challenge.html` | The same app as one self-contained file | Trying it straight away on a computer: download it and double-click to open in Edge or Chrome |
| `Program-Book.html` | Printable copy of the whole programme: your profile and targets, phases, the 60-day calendar, workouts week by week, the Couch to 5K table, the pull-up progression, the assessments, the illustrated library of all 80 exercises, every guide and the 54 references | A paper or PDF backup: open it, choose **Print**, then **Save as PDF** (about 66 A4 pages) |
| `Validation-Report.md` | What was tested and the results | Reference |

> **Important:** previews (OneDrive, Teams, email or a chat preview pane) cannot save data. The app shows a “Preview mode” note there. To use it properly, open it from your own web link (section 3) or, on a computer, from the downloaded file.

---

## 2. Why a Progressive Web App rather than Power Apps

| What matters to you | Microsoft Power Apps | Progressive Web App (chosen) |
|---|---|---|
| Opening from your phone’s home screen | Runs inside the Power Apps mobile app | Its own icon, full screen, like a normal app |
| Account and licence | Needs a work or school Microsoft account; storing data in Dataverse counts as a premium capability that needs a premium licence | None – no account and no licence |
| Where your health data lives | In your employer’s Microsoft 365 or Dataverse environment | Only on your phone |
| Offline use | Only in the Power Apps mobile player – canvas apps opened in a web browser cannot run offline; full offline support is built around Dataverse | Works fully offline after the first visit |
| Timers, voice cues, animated illustrations | Limited | Purpose-built interval timers, spoken cues, beeps, animated illustrations |
| Cost | Licence-dependent | £0 |
| After 1 March or if you change job | Tied to your work account | Keeps working; you own the files |

Sources: Microsoft Learn – “Develop offline-capable canvas apps” and “Power Apps licensing FAQs”; GitHub Docs – “What is GitHub Pages?”.

---

## 3. Put the app on your phone (one-off, about 10 minutes, free)

The app is a folder of static files. Before you can install it, your phone has to open it once from a secure (https) web address. A free hosting service below provides that address. **Your data is never sent to the host – it stays on your phone.**

### Option A – GitHub Pages (recommended: free and permanent)

1. On a computer, download and unzip `michaels-60-day-fitness-challenge.zip`.
2. Create a free personal account at github.com (use a personal email address, not your work one).
3. Select **+** → **New repository**. Name it `fitness`, choose **Public** and select **Create repository**. Free accounts can only publish Pages sites from public repositories.
4. On the new repository page, select **uploading an existing file**. Drag in everything *inside* the unzipped folder (`index.html`, `manifest.webmanifest`, `sw.js`, `README.md`, and the `css`, `js`, `icons` and `tests` folders), then select **Commit changes**.
5. Go to **Settings** → **Pages**. Under **Build and deployment** → **Source**, choose **Deploy from a branch**, pick **main** and **/ (root)**, then select **Save**.
6. Wait a few minutes (GitHub says it can take up to 10). Your app is then at `https://YOUR-USERNAME.github.io/fitness/` – the Pages settings show the exact link.

Privacy note: the repository is public, but it holds only the programme and the app code – no personal data. Anyone who opens the link gets an empty copy; your entries exist only on your phone. Like most web hosts, GitHub logs visitors’ IP addresses for security.

### Option B – Netlify Drop (no repository needed)

1. Unzip the file, go to app.netlify.com/drop and drag the unzipped folder onto the page.
2. Sign up or log in straight away to claim the site. Unclaimed drops are temporary and password-protected.
3. If the project is marked private, select **Make public** (Project configuration → General → Visitor access). Otherwise you would have to log in to Netlify on your phone.
4. Use the `netlify.app` link it gives you. At the time of writing, the free plan includes 300 credits a month and each new upload uses 15. Check Netlify’s current terms.

### Install it on your phone

- **iPhone:** open your link in Safari → tap **Share** → **Add to Home Screen** → **Add**.
- **Android:** open your link in Chrome → tap **⋮** → **Install app** (or **Add to Home screen**).

From then on, **always open it from the home-screen icon**. It works offline, even with no signal on a run.

### First run (2 minutes)

1. Fill in the **Welcome** card: height, starting weight, and optionally your age (needed for calorie estimates).
2. Complete the **7-question health check** (Menu → Guides → Health check). If you answer yes to any question, speak to your GP before starting.
3. **Settings → Audio & alerts → Test sound.** Leave **Keep screen awake** switched on.
4. Read **Pull-up bar safety** and check your bar.
5. On **Friday 1 January**, tap **Start assessment**. Your results set your starting exercise levels.

---

## 4. Using the app day to day

**Home** shows the date, *Day x of 60*, your training week and phase, today’s session with a large **Start** button, recovery guidance, coach suggestions, a 10-second check-in (energy, sleep, soreness), progress rings, running and weight progress, upcoming sessions, milestones and the countdown to 1 March.

**Plan** is a colour-coded calendar for January, February and 1 March. It distinguishes calisthenics, running, combined, active-recovery, rest and assessment days, and marks sessions completed, partly completed, missed or skipped. Tap any date to see the full session; tap any exercise on it (including the warm-up and cool-down) to see how to do it, and **Back** returns you to the same spot on that day. From the day you can start the session, log it without the timer, move it to a safe day or skip it. **Original plan** shows the programme before any adaptations, for comparison.

**Workout** is the guided player: warm-up → two circuits → cool-down.
- The current exercise is shown large, with an animated illustration, target reps or time, tempo, target muscles and a **How to** panel (steps, breathing, common mistakes, illustrations). The next exercise is shown underneath.
- After each set, tap **Easy** (3+ reps left), **Good** (1–2 left) or **Max** (none left). Adjust the reps actually done with − / +, then tap **✓ Done**.
- Rest timers start automatically. You can add 15 seconds or skip the rest.
- **Easier** / **Harder** swaps the exercise for this workout only or from now on. **Skip**, **Back**, **Pause** and **Pain?** are always available.
- A progress bar and the estimated time left sit at the top. At the end, you record effort (1–10), soreness and any pain.

**Run** is your Couch to 5K guide.
- A large RUN / WALK display with a countdown, spoken cues and beeps (3 rising beeps = run, 2 falling beeps = walk), halfway and “last one” prompts, a session timeline, and Pause / Skip / End.
- **Indoor low-impact mode** (marching on the spot) is for icy, stormy or unsafe evenings. It does not move the Couch to 5K plan on.
- Afterwards you record: completed, partly or not; distance (optional); effort; conditions; pain. Pace is calculated for you. If a run is only partly completed, the same session comes up next time.

**Library** contains 80 exercises. You can search them and filter by muscle group, difficulty, type, equipment and progression. Each exercise page shows start and finish illustrations, an animation, a muscle map, steps, tempo, breathing, mistakes, and easier and harder options. An exercise opened from a day, workout, routine or assessment names that screen at the top and in the **Back to …** button at the bottom, so you always return to where you were.

**Progress** covers:
- body measurements (weight, waist, chest, arm, thigh)
- strength (push-ups, pull-up level, dead hang, plank)
- running (longest continuous run, session time, distance, pace)
- consistency, and wellbeing (energy, sleep, soreness)
- weekly summaries, private progress photos and achievements
- the **60-day report**, a before-and-after comparison

**Nutrition & recovery** shows your estimated calories and protein, NHS-based guidance and short recovery routines.

**Settings** covers:
- profile, units (kg / lb / stones; cm / inches) and dark or light mode
- difficulty, rest periods, pull-up bar on or off, automatic rest timers and current exercise levels
- repeating a training week, and stepping the running plan back or forward
- injuries or limitations
- audio, vibration, keep screen awake and the lock-screen audio guide
- backup, restore, CSV export and erase

### Coach suggestions (adaptive training)

| When this happens | The app suggests |
|---|---|
| A strength session is missed | Move it to a day that will not create back-to-back strength days, or skip it. It never doubles up sessions. |
| 2 or more sessions are missed in a week | Repeat last week’s targets |
| More than 8 days without a run | Go back a Couch to 5K week |
| Under 80% of a target, or “Max” on 2 or more sets | An easier variation or a 20% lower target |
| Every target met without “Max” when the plan moves on, or two easy sessions in a row | Progress to the next variation |
| Effort 9/10 or more in two workouts | Lighter sessions |
| Soreness of 7/10 or more on two days, poor sleep or low energy | One round fewer for a week, or extra rest |
| A run not completed, or completed at 9/10 effort | Repeat the run rather than progressing |
| Sharp pain reported | Stop that exercise; add a temporary limitation that swaps affected exercises (and switches runs to low impact); see a GP or physiotherapist if the pain is sharp or persists |

Every suggestion explains **why**, and you can **Accept** or **Keep my plan**. The original plan always stays viewable.

---

## 5. The programme at a glance

- **Weekly rhythm (from Monday 4 January):**
  - Mon – run + Full Body A (squat · push · hang)
  - Tue – active recovery (12-minute mobility flow + optional walk)
  - Wed – Full Body B (shoulders · upper back · core)
  - Thu – run
  - Fri – rest
  - Sat – run + Full Body C (pull-up skill · lunge · hinge)
  - Sun – rest
- **Start:**
  - Fri 1 Jan – initial assessment
  - Sat 2 Jan – first run (Week 1 Run 1)
  - Sun 3 Jan – optional, very light technique practice
- **Check-points:**
  - Wed 27 Jan – mid-point check
  - Fri 26 Feb – final strength tests
  - Mon 1 Mar – final run, measurements and your 60-day report
- **Workouts:** every calisthenics workout is planned to take 30 minutes or less, including warm-up, rests and cool-down (estimates run from 19 to 29 minutes). You stop each set with reps in reserve and never train to failure.
- **Couch to 5K:** NHS pace, three runs a week with a rest day between. That gives 26 runs by 1 March (up to Week 9 Run 2). Your graduation run, Week 9 Run 3, is on Thursday 4 March.
  - **30 minutes is not the same as 5 km.** At an easy beginner pace of about 7–8 minutes per km, 30 minutes covers roughly 3.8–4.3 km (estimate).
  - The follow-on “5K bridge” lengthens one run a week by about 3 minutes until you cover 5 km.
  - On 1 March you can try for 5 km only if the run feels comfortable. Nothing is rushed to hit the date.
- **Pull-up progression:**
  - supported hang 3 × 30 s → dead hang 30 s → scapular pull-ups 3 × 8 → assisted chin-ups 3 × 6 → flexed-arm hang 3 × 10 s → negative chin-ups 3 × 3 (5 s each) → negative pull-ups 3 × 3 (6–8 s) → first pull-up attempt
  - You move on when you meet the milestone, not by date. A first pull-up within 60 days is **not guaranteed**.
- **Follow-on (from Tuesday 2 March):** the same weekly rhythm, the 5K bridge, continued strength progression, a lighter week every 4–6 weeks and a re-test every 8 weeks. Try parkrun when you’re ready.

---

## 6. Known limitations and workarounds

| Limitation | Workaround |
|---|---|
| Phones pause web apps when the screen locks, so spoken cues stop | Timers use the real clock and catch up instantly. **Keep screen awake** is on by default. For runs, switch on **Lock-screen audio guide**, which plays the whole session as one audio track with beeps. On some iPhones audio may still pause, in which case use the free **NHS Couch to 5K app** for voice coaching and log the run here with **Mark as done**. |
| No vibration on iPhone (Apple does not allow it in web apps) | Use beeps and spoken cues |
| No GPS distance – the app deliberately asks for no location permission | Enter distance from a watch, phone or measured route (optional) |
| Data is stored only on this phone and is not synced | Use **Back up** weekly and keep the file somewhere personal; **Restore** moves your data to a new phone |
| iPhone can clear data for websites that have not been used for a while | Install the app to the Home Screen and back up weekly |
| Progress photos are not included in backups | Use **Save copy** on a photo to keep it in your photo library |
| Calorie, protein and timeline figures are estimates | They are labelled “Estimate” and are starting points to adjust, not prescriptions |

---

## 7. Privacy

- Everything you enter (measurements, workouts, runs, check-ins, photos) is stored only in the app’s private storage on your phone.
- Nothing is sent anywhere: no account, no analytics, no adverts, no third-party fonts, images or scripts, and no location, camera or microphone permissions. Photos are added only when you choose a file.
- Backups and CSV exports are files that **you** save and control.
- **Erase all data** (Settings) removes everything from the phone.

---

## 8. Costs and licensing

- **£0.** No subscription, no Power Apps or Dataverse licence and no work account. Hosting uses a free GitHub or Netlify plan.
- All code, illustrations and content are original. No third-party libraries or image assets are used, so there are no licence restrictions on your personal use or changes.

---

## 9. Updating the app, source files and tests

- **Folder layout:**
  - `index.html` – app shell
  - `css/app.css` – styles, including light and dark themes
  - `js/` – app code:
    - `figure.js` (illustration engine) and `illustrations.js` (poses)
    - `exercises.js` (library) and `program.js` (programme)
    - `guides.js` (guidance and references) and `engine.js` (schedule, progression and adaptation)
    - `ui.js`, `app.js` (screens) and `player.js` (workout, run and assessment players)
  - `sw.js` – offline support
  - `manifest.webmanifest` and `icons/` – install details
  - `tests/` – automated tests
- **To publish a change:** edit the files, change the version name on the second line of `sw.js` (for example from `m60-v1.0.1` to `m60-v1.0.2`), then upload again. Phones pick up the new version the next time the app is opened, and your data is kept.
- **Tests:**
  - `node tests/engine.test.js` checks the programme logic; it needs only Node.js.
  - The interface tests (`tests/e2e.js`, `tests/e2e2.js`, `tests/nav.js`) need Playwright and a local server: run `python3 -m http.server 8765` in the app folder, then `node tests/e2e.js`.

---

## 10. Health and safety

This app gives general fitness guidance, not medical advice. Complete the health check before you start. Stop any exercise that causes sharp, joint or worsening pain. Seek medical advice before or during the programme if you have:
- chest pain, fainting or unusual breathlessness
- a known heart condition or high blood pressure
- diabetes
- pain that persists for more than a week, swelling, or pain that changes how you walk
- any other condition your GP has advised caution about
