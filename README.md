# CCA Study Tutor PWA

A personal exam-prep Progressive Web App for the **Claude Certified Architect (CCA) certification**. Build on **spaced-repetition flashcards**, **scenario-based practice questions**, and **real Docket clinical workflows**.

---

## Overview

**What it is:**
- Standalone PWA (no backend required for MVP)
- 5 CCA domains (Agentic Architecture, Code Config, Prompt Engineering, Tool Design, Context Management)
- Two study modes: **Flashcards** (confidence rating) and **Practice Questions** (scenario-based)
- Full offline support via service worker
- Session tracking and progress persistence via localStorage
- Real Docket integration callouts on every card/question

**What it measures:**
- **Domain mastery %** (calculated from flashcard confidence + practice accuracy)
- **Session history** (date, domain, time, score)
- **Practice question accuracy** (target: ≥75% by exam day)

---

## Files

| File | Purpose |
|------|---------|
| `cca-study-tutor.jsx` | Main React component (all screens, state, logic) |
| `index.html` | PWA entry point (manifest, service worker registration, offline banner) |
| `sw.js` | Service Worker (offline caching, asset preloading) |
| `manifest.json` | Web App Manifest (icons, display settings, install config) |
| `README.md` | This file |

---

## Setup & Deployment

### Option 1: Deploy to Vercel (Recommended)

Vercel has first-class PWA support and handles HTTPS automatically.

```bash
# Install Vercel CLI
npm i -g vercel

# Create a new Vercel project
vercel create cca-study-tutor

# Deploy
vercel --prod
```

**Vercel will:**
- HTTPS automatically ✅
- Service worker caching ✅
- Gzip + minification ✅
- CDN distribution ✅

### Option 2: Deploy to GitHub Pages + Custom Domain

```bash
# Build the React app (if using Create React App or Vite)
npm run build

# Deploy to gh-pages
npm run deploy

# Enable custom domain in GitHub Pages settings
```

### Option 3: Local Development (Node.js + Express)

```bash
# 1. Install dependencies
npm install react react-dom

# 2. Create a simple Express server
npm install express

# 3. Serve the app
node server.js
```

**Express server example:**
```javascript
const express = require('express');
const app = express();

app.use(express.static('public'));
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(3000, () => console.log('CCA Tutor running on http://localhost:3000'));
```

---

## How to Run

### 1. Bundle the React Component

If using **Create React App**:
```bash
npx create-react-app cca-study-tutor
cd cca-study-tutor
# Copy cca-study-tutor.jsx to src/App.jsx
npm start
```

If using **Vite**:
```bash
npm create vite@latest cca-study-tutor -- --template react
cd cca-study-tutor
# Copy cca-study-tutor.jsx to src/App.jsx
npm run dev
```

### 2. Copy Supporting Files

- Copy `index.html` → public/index.html
- Copy `manifest.json` → public/manifest.json
- Copy `sw.js` → public/sw.js

### 3. Update `index.html`

Replace the loading placeholder with your bundled React app:

```html
<script type="module">
  import CCAStudyTutor from './cca-study-tutor.jsx';
  import { createRoot } from 'react-dom/client';
  
  const root = createRoot(document.getElementById('root'));
  root.render(<CCAStudyTutor />);
</script>
```

### 4. Run Dev Server

```bash
npm start
# Open http://localhost:3000
```

### 5. Install as PWA

- **Desktop (Chrome/Edge):** Click install icon in address bar
- **iPhone (Safari):** Tap Share → Add to Home Screen
- **Android (Chrome):** Tap menu → Install app

---

## Features

### ✅ Implemented

- **Dashboard**: 5 domain cards with progress rings, recent session history
- **Study Selector**: Choose flashcards or practice questions
- **Flashcard Viewer**: Flip cards, rate confidence (1–5 stars), view Docket tips
- **Practice Questions**: Scenario-based format (multiple-choice/response), immediate feedback
- **Session Tracking**: Timer, session logging to localStorage, progress calculation
- **Offline Support**: Service worker caching, offline indicator, localStorage persistence
- **Responsive Design**: Mobile-first (375px) → tablet → desktop (1280px)
- **Instrumentation**: Event hooks for session_start, flashcard_reviewed, practice_attempted, session_completed

