"""Startup seeder. Inserts demo + reference data only when a table is empty."""
import json
import logging
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.chat_message import ChatMessage
from app.models.helpline import Helpline
from app.models.intervention import Intervention
from app.models.intervention_log import InterventionLog
from app.models.mood_checkin import MoodCheckIn
from app.models.profile import Profile
from app.models.quote import Quote
from app.models.success_story import SuccessStory

logger = logging.getLogger("app.seed")


INTERVENTIONS = [
    ("4-7-8 Breathing", "mindfulness", "A calming breath pattern to settle your nervous system.", 4,
     "Inhale through your nose for 4 seconds, hold for 7, exhale slowly through your mouth for 8. Repeat 4 times."),
    ("Body Scan Meditation", "mindfulness", "A short guided attention sweep to release tension.", 6,
     "Sit comfortably. Slowly move your attention from your toes to your head, relaxing each area as you go."),
    ("10-Minute Walk", "exercise", "A brisk walk to reset your focus and lift your mood.", 10,
     "Step outside or around your room. Walk at a comfortable brisk pace for 10 minutes, noticing your surroundings."),
    ("5-Minute Stretch Break", "academic_break", "Loosen up tight muscles from long study sessions.", 5,
     "Stand and stretch your arms, neck, back and legs. Hold each stretch for 20 seconds. Breathe deeply."),
    ("Call a Friend", "social", "Reach out and connect — you are not alone in this.", 10,
     "Pick someone you trust and call them. Share how you feel, or just chat about anything for a few minutes."),
    ("Gratitude Note", "mindfulness", "Shift focus to what is going well right now.", 5,
     "Write down 3 things you are grateful for today, no matter how small. Read them back to yourself."),
    ("Desk Tidy Reset", "academic_break", "A quick environment reset to regain a sense of control.", 5,
     "Spend 5 minutes clearing and organizing your study space. A tidy space can calm a busy mind."),
    ("Jumping Jacks Burst", "exercise", "A quick energy burst to break through sluggishness.", 4,
     "Do 3 sets of 20 jumping jacks with short rests. Shake out your arms and legs afterwards."),
    ("Flappy Bird", "games", "A quick reflex game to distract and reset your mind.", 0, "https://playbrain.io/flappybird"),
    ("Snake Game", "games", "Relax with this classic, nostalgic puzzle game.", 0, "https://www.crazygames.com/game/snake-io"),
    ("2048", "games", "A strategic puzzle game to exercise your problem-solving.", 0, "https://play2048.co"),
    ("Cookie Clicker", "games", "A chill incremental game that rewards persistence.", 0, "https://playtesting.itch.io/cookie-clicker"),
]

HELPLINES = [
    ("National", "Tele-MANAS", "14416", "24x7 national mental health support. Also reachable at 1-800-891-4416."),
    ("National", "KIRAN Mental Health Helpline", "1800-599-0019", "24x7 toll-free helpline in 13 languages."),
    ("National", "iCall (TISS)", "9152987821", "Psychosocial counselling, Mon-Sat 8am-10pm."),
    ("National", "Vandrevala Foundation", "1860-2662-345", "24x7 free mental health and crisis support helpline."),
]

SUCCESS_STORIES = [
    ("Bill Gates", "Dropped out of Harvard, co-founded Microsoft",
     "Bill Gates left Harvard to start Microsoft and went on to lead the personal computing revolution. His path proves a degree timeline is not the only route to a meaningful, world-changing career."),
    ("Steve Jobs", "Left Reed College, co-founded Apple",
     "Steve Jobs dropped out of Reed College and dropped in on the classes that interested him, including calligraphy. He co-founded Apple and reshaped how the world uses technology."),
    ("Dhirubhai Ambani", "No formal degree, built Reliance",
     "Dhirubhai Ambani started as a small trader without a formal degree and built Reliance into one of India's largest companies. Persistence and self-belief carried him further than any single exam ever could."),
    ("Mark Zuckerberg", "Left Harvard, founded Facebook",
     "Mark Zuckerberg left Harvard to grow Facebook into a global platform connecting billions of people. He shows that a clear sense of purpose can outweigh a conventional academic path."),
    ("Mary Kom", "Faced repeated setbacks, became a world champion",
     "Boxer Mary Kom overcame financial hardship and repeated setbacks to become a six-time world champion and Olympic medallist. Her story is a reminder that resilience, not a perfect record, defines success."),
    ("Steve Wozniak", "Returned to finish later, co-founded Apple",
     "Steve Wozniak paused his formal education to build the early Apple computers, then returned to complete his degree years later on his own terms. Timelines can bend without breaking your future."),
]

