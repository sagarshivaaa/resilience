def test_list_interventions_seeded(client):
    resp = client.get("/api/v1/interventions/")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body) > 0
    assert {"mindfulness", "exercise"}.issubset({i["category"] for i in body})


def test_list_helplines_default_national(client):
    resp = client.get("/api/v1/helplines/")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body) > 0
    assert all(h["region"] == "National" for h in body)


def test_list_helplines_filtered_by_region_falls_back_to_national(client):
    resp = client.get("/api/v1/helplines/?region=Maharashtra")
    assert resp.status_code == 200
    body = resp.json()
    # No Maharashtra-specific rows are seeded, so only National lines come back.
    assert len(body) > 0
    assert all(h["region"] == "National" for h in body)


def test_list_success_stories_seeded(client):
    resp = client.get("/api/v1/success-stories/")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body) > 0
    assert all("headline" in s for s in body)


def test_list_quotes_seeded(client):
    resp = client.get("/api/v1/quotes/")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body) > 0
    assert all("text" in q for q in body)
