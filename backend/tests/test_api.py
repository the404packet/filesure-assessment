import json
import sqlite3
import sys
import unittest
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app
from config import ALLOWED_STATES, ALLOWED_STATUSES
from database.connection import get_db_connection, init_db
from services.search_service import search_and_rank_companies


class FileSureBackendTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.app.config["TESTING"] = True
        cls.client = cls.app.test_client()

    def test_health_endpoint(self):
        resp = self.client.get("/api/health")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["database"], "connected")
        self.assertEqual(data["total_companies"], 600)

    def test_filter_options_endpoint(self):
        resp = self.client.get("/api/filters/options")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(data["states"], list(ALLOWED_STATES))
        self.assertEqual(data["statuses"], list(ALLOWED_STATUSES))

    def test_check_constraints_reject_invalid_state_and_status(self):
        conn = get_db_connection()
        try:
            with self.assertRaises(sqlite3.IntegrityError):
                conn.execute(
                    """
                    INSERT INTO companies (
                        company_number, name, name_normalized, old_name, old_name_normalized,
                        state, incorporated, status, paid_up_capital_inr
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        "TESTINVALIDSTATE01",
                        "Test Co",
                        "test co",
                        None,
                        None,
                        "InvalidState",
                        "2020-01-01",
                        "Active",
                        1000,
                    ),
                )
            with self.assertRaises(sqlite3.IntegrityError):
                conn.execute(
                    """
                    INSERT INTO companies (
                        company_number, name, name_normalized, old_name, old_name_normalized,
                        state, incorporated, status, paid_up_capital_inr
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        "TESTINVALIDSTATUS01",
                        "Test Co",
                        "test co",
                        None,
                        None,
                        "Delhi",
                        "2020-01-01",
                        "Dormant",
                        1000,
                    ),
                )
        finally:
            conn.rollback()
            conn.close()

    def test_search_name_cin_and_old_name(self):
        # Search by name / old_name ("Everline")
        resp = self.client.get("/api/companies?search=everline&page_size=50")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertGreaterEqual(data["pagination"]["totalRecords"], 1)
        self.assertTrue(
            any("Everline" in (c["previousName"] or "") for c in data["companies"])
        )

        # Search by CIN
        resp = self.client.get("/api/companies?search=u63241up2023ptc100000")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(data["pagination"]["totalRecords"], 1)
        self.assertEqual(data["companies"][0]["cin"], "U63241UP2023PTC100000")

    def test_state_and_status_or_logic_and_combined_and_logic(self):
        resp = self.client.get(
            "/api/companies?state=Delhi&state=Gujarat&status=Active&status=Strike+Off&page_size=50"
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertGreater(data["pagination"]["totalRecords"], 0)
        for company in data["companies"]:
            self.assertIn(company["state"], ("Delhi", "Gujarat"))
            self.assertIn(company["status"], ("Active", "Strike Off"))

    def test_date_and_capital_conditions_and_sorting_pagination(self):
        date_conds = json.dumps(
            [
                {"operator": "after", "date": "2010-01-01"},
                {"operator": "before", "date": "2024-01-01"},
            ]
        )
        cap_conds = json.dumps(
            [
                {"operator": "gt", "value": "10000000"},
                {"operator": "lt", "value": "50000000"},
            ]
        )
        resp = self.client.get(
            f"/api/companies?date_conditions={date_conds}&capital_conditions={cap_conds}"
            "&sort_by=paidUpCapital&sort_dir=desc&page=1&page_size=10"
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        companies = data["companies"]
        self.assertGreater(len(companies), 0)
        capitals = [c["paidUpCapital"] for c in companies]
        self.assertEqual(capitals, sorted(capitals, reverse=True))
        for c in companies:
            self.assertGreater(c["incorporationDate"], "2010-01-01")
            self.assertLess(c["incorporationDate"], "2024-01-01")
            self.assertGreater(c["paidUpCapital"], 10000000)
            self.assertLess(c["paidUpCapital"], 50000000)

    def test_validation_errors_return_400(self):
        for qs in (
            "state=InvalidState",
            "status=Dormant",
            "sort_by=unknown",
            "sort_dir=sideways",
            "page=0",
            "page_size=500",
        ):
            resp = self.client.get(f"/api/companies?{qs}")
            self.assertEqual(resp.status_code, 400, f"Expected 400 for {qs}")
            self.assertIn("error", resp.get_json())

    def test_fuzzy_search_girnar_variants_and_old_name(self):
        # Missing char ('ginar'), transposed ('giranr'), substitution ('gornar'), extra char ('girnarr')
        for query in ("girnar", "ginar", "giranr", "gornar", "girnarr"):
            resp = self.client.get(f"/api/companies?search={query}&page_size=50")
            self.assertEqual(resp.status_code, 200)
            data = resp.get_json()
            self.assertGreater(
                data["pagination"]["totalRecords"],
                0,
                f"Expected matches for typo query '{query}'",
            )
            self.assertTrue(
                all(
                    "girnar" in (c["name"] + " " + (c["previousName"] or "")).lower()
                    for c in data["companies"]
                ),
                f"Unexpected unrelated match for '{query}'",
            )

        # Typo in name / previous company name ("Everline")
        resp = self.client.get("/api/companies?search=everlne&page_size=50")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertGreaterEqual(data["pagination"]["totalRecords"], 1)
        self.assertTrue(
            any("everline" in (c["previousName"] or "").lower() for c in data["companies"])
        )

    def test_fuzzy_search_combined_with_structured_filters(self):
        resp = self.client.get(
            "/api/companies?search=ginar&state=Delhi&state=Maharashtra&status=Active"
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        for c in data["companies"]:
            self.assertIn("girnar", (c["name"] + " " + (c["previousName"] or "")).lower())
            self.assertIn(c["state"], ("Delhi", "Maharashtra"))
            self.assertEqual(c["status"], "Active")

    def test_search_ranking_order_and_mahindraa_tata(self):
        import tempfile

        with tempfile.TemporaryDirectory() as tmpdir:
            db_path = str(Path(tmpdir) / "test_rank.db")
            init_db(db_path=db_path)
            conn = get_db_connection(db_path=db_path)
            try:
                rows = [
                    ("U11111MH2010PTC000001", "Mahindra", "mahindra", None, None, "Maharashtra", "2010-01-01", "Active", 1000000),
                    ("U22222MH2011PTC000002", "Mahindra Logistics Limited", "mahindra logistics limited", None, None, "Maharashtra", "2011-01-01", "Active", 2000000),
                    ("U33333MH2012PTC000003", "New Mahindra Motors", "new mahindra motors", None, None, "Maharashtra", "2012-01-01", "Active", 3000000),
                    ("U44444MH2013PTC000004", "Tata Consultancy Services", "tata consultancy services", None, None, "Maharashtra", "2013-01-01", "Active", 4000000),
                    ("U55555MH2014PTC000005", "Unrelated Beta Co", "unrelated beta co", None, None, "Maharashtra", "2014-01-01", "Active", 5000000),
                ]
                conn.executemany(
                    """
                    INSERT INTO companies (
                        company_number, name, name_normalized, old_name, old_name_normalized,
                        state, incorporated, status, paid_up_capital_inr
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    rows,
                )
                conn.commit()

                # Ranking: exact name -> prefix -> substring
                ranked = search_and_rank_companies(
                    conn, "mahindra", [], [], "name_normalized", "ASC"
                )
                self.assertEqual(
                    [r["company_number"] for r in ranked],
                    [
                        "U11111MH2010PTC000001",
                        "U22222MH2011PTC000002",
                        "U33333MH2012PTC000003",
                    ],
                )

                # Extra character typo: 'mahindraa' finds all 3 Mahindra companies and excludes Unrelated Beta Co
                ranked_typo = search_and_rank_companies(
                    conn, "mahindraa", [], [], "name_normalized", "ASC"
                )
                self.assertEqual(len(ranked_typo), 3)
                self.assertNotIn(
                    "U55555MH2014PTC000005", [r["company_number"] for r in ranked_typo]
                )

                # 'tata' finds Tata Consultancy Services and excludes Unrelated Beta Co
                ranked_tata = search_and_rank_companies(
                    conn, "tata", [], [], "name_normalized", "ASC"
                )
                self.assertEqual(
                    [r["company_number"] for r in ranked_tata],
                    ["U44444MH2013PTC000004"],
                )
            finally:
                conn.close()


if __name__ == "__main__":
    unittest.main()