### 🚀 Coming Soon (Phase 2)

- Dark mode toggle
- Backend sync (cloud storage for progress)
- Spaced-repetition algorithm (smart scheduling)
- Export/reporting (PDF session summaries)
- Study groups (multi-user collaboration)

---

## Data Models

### Flashcard
```javascript
{
  id: 'fc-1-1',
  domain: 1, // Domain ID
  question: '...',
  answer: '...',
  docketTip: '...'
}
```

### Practice Question
```javascript
{
  id: 'pq-1-1',
  domain: 1,
  scenario: '...',
  options: [
    { id: 'a', text: '...', correct: true },
    // ...
  ],
  explanation: '...',
  docketTip: '...'
}
```

### Session (persisted to localStorage)
```javascript
{
  id: timestamp,
  domain: 1,
  domainName: 'Agentic Architecture',
  mode: 'flashcards' | 'practice',
  duration: seconds,
  timestamp: ISO string,
  score: '15 cards' | '18/20'
}
```

---

## Instrumentation Events

The app fires analytics events for tracking study progress. Integrate with **Mixpanel**, **Segment**, or custom backend:

```javascript
// In fireEvent() function, replace console.log with:
fetch('/api/analytics', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(event)
});
```

### Events Fired

| Event | Trigger | Properties |
|-------|---------|-----------|
| `session_start` | User taps Flashcards/Practice | domain, mode |
| `flashcard_reviewed` | User rates confidence | domain, card_id, confidence |
| `practice_question_attempted` | User submits answer | domain, question_id, correct, time_spent_sec |
| `session_completed` | User finishes session | domain, duration, mode |
| `session_abandoned` | User exits without completing | domain, time_spent, progress |
| `domain_mastery_updated` | Mastery % recalculated | domain, mastery_pct |
| `offline_event` | User accesses offline content | content_type, success |

---

## Content Curation

### Adding Flashcards

Edit the `FLASHCARDS` array in `cca-study-tutor.jsx`:

```javascript
{
  id: 'fc-DOMAIN-NUMBER',
  domain: 1, // Domain ID (1–5)
  question: 'Your question here',
  answer: 'Your answer here',
  docketTip: 'Integration insight for Docket...'
}
```

### Adding Practice Questions

Edit the `PRACTICE_QUESTIONS` array:

```javascript
{
  id: 'pq-DOMAIN-NUMBER',
  domain: 1,
  scenario: 'Full scenario text describing the clinical situation...',
  options: [
    { id: 'a', text: 'Option 1', correct: true },
    { id: 'b', text: 'Option 2', correct: false },
    // ...
  ],
  explanation: 'Why this answer is correct...',
  docketTip: 'How this relates to Docket...'
}
```

---

## Progress Tracking

Progress is stored in **localStorage** under key `ccaSessions`. To export:

```javascript
const sessions = JSON.parse(localStorage.getItem('ccaSessions'));
console.log(sessions);
```

Each session object includes:
- `domain`: Domain ID
- `domainName`: Domain name
- `duration`: Seconds
- `score`: String (e.g., "18/20")
- `timestamp`: ISO 8601 datetime

**Domain mastery %** is calculated as:
```
mastery_pct = avg(last_3_sessions) where each session = (score / max) * 100
```

---

## Offline Capabilities

### What Works Offline

- ✅ All flashcards and practice questions (cached on first load)
- ✅ Session timer and scoring
- ✅ Progress visualization (domain mastery %)
- ✅ Session history display

### What Needs Network

- ❌ Cloud sync (Phase 2 feature)
- ❌ Backend analytics (uses fallback: localStorage queue)

### Service Worker Strategy

- **App shell** (HTML): Network-first (try online, fallback to cache)
- **Assets** (JS, CSS): Cache-first (use cache, fallback to network)
- **Content**: Cached on install; updates when online

---

## Performance Targets

