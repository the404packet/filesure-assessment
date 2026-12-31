from flask import Blueprint, jsonify, request
from database.connection import get_db
from services.company_service import ValidationError, get_health_status, query_companies

companies_bp = Blueprint("companies", __name__)


@companies_bp.get("/api/health")
def health_check():
    """Return backend and SQLite database health information."""
    db = get_db()
    return jsonify(get_health_status(db)), 200


@companies_bp.get("/api/companies")
def list_companies():
    """Search, filter, sort, and paginate companies."""
    db = get_db()
    try:
        result = query_companies(db, request.args)
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400
    return jsonify(result), 200
