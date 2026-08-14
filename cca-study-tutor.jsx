import React, { useState, useEffect, useReducer } from 'react';

// ============================================================================
// CCA STUDY TUTOR PWA — Complete Application
// ============================================================================

// Content Data Model
const DOMAINS = [
  {
    id: 1,
    name: 'Agentic Architecture',
    acronym: 'AA',
    percent: 27,
    color: '#0D9488',
    description: 'Multi-agent orchestration patterns'
  },
  {
    id: 2,
    name: 'Claude Code Configuration',
    acronym: 'CC',
    percent: 20,
    color: '#0D9488',
    description: 'Tool setup and MCP workflows'
  },
  {
    id: 3,
    name: 'Prompt Engineering',
    acronym: 'PE',
    percent: 20,
    color: '#0D9488',
    description: 'Structured output and formatting'
  },
  {
    id: 4,
    name: 'Tool Design & MCP',
    acronym: 'TD',
    percent: 18,
    color: '#0D9488',
    description: 'MCP integration patterns'
  },
  {
    id: 5,
    name: 'Context Management',
    acronym: 'CM',
    percent: 15,
    color: '#0D9488',
    description: 'Token efficiency and reliability'
  }
];

const FLASHCARDS = [
  // Domain 1: Agentic Architecture
  {
    id: 'fc-1-1',
    domain: 1,
    question: 'What is the primary challenge in designing multi-agent systems for healthcare?',
    answer: 'Ensuring deterministic orchestration of agents while maintaining autonomy. In Docket, the care orchestrator must delegate to clinical agents (visit scheduling, patient data fetch, clinical decision support) without losing the ability to roll back or escalate decisions.',
    docketTip: 'Docket\'s agentic layer uses Claude\'s tool_use to ensure each agent call is logged for audit trails and error recovery.'
  },
  {
    id: 'fc-1-2',
    domain: 1,
    question: 'How do you handle agent failures in a clinical workflow?',
    answer: 'Implement fallback chains with exponential backoff. Log every agent invocation with timestamp, inputs, outputs. If an agent fails, escalate to the next agent in the sequence or raise an alert to the care orchestrator.',
    docketTip: 'Docket maintains a state machine for each patient workflow. Failed agents trigger orchestrator alerts; never silently retry in healthcare.'
  },
  {
    id: 'fc-1-3',
    domain: 1,
    question: 'What is the difference between agent autonomy and orchestrator control?',
    answer: 'Agent autonomy = ability to use tools and make decisions within a bounded scope (e.g., "fetch patient data within last 90 days"). Orchestrator control = the PWA decides which agents to invoke, in what order, and can override agent decisions.',
    docketTip: 'In Docket, agents are intentionally constrained. The care orchestrator is the sole decision-maker for clinical actions; agents provide data and recommendations only.'
  },

  // Domain 2: Claude Code Configuration
  {
    id: 'fc-2-1',
    domain: 2,
    question: 'What does Claude Code do?',
    answer: 'Claude Code is an agentic coding tool that lets developers delegate coding tasks to Claude from the command line, desktop app, or mobile app. It can read files, write code, run bash commands, and iterate based on feedback.',
    docketTip: 'At Docket, Claude Code accelerates feature iteration. Care orchestrator UI updates, validation logic, data migrations — all delegated to Claude with immediate feedback loops.'
  },
  {
    id: 'fc-2-2',
    domain: 2,
    question: 'How do you configure MCP servers in Claude Code?',
    answer: 'MCP servers are added via the mcp_servers parameter in API calls or via configuration files. Common servers: Asana (task management), Gmail (email), Google Drive (file access), Slack (messaging). Each server requires authentication and URL.',
    docketTip: 'Docket does not yet use MCP servers in production, but the architecture supports them. Future integrations: EHR API servers for deeper clinical data access.'
  },

  // Domain 3: Prompt Engineering
  {
    id: 'fc-3-1',
    domain: 3,
    question: 'What is a structured output in prompt engineering?',
    answer: 'A structured output is a response formatted as JSON, XML, or markdown tables, enabling deterministic parsing by downstream systems. Examples: JSON schema for medical recommendations, CSV for visit schedules, XML for clinical alerts.',
    docketTip: 'Docket\'s clinical decision support returns JSON with fields: {"recommendation": "...", "confidence": 0.95, "evidenceList": [...]}. Parsing never fails because structure is enforced in the prompt.'
  },
  {
    id: 'fc-3-2',
    domain: 3,
    question: 'How do you use examples to improve prompt accuracy?',
    answer: 'In-context learning: include 2-5 examples of input→output pairs before the actual query. Examples show the exact format, tone, and reasoning you want. Reduces hallucinations and improves consistency.',
    docketTip: 'Docket prompts for patient risk scoring include 3 examples of low-risk, medium-risk, and high-risk patients. Claude learns the pattern and scores new patients accurately.'
  }
];

