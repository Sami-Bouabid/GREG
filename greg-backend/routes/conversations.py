"""GET /api/conversations et /api/conversations/:id/messages. [BACK-08, BACK-09]"""
from flask import Blueprint, jsonify, g

from auth import require_auth
from database import list_conversations, get_conversation, list_messages

bp = Blueprint("conversations", __name__)


@bp.get("/api/conversations")
@require_auth
def get_conversations():
    user_id = g.user["uid"]
    return jsonify(list_conversations(user_id)), 200


@bp.get("/api/conversations/<conv_id>/messages")
@require_auth
def get_conversation_messages(conv_id: str):
    user_id = g.user["uid"]
    conv = get_conversation(conv_id)
    if not conv:
        return jsonify({"error": "Conversation introuvable"}), 404
    if conv["user_id"] != user_id:
        return jsonify({"error": "Accès refusé"}), 403

    msgs = list_messages(conv_id)
    payload = [
        {
            "id": m["id"],
            "role": m["role"],
            "contenu": m["contenu"],
            "model_id": m.get("model_id"),
            "file_ref": m.get("file_ref"),
            "file_type": m.get("file_type"),
            "date": m.get("date"),
        }
        for m in msgs
    ]
    return jsonify(payload), 200


@bp.get("/api/models")
@require_auth
def list_models():
    """Bonus : liste des modèles disponibles avec leurs capacités."""
    from providers import all_providers
    return jsonify([p.describe() for p in all_providers() if p.is_enabled]), 200