QUOTES = [
    ("A piece of paper does not decide your future.", None),
    ("This exam is one chapter, not your whole story.", None),
    ("You are more than your score.", None),
    ("Fall seven times, stand up eight.", "Japanese Proverb"),
    ("It does not matter how slowly you go as long as you do not stop.", "Confucius"),
    ("The only way out is through.", "Robert Frost"),
    ("Rest if you must, but don't you quit.", "Edgar A. Guest"),
    ("Your present circumstances don't determine where you can go.", "Nido Qubein"),
    ("Tough times never last, but tough people do.", "Robert H. Schuller"),
    ("Breathe. This feeling is temporary; your worth is not.", None),
    ("Progress, not perfection.", None),
    ("One bad day is not a bad life.", None),
    ("You have survived 100% of your hardest days so far.", None),
    ("Talk to someone today — you don't have to carry this alone.", None),
]


def _seed_simple(db: Session) -> None:
    if db.query(Intervention).count() == 0:
        for data in INTERVENTIONS:
            if len(data) == 5:
                name, category, desc, dur, instr = data
                link = None
            else:
                name, category, desc, dur, instr, link = data
            db.add(Intervention(name=name, category=category, description=desc,
                                duration_minutes=dur, instructions=instr, link=link))
    if db.query(Helpline).count() == 0:
        for region, org, phone, desc in HELPLINES:
            db.add(Helpline(region=region, org_name=org, phone_number=phone, description=desc))
    if db.query(SuccessStory).count() == 0:
        for name, headline, story in SUCCESS_STORIES:
            db.add(SuccessStory(name=name, headline=headline, story=story))
    if db.query(Quote).count() == 0:
        for text, author in QUOTES:
            db.add(Quote(text=text, author=author))
    db.commit()


def _seed_judge(db: Session) -> None:
    if db.query(Profile).filter(Profile.username == "judge").first() is not None:
        return

    judge = Profile(
        username="judge",
        password_hash=hash_password("Judge@2026"),
        display_name="Demo Student",
        avatar="avatar-3",
        age=19,
        exam_target="NEET",
        region="Maharashtra",
        phone_number="9876543210",
        emergency_contact_name="Priya (Sister)",
        emergency_contact_phone="9123456780",
    )
    db.add(judge)
    db.commit()
    db.refresh(judge)

    now = datetime.utcnow()
    sample_checkins = [
        (5, "Felt overwhelmed by the syllabus today.", ["exam_anxiety", "burnout"], 6),
        (6, "Slept badly but pushed through a chapter.", ["sleep_deprivation"], 5),
        (4, "Compared myself to a friend's mock score and felt low.", ["comparison", "self_doubt"], 4),
        (7, "Took a walk and felt a bit lighter.", ["exam_anxiety"], 2),
        (8, "Good study session, feeling more in control.", [], 1),
    ]
    created_checkins = []
    for score, note, triggers, days_ago in sample_checkins:
        c = MoodCheckIn(
            profile_id=judge.id,
            mood_score=score,
            note=note,
            stress_triggers=json.dumps(triggers),
            ai_summary="It's okay to feel this way — you're showing up, and that counts.",
            created_at=now - timedelta(days=days_ago),
        )
        db.add(c)
        created_checkins.append((c, days_ago))
    db.commit()
    for c, _ in created_checkins:
        db.refresh(c)

    interventions = db.query(Intervention).limit(2).all()
    if interventions:
        walk = interventions[0]
        breathing = interventions[1] if len(interventions) > 1 else interventions[0]
        db.add(InterventionLog(
            profile_id=judge.id,
            intervention_id=walk.id,
            mood_checkin_id=created_checkins[0][0].id,
            mood_before=5,
            mood_after=7,
            started_at=now - timedelta(days=6, hours=1),
            completed_at=now - timedelta(days=6),
        ))
        db.add(InterventionLog(
            profile_id=judge.id,
            intervention_id=breathing.id,
            mood_checkin_id=created_checkins[2][0].id,
            mood_before=4,
            mood_after=6,
            started_at=now - timedelta(days=4, hours=1),
            completed_at=now - timedelta(days=4),
        ))
        db.commit()

    db.add(ChatMessage(profile_id=judge.id, role="assistant",
                       content="How can I help you today? Don't worry, this will pass.",
                       created_at=now - timedelta(days=1)))
    db.commit()


def run_seed(db: Session) -> None:
    try:
        _seed_simple(db)
        _seed_judge(db)
    except Exception as exc:  # noqa: BLE001
        logger.exception("Seeder failed: %s", exc)
        db.rollback()
