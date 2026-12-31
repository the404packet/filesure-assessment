from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from database.connection import close_db
from routes.companies import companies_bp
from routes.filters import filters_bp


def create_app() -> Flask:
    """Create and configure the Flask application."""
    app = Flask(__name__)

    origins = [origin.strip() for origin in Config.CORS_ORIGINS.split(",") if origin.strip()]
    CORS(app, resources={r"/api/*": {"origins": origins}})

    app.register_blueprint(companies_bp)
    app.register_blueprint(filters_bp)
    app.teardown_appcontext(close_db)

    @app.errorhandler(404)
    def handle_not_found(_error):
        return jsonify({"error": "Endpoint not found"}), 404

    @app.errorhandler(500)
    def handle_server_error(_error):
        return jsonify({"error": "Internal server error"}), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host=Config.FLASK_HOST, port=Config.FLASK_PORT, debug=Config.FLASK_DEBUG)
