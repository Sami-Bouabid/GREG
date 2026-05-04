"""Flask app — GREG Backend. [BACK-01]

Lance avec : gunicorn --bind 0.0.0.0:5000 app:app
Ou en dev    : python app.py
"""
import logging
from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from config import Config
from firebase_client import init_firebase

import providers  # noqa: F401
from routes.messages import bp as messages_bp
from routes.conversations import bp as conversations_bp


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


def create_app() -> Flask:
    static_dir = Path(__file__).resolve().parent / "static"
    app = Flask(__name__, static_folder=str(static_dir), static_url_path="")
    CORS(app, resources={r"/*": {"origins": Config.FRONTEND_ORIGINS}})

    if not Config.DEV_MODE:
        init_firebase()

    app.register_blueprint(messages_bp)
    app.register_blueprint(conversations_bp)

    @app.get("/health")
    def health():
        return jsonify({"status": "ok"}), 200

    @app.get("/")
    def index():
        if static_dir.exists() and (static_dir / "index.html").exists():
            return send_from_directory(app.static_folder, "index.html")
        return jsonify(
            {
                "service": "greg-backend",
                "version": "1.0.0",
                "endpoints": [
                    "GET  /health",
                    "POST /api/message",
                    "GET  /api/conversations",
                    "GET  /api/conversations/<id>/messages",
                    "GET  /api/models",
                ],
            }
        ), 200

    @app.get("/<path:path>")
    def serve_spa(path: str):
        if path.startswith("api/") or path == "health":
            return jsonify({"error": "Not Found"}), 404

        target = static_dir / path
        if target.exists() and target.is_file():
            return send_from_directory(app.static_folder, path)

        if static_dir.exists() and (static_dir / "index.html").exists():
            return send_from_directory(app.static_folder, "index.html")

        return jsonify({"error": "Not Found"}), 404

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=Config.PORT, debug=Config.FLASK_ENV == "development")