| Metric | Target |
|--------|--------|
| First Contentful Paint (FCP) | <2 sec (mobile 4G) |
| Time to Interactive (TTI) | <4 sec |
| Largest Contentful Paint (LCP) | <3 sec |
| Session load time | <5 sec |
| Offline load time | <1 sec |
| Practice question accuracy | ≥75% (by exam day) |
| Session abandonment | ≤10% |

---

## Testing Checklist

- [ ] Dashboard loads and shows 5 domains
- [ ] Clicking domain navigates to Study Selector
- [ ] Flashcard mode: card flips, confidence stars work
- [ ] Practice mode: submit answer, see result + explanation
- [ ] Session timer runs and stops on completion
- [ ] Session saved to recent sessions on Dashboard
- [ ] Progress bar updates after session
- [ ] Offline mode: load app offline, all content renders (after first online load)
- [ ] Offline indicator shows when disconnected
- [ ] Service worker installed (DevTools → Application → Service Workers)
- [ ] Install prompt appears on home screen (mobile)
- [ ] Navigation state preserved (back button works)
- [ ] No console errors

---

## Troubleshooting

### Service Worker Not Registering

1. Check DevTools → Application → Service Workers
2. Verify `sw.js` is in the public folder
3. Ensure HTTPS (PWAs require secure context)
4. Check browser console for errors

### Offline Content Not Loading

1. First, visit the app **online** to cache assets
2. Check DevTools → Application → Cache Storage
3. Verify service worker has activated (not just installed)

### LocalStorage Data Lost

- LocalStorage is per-domain; clearing browser data erases sessions
- Export sessions regularly: `JSON.parse(localStorage.getItem('ccaSessions'))`

### React Not Rendering

- Ensure `cca-study-tutor.jsx` is imported correctly
- Check that React is available: `npm install react react-dom`
- Verify bundle includes the component

---

## Browser Support

| Browser | Support |
|---------|---------|
| Chrome/Edge | ✅ Full (v90+) |
| Firefox | ✅ Full (v88+) |
| Safari | ✅ Full (v14+) |
| IE 11 | ❌ Not supported |

---

## Metrics & Analytics

### Key Success Metrics

1. **Exam Pass Rate** — Ultimate goal: Darren passes CCA with ≥720/1000
   - *Proxy (during dev):* Practice question accuracy ≥75%

2. **Session Completion** — User completes at least 80% of started sessions
   - *Target:* Session abandonment ≤10%

3. **Domain Coverage** — User reviews all 5 CCA domains before exam
   - *Target:* ≥1 session per domain by week 4

4. **Study Frequency** — Consistent study cadence
   - *Target:* 4–5 sessions per week over 4 weeks

---

## Architecture

```
CCA Study Tutor PWA
├── React Component (cca-study-tutor.jsx)
│   ├── Screen: Dashboard (domain progress, session history)
│   ├── Screen: Study Selector (flashcards vs. practice)
│   ├── Screen: Flashcard Viewer (flip, confidence rating)
│   ├── Screen: Practice Question (scenario, options, feedback)
│   ├── Screen: Session Summary (results, logging)
│   └── State Management (useReducer, localStorage persistence)
├── Service Worker (sw.js)
│   ├── App shell caching
│   ├── Asset preloading
│   └── Offline fallback
├── HTML Shell (index.html)
│   ├── Manifest registration
│   ├── Offline detection
│   └── Safe area support (notched devices)
└── Manifest (manifest.json)
    ├── Icons & display settings
    └── Install configuration
```

---

## Next Steps

1. **Deploy to production** (Vercel, GitHub Pages, or custom domain)
2. **Curate remaining content** (currently 3 domains; full 5 domains for GA)
3. **Integrate analytics** (Mixpanel, Segment, or custom backend)
4. **Launch Phase 2** (dark mode, spaced-rep algorithm, cloud sync)
5. **Post-exam review** (analyze Darren's exam score vs. app metrics)

---

## Support & Feedback

- **Issues?** Check the troubleshooting section above
- **Improvements?** Edit `cca-study-tutor.jsx` directly (all logic is self-contained)
- **New content?** Add flashcards/questions to the data arrays in the component

---

**Built with React + Vite + Service Workers**  
**Licensed for personal use (CCA exam prep)**  
**Last updated: August 2026**
