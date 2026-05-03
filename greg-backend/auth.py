from functools import wraps
from flask import request, jsonify, g
from firebase_admin import auth as firebase_auth

from config import Config


def require_auth(f):
    """Décorateur : vérifie le header Authorization: Bearer <token> via Firebase."""

    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer"):
            return jsonify({"error": "Missing or invalid Authorization header"}), 401

        token = auth_header.split(" ", 1)[1].strip()
        if not token:
            return jsonify({"error": "Empty token"}), 401

        # DEV_MODE : on décode un token \"factice\" au format dev:<uid>:<email>
        if Config.DEV_MODE and token.startswith("dev:"):
            parts = token.split(":", 2)
            if len(parts) >= 2:
                g.user = {
                    "uid": parts[1],
                    "email": parts[2] if len(parts) == 3 else f"{parts[1]}@dev.local",
                }
                return f(*args, **kwargs)
            return jsonify({"error": "Invalid dev token"}), 401

        try:
            decoded = firebase_auth.verify_id_token(token)
        except firebase_auth.ExpiredIdTokenError:
            return jsonify({"error": "Token expired"}), 401
        except firebase_auth.InvalidIdTokenError:
            return jsonify({"error": "Invalid token"}), 401
        except Exception as e:
            return jsonify({"error": f"Auth error: {str(e)}"}), 401

        g.user = {
            "uid": decoded["uid"],
            "email": decoded.get("email", ""),
        }
        return f(*args, **kwargs)

    return decorated