const PRACTICE_QUESTIONS = [
  // Domain 1: Agentic Architecture
  {
    id: 'pq-1-1',
    domain: 1,
    scenario: 'A care orchestrator is managing a patient with Type 2 Diabetes and recent hypertension spike. The system has three agents available: (1) Patient data fetcher, (2) Clinical decision support, (3) Visit scheduler. The patient\'s last visit was 6 months ago and their BP is 160/95. Which agents must be invoked, and in what order?',
    options: [
      { id: 'a', text: 'Patient data → Clinical decision → Visit scheduler (if needed)', correct: true },
      { id: 'b', text: 'Visit scheduler → Patient data → Clinical decision', correct: false },
      { id: 'c', text: 'Clinical decision → Patient data (unnecessary, we have BP)', correct: false },
      { id: 'd', text: 'All three in parallel; order doesn\'t matter', correct: false }
    ],
    explanation: 'The correct sequence respects dependencies: data must precede decision, and decisions must precede scheduling. Parallel invocation risks race conditions in the clinical context where ordering is critical for patient safety.',
    docketTip: 'Docket enforces this dependency graph in the orchestrator state machine to prevent out-of-order agent calls. Patient data is always fetched first; decisions are made only after complete information.'
  },
  {
    id: 'pq-1-2',
    domain: 1,
    scenario: 'An agent fails to fetch patient medication history due to API timeout. The care orchestrator should:',
    options: [
      { id: 'a', text: 'Retry immediately; if still fails, log error and continue without history', correct: false },
      { id: 'b', text: 'Escalate to care orchestrator UI with an alert; pause the workflow', correct: true },
      { id: 'c', text: 'Use cached data from previous visit, even if outdated', correct: false },
      { id: 'd', text: 'Skip this step; the clinical decision agent can infer medications', correct: false }
    ],
    explanation: 'In healthcare, missing medication history is a critical gap that can lead to adverse events. Escalation to the care orchestrator is the safe choice; the human must decide how to proceed.',
    docketTip: 'Docket never silently falls back to stale data. Failed data fetches trigger blocking alerts to the care orchestrator. Patient safety > system automation.'
  },

  // Domain 2: Claude Code Configuration
  {
    id: 'pq-2-1',
    domain: 2,
    scenario: 'You\'re using Claude Code to build a new clinical validation endpoint. The task is: "Write a function that validates patient eligibility for the diabetes management program based on age, diagnosis, and BMI." What should you provide in the prompt?',
    options: [
      { id: 'a', text: 'Just the function signature; Claude will figure out the logic', correct: false },
      { id: 'b', text: 'Clear input/output spec, acceptance criteria, and 2-3 example cases (valid & invalid patients)', correct: true },
      { id: 'c', text: 'A reference to an academic paper on diabetes eligibility criteria', correct: false },
      { id: 'd', text: 'A vague description: "write something that checks if patients should be in the program"', correct: false }
    ],
    explanation: 'The most effective Claude Code prompts combine clear specs, acceptance criteria, and concrete examples. This eliminates ambiguity and enables Claude to iterate accurately.',
    docketTip: 'At Docket, every Claude Code task includes: 1) Input/output schema, 2) Edge cases (null values, boundary ages), 3) 2 example patients with expected results. This ensures validation logic is correct on the first iteration.'
  },

  // Domain 3: Prompt Engineering
  {
    id: 'pq-3-1',
    domain: 3,
    scenario: 'You\'re designing a prompt to generate structured clinical recommendations. The prompt should return JSON with fields: {"recommendation": "...", "confidence": 0–1, "evidenceList": [...]}. What\'s the biggest risk?',
    options: [
      { id: 'a', text: 'Claude might return different field names or structure', correct: true },
      { id: 'b', text: 'Claude will always follow the spec perfectly', correct: false },
      { id: 'c', text: 'The JSON will be too large to parse', correct: false },
      { id: 'd', text: 'Claude doesn\'t understand medical terminology', correct: false }
    ],
    explanation: 'Even with clear instructions, Claude may adapt field names, skip fields, or use nested structures you didn\'t expect. Mitigation: include a JSON example in the prompt, use schema validation after parsing, and test with edge cases.',
    docketTip: 'Docket always includes a complete JSON example in the prompt: {"recommendation": "Start GLP-1 agonist", "confidence": 0.88, "evidenceList": ["HbA1c 8.2%", "recent weight gain"]...}. This guarantees field consistency.'
  }
];

