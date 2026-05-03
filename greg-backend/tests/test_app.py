"""Tests unitaires et d'intégration du backend GREG."""
import pytest


# ---------- BACK-01 : /health ----------

def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.get_json() == {"status": "ok"}


def test_root_index(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.get_json()["service"] == "greg-backend"


# ---------- BACK-02 : auth middleware ----------

def test_auth_missing_header(client):
    r = client.get("/api/conversations")
    assert r.status_code == 401


def test_auth_bad_format(client):
    r = client.get("/api/conversations", headers={"Authorization": "Token xxx"})
    assert r.status_code == 401


def test_auth_dev_ok(client, auth_headers):
    r = client.get("/api/conversations", headers=auth_headers)
    assert r.status_code == 200
    assert r.get_json() == []


# ---------- BACK-03 : POST /api/message ----------

def test_message_missing_fields(client, auth_headers):
    r = client.post("/api/message", json={}, headers=auth_headers)
    assert r.status_code == 400


def test_message_unknown_model(client, auth_headers):
    r = client.post(
        "/api/message",
        json={"prompt": "Hi", "model_id": "unknown"},
        headers=auth_headers,
    )
    assert r.status_code == 400


def test_message_quota_ok_calls_provider(client, auth_headers, monkeypatch):
    from providers import get_provider

    gemini = get_provider("gemini")
    monkeypatch.setattr(gemini, "call", lambda prompt, file=None: "Bonjour !")

    r = client.post(
        "/api/message",
        json={"prompt": "Salut", "model_id": "gemini"},
        headers=auth_headers,
    )
    assert r.status_code == 200, r.get_json()
    data = r.get_json()
    assert data["model_used"] == "gemini"
    assert data["fallback"] is False
    assert data["text"] == "Bonjour !"
    assert "conversation_id" in data


# ---------- BACK-04 : fallback routing ----------

def test_fallback_on_429_text(client, auth_headers, monkeypatch):
    """Gemini renvoie 429 -> fallback vers groq (texte seul OK)."""
    from providers import get_provider
    from providers.base import ProviderRateLimitError

    gemini = get_provider("gemini")
    groq = get_provider("groq")

    def raise_429(prompt, file=None):
        raise ProviderRateLimitError("429")

    monkeypatch.setattr(gemini, "call", raise_429)
    monkeypatch.setattr(groq, "call", lambda prompt, file=None: "From Groq")

    r = client.post(
        "/api/message",
        json={"prompt": "Test", "model_id": "gemini"},
        headers=auth_headers,
    )
    assert r.status_code == 200, r.get_json()
    data = r.get_json()
    assert data["fallback"] is True
    assert data["model_used"] == "groq"
    assert data["text"] == "From Groq"


def test_fallback_incompatible_file(client, auth_headers, monkeypatch):
    """Gemini 429 + image + groq non-vision => erreur INCOMPATIBLE_FALLBACK."""
    import base64
    from providers import get_provider
    from providers.base import ProviderRateLimitError

    gemini = get_provider("gemini")
    monkeypatch.setattr(
        gemini,
        "call",
        lambda prompt, file=None: (_ for _ in ()).throw(ProviderRateLimitError("429")),
    )

    file_b64 = base64.b64encode(b"\x89PNGfake").decode()
    r = client.post(
        "/api/message",
        json={
            "prompt": "Décris cette image",
            "model_id": "gemini",
            "file_ref": {"content_b64": file_b64, "mime_type": "image/png"},
        },
        headers=auth_headers,
    )
    assert r.status_code == 422
    assert r.get_json()["code"] == "INCOMPATIBLE_FALLBACK"


# ---------- BACK-08 : GET /api/conversations ----------

def test_list_conversations_after_post(client, auth_headers, monkeypatch):
    from providers import get_provider

    monkeypatch.setattr(get_provider("gemini"), "call", lambda p, file=None: "hello")
    client.post(
        "/api/message",
        json={"prompt": "First question", "model_id": "gemini"},
        headers=auth_headers,
    )

    r = client.get("/api/conversations", headers=auth_headers)
    assert r.status_code == 200
    convs = r.get_json()
    assert len(convs) == 1
    assert convs[0]["premier_message"] == "First question"


# ---------- BACK-09 : GET /api/conversations/:id/messages ----------

def test_get_messages_forbidden_for_other_user(client, monkeypatch):
    from providers import get_provider

    monkeypatch.setattr(get_provider("gemini"), "call", lambda p, file=None: "ok")

    headers_a = {"Authorization": "Bearer dev:user-A:a@x.com"}
    headers_b = {"Authorization": "Bearer dev:user-B:b@x.com"}

    r = client.post(
        "/api/message",
        json={"prompt": "Hi", "model_id": "gemini"},
        headers=headers_a,
    )
    conv_id = r.get_json()["conversation_id"]

    r2 = client.get(f"/api/conversations/{conv_id}/messages", headers=headers_b)
    assert r2.status_code == 403


def test_get_messages_ok(client, auth_headers, monkeypatch):
    from providers import get_provider

    monkeypatch.setattr(get_provider("gemini"), "call", lambda p, file=None: "world")
    r = client.post(
        "/api/message",
        json={"prompt": "hello", "model_id": "gemini"},
        headers=auth_headers,
    )
    conv_id = r.get_json()["conversation_id"]

    r2 = client.get(f"/api/conversations/{conv_id}/messages", headers=auth_headers)
    assert r2.status_code == 200
    msgs = r2.get_json()
    assert len(msgs) == 2
    assert msgs[0]["role"] == "user"
    assert msgs[1]["role"] == "assistant"


# ---------- Registry dynamique (4ème provider) ----------

def test_custom_provider_registration():
    """Démontre qu'on peut ajouter un Nème provider sans toucher au code métier."""
    from providers.base import BaseProvider
    from providers.registry import register, get_provider

    class MyCustomProvider(BaseProvider):
        id = "custom-test"
        name = "Custom"
        supports_vision = True
        supports_documents = True

        def call(self, prompt, file=None):
            return "custom response"

        @property
        def is_enabled(self):
            return True

    register(MyCustomProvider())
    p = get_provider("custom-test")
    assert p is not None
    assert p.call("x") == "custom response"


# ---------- Quotas ----------

def test_quota_blocks_at_zero(client, auth_headers, monkeypatch):
    from database import get_or_create_quota
    from firebase_client import get_db

    user_id = "test-uid-123"
    get_or_create_quota(user_id, "gemini")
    db = get_db()
    db.collection("model_quotas").document(f"{user_id}__gemini").update(
        {"rpd_remaining": 0}
    )

    r = client.post(
        "/api/message",
        json={"prompt": "x", "model_id": "gemini"},
        headers=auth_headers,
    )
    assert r.status_code == 429
    assert r.get_json()["code"] == "QUOTA_EXCEEDED"