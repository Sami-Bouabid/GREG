"""POST /api/message. [BACK-03]"""
import base64
import logging

from flask import Blueprint, request, jsonify, g

from auth import require_auth
from database import (
    check_quota,
    decrement_quota,
    save_message,
    create_conversation,
    get_conversation,
)
from providers import get_provider
from providers.base import ProviderError
from fallback import call_with_fallback, FallbackExhausted, IncompatibleFallback

logger = logging.getLogger(__name__)

bp = Blueprint("messages", __name__)


@bp.post("/api/message")
@require_auth
def send_message():
    body = request.get_json(silent=True) or {}
    prompt = body.get("prompt")
    model_id = body.get("model_id")
    conversation_id = body.get("conversation_id")
    file_ref = body.get("file_ref")

    if not prompt or not model_id:
        return jsonify({"error": "prompt et model_id sont requis"}), 400

    if get_provider(model_id) is None:
        return jsonify({"error": f"Modèle inconnu : {model_id}"}), 400

    user_id = g.user["uid"]

    # 1. Check quota
    ok, reason = check_quota(user_id, model_id)
    if not ok:
        return jsonify({"error": reason, "code": "QUOTA_EXCEEDED"}), 429

    # 2. Conversation (création si absente)
    if not conversation_id:
        conv = create_conversation(user_id, title=prompt[:60])
        conversation_id = conv["id"]
    else:
        conv = get_conversation(conversation_id)
        if not conv:
            return jsonify({"error": "Conversation introuvable"}), 404
        if conv["user_id"] != user_id:
            return jsonify({"error": "Accès refusé à cette conversation"}), 403

    # 3. Préparer le fichier
    file_payload = None
    file_type = None
    if file_ref and isinstance(file_ref, dict):
        content_b64 = file_ref.get("content_b64")
        if content_b64:
            try:
                file_payload = {
                    "content": base64.b64decode(content_b64),
                    "mime_type": file_ref.get("mime_type", "application/octet-stream"),
                    "name": file_ref.get("name", "file"),
                }
                file_type = file_payload["mime_type"]
            except Exception:
                return jsonify({"error": "file_ref.content_b64 invalide"}), 400

    # 4. Sauvegarde du message utilisateur
    save_message(
        conversation_id=conversation_id,
        role="user",
        contenu=prompt,
        model_id=model_id,
        file_ref=(file_ref or {}).get("storage_url") if isinstance(file_ref, dict) else None,
        file_type=file_type,
    )

    # 5. Appel LLM avec fallback
    try:
        result = call_with_fallback(model_id, prompt, file=file_payload)
    except IncompatibleFallback as e:
        return jsonify({"error": str(e), "code": "INCOMPATIBLE_FALLBACK"}), 422
    except FallbackExhausted as e:
        return jsonify({"error": str(e), "code": "ALL_MODELS_FAILED"}), 503
    except ProviderError as e:
        return jsonify({"error": str(e), "code": "PROVIDER_ERROR"}), 502

    # 6. Sauvegarde réponse + décrément quota
    assistant_msg = save_message(
        conversation_id=conversation_id,
        role="assistant",
        contenu=result["text"],
        model_id=result["model_used"],
    )
    decrement_quota(user_id, result["model_used"], tokens_used=len(result["text"]) // 4)

    return jsonify(
        {
            "conversation_id": conversation_id,
            "message_id": assistant_msg["id"],
            "model_used": result["model_used"],
            "fallback": result["fallback"],
            "text": result["text"],
        }
    ), 200