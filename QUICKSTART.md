# CCA Study Tutor — Quick Start (5 Minutes)

## The Absolute Fastest Way to Get It Running

### Option A: Run on Vercel (Simplest)

1. **Create a Vercel account** → https://vercel.com/signup
2. **Fork the GitHub repo** (or create one with these files)
3. **Import to Vercel:**
   - Go to https://vercel.com/new
   - Select GitHub
   - Import the repo
   - Deploy (click Deploy)
4. **Open the link** — Your PWA is live! 🚀

**Share the link with anyone → they can study immediately**

---

### Option B: Run Locally (Dev)

```bash
# 1. Create a new React project
npx create-react-app cca-study-tutor
cd cca-study-tutor

# 2. Copy files into src/
# - Copy cca-study-tutor.jsx → src/App.jsx (replace existing)
# - Copy index.html → public/index.html (replace existing)
# - Copy manifest.json → public/manifest.json (create new)
# - Copy sw.js → public/sw.js (create new)

# 3. Start dev server
npm start

# 4. Open browser
# → http://localhost:3000
```

---

### Option C: Deploy to GitHub Pages (Free)

```bash
# 1. Create a new GitHub repo called "cca-study-tutor"

# 2. Clone the repo
git clone https://github.com/YOUR_USERNAME/cca-study-tutor.git
cd cca-study-tutor

# 3. Copy all files into the repo folder

# 4. Setup GitHub Pages in repo settings
#    → Settings → Pages → Source: main branch

# 5. Push to GitHub
git add .
git commit -m "Initial commit: CCA Study Tutor PWA"
git push origin main

# Your PWA will be live at:
# https://YOUR_USERNAME.github.io/cca-study-tutor
```

---

## What You Get Immediately

✅ **Dashboard** — See all 5 CCA domains with progress bars  
✅ **Flashcards** — Flip cards, rate confidence (1–5 stars)  
✅ **Practice Questions** — Scenario-based exam format  
✅ **Offline Mode** — Study anywhere, no internet needed  
✅ **Session Tracking** — History logged automatically  
✅ **Progress Saved** — Data persists in localStorage  

---

## First Study Session

1. **Open the app** (desktop/mobile)
2. **Click a domain card** (e.g., "Agentic Architecture")
3. **Choose a study mode:**
   - 📚 **Flashcards** — Quick concept review
   - ⚡ **Practice Questions** — Exam-style drills
4. **Complete the session** → Score saved, progress updated
5. **Repeat** for other domains

**Goal:** 4–5 sessions/week for 4 weeks before exam day

---

## Add More Content (Anytime)

Edit `cca-study-tutor.jsx`, find these arrays:

### Add a Flashcard
```javascript
{
  id: 'fc-1-X', // X = next number
  domain: 1,
  question: 'Your question?',
  answer: 'Your answer...',
  docketTip: 'How this relates to Docket...'
}
```

### Add a Practice Question
```javascript
{
  id: 'pq-1-X',
  domain: 1,
  scenario: 'Full scenario description...',
  options: [
    { id: 'a', text: 'Option A', correct: true },
    { id: 'b', text: 'Option B', correct: false },
  ],
  explanation: 'Why A is correct...',
  docketTip: 'Docket relevance...'
}
```

**Redeploy** → Changes live in seconds

---

## Key Files You Got

| File | What It Does |
|------|--------------|
| `cca-study-tutor.jsx` | All 5 screens, all logic, all state |
| `index.html` | PWA entry point (manifest + service worker) |
| `sw.js` | Offline magic (service worker) |
| `manifest.json` | Install button, icons, display settings |
| `README.md` | Full documentation |
| `QUICKSTART.md` | This file |

---

## Offline Setup (First Time Only)

1. **Visit the app online** (once)
2. **Service worker caches everything** automatically
3. **Go offline** (airplane mode, disconnect Wi-Fi)
4. **Open the app** → Works perfectly offline! ✈️

---

## Troubleshooting

**Q: "Blank screen, nothing shows"**  
A: Open DevTools (F12) → Console → Look for errors. Ensure React is imported.

**Q: "Offline indicator but everything still works"**  
A: That's correct! Service worker is working. Content is cached locally.

**Q: "How do I save my progress?"**  
A: Automatic! Completion of each session saves to localStorage. Persists until you clear browser data.

**Q: "Can I use this on phone?"**  
A: Yes! Install as app:
- **iPhone (Safari):** Share → Add to Home Screen
- **Android (Chrome):** Menu → Install app

---

## Next Steps

1. **Deploy** (Vercel / GitHub Pages / local server)
2. **Study** (4–5 sessions/week)
3. **Track progress** (mastery % goes up)
4. **Take practice exams** (aim for ≥75% accuracy)
5. **Pass the CCA exam!** 🎉

---

**That's it. You're ready.** Go build Docket knowledge! 🚀
