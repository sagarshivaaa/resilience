def _first_intervention_id(client):
    return client.get("/api/v1/interventions/").json()[0]["id"]


def test_create_log_and_recheck_flow(signed_up_client):
    intervention_id = _first_intervention_id(signed_up_client)

    create_resp = signed_up_client.post(
        "/api/v1/intervention-logs/",
        json={"intervention_id": intervention_id, "mood_before": 4},
    )
    assert create_resp.status_code == 201
    log = create_resp.json()
    assert log["mood_after"] is None
    assert log["completed_at"] is None

    recheck_resp = signed_up_client.put(
        f"/api/v1/intervention-logs/{log['id']}/recheck",
        json={"mood_after": 7},
    )
    assert recheck_resp.status_code == 200
    rechecked = recheck_resp.json()
    assert rechecked["mood_after"] == 7
    assert rechecked["completed_at"] is not None


def test_create_log_unknown_intervention_404(signed_up_client):
    resp = signed_up_client.post(
        "/api/v1/intervention-logs/",
        json={"intervention_id": 999999, "mood_before": 5},
    )
    assert resp.status_code == 404


def test_create_log_requires_auth(client):
    intervention_id = _first_intervention_id(client)
    resp = client.post(
        "/api/v1/intervention-logs/",
        json={"intervention_id": intervention_id, "mood_before": 5},
    )
    assert resp.status_code == 401


def test_recheck_of_another_profiles_log_is_404(client):
    intervention_id = _first_intervention_id(client)

    client.post(
        "/api/v1/auth/signup",
        json={
            "username": "owner",
            "password": "SuperSecret123",
            "display_name": "Owner",
            "avatar": "avatar-1",
            "exam_target": "NEET",
            "region": "Maharashtra",
        },
    )
    log = client.post(
        "/api/v1/intervention-logs/",
        json={"intervention_id": intervention_id, "mood_before": 5},
    ).json()
    client.post("/api/v1/auth/logout")

    client.post(
        "/api/v1/auth/signup",
        json={
            "username": "intruder",
            "password": "SuperSecret123",
            "display_name": "Intruder",
            "avatar": "avatar-1",
            "exam_target": "JEE",
            "region": "Delhi",
        },
    )
    resp = client.put(
        f"/api/v1/intervention-logs/{log['id']}/recheck",
        json={"mood_after": 9},
    )
    assert resp.status_code == 404


def test_list_logs_returns_only_own(signed_up_client):
    intervention_id = _first_intervention_id(signed_up_client)
    signed_up_client.post(
        "/api/v1/intervention-logs/",
        json={"intervention_id": intervention_id, "mood_before": 3},
    )
    resp = signed_up_client.get("/api/v1/intervention-logs/")
    assert resp.status_code == 200
    assert len(resp.json()) == 1
