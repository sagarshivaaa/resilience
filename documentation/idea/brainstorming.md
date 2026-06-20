# Mental Wellness Tracker — Brainstorming (3 Concepts)

## Problem Context
Students facing high-stakes competitive exams (NEET, JEE, CUET, CAT, GATE, UPSC) experience severe stress, burnout, and self-doubt. Standard mood trackers offer surface-level logging but miss the deeper emotional patterns and context that GenAI can uncover through journal analysis.

---

## Concept 1: **MindMeld**

**Tagline:** _"Decode your stress, before it finds you"_

### Core Value Proposition
**Predictive stress intervention, not reactive support.** MindMeld doesn't just log your mood—it learns your unique stress triggers and predicts emotional crises 3–7 days before they happen. Using sentiment analysis and pattern matching on journal entries, it recommends pre-emptive coping strategies (breathing exercises, study breaks, social check-ins) timed to prevent burnout spikes, not chase them after they occur.

**Innovation angle:** Standard trackers react to reported mood. MindMeld acts proactively based on linguistic and behavioral micro-signals (exam date approaching + increasing self-doubt language + declining sleep mentions = predicted anxiety crisis → intervention recommended now).

### MVP Scope
- **Backend:** Daily journal entry ingestion → AI sentiment/trigger extraction (Gemini) → pattern library keyed by exam phase, study topic, time of day.
- **Frontend:** Simple daily journal input (text), dashboard showing "stress forecast" for next week, recommended interventions (UI cards with 1-minute exercises).
- **Data model:** Journal entries, extracted triggers, mood scores, intervention recommendations, effectiveness feedback.
- **Auth:** Basic login (JWT).

### Visual Styling Theme
**`theme-neon-pink`** — energetic, forward-looking, tech-native vibe. Represents the "heads-up" predictive nature—students feel empowered, not alarmed.

---

## Concept 2: **StressMap**

**Tagline:** _"Your emotional terrain, mapped"_

### Core Value Proposition
**Context-clustered stress visualization.** StressMap transforms raw journal entries into a visual "heat map" that groups stressors by category (exam subject, external pressure, health, personal conflict) and timelines. Instead of a flat mood history, students see *where* their stress lives—which topics trigger anxiety, which days are historically high-risk, which coping strategies correlate with relief.

**Innovation angle:** Moves beyond numerical mood scores. By clustering journal mentions of stressors and mapping them spatially/temporally, students gain unexpected insights: "I notice anxiety always spikes 2 days after mock exams" or "Physics chapters trigger more stress than Chemistry."

### MVP Scope
- **Backend:** Parse journal entries → extract stressor entities (subjects, events, people, emotions) → aggregate by category and time window → compute heatmap data.
- **Frontend:** Interactive heatmap showing stress intensity by topic/time, drill-down to see journal excerpts behind each spike, filter by stressor category (exam-related, personal, health).
- **Data model:** Journal entries, extracted entities/categories, temporal aggregations, heatmap matrices.
- **Auth:** Basic login (JWT).

### Visual Styling Theme
**`theme-ocean`** — calm, analytical, introspective. The cool palette contrasts with the "heat" of the map itself, grounding the student while visualizing intensity.

---

## Concept 3: **Resilience**

**Tagline:** _"Grow stronger with every insight"_

### Core Value Proposition
**Adaptive, personalized intervention loops that close.** Resilience doesn't recommend generic coping strategies—it learns *which strategies work for this student, at this phase of prep, for this type of stress*. Over time, it builds a personalized playbook: "When I'm drowning in practice tests, a 10-minute walk works better than breathing exercises. When I'm paralyzed by self-doubt, talking to friends helps more than journaling."

**Innovation angle:** Most wellness tools push the same interventions to everyone. Resilience treats each student as an experiment-of-one. It tracks which exercises the student actually does and how they correlate with mood improvement, then adapts recommendations in real time.

### MVP Scope
- **Backend:** Pair journal entries with student-selected interventions and post-intervention mood re-checks. Build outcome correlations (exercise type → mood delta). Rank interventions by personal effectiveness over time.
- **Frontend:** "Mood check-in" flow → AI-suggested interventions ranked by personal historical effectiveness → quick post-exercise re-check → resilience score updated.
- **Data model:** Interventions (templates: mindfulness, exercise, social, academic break), outcomes (mood before/after), effectiveness rankings per student.
- **Auth:** Basic login (JWT).
- **Gamification:** Resilience score (0–100) tracking growth over exam prep arc. Celebrate small wins.

### Visual Styling Theme
**`theme-emerald`** — growth-oriented, warm, organic. Evokes renewal and strength-building. The green palette reinforces the narrative of becoming more resilient with each practice.

---

## Next Steps
- Select one concept for implementation via `/build-implementation`.
- Or iterate on any of these before committing.
