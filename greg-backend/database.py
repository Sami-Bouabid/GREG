from datetime import datetime, timezone, timedelta
from typing import Optional
import uuid

from firebase_admin import firestore

from config import Config
from firebase_client import get_db


# ---------- Conversations & Messages ----------

def create_conversation(user_id: str, title: str = "") -> dict:
    db = get_db()
    conv_id = str(uuid.uuid4())
    data = {
        "id": conv_id,
        "user_id": user_id,
        "title": title,
        "date": datetime.now(timezone.utc).isoformat(),
    }
    db.collection("conversations").document(conv_id).set(data)
    return data


def get_conversation(conv_id: str) -> Optional[dict]:
    db = get_db()
    doc = db.collection("conversations").document(conv_id).get()
    return doc.to_dict() if doc.exists else None


def list_conversations(user_id: str) -> list:
    """Liste des conversations d'un user, triées par date décroissante. [BACK-08]"""
    db = get_db()
    docs = (
        db.collection("conversations")
        .where("user_id", "==", user_id)
        .stream()
    )

    results = []
    for d in docs:
        data = d.to_dict()
        first_msg = _get_first_message(data["id"])
        results.append(
            {
                "id": data["id"],
                "date": data.get("date"),
                "premier_message": (first_msg or "")[:200],
            }
        )

    results.sort(key=lambda x: x["date"] or "", reverse=True)
    return results


def _get_first_message(conv_id: str) -> str:
    db = get_db()
    docs = (
        db.collection("messages")
        .where("conversation_id", "==", conv_id)
        .where("role", "==", "user")
        .stream()
    )
    msgs = [d.to_dict() for d in docs]
    if not msgs:
        return ""
    msgs.sort(key=lambda x: x.get("date", ""))
    return msgs[0].get("contenu", "")


def save_message(
    conversation_id: str,
    role: str,
    contenu: str,
    model_id: Optional[str] = None,
    file_ref: Optional[str] = None,
    file_type: Optional[str] = None,
) -> dict:
    """Sauvegarde un message. [DATA-06]"""
    db = get_db()
    msg_id = str(uuid.uuid4())
    data = {
        "id": msg_id,
        "conversation_id": conversation_id,
        "role": role,  # "user" | "assistant"
        "contenu": contenu,
        "model_id": model_id,
        "file_ref": file_ref,
        "file_type": file_type,
        "date": datetime.now(timezone.utc).isoformat(),
    }
    db.collection("messages").document(msg_id).set(data)
    return data


def list_messages(conversation_id: str) -> list:
    """Liste les messages d'une conversation, triés par date. [BACK-09]"""
    db = get_db()
    docs = (
        db.collection("messages")
        .where("conversation_id", "==", conversation_id)
        .stream()
    )
    msgs = [d.to_dict() for d in docs]
    msgs.sort(key=lambda x: x.get("date", ""))
    return msgs


# ---------- Quotas granulaires par modèle (ModelQuota) ----------
# [DATA-05] : RPM, RPD, TPM par (user, model)

_DEFAULT_QUOTAS = {
    "gemini": {"rpm": 15, "rpd": 1500, "tpm": 1_000_000},
    "groq": {"rpm": 30, "rpd": 14_400, "tpm": 30_000},
    "mistral": {"rpm": 30, "rpd": 500_000, "tpm": 500_000},
}


def _default_quota_for(model_id: str) -> dict:
    return _DEFAULT_QUOTAS.get(model_id, {"rpm": 20, "rpd": 1000, "tpm": 100_000})


def _quota_doc_id(user_id: str, model_id: str) -> str:
    return f"{user_id}__{model_id}"


def get_or_create_quota(user_id: str, model_id: str) -> dict:
    db = get_db()
    doc_id = _quota_doc_id(user_id, model_id)
    ref = db.collection("model_quotas").document(doc_id)
    snap = ref.get()

    now = datetime.now(timezone.utc)

    if snap.exists:
        q = snap.to_dict()
        reset_at = q.get("reset_at")
        if reset_at and datetime.fromisoformat(reset_at) <= now:
            q = _reset_quota(user_id, model_id)
        return q

    defaults = _default_quota_for(model_id)
    q = {
        "id": doc_id,
        "user_id": user_id,
        "model_id": model_id,
        "rpm_remaining": defaults["rpm"],
        "rpd_remaining": defaults["rpd"],
        "tpm_remaining": defaults["tpm"],
        "reset_at": (now + timedelta(days=1)).isoformat(),
        "minute_reset_at": (now + timedelta(minutes=1)).isoformat(),
    }
    ref.set(q)
    return q


def _reset_quota(user_id: str, model_id: str) -> dict:
    db = get_db()
    doc_id = _quota_doc_id(user_id, model_id)
    defaults = _default_quota_for(model_id)
    now = datetime.now(timezone.utc)
    q = {
        "id": doc_id,
        "user_id": user_id,
        "model_id": model_id,
        "rpm_remaining": defaults["rpm"],
        "rpd_remaining": defaults["rpd"],
        "tpm_remaining": defaults["tpm"],
        "reset_at": (now + timedelta(days=1)).isoformat(),
        "minute_reset_at": (now + timedelta(minutes=1)).isoformat(),
    }
    db.collection("model_quotas").document(doc_id).set(q)
    return q


def check_quota(user_id: str, model_id: str) -> tuple[bool, str]:
    """Retourne (ok, reason). ok=False => 429."""
    q = get_or_create_quota(user_id, model_id)
    now = datetime.now(timezone.utc)

    minute_reset = q.get("minute_reset_at")
    if minute_reset and datetime.fromisoformat(minute_reset) <= now:
        db = get_db()
        defaults = _default_quota_for(model_id)
        db.collection("model_quotas").document(q["id"]).update(
            {
                "rpm_remaining": defaults["rpm"],
                "tpm_remaining": defaults["tpm"],
                "minute_reset_at": (now + timedelta(minutes=1)).isoformat(),
            }
        )
        q["rpm_remaining"] = defaults["rpm"]
        q["tpm_remaining"] = defaults["tpm"]

    if q["rpd_remaining"] <= 0:
        return False, f"Quota journalier (RPD) atteint pour {model_id}"
    if q["rpm_remaining"] <= 0:
        return False, f"Quota par minute (RPM) atteint pour {model_id}"
    if q["tpm_remaining"] <= 0:
        return False, f"Quota tokens/minute (TPM) atteint pour {model_id}"
    return True, "OK"


def decrement_quota(user_id: str, model_id: str, tokens_used: int = 0) -> None:
    """Décrémente RPM, RPD et TPM après un appel réussi. [DATA-05]"""
    db = get_db()
    doc_id = _quota_doc_id(user_id, model_id)
    ref = db.collection("model_quotas").document(doc_id)
    if Config.DEV_MODE:
        snap = ref.get()
        if not snap.exists:
            get_or_create_quota(user_id, model_id)
            snap = ref.get()
        current = snap.to_dict() or {}
        ref.update(
            {
                "rpm_remaining": max(0, current.get("rpm_remaining", 0) - 1),
                "rpd_remaining": max(0, current.get("rpd_remaining", 0) - 1),
                "tpm_remaining": max(0, current.get("tpm_remaining", 0) - (tokens_used or 0)),
            }
        )
        return

    ref.update(
        {
            "rpm_remaining": firestore.Increment(-1),
            "rpd_remaining": firestore.Increment(-1),
            "tpm_remaining": firestore.Increment(-tokens_used) if tokens_used else firestore.Increment(0),
        }
    )