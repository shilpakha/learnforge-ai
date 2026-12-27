import json
import httpx
from fastapi.testclient import TestClient
from api.index import app

client = TestClient(app)
payload = dict(topic="Art", count=3, days=7, level="Beginner")


def test_limits():
    assert (
        client.post("/api/generate-course", json={**payload, "count": 6}).status_code
        == 422
    )


def test_generation(monkeypatch):
    for k in [
        "GEMINI_API_KEY",
        "VITE_SUPABASE_PUBLISHABLE_KEY",
        "YOUTUBE_API_KEY",
        "VITE_SUPABASE_URL",
    ]:
        monkeypatch.setenv(k, "https://example.test")
    assert client.post("/api/generate-course", json=payload).status_code == 401
    question = dict(question="Q", correct=0, options=list("abcd"), explanation="A")
    lesson = dict(title="Art", query="Art", content="Intro", quiz=[question] * 3)

    def handler(r):
        if r.url.path.endswith("user"):
            data = {"id": "1"}
        elif r.url.path.endswith("reserve_generation"):
            data = True
        elif r.url.path.endswith("generateContent"):
            raw = json.dumps(dict(title="Art", modules=[lesson] * 3))
            data = {"candidates": [{"content": {"parts": [{"text": raw}]}}]}
        elif r.url.path.endswith("search"):
            data = {"items": [{"id": {"videoId": "sample"}}]}
        else:
            data = [json.loads(r.content)]
        return httpx.Response(200, json=data)

    cls = httpx.AsyncClient
    monkeypatch.setattr(
        httpx, "AsyncClient", lambda **kw: cls(transport=httpx.MockTransport(handler))
    )
    r = client.post(
        "/api/generate-course", json=payload, headers={"Authorization": "Bearer test"}
    )
    assert r.json()["content"]["modules"][0]["video"] == "sample"
