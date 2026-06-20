"""Browser UAT against the live dev servers (http://localhost:5173 / :8000).

Not part of the regular `pytest` unit run intent — these hit real running
servers and the real AI key, so run explicitly:
    pytest app/tests/test_uat.py -v
"""
import re
import time
import uuid

from playwright.sync_api import expect, sync_playwright

BASE_URL = "http://localhost:5173"
SHOT_DIR = "../documentation/images/uat_results"


def _shot(page, name):
    page.screenshot(path=f"{SHOT_DIR}/{name}.png")


def test_signup_checkin_intervention_journey():
    username = f"uat_{uuid.uuid4().hex[:8]}"

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 900})
        try:
            # 1. Land on login page, go to signup.
            page.goto(BASE_URL)
            expect(page.get_by_role("heading", name=re.compile("Welcome back"))).to_be_visible()
            _shot(page, "01_login_page")

            page.get_by_role("button", name="Create an account").click()
            expect(page.get_by_role("heading", name=re.compile("Start your"))).to_be_visible()

            # 2. Fill signup form.
            page.get_by_placeholder("Choose a username").fill(username)
            page.get_by_placeholder("••••••••").fill("SuperSecret123")
            page.get_by_placeholder("What should we call you?").fill("UAT Student")
            _shot(page, "02_signup_form_filled")

            page.get_by_role("button", name="Create account").click()

            # 3. Lands on dashboard, logged in as the new profile.
            expect(page.get_by_text("Welcome back,")).to_be_visible(timeout=15000)
            expect(page.get_by_role("heading", name=re.compile("UAT Student"))).to_be_visible()
            _shot(page, "03_dashboard_after_signup")

            # 4. Open the mood check-in flow.
            page.get_by_role("button", name=re.compile("Check in now")).click()
            expect(page.get_by_role("heading", name="How are you feeling?")).to_be_visible()
            page.get_by_placeholder(re.compile("Write freely")).fill(
                "Feeling anxious about the upcoming exam and not sleeping well."
            )
            _shot(page, "04_checkin_journal_filled")

            page.get_by_role("button", name=re.compile("Check in")).click()

            # 5. AI-ranked suggestions appear.
            expect(page.get_by_role("heading", name="A few things that may help")).to_be_visible(
                timeout=20000
            )
            start_buttons = page.get_by_role("button", name="Start")
            expect(start_buttons.first).to_be_visible()
            _shot(page, "05_suggested_interventions")

            # 6. Start the first non-game intervention exercise.
            start_buttons.first.click()
            expect(page.locator(".modal-overlay")).to_be_visible()
            page.wait_for_timeout(500)
            _shot(page, "06_exercise_in_progress")

            page.get_by_role("button", name=re.compile("done early|Finish")).click()

            # 7. Post-exercise mood recheck.
            expect(page.get_by_role("heading", name="How do you feel now?")).to_be_visible()
            _shot(page, "07_recheck_mood")
            page.get_by_role("button", name=re.compile("Save & finish")).click()

            # 8. Completion state, then back to dashboard.
            expect(page.get_by_text("You showed up for yourself today.")).to_be_visible(timeout=10000)
            _shot(page, "08_checkin_complete")
            page.get_by_role("button", name="Back to dashboard").click()

            # 9. Dashboard now reflects a 1-day streak.
            expect(page.get_by_text(re.compile(r"1\s*day"))).to_be_visible(timeout=10000)
            _shot(page, "09_dashboard_streak_updated")
        finally:
            browser.close()


def test_login_with_wrong_password_shows_error():
    """Error-state path: a bad password must surface a visible error, not a silent failure."""
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 900})
        try:
            page.goto(BASE_URL)
            expect(page.get_by_role("heading", name=re.compile("Welcome back"))).to_be_visible()

            page.get_by_placeholder("judge").fill("judge")
            page.get_by_placeholder("Judge@2026").fill("definitely-wrong-password")
            page.get_by_role("button", name="Sign in").click()

            expect(page.get_by_text(re.compile("invalid username or password", re.IGNORECASE))).to_be_visible(
                timeout=10000
            )
            _shot(page, "10_login_error_state")
        finally:
            browser.close()
