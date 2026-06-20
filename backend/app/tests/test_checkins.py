def _fake_ask_gemini(prompt, system_instruction):
    return '{"stress_triggers": ["exam_anxiety"], "summary": "You are doing okay."}'


def test_create_checkin_returns_summary_and_suggestions(signed_up_client, monkeypatch):
    monkeypatch.setattr("app.routers.checkins.ask_gemini", _fake_ask_gemini)
    resp = signed_up_client.post(
        "/api/v1/checkins/", json={"mood_score": 6, "note": "Feeling anxious about exams."}
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["checkin"]["mood_score"] == 6
    assert body["checkin"]["ai_summary"] == "You are doing okay."
    assert isinstance(body["suggested_interventions"], list)


def test_create_checkin_requires_auth(client):
    resp = client.post("/api/v1/checkins/", json={"mood_score": 5})
    assert resp.status_code == 401


def test_create_checkin_invalid_payload_fails(signed_up_client):
    resp = signed_up_client.post("/api/v1/checkins/", json={"note": "missing mood score"})
    assert resp.status_code == 422


def test_list_checkins_returns_only_own_checkins(signed_up_client, monkeypatch):
    monkeypatch.setattr("app.routers.checkins.ask_gemini", _fake_ask_gemini)
    signed_up_client.post("/api/v1/checkins/", json={"mood_score": 4})
    signed_up_client.post("/api/v1/checkins/", json={"mood_score": 8})

    resp = signed_up_client.get("/api/v1/checkins/")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body) == 2
    assert [c["mood_score"] for c in body] == [4, 8]