// Analytics / Instrumentation Helper
const fireEvent = (eventName, properties = {}) => {
  const event = {
    name: eventName,
    timestamp: new Date().toISOString(),
    ...properties
  };
  console.log('[ANALYTICS]', event);
  // In production: send to analytics service (Mixpanel, Segment, etc.)
};

// State Management Reducer
const initialState = {
  screen: 'dashboard',
  selectedDomain: null,
  sessionStartTime: null,
  sessionMode: null, // 'flashcards' or 'practice'
  currentCardIndex: 0,
  currentQuestionIndex: 0,
  cardFlipped: false,
  confidence: 0,
  practiceAnswer: null,
  practiceSubmitted: false,
  sessions: [], // Persisted to localStorage
  domainProgress: {}, // { domainId: { mastery: %, lastReview: timestamp } }
  offline: false
};

function appReducer(state, action) {
  switch (action.type) {
    case 'NAVIGATE':
      return { ...state, screen: action.payload, selectedDomain: action.domain || state.selectedDomain };
    case 'SELECT_DOMAIN':
      return { ...state, selectedDomain: action.payload };
    case 'START_SESSION':
      fireEvent('session_start', { domain: action.domain, mode: action.mode });
      return { ...state, sessionStartTime: Date.now(), sessionMode: action.mode, currentCardIndex: 0, currentQuestionIndex: 0 };
    case 'FLIP_CARD':
      return { ...state, cardFlipped: !state.cardFlipped };
    case 'SET_CONFIDENCE':
      fireEvent('flashcard_reviewed', { domain: state.selectedDomain, card_id: `fc-${state.selectedDomain}-${state.currentCardIndex}`, confidence: action.payload });
      return { ...state, confidence: action.payload };
    case 'NEXT_CARD':
      return { ...state, currentCardIndex: state.currentCardIndex + 1, cardFlipped: false, confidence: 0 };
    case 'PREV_CARD':
      return { ...state, currentCardIndex: Math.max(0, state.currentCardIndex - 1), cardFlipped: false, confidence: 0 };
    case 'SET_PRACTICE_ANSWER':
      return { ...state, practiceAnswer: action.payload };
    case 'SUBMIT_PRACTICE':
      const isCorrect = action.correct;
      fireEvent('practice_question_attempted', {
        domain: state.selectedDomain,
        question_id: `pq-${state.selectedDomain}-${state.currentQuestionIndex}`,
        correct: isCorrect,
        time_spent_sec: Math.round((Date.now() - state.sessionStartTime) / 1000)
      });
      return { ...state, practiceSubmitted: true };
    case 'NEXT_QUESTION':
      return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1, practiceAnswer: null, practiceSubmitted: false };
    case 'COMPLETE_SESSION':
      const sessionDuration = Math.round((Date.now() - state.sessionStartTime) / 1000);
      const newSession = {
        id: Date.now(),
        domain: state.selectedDomain,
        domainName: DOMAINS.find(d => d.id === state.selectedDomain)?.name,
        mode: state.sessionMode,
        duration: sessionDuration,
        timestamp: new Date().toISOString(),
        score: state.sessionMode === 'practice' ? `${state.currentQuestionIndex}/5` : `${state.currentCardIndex} cards`
      };
      fireEvent('session_completed', { domain: state.selectedDomain, duration: sessionDuration, mode: state.sessionMode });
      const updatedSessions = [...state.sessions, newSession].slice(-10);
      localStorage.setItem('ccaSessions', JSON.stringify(updatedSessions));
      return { ...state, sessions: updatedSessions, screen: 'session-summary', sessionStartTime: null };
    case 'SET_OFFLINE':
      return { ...state, offline: action.payload };
    case 'LOAD_SESSIONS':
      return { ...state, sessions: action.payload };
    default:
      return state;
  }
}

