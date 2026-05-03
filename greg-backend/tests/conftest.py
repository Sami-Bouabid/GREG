"""Fixtures pytest : active DEV_MODE + stubbe Firestore."""
import os
import sys
import pathlib

# Force DEV_MODE AVANT tout import de l'app
os.environ["DEV_MODE"] = "true"
os.environ.setdefault("GEMINI_API_KEY", "fake-gemini")
os.environ.setdefault("GROQ_API_KEY", "fake-groq")
os.environ.setdefault("MISTRAL_API_KEY", "fake-mistral")

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))

import pytest  # noqa: E402


# ---- Fake Firestore en mémoire ----

class FakeDocument:
    def __init__(self, store, collection, doc_id):
        self.store = store
        self.collection = collection
        self.doc_id = doc_id

    def set(self, data):
        self.store.setdefault(self.collection, {})[self.doc_id] = dict(data)

    def get(self):
        data = self.store.get(self.collection, {}).get(self.doc_id)
        snap = type("Snap", (), {})()
        snap.exists = data is not None
        snap.to_dict = lambda: dict(data) if data else None
        return snap

    def update(self, patch):
        doc = self.store.setdefault(self.collection, {}).setdefault(self.doc_id, {})
        for k, v in patch.items():
            if isinstance(v, _FakeIncrement):
                doc[k] = doc.get(k, 0) + v.amount
            else:
                doc[k] = v


class FakeQuery:
    def __init__(self, store, collection, filters=None):
        self.store = store
        self.collection = collection
        self.filters = filters or []

    def where(self, field, op, value):
        return FakeQuery(self.store, self.collection, self.filters + [(field, op, value)])

    def stream(self):
        docs = self.store.get(self.collection, {}).values()
        result = []
        for d in docs:
            ok = True
            for f, op, v in self.filters:
                if op == "==" and d.get(f) != v:
                    ok = False
                    break
            if ok:
                snap = type("Snap", (), {})()
                snap.to_dict = lambda d=d: dict(d)
                result.append(snap)
        return result


class FakeCollection:
    def __init__(self, store, name):
        self.store = store
        self.name = name

    def document(self, doc_id):
        return FakeDocument(self.store, self.name, doc_id)

    def where(self, field, op, value):
        return FakeQuery(self.store, self.name).where(field, op, value)

    def stream(self):
        return FakeQuery(self.store, self.name).stream()


class FakeFirestore:
    def __init__(self):
        self.store = {}

    def collection(self, name):
        return FakeCollection(self.store, name)


class _FakeIncrement:
    def __init__(self, amount):
        self.amount = amount


@pytest.fixture(autouse=True)
def fake_firestore(monkeypatch):
    fake = FakeFirestore()
    import firebase_client
    import database
    monkeypatch.setattr(firebase_client, "_db", fake, raising=False)
    monkeypatch.setattr(firebase_client, "get_db", lambda: fake)
    monkeypatch.setattr(database, "get_db", lambda: fake)

    from firebase_admin import firestore as fb_firestore
    monkeypatch.setattr(fb_firestore, "Increment", _FakeIncrement)
    return fake


@pytest.fixture
def client():
    from app import create_app
    app = create_app()
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c


@pytest.fixture
def auth_headers():
    """Token factice reconnu par DEV_MODE."""
    return {"Authorization": "Bearer dev:test-uid-123:test@example.com"}