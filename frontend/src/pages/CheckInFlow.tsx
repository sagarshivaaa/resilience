import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import type { CheckInResponse, Intervention, InterventionLog } from '../services/api';
import Modal from '../components/Modal';
import MoodSlider from '../components/MoodSlider';
import InterventionCard from '../components/InterventionCard';
import LoadingSpinner from '../components/LoadingSpinner';
import * as Icons from '../components/Icons';

interface CheckInFlowProps {
  open: boolean;
  onClose: () => void;
  onCompleted: () => void; // refetch resilience/dashboard data
}

type Stage = 'journal' | 'suggestions' | 'exercise' | 'recheck' | 'done';

export const CheckInFlow: React.FC<CheckInFlowProps> = ({ open, onClose, onCompleted }) => {
  const [stage, setStage] = useState<Stage>('journal');
  const [mood, setMood] = useState(5);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [result, setResult] = useState<CheckInResponse | null>(null);
  const [startingId, setStartingId] = useState<number | null>(null);
  const [activeLog, setActiveLog] = useState<InterventionLog | null>(null);
  const [activeIntervention, setActiveIntervention] = useState<Intervention | null>(null);

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [afterMood, setAfterMood] = useState(6);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // reset whenever opened fresh
  useEffect(() => {
    if (open) {
      setStage('journal');
      setMood(5);
      setNote('');
      setResult(null);
      setError(null);
      setActiveLog(null);
      setActiveIntervention(null);
    }
  }, [open]);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const submitJournal = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.createCheckIn({ mood_score: mood, note: note.trim() || undefined });
      setResult(res);
      setStage('suggestions');
    } catch {
      setError("We couldn't save your check-in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const startIntervention = async (intervention: Intervention) => {
    if (startingId) return;
    setStartingId(intervention.id);
    setError(null);
    try {
      const log = await api.createInterventionLog({
        intervention_id: intervention.id,
        mood_checkin_id: result?.checkin.id ?? null,
        mood_before: mood,
      });
      setActiveLog(log);
      setActiveIntervention(intervention);
      setSecondsLeft(intervention.duration_minutes * 60);
      setStage('exercise');
      timerRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } catch {
      setError("Couldn't start that exercise. Please try again.");
    } finally {
      setStartingId(null);
    }
  };

  const finishExercise = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setAfterMood(Math.min(10, mood + 1));
    setStage('recheck');
  };

  const submitRecheck = async () => {
    if (!activeLog || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.recheckInterventionLog(activeLog.id, afterMood);
      setStage('done');
      onCompleted();
    } catch {
      setError("Couldn't save your re-check. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const mmss = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;

  const titles: Record<Stage, string> = {
    journal: 'How are you feeling?',
    suggestions: 'A few things that may help',
    exercise: activeIntervention?.name ?? 'Your exercise',
    recheck: 'How do you feel now?',
    done: 'Beautifully done',
  };

  return (
    <Modal open={open} onClose={onClose} title={titles[stage]} maxWidth={560} hideClose={stage === 'exercise'}>
      {error && (
        <div className="badge-error" style={{ padding: '0.6rem 0.9rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem', display: 'block' }}>{error}</div>
      )}

      {stage === 'journal' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <MoodSlider value={mood} onChange={setMood} disabled={submitting} />
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'hsl(var(--text-secondary))', marginBottom: '0.4rem' }}>
              What's on your mind? <span style={{ fontWeight: 400, color: 'hsl(var(--text-muted))' }}>(optional)</span>
            </label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4} placeholder="Write freely — exams, sleep, comparison, anything…" disabled={submitting} style={{ resize: 'vertical' }} />
          </div>
          <button onClick={submitJournal} className="btn-primary" disabled={submitting} style={{ padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            {submitting ? <LoadingSpinner size={16} color="white" /> : <Icons.Sparkles size={17} />}
            {submitting ? 'Reflecting…' : 'Check in'}
          </button>
        </div>
      )}

      {stage === 'suggestions' && result && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {result.checkin.ai_summary && (
            <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', background: 'hsl(var(--primary) / 0.08)', border: '1px solid hsl(var(--primary) / 0.2)', display: 'flex', gap: '0.6rem' }}>
              <Icons.Heart size={18} style={{ color: 'hsl(var(--primary))', flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: '0.92rem', color: 'hsl(var(--text-primary))', lineHeight: 1.5 }}>{result.checkin.ai_summary}</p>
            </div>
          )}
          <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>Pick one to try right now:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {result.suggested_interventions.map((iv) => (
              <InterventionCard key={iv.id} intervention={iv} onStart={startIntervention} starting={startingId === iv.id} disabled={startingId !== null && startingId !== iv.id} />
            ))}
          </div>
          <button onClick={onClose} className="btn-secondary" style={{ padding: '0.65rem' }}>Maybe later</button>
        </div>
      )}

      {stage === 'exercise' && activeIntervention && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', fontWeight: 800, color: 'hsl(var(--primary))' }}>{mmss}</div>
          <p style={{ fontSize: '0.92rem', color: 'hsl(var(--text-secondary))', lineHeight: 1.6, textAlign: 'left', whiteSpace: 'pre-wrap' }}>{activeIntervention.instructions}</p>
          <button onClick={finishExercise} className="btn-primary" style={{ padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Icons.Check size={17} /> {secondsLeft > 0 ? "I'm done early" : 'Finish'}
          </button>
        </div>
      )}

      {stage === 'recheck' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))', textAlign: 'center' }}>Let's see how that shifted things.</p>
          <MoodSlider value={afterMood} onChange={setAfterMood} disabled={submitting} />
          <button onClick={submitRecheck} className="btn-primary" disabled={submitting} style={{ padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            {submitting ? <LoadingSpinner size={16} color="white" /> : <Icons.Check size={17} />}
            {submitting ? 'Saving…' : 'Save & finish'}
          </button>
        </div>
      )}

      {stage === 'done' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'center', padding: '0.5rem 0' }}>
          <div style={{ fontSize: '3rem' }}>🌱</div>
          <p style={{ fontSize: '1.05rem', fontWeight: 600 }}>You showed up for yourself today.</p>
          <p style={{ fontSize: '0.88rem', color: 'hsl(var(--text-secondary))' }}>Your resilience trend has been updated. Keep going — one check-in at a time.</p>
          <button onClick={onClose} className="btn-primary" style={{ padding: '0.75rem' }}>Back to dashboard</button>
        </div>
      )}
    </Modal>
  );
};

export default CheckInFlow;
