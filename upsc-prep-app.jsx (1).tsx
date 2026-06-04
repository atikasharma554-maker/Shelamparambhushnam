import { useState, useEffect, useRef } from "react";

const SYLLABUS = {
  "Prelims": {
    "General Studies Paper I": [
      "History of India & Indian National Movement",
      "Indian & World Geography",
      "Indian Polity & Governance",
      "Economic & Social Development",
      "Environment & Ecology",
      "General Science",
      "Current Events of National & International Importance"
    ],
    "CSAT Paper II": [
      "Comprehension",
      "Interpersonal Skills & Communication",
      "Logical Reasoning & Analytical Ability",
      "Decision Making & Problem Solving",
      "General Mental Ability",
      "Basic Numeracy",
      "Data Interpretation"
    ]
  },
  "Mains GS": {
    "GS Paper I": [
      "Indian Heritage & Culture",
      "History & Geography of World",
      "Indian Society",
      "Social Empowerment",
      "Communalism, Regionalism & Secularism",
      "Urbanization & Migration"
    ],
    "GS Paper II": [
      "Indian Constitution & Polity",
      "Social Justice",
      "International Relations",
      "Governance & E-governance",
      "Bilateral Relations",
      "Effect of Policies on Development"
    ],
    "GS Paper III": [
      "Indian Economy & Planning",
      "Agriculture",
      "Science & Technology",
      "Environment, Ecology & Bio-diversity",
      "Disaster Management",
      "Security & Internal Security"
    ],
    "GS Paper IV": [
      "Ethics & Human Interface",
      "Attitude & Aptitude",
      "Emotional Intelligence",
      "Contributions of Moral Thinkers",
      "Public Administration Values",
      "Case Studies in Ethics"
    ]
  },
  "Optional": {
    "Common Optionals": [
      "Public Administration",
      "Sociology",
      "History",
      "Geography",
      "Political Science & IR",
      "Economics",
      "Anthropology",
      "Psychology",
      "Law"
    ]
  }
};

const PIB_CATEGORIES = [
  "Economy & Finance", "Science & Technology", "Agriculture",
  "Environment", "Health", "Education", "Defence",
  "Infrastructure", "Social Issues", "International Affairs"
];

const CURRENT_AFFAIRS_TOPICS = [
  { title: "India's Green Hydrogen Mission", category: "Environment", date: "Jun 2026", important: true },
  { title: "New Education Policy Updates", category: "Education", date: "Jun 2026", important: true },
  { title: "RBI Monetary Policy Review", category: "Economy & Finance", date: "Jun 2026", important: true },
  { title: "ISRO's Latest Space Mission", category: "Science & Technology", date: "May 2026", important: true },
  { title: "India-ASEAN Summit Outcomes", category: "International Affairs", date: "May 2026", important: false },
  { title: "PM Gati Shakti Updates", category: "Infrastructure", date: "May 2026", important: false },
  { title: "One Health Framework India", category: "Health", date: "May 2026", important: true },
  { title: "National Quantum Mission Progress", category: "Science & Technology", date: "Apr 2026", important: true },
];

const MOTIVATIONAL_QUOTES = [
  "Success is the sum of small efforts, repeated day in and day out.",
  "The UPSC journey is a marathon, not a sprint. Stay consistent.",
  "Every topic you master brings you closer to IAS.",
  "Discipline is the bridge between goals and accomplishment.",
  "Knowledge is not power. Applied knowledge is power."
];