// ============================================================================
// Main PWA Component
// ============================================================================

export default function CCAStudyTutor() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [sessionTimer, setSessionTimer] = useState(0);

  // Load persisted data on mount
  useEffect(() => {
    const savedSessions = localStorage.getItem('ccaSessions');
    if (savedSessions) {
      dispatch({ type: 'LOAD_SESSIONS', payload: JSON.parse(savedSessions) });
    }
    
    // Service worker registration (production)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        console.log('Service worker not available (dev mode)');
      });
    }

    // Detect offline status
    const handleOnline = () => dispatch({ type: 'SET_OFFLINE', payload: false });
    const handleOffline = () => dispatch({ type: 'SET_OFFLINE', payload: true });
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Session timer
  useEffect(() => {
    if (!state.sessionStartTime) {
      setSessionTimer(0);
      return;
    }
    const interval = setInterval(() => {
      setSessionTimer(Math.floor((Date.now() - state.sessionStartTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [state.sessionStartTime]);

  const formatTime = (sec) => {
    const min = Math.floor(sec / 60);
    const s = sec % 60;
    return `${min.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getDomainData = (domainId) => DOMAINS.find(d => d.id === domainId);
  const getDomainFlashcards = (domainId) => FLASHCARDS.filter(f => f.domain === domainId);
  const getDomainQuestions = (domainId) => PRACTICE_QUESTIONS.filter(q => q.domain === domainId);

  const calculateMastery = (domainId) => {
    const domainSessions = state.sessions.filter(s => s.domain === domainId);
    if (domainSessions.length === 0) return 0;
    
    // Simple calculation: avg of last 3 sessions, capped at 100
    const recentSessions = domainSessions.slice(-3);
    const avgScore = recentSessions.reduce((sum, s) => {
      const score = parseInt(s.score.split('/')[0]) || 0;
      const max = parseInt(s.score.split('/')[1]) || 5;
      return sum + (max > 0 ? (score / max) * 100 : 0);
    }, 0) / recentSessions.length;
    
    return Math.min(100, Math.round(avgScore));
  };

  // ========================================================================
  // SCREEN: Dashboard
  // ========================================================================
  if (state.screen === 'dashboard') {
    return (
      <div style={{ background: '#F8FAFC', minHeight: '100vh', padding: '0' }}>
        <div style={{ background: '#0F172A', color: 'white', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '18px', fontWeight: 500 }}>CCA Study Tutor</div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px' }}>
            {state.offline && <span>📡 Offline</span>}
          </div>
        </div>

        <div style={{ padding: '1rem 1.25rem', background: 'white', borderBottom: '0.5px solid #E2E8F0', marginBottom: '1rem' }}>
          <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '12px', color: '#0F172A' }}>Domain Progress</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            {DOMAINS.map(d => {
              const mastery = calculateMastery(d.id);
              return (
                <div key={d.id} style={{ background: '#F1F5F9', padding: '12px', borderRadius: '8px', cursor: 'pointer', border: '0.5px solid #E2E8F0' }} onClick={() => { dispatch({ type: 'SELECT_DOMAIN', payload: d.id }); dispatch({ type: 'NAVIGATE', payload: 'study-selector' }); }}>
                  <div style={{ fontSize: '12px', color: '#475569', marginBottom: '6px', fontWeight: 500 }}>{d.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, height: '6px', background: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${mastery}%`, background: '#0D9488', transition: 'width 0.3s' }} />
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: '#0D9488' }}>{mastery}%</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '12px', color: '#0F172A' }}>Recent Sessions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {state.sessions.slice().reverse().slice(0, 5).map((session, i) => (
              <div key={i} style={{ background: 'white', padding: '12px', borderRadius: '8px', border: '0.5px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 500, color: '#0F172A' }}>{session.domainName}</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>{new Date(session.timestamp).toLocaleDateString()}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13px', fontWeight: 500, color: '#0D9488' }}>{session.score}</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>{Math.floor(session.duration / 60)} min</div>
                </div>
              </div>
            ))}
            {state.sessions.length === 0 && <div style={{ padding: '20px', textAlign: 'center', color: '#94A3B8', fontSize: '12px' }}>No sessions yet. Start studying!</div>}
          </div>
        </div>
      </div>
    );
  }

  // ========================================================================
  // SCREEN: Study Selector
  // ========================================================================
  if (state.screen === 'study-selector') {
    const domain = getDomainData(state.selectedDomain);
    return (
      <div style={{ background: '#F8FAFC', minHeight: '100vh', padding: '0' }}>
        <div style={{ background: '#0F172A', color: 'white', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'dashboard' })} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px' }}>←</button>
          <div style={{ fontSize: '16px', fontWeight: 500 }}>{domain?.name}</div>
        </div>

        <div style={{ padding: '1.5rem 1.25rem' }}>
          <div style={{ fontSize: '14px', color: '#475569', marginBottom: '1rem' }}>Choose your study mode</div>

          <button onClick={() => { dispatch({ type: 'START_SESSION', domain: state.selectedDomain, mode: 'flashcards' }); dispatch({ type: 'NAVIGATE', payload: 'flashcards' }); }} style={{ width: '100%', padding: '1.25rem', background: 'white', border: '0.5px solid #E2E8F0', borderRadius: '12px', marginBottom: '12px', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <span style={{ fontSize: '18px' }}>📚</span>
              <div style={{ fontSize: '15px', fontWeight: 500, color: '#0F172A' }}>Flashcards</div>
            </div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>Review key concepts with spaced recall</div>
          </button>

          <button onClick={() => { dispatch({ type: 'START_SESSION', domain: state.selectedDomain, mode: 'practice' }); dispatch({ type: 'NAVIGATE', payload: 'practice' }); }} style={{ width: '100%', padding: '1.25rem', background: 'white', border: '0.5px solid #E2E8F0', borderRadius: '12px', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <span style={{ fontSize: '18px' }}>⚡</span>
              <div style={{ fontSize: '15px', fontWeight: 500, color: '#0F172A' }}>Practice Questions</div>
            </div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>Scenario-based exam format drills</div>
          </button>
        </div>
      </div>
    );
  }

  // ========================================================================
  // SCREEN: Flashcards
  // ========================================================================
  if (state.screen === 'flashcards') {
    const cards = getDomainFlashcards(state.selectedDomain);
    const card = cards[state.currentCardIndex];
    const domain = getDomainData(state.selectedDomain);

    if (!card) {
      return (
        <div style={{ background: '#F8FAFC', minHeight: '100vh', padding: '0' }}>
          <div style={{ background: '#0F172A', color: 'white', padding: '1rem 1.25rem' }}>
            <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'study-selector' })} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px' }}>←</button>
          </div>
          <div style={{ padding: '2rem 1.25rem', textAlign: 'center' }}>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#0F172A', marginBottom: '8px' }}>No flashcards yet for this domain</div>
            <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'study-selector' })} style={{ marginTop: '1rem', padding: '12px 24px', background: '#0D9488', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>Back to Domain</button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ background: '#F8FAFC', minHeight: '100vh', padding: '0' }}>
        <div style={{ background: '#0F172A', color: 'white', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'study-selector' })} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px' }}>←</button>
          <div style={{ fontSize: '13px' }}>{state.currentCardIndex + 1} / {cards.length}</div>
          <div style={{ fontSize: '14px', fontWeight: 500 }}>{formatTime(sessionTimer)}</div>
        </div>

        <div style={{ padding: '1.5rem 1.25rem' }}>
          <div onClick={() => dispatch({ type: 'FLIP_CARD' })} style={{ background: 'white', border: '2px solid #0D9488', borderRadius: '12px', padding: '2rem 1.5rem', minHeight: '240px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '1rem', fontWeight: 500 }}>{state.cardFlipped ? 'ANSWER' : 'QUESTION'}</div>
            <div style={{ fontSize: state.cardFlipped ? '13px' : '15px', fontWeight: state.cardFlipped ? 400 : 500, color: '#0F172A', lineHeight: '1.6' }}>
              {state.cardFlipped ? card.answer : card.question}
            </div>
            <div style={{ fontSize: '12px', color: '#0D9488', marginTop: '1rem' }}>(tap to flip)</div>
          </div>

          {state.cardFlipped && (
            <>
              <div style={{ background: '#E1F5EE', border: '0.5px solid #0D9488', borderRadius: '8px', padding: '12px', marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '11px', fontWeight: 500, color: '#0D9488', marginBottom: '4px' }}>💡 Docket Integration</div>
                <div style={{ fontSize: '12px', color: '#065F46' }}>{card.docketTip}</div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '12px', fontWeight: 500, color: '#0F172A', marginBottom: '8px' }}>Rate your confidence</div>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  {[1, 2, 3, 4, 5].map(stars => (
                    <button key={stars} onClick={() => dispatch({ type: 'SET_CONFIDENCE', payload: stars })} style={{ fontSize: '20px', background: 'transparent', border: 'none', cursor: 'pointer', opacity: state.confidence >= stars ? 1 : 0.4 }}>★</button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => dispatch({ type: 'PREV_CARD' })} disabled={state.currentCardIndex === 0} style={{ flex: 1, padding: '12px', background: state.currentCardIndex === 0 ? '#E2E8F0' : 'white', border: '0.5px solid #E2E8F0', borderRadius: '8px', cursor: state.currentCardIndex === 0 ? 'default' : 'pointer', fontWeight: 500, color: '#0F172A' }}>← Previous</button>
            {state.currentCardIndex === cards.length - 1 ? (
              <button onClick={() => dispatch({ type: 'COMPLETE_SESSION' })} style={{ flex: 1, padding: '12px', background: '#0D9488', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>Complete Session</button>
            ) : (
              <button onClick={() => dispatch({ type: 'NEXT_CARD' })} style={{ flex: 1, padding: '12px', background: '#0D9488', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>Next →</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ========================================================================
  // SCREEN: Practice Questions
  // ========================================================================
  if (state.screen === 'practice') {
    const questions = getDomainQuestions(state.selectedDomain);
    const question = questions[state.currentQuestionIndex];

    if (!question) {
      return (
        <div style={{ background: '#F8FAFC', minHeight: '100vh', padding: '0' }}>
          <div style={{ background: '#0F172A', color: 'white', padding: '1rem 1.25rem' }}>
            <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'study-selector' })} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px' }}>←</button>
          </div>
          <div style={{ padding: '2rem 1.25rem', textAlign: 'center' }}>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#0F172A', marginBottom: '8px' }}>No practice questions yet for this domain</div>
            <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'study-selector' })} style={{ marginTop: '1rem', padding: '12px 24px', background: '#0D9488', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>Back to Domain</button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ background: '#F8FAFC', minHeight: '100vh', padding: '0' }}>
        <div style={{ background: '#0F172A', color: 'white', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'study-selector' })} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px' }}>←</button>
          <div style={{ fontSize: '14px', fontWeight: 500 }}>Practice Question</div>
          <div style={{ fontSize: '14px', fontWeight: 500 }}>{formatTime(sessionTimer)}</div>
        </div>

        <div style={{ padding: '1.5rem 1.25rem' }}>
          <div style={{ background: 'white', border: '0.5px solid #E2E8F0', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '12px', fontWeight: 500, color: '#0D9488', marginBottom: '8px', textTransform: 'uppercase' }}>Scenario</div>
            <div style={{ fontSize: '14px', color: '#0F172A', lineHeight: '1.6' }}>{question.scenario}</div>
          </div>

          <div style={{ fontSize: '12px', fontWeight: 500, color: '#0F172A', marginBottom: '12px' }}>Select the correct answer</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
            {question.options.map(opt => (
              <label key={opt.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: state.practiceAnswer === opt.id ? '#E1F5EE' : 'white', border: `1px ${state.practiceAnswer === opt.id ? 'solid #0D9488' : 'solid #E2E8F0'}`, borderRadius: '8px', cursor: state.practiceSubmitted ? 'default' : 'pointer' }}>
                <input type="radio" name="answer" checked={state.practiceAnswer === opt.id} onChange={() => dispatch({ type: 'SET_PRACTICE_ANSWER', payload: opt.id })} disabled={state.practiceSubmitted} style={{ cursor: 'pointer' }} />
                <span style={{ fontSize: '13px', color: '#0F172A' }}>{opt.text}</span>
              </label>
            ))}
          </div>

          {state.practiceSubmitted && (
            <div style={{ background: state.practiceAnswer === question.options.find(o => o.correct).id ? '#ECFDF5' : '#FEF2F2', border: `0.5px solid ${state.practiceAnswer === question.options.find(o => o.correct).id ? '#10B981' : '#EF4444'}`, borderRadius: '8px', padding: '12px', marginBottom: '1rem' }}>
              <div style={{ fontSize: '12px', fontWeight: 500, color: state.practiceAnswer === question.options.find(o => o.correct).id ? '#047857' : '#DC2626', marginBottom: '8px' }}>
                {state.practiceAnswer === question.options.find(o => o.correct).id ? '✓ Correct' : '✗ Incorrect'}
              </div>
              <div style={{ fontSize: '12px', color: state.practiceAnswer === question.options.find(o => o.correct).id ? '#065F46' : '#7F1D1D', lineHeight: '1.5', marginBottom: '8px' }}>{question.explanation}</div>
              <div style={{ fontSize: '11px', background: 'rgba(0,0,0,0.05)', padding: '8px', borderRadius: '4px', fontStyle: 'italic' }}>💡 {question.docketTip}</div>
            </div>
          )}

          {!state.practiceSubmitted ? (
            <button onClick={() => { if (state.practiceAnswer) dispatch({ type: 'SUBMIT_PRACTICE', correct: state.practiceAnswer === question.options.find(o => o.correct).id }); }} disabled={!state.practiceAnswer} style={{ width: '100%', padding: '12px', background: state.practiceAnswer ? '#0D9488' : '#E2E8F0', color: state.practiceAnswer ? 'white' : '#64748B', border: 'none', borderRadius: '8px', cursor: state.practiceAnswer ? 'pointer' : 'default', fontWeight: 500 }}>
              Submit Answer
            </button>
          ) : (
            <button onClick={() => { if (state.currentQuestionIndex < questions.length - 1) dispatch({ type: 'NEXT_QUESTION' }); else dispatch({ type: 'COMPLETE_SESSION' }); }} style={{ width: '100%', padding: '12px', background: '#0D9488', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>
              {state.currentQuestionIndex === questions.length - 1 ? 'Complete Session' : 'Next Question'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ========================================================================
  // SCREEN: Session Summary
  // ========================================================================
  if (state.screen === 'session-summary') {
    const lastSession = state.sessions[state.sessions.length - 1];
    return (
      <div style={{ background: '#F8FAFC', minHeight: '100vh', padding: '0' }}>
        <div style={{ background: '#0F172A', color: 'white', padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '16px', fontWeight: 500 }}>Session Complete</div>
        </div>

        <div style={{ padding: '1.5rem 1.25rem' }}>
          <div style={{ background: '#ECFDF5', border: '0.5px solid #10B981', borderRadius: '12px', padding: '1.5rem', textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '24px', fontWeight: 500, color: '#047857', marginBottom: '8px' }}>Great work!</div>
            <div style={{ fontSize: '13px', color: '#065F46', marginBottom: '1.5rem' }}>Your study session has been logged to your progress dashboard.</div>
            {lastSession && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '1rem' }}>
                <div style={{ background: 'white', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>Session time</div>
                  <div style={{ fontSize: '16px', fontWeight: 500, color: '#0F172A' }}>{Math.floor(lastSession.duration / 60)} min</div>
                </div>
                <div style={{ background: 'white', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>Domain</div>
                  <div style={{ fontSize: '14px', fontWeight: 500, color: '#0F172A' }}>{lastSession.domainName}</div>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'dashboard' })} style={{ width: '100%', padding: '12px', background: '#0D9488', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>Back to Dashboard</button>
            <button onClick={() => dispatch({ type: 'NAVIGATE', payload: 'study-selector' })} style={{ width: '100%', padding: '12px', background: 'white', color: '#0D9488', border: '1px solid #0D9488', borderRadius: '8px', cursor: 'pointer', fontWeight: 500 }}>Study Another Domain</button>
          </div>
        </div>
      </div>
    );
  }

  return <div>Loading...</div>;
}
