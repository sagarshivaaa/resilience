def _fake_ask_gemini(prompt, system_instruction):
    return "Don't worry, this will pass."


def test_send_and_list_chat_messages(signed_up_client, monkeypatch):
    monkeypatch.setattr("app.routers.chat.ask_gemini", _fake_ask_gemini)
    resp = signed_up_client.post("/api/v1/chat/", json={"content": "I'm stressed about my exam."})
    assert resp.status_code == 200
    body = resp.json()
    assert body["user_message"]["content"] == "I'm stressed about my exam."
    assert body["assistant_message"]["content"] == "Don't worry, this will pass."

    list_resp = signed_up_client.get("/api/v1/chat/")
    assert list_resp.status_code == 200
    messages = list_resp.json()
    assert len(messages) == 2
    assert [m["role"] for m in messages] == ["user", "assistant"]


def test_send_chat_requires_auth(client):
    resp = client.post("/api/v1/chat/", json={"content": "hello"})
    assert resp.status_code == 401


def test_send_chat_invalid_payload_fails(signed_up_client):
    resp = signed_up_client.post("/api/v1/chat/", json={})
    assert resp.status_code == 422
