def test_my_resilience_requires_auth(client):
    resp = client.get("/api/v1/resilience/me")
    assert resp.status_code == 401


def test_my_resilience_returns_score_in_range(signed_up_client):
    signed_up_client.post("/api/v1/checkins/", json={"mood_score": 7})
    resp = signed_up_client.get("/api/v1/resilience/me")
    assert resp.status_code == 200
    body = resp.json()
    assert 0 <= body["score"] <= 100
    assert body["streak"] >= 0
    assert len(body["trend"]) == 14