export default function UPSCApp() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [progress, setProgress] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upsc_progress") || "{}"); } catch { return {}; }
  });
  const [pibNotes, setPibNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upsc_pib_notes") || "[]"); } catch { return []; }
  });
  const [studyLog, setStudyLog] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upsc_study_log") || "[]"); } catch { return []; }
  });
  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [newNote, setNewNote] = useState({ title: "", category: "", content: "" });
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [quoteIdx] = useState(() => Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSecs, setTimerSecs] = useState(0);
  const timerRef = useRef(null);
  const [expandedSection, setExpandedSection] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    localStorage.setItem("upsc_progress", JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem("upsc_pib_notes", JSON.stringify(pibNotes));
  }, [pibNotes]);

  useEffect(() => {
    localStorage.setItem("upsc_study_log", JSON.stringify(studyLog));
  }, [studyLog]);

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => setTimerSecs(s => s + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timerRunning]);

  const toggleTopic = (key) => {
    setProgress(p => ({ ...p, [key]: !p[key] }));
  };

  const getTotalTopics = () => {
    let total = 0;
    Object.values(SYLLABUS).forEach(papers => Object.values(papers).forEach(topics => total += topics.length));
    return total;
  };

  const getCompletedTopics = () => Object.values(progress).filter(Boolean).length;

  const formatTime = (s) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const logStudy = () => {
    const mins = Math.floor(timerSecs / 60);
    if (mins < 1) return;
    const today = new Date().toLocaleDateString("en-IN");
    setStudyLog(l => [{ date: today, minutes: mins }, ...l.slice(0, 29)]);
    setTodayMinutes(m => m + mins);
    setTimerSecs(0);
    setTimerRunning(false);
  };

  const askAI = async () => {
    if (!aiInput.trim()) return;
    setAiLoading(true);
    setAiResponse("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "You are an expert UPSC mentor. Provide concise, exam-focused answers. Format with bullet points when listing. Highlight key terms. Keep answers under 300 words unless asked to elaborate.",
          messages: [{ role: "user", content: aiInput }]
        })
      });
      const data = await res.json();
      setAiResponse(data.content?.[0]?.text || "No response received.");
    } catch (e) {
      setAiResponse("Error connecting. Please try again.");
    }
    setAiLoading(false);
  };

  const addPibNote = () => {
    if (!newNote.title || !newNote.content) return;
    setPibNotes(n => [{ ...newNote, id: Date.now(), date: new Date().toLocaleDateString("en-IN") }, ...n]);
    setNewNote({ title: "", category: "", content: "" });
    setShowNoteForm(false);
  };

  const overallPct = Math.round((getCompletedTopics() / getTotalTopics()) * 100);
  const weekStudy = studyLog.slice(0, 7).reduce((a, b) => a + b.minutes, 0);

  const filteredAffairs = CURRENT_AFFAIRS_TOPICS.filter(t =>
    (selectedFilter === "All" || t.category === selectedFilter) &&
    (searchTerm === "" || t.title.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0e1a",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#e8dcc8",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Background texture */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(ellipse at 20% 50%, rgba(180,120,40,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(60,100,180,0.06) 0%, transparent 50%)",
      }} />

      {/* Header */}
      <header style={{
        background: "rgba(10,14,26,0.95)",
        borderBottom: "1px solid rgba(180,140,60,0.3)",
        padding: "0 24px",
        position: "sticky", top: 0, zIndex: 100,
        backdropFilter: "blur(12px)"
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "linear-gradient(135deg, #c8942a, #e8b84b)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: "bold", color: "#0a0e1a"
            }}>U</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: "bold", letterSpacing: 2, color: "#e8b84b" }}>UPSC PREP</div>
              <div style={{ fontSize: 10, color: "#8a7a5a", letterSpacing: 3 }}>CIVIL SERVICES COMPANION</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {[
              { id: "dashboard", label: "📊 Dashboard" },
              { id: "syllabus", label: "📚 Syllabus" },
              { id: "current-affairs", label: "📰 Current Affairs" },
              { id: "pib", label: "🏛 PIB Notes" },
              { id: "ai-mentor", label: "🤖 AI Mentor" },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                padding: "6px 14px", borderRadius: 6, border: "none", cursor: "pointer",
                fontSize: 11, fontFamily: "inherit", letterSpacing: 0.5,
                background: activeTab === tab.id ? "rgba(200,148,42,0.2)" : "transparent",
                color: activeTab === tab.id ? "#e8b84b" : "#8a7a5a",
                borderBottom: activeTab === tab.id ? "2px solid #c8942a" : "2px solid transparent",
                transition: "all 0.2s"
              }}>{tab.label}</button>
            ))}
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 24px 80px", position: "relative", zIndex: 1 }}>

        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 22, color: "#e8b84b", marginBottom: 4 }}>Good day, Aspirant 🎯</div>
              <div style={{ fontSize: 13, color: "#8a7a5a", fontStyle: "italic" }}>"{MOTIVATIONAL_QUOTES[quoteIdx]}"</div>
            </div>

            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Syllabus Done", value: `${overallPct}%`, sub: `${getCompletedTopics()}/${getTotalTopics()} topics`, color: "#4ade80" },
                { label: "This Week", value: `${weekStudy}m`, sub: "study time", color: "#60a5fa" },
                { label: "PIB Notes", value: pibNotes.length, sub: "saved notes", color: "#c8942a" },
                { label: "Today", value: `${todayMinutes}m`, sub: "studied", color: "#f472b6" },
              ].map(s => (
                <div key={s.label} style={{
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 12, padding: "20px 16px", textAlign: "center"
                }}>
                  <div style={{ fontSize: 28, fontWeight: "bold", color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: "#e8dcc8", marginTop: 4, letterSpacing: 1 }}>{s.label}</div>
                  <div style={{ fontSize: 10, color: "#6a5a3a", marginTop: 2 }}>{s.sub}</div>
                </div>
              ))}
            </div>

            {/* Progress bar + Timer */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12, padding: 20
              }}>
                <div style={{ fontSize: 13, color: "#8a7a5a", marginBottom: 12, letterSpacing: 1 }}>OVERALL SYLLABUS PROGRESS</div>
                {Object.entries(SYLLABUS).map(([exam, papers]) => {
                  let total = 0, done = 0;
                  Object.entries(papers).forEach(([paper, topics]) => topics.forEach(t => {
                    total++;
                    if (progress[`${exam}__${paper}__${t}`]) done++;
                  }));
                  const pct = total ? Math.round((done / total) * 100) : 0;
                  return (
                    <div key={exam} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 12 }}>
                        <span style={{ color: "#e8dcc8" }}>{exam}</span>
                        <span style={{ color: "#c8942a" }}>{pct}%</span>
                      </div>
                      <div style={{ height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 99 }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #c8942a, #e8b84b)", borderRadius: 99, transition: "width 0.5s" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12, padding: 20, textAlign: "center"
              }}>
                <div style={{ fontSize: 13, color: "#8a7a5a", marginBottom: 16, letterSpacing: 1 }}>STUDY TIMER</div>
                <div style={{ fontSize: 44, fontVariantNumeric: "tabular-nums", color: "#e8b84b", marginBottom: 16, letterSpacing: 2 }}>
                  {formatTime(timerSecs)}
                </div>
                <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                  <button onClick={() => setTimerRunning(r => !r)} style={{
                    padding: "10px 24px", borderRadius: 8, border: "1px solid #c8942a",
                    background: timerRunning ? "rgba(200,148,42,0.15)" : "rgba(200,148,42,0.3)",
                    color: "#e8b84b", cursor: "pointer", fontFamily: "inherit", fontSize: 12
                  }}>{timerRunning ? "⏸ Pause" : "▶ Start"}</button>
                  <button onClick={logStudy} style={{
                    padding: "10px 24px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)",
                    background: "transparent", color: "#8a7a5a", cursor: "pointer", fontFamily: "inherit", fontSize: 12
                  }}>✓ Log</button>
                  <button onClick={() => { setTimerSecs(0); setTimerRunning(false); }} style={{
                    padding: "10px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)",
                    background: "transparent", color: "#6a5a3a", cursor: "pointer", fontFamily: "inherit", fontSize: 12
                  }}>↺</button>
                </div>
                {studyLog.length > 0 && (
                  <div style={{ marginTop: 16, fontSize: 11, color: "#6a5a3a" }}>
                    Last 3 sessions: {studyLog.slice(0, 3).map(l => `${l.minutes}m`).join(", ")}
                  </div>
                )}
              </div>
            </div>

            {/* Quick access current affairs */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 13, color: "#8a7a5a", marginBottom: 14, letterSpacing: 1 }}>IMPORTANT CURRENT AFFAIRS</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {CURRENT_AFFAIRS_TOPICS.filter(t => t.important).slice(0, 4).map(t => (
                  <div key={t.title} style={{
                    padding: "12px 14px", borderRadius: 8,
                    background: "rgba(200,148,42,0.06)", border: "1px solid rgba(200,148,42,0.15)",
                    display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8
                  }}>
                    <div>
                      <div style={{ fontSize: 12, color: "#e8dcc8", lineHeight: 1.4 }}>{t.title}</div>
                      <div style={{ fontSize: 10, color: "#6a5a3a", marginTop: 4 }}>{t.category} • {t.date}</div>
                    </div>
                    <span style={{
                      fontSize: 9, padding: "2px 6px", borderRadius: 4,
                      background: "rgba(200,148,42,0.2)", color: "#c8942a", whiteSpace: "nowrap"
                    }}>★ IMP</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SYLLABUS TRACKER */}
        {activeTab === "syllabus" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 20, color: "#e8b84b", marginBottom: 4 }}>Syllabus Tracker</div>
                <div style={{ fontSize: 12, color: "#6a5a3a" }}>Check off topics as you complete them</div>
              </div>
              <div style={{
                padding: "8px 18px", borderRadius: 20, background: "rgba(200,148,42,0.15)",
                border: "1px solid rgba(200,148,42,0.3)", fontSize: 13, color: "#e8b84b"
              }}>{getCompletedTopics()}/{getTotalTopics()} completed</div>
            </div>

            {Object.entries(SYLLABUS).map(([exam, papers]) => (
              <div key={exam} style={{ marginBottom: 20 }}>
                <div style={{
                  fontSize: 14, color: "#c8942a", letterSpacing: 2, padding: "10px 0",
                  borderBottom: "1px solid rgba(200,148,42,0.2)", marginBottom: 14
                }}>{exam.toUpperCase()}</div>
                {Object.entries(papers).map(([paper, topics]) => {
                  const key = `${exam}__${paper}`;
                  const done = topics.filter(t => progress[`${key}__${t}`]).length;
                  return (
                    <div key={paper} style={{
                      background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)",
                      borderRadius: 10, marginBottom: 10, overflow: "hidden"
                    }}>
                      <div
                        onClick={() => setExpandedSection(expandedSection === key ? null : key)}
                        style={{
                          padding: "14px 18px", cursor: "pointer",
                          display: "flex", justifyContent: "space-between", alignItems: "center",
                          background: expandedSection === key ? "rgba(200,148,42,0.06)" : "transparent"
                        }}
                      >
                        <div style={{ fontSize: 13, color: "#e8dcc8" }}>{paper}</div>
                        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                          <div style={{ fontSize: 11, color: "#8a7a5a" }}>{done}/{topics.length}</div>
                          <div style={{ width: 60, height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 99 }}>
                            <div style={{ height: "100%", width: `${(done / topics.length) * 100}%`, background: "#c8942a", borderRadius: 99 }} />
                          </div>
                          <span style={{ color: "#6a5a3a", fontSize: 12 }}>{expandedSection === key ? "▲" : "▼"}</span>
                        </div>
                      </div>
                      {expandedSection === key && (
                        <div style={{ padding: "4px 18px 14px" }}>
                          {topics.map(topic => {
                            const topicKey = `${key}__${topic}`;
                            return (
                              <div
                                key={topic}
                                onClick={() => toggleTopic(topicKey)}
                                style={{
                                  display: "flex", alignItems: "center", gap: 10,
                                  padding: "8px 0", cursor: "pointer",
                                  borderBottom: "1px solid rgba(255,255,255,0.04)"
                                }}
                              >
                                <div style={{
                                  width: 18, height: 18, borderRadius: 4,
                                  border: `1.5px solid ${progress[topicKey] ? "#c8942a" : "rgba(255,255,255,0.2)"}`,
                                  background: progress[topicKey] ? "rgba(200,148,42,0.3)" : "transparent",
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                  flexShrink: 0, transition: "all 0.15s"
                                }}>
                                  {progress[topicKey] && <span style={{ fontSize: 11, color: "#e8b84b" }}>✓</span>}
                                </div>
                                <span style={{
                                  fontSize: 12, color: progress[topicKey] ? "#6a5a3a" : "#e8dcc8",
                                  textDecoration: progress[topicKey] ? "line-through" : "none",
                                  transition: "all 0.15s"
                                }}>{topic}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* CURRENT AFFAIRS */}
        {activeTab === "current-affairs" && (
          <div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 20, color: "#e8b84b", marginBottom: 4 }}>Current Affairs</div>
              <div style={{ fontSize: 12, color: "#6a5a3a" }}>Stay updated on important national & international events</div>
            </div>

            {/* Search + Filter */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              <input
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search topics..."
                style={{
                  flex: 1, padding: "10px 16px", borderRadius: 8,
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  color: "#e8dcc8", fontFamily: "inherit", fontSize: 12, outline: "none"
                }}
              />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {["All", ...PIB_CATEGORIES.slice(0, 7)].map(cat => (
                <button key={cat} onClick={() => setSelectedFilter(cat)} style={{
                  padding: "5px 14px", borderRadius: 20, border: "1px solid",
                  borderColor: selectedFilter === cat ? "#c8942a" : "rgba(255,255,255,0.1)",
                  background: selectedFilter === cat ? "rgba(200,148,42,0.15)" : "transparent",
                  color: selectedFilter === cat ? "#e8b84b" : "#8a7a5a",
                  cursor: "pointer", fontFamily: "inherit", fontSize: 11
                }}>{cat}</button>
              ))}
            </div>

            {filteredAffairs.map((item, i) => (
              <div key={i} style={{
                padding: 18, borderRadius: 10, marginBottom: 12,
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)",
                display: "flex", justifyContent: "space-between", alignItems: "flex-start"
              }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    {item.important && <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 4, background: "rgba(200,148,42,0.2)", color: "#c8942a" }}>★ IMPORTANT</span>}
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "rgba(255,255,255,0.06)", color: "#8a7a5a" }}>{item.category}</span>
                  </div>
                  <div style={{ fontSize: 14, color: "#e8dcc8", marginBottom: 4 }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: "#6a5a3a" }}>{item.date}</div>
                </div>
                <button
                  onClick={() => { setAiInput(`Explain "${item.title}" for UPSC exam`); setActiveTab("ai-mentor"); }}
                  style={{
                    padding: "6px 14px", borderRadius: 6, border: "1px solid rgba(200,148,42,0.3)",
                    background: "rgba(200,148,42,0.08)", color: "#c8942a",
                    cursor: "pointer", fontFamily: "inherit", fontSize: 11, whiteSpace: "nowrap"
                  }}>Ask AI →</button>
              </div>
            ))}
          </div>
        )}

        {/* PIB NOTES */}
        {activeTab === "pib" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 20, color: "#e8b84b", marginBottom: 4 }}>PIB Notes</div>
                <div style={{ fontSize: 12, color: "#6a5a3a" }}>Press Information Bureau — Save & organize your notes</div>
              </div>
              <button onClick={() => setShowNoteForm(!showNoteForm)} style={{
                padding: "8px 18px", borderRadius: 8, border: "1px solid #c8942a",
                background: "rgba(200,148,42,0.15)", color: "#e8b84b",
                cursor: "pointer", fontFamily: "inherit", fontSize: 12
              }}>+ Add Note</button>
            </div>

            {showNoteForm && (
              <div style={{
                padding: 20, borderRadius: 12, marginBottom: 20,
                background: "rgba(200,148,42,0.05)", border: "1px solid rgba(200,148,42,0.2)"
              }}>
                <div style={{ fontSize: 13, color: "#c8942a", marginBottom: 14, letterSpacing: 1 }}>NEW PIB NOTE</div>
                <input
                  value={newNote.title}
                  onChange={e => setNewNote(n => ({ ...n, title: e.target.value }))}
                  placeholder="Note title / PIB headline..."
                  style={{
                    width: "100%", marginBottom: 10, padding: "10px 14px", borderRadius: 8,
                    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                    color: "#e8dcc8", fontFamily: "inherit", fontSize: 12, outline: "none", boxSizing: "border-box"
                  }}
                />
                <select
                  value={newNote.category}
                  onChange={e => setNewNote(n => ({ ...n, category: e.target.value }))}
                  style={{
                    width: "100%", marginBottom: 10, padding: "10px 14px", borderRadius: 8,
                    background: "rgba(10,14,26,0.9)", border: "1px solid rgba(255,255,255,0.1)",
                    color: newNote.category ? "#e8dcc8" : "#6a5a3a", fontFamily: "inherit", fontSize: 12, outline: "none"
                  }}
                >
                  <option value="">Select category...</option>
                  {PIB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <textarea
                  value={newNote.content}
                  onChange={e => setNewNote(n => ({ ...n, content: e.target.value }))}
                  placeholder="Key points, analysis, links to syllabus topics..."
                  rows={4}
                  style={{
                    width: "100%", marginBottom: 12, padding: "10px 14px", borderRadius: 8,
                    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                    color: "#e8dcc8", fontFamily: "inherit", fontSize: 12, outline: "none",
                    resize: "vertical", boxSizing: "border-box"
                  }}
                />
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={addPibNote} style={{
                    padding: "8px 20px", borderRadius: 8, border: "none",
                    background: "linear-gradient(135deg, #c8942a, #e8b84b)",
                    color: "#0a0e1a", cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: "bold"
                  }}>Save Note</button>
                  <button onClick={() => setShowNoteForm(false)} style={{
                    padding: "8px 20px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)",
                    background: "transparent", color: "#8a7a5a", cursor: "pointer", fontFamily: "inherit", fontSize: 12
                  }}>Cancel</button>
                </div>
              </div>
            )}

            {pibNotes.length === 0 && (
              <div style={{
                textAlign: "center", padding: "60px 20px",
                color: "#4a3a2a", border: "1px dashed rgba(200,148,42,0.2)", borderRadius: 12
              }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>📋</div>
                <div style={{ fontSize: 14, marginBottom: 6 }}>No PIB notes yet</div>
                <div style={{ fontSize: 12 }}>Start saving notes from PIB, The Hindu, Indian Express etc.</div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {pibNotes.map(note => (
                <div key={note.id} style={{
                  padding: 18, borderRadius: 10,
                  background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div style={{ fontSize: 13, color: "#e8dcc8", fontWeight: "bold", lineHeight: 1.4 }}>{note.title}</div>
                    <button
                      onClick={() => setPibNotes(n => n.filter(x => x.id !== note.id))}
                      style={{ background: "none", border: "none", color: "#4a3a2a", cursor: "pointer", fontSize: 14, padding: "0 0 0 8px" }}
                    >×</button>
                  </div>
                  {note.category && <div style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "rgba(255,255,255,0.06)", color: "#8a7a5a", display: "inline-block", marginBottom: 8 }}>{note.category}</div>}
                  <div style={{ fontSize: 11, color: "#8a7a5a", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{note.content}</div>
                  <div style={{ fontSize: 10, color: "#4a3a2a", marginTop: 10 }}>{note.date}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI MENTOR */}
        {activeTab === "ai-mentor" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 20, color: "#e8b84b", marginBottom: 4 }}>AI Mentor</div>
              <div style={{ fontSize: 12, color: "#6a5a3a" }}>Ask anything about UPSC syllabus, current affairs, concepts</div>
            </div>

            {/* Quick prompts */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "#6a5a3a", marginBottom: 10, letterSpacing: 1 }}>QUICK ASK:</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[
                  "Explain federalism in India",
                  "Important amendments to Indian Constitution",
                  "Green Hydrogen Mission India",
                  "India's foreign policy principles",
                  "Fundamental Rights vs Directive Principles",
                  "Latest economic survey highlights"
                ].map(q => (
                  <button key={q} onClick={() => setAiInput(q)} style={{
                    padding: "6px 14px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)",
                    background: "rgba(255,255,255,0.03)", color: "#8a7a5a",
                    cursor: "pointer", fontFamily: "inherit", fontSize: 11
                  }}>{q}</button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              <textarea
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askAI(); } }}
                placeholder="Ask your UPSC mentor anything... (Enter to send)"
                rows={3}
                style={{
                  flex: 1, padding: "12px 16px", borderRadius: 10,
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(200,148,42,0.2)",
                  color: "#e8dcc8", fontFamily: "inherit", fontSize: 13, outline: "none",
                  resize: "none"
                }}
              />
              <button onClick={askAI} disabled={aiLoading} style={{
                padding: "0 22px", borderRadius: 10,
                background: aiLoading ? "rgba(200,148,42,0.2)" : "linear-gradient(135deg, #c8942a, #e8b84b)",
                border: "none", color: aiLoading ? "#6a5a3a" : "#0a0e1a",
                cursor: aiLoading ? "default" : "pointer",
                fontFamily: "inherit", fontSize: 13, fontWeight: "bold"
              }}>{aiLoading ? "..." : "Ask →"}</button>
            </div>

            {aiLoading && (
              <div style={{ textAlign: "center", padding: 40, color: "#6a5a3a" }}>
                <div style={{ fontSize: 24, marginBottom: 8, animation: "spin 1s linear infinite" }}>⏳</div>
                <div style={{ fontSize: 12 }}>Your mentor is thinking...</div>
              </div>
            )}

            {aiResponse && !aiLoading && (
              <div style={{
                padding: 24, borderRadius: 12,
                background: "rgba(200,148,42,0.04)", border: "1px solid rgba(200,148,42,0.15)"
              }}>
                <div style={{ fontSize: 10, color: "#c8942a", letterSpacing: 2, marginBottom: 14 }}>AI MENTOR RESPONSE</div>
                <div style={{ fontSize: 13, color: "#e8dcc8", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{aiResponse}</div>
                <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
                  <button
                    onClick={() => { setPibNotes(n => [{ title: aiInput.slice(0, 60), category: "Education", content: aiResponse, id: Date.now(), date: new Date().toLocaleDateString("en-IN") }, ...n]); }}
                    style={{
                      padding: "6px 16px", borderRadius: 6, border: "1px solid rgba(200,148,42,0.3)",
                      background: "rgba(200,148,42,0.08)", color: "#c8942a",
                      cursor: "pointer", fontFamily: "inherit", fontSize: 11
                    }}>📋 Save to Notes</button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(200,148,42,0.3); border-radius: 99px; }
        input::placeholder, textarea::placeholder { color: #4a3a2a; }
        select option { background: #0a0e1a; color: #e8dcc8; }
      `}</style>
    </div>
  );
}