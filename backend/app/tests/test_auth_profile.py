from conftest import signup_payload


def test_signup_creates_profile_and_sets_cookie(client):
    resp = client.post("/api/v1/auth/signup", json=signup_payload())
    assert resp.status_code == 201
    body = resp.json()
    assert body["username"] == "student1"
    assert "password_hash" not in body
    assert "access_token" in resp.cookies


def test_signup_duplicate_username_fails(client):
    client.post("/api/v1/auth/signup", json=signup_payload())
    resp = client.post("/api/v1/auth/signup", json=signup_payload())
    assert resp.status_code == 400


def test_signup_short_password_fails(client):
    resp = client.post(
        "/api/v1/auth/signup", json=signup_payload(password="short")
    )
    assert resp.status_code == 422


def test_login_success(client):
    client.post("/api/v1/auth/signup", json=signup_payload())
    resp = client.post(
        "/api/v1/auth/login",
        json={"username": "student1", "password": "SuperSecret123"},
    )
    assert resp.status_code == 200
    assert resp.json()["username"] == "student1"


def test_login_wrong_password_fails(client):
    client.post("/api/v1/auth/signup", json=signup_payload())
    resp = client.post(
        "/api/v1/auth/login",
        json={"username": "student1", "password": "wrong-password"},
    )
    assert resp.status_code == 401
    assert resp.json()["detail"] == "invalid username or password"


def test_me_requires_auth(client):
    resp = client.get("/api/v1/auth/me")
    assert resp.status_code == 401


def test_me_returns_current_profile(signed_up_client):
    resp = signed_up_client.get("/api/v1/auth/me")
    assert resp.status_code == 200
    assert resp.json()["username"] == "student1"


def test_update_profile(signed_up_client):
    resp = signed_up_client.put(
        "/api/v1/profiles/me",
        json={"display_name": "Updated Name", "age": 21},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["display_name"] == "Updated Name"
    assert body["age"] == 21

    refetched = signed_up_client.get("/api/v1/auth/me").json()
    assert refetched["display_name"] == "Updated Name"


def test_update_profile_requires_auth(client):
    resp = client.put("/api/v1/profiles/me", json={"display_name": "X"})
    assert resp.status_code == 401
