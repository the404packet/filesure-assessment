from flask import Blueprint, jsonify
from services.company_service import get_filter_options

filters_bp = Blueprint("filters", __name__)


@filters_bp.get("/api/filters/options")
def filter_options():
    """Return allowed state and status options matching the SQLite schema."""
    return jsonify(get_filter_options()), 200
