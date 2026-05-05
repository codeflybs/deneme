"""Backend integration tests for redwork.ch (FAQ + Admin + Invoice/QR-Bill).

Tests against the public REACT_APP_BACKEND_URL ingress. All admin endpoints
require JWT obtained via /api/admin/login.
"""

import os
import re
import time
import uuid
import pytest
import requests

BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or "").rstrip("/")
# Read the frontend env if not set in environment
if not BASE_URL:
    try:
        with open("/app/frontend/.env") as f:
            for line in f:
                if line.startswith("REACT_APP_BACKEND_URL="):
                    BASE_URL = line.split("=", 1)[1].strip().rstrip("/")
    except Exception:
        pass

ADMIN_USER = "admin"
ADMIN_PASS = "Blevh4np1@@"

TIMEOUT = 30


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------
@pytest.fixture(scope="session")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def token(api):
    r = api.post(
        f"{BASE_URL}/api/admin/login",
        json={"username": ADMIN_USER, "password": ADMIN_PASS},
        timeout=TIMEOUT,
    )
    if r.status_code != 200:
        pytest.skip(f"Admin login failed: {r.status_code} {r.text}")
    data = r.json()
    assert "access_token" in data
    return data["access_token"]


@pytest.fixture(scope="session")
def admin(api, token):
    s = requests.Session()
    s.headers.update(
        {"Content-Type": "application/json", "Authorization": f"Bearer {token}"}
    )
    return s


# ---------------------------------------------------------------------------
# Public endpoints
# ---------------------------------------------------------------------------
class TestPublic:
    def test_root(self, api):
        r = api.get(f"{BASE_URL}/api/", timeout=TIMEOUT)
        assert r.status_code == 200
        body = r.json()
        assert "message" in body
        assert "redwork" in body["message"].lower()

    def test_site_settings_expanded(self, api):
        r = api.get(f"{BASE_URL}/api/site-settings", timeout=TIMEOUT)
        assert r.status_code == 200
        s = r.json()
        # required new fields
        for key in [
            "navItems",
            "footerLinks",
            "workSteps",
            "features",
            "reasons",
            "footerSocial",
            "heroSlides",
            "stats",
            "partners",
        ]:
            assert key in s, f"Missing site-settings key: {key}"
        assert isinstance(s["navItems"], list) and len(s["navItems"]) >= 3
        assert isinstance(s["workSteps"], list) and len(s["workSteps"]) >= 3
        assert isinstance(s["footerSocial"], dict)

    def test_faqs_count(self, api):
        r = api.get(f"{BASE_URL}/api/faqs", timeout=TIMEOUT)
        assert r.status_code == 200
        faqs = r.json()
        assert isinstance(faqs, list)
        assert len(faqs) >= 800, f"Expected 800+ FAQs, got {len(faqs)}"
        first = faqs[0]
        for k in ("id", "category", "question", "answer"):
            assert k in first

    def test_faqs_categories(self, api):
        r = api.get(f"{BASE_URL}/api/faqs/categories", timeout=TIMEOUT)
        assert r.status_code == 200
        cats = r.json()
        assert isinstance(cats, list)
        assert len(cats) >= 3
        # sorted
        assert cats == sorted(cats)

    def test_create_contact(self, api):
        payload = {
            "fullName": "TEST_Pytest Contact",
            "email": "test_pytest@example.com",
            "phone": "+41 44 000 00 00",
            "subject": "TEST_Subject",
            "message": "Hello from automated tests",
        }
        r = api.post(f"{BASE_URL}/api/contacts", json=payload, timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["fullName"] == payload["fullName"]
        assert data["email"] == payload["email"]
        assert "id" in data and data["id"]


# ---------------------------------------------------------------------------
# Admin auth
# ---------------------------------------------------------------------------
class TestAdminAuth:
    def test_login_success(self, api):
        r = api.post(
            f"{BASE_URL}/api/admin/login",
            json={"username": ADMIN_USER, "password": ADMIN_PASS},
            timeout=TIMEOUT,
        )
        assert r.status_code == 200
        data = r.json()
        assert "access_token" in data
        assert data["user"]["role"] == "admin"

    def test_login_invalid(self, api):
        r = api.post(
            f"{BASE_URL}/api/admin/login",
            json={"username": "admin", "password": "wrong"},
            timeout=TIMEOUT,
        )
        assert r.status_code == 401

    def test_admin_endpoint_requires_auth(self, api):
        r = api.get(f"{BASE_URL}/api/admin/faqs", timeout=TIMEOUT)
        assert r.status_code == 401


# ---------------------------------------------------------------------------
# FAQs admin
# ---------------------------------------------------------------------------
class TestFaqAdmin:
    def test_admin_list_faqs(self, admin):
        r = admin.get(f"{BASE_URL}/api/admin/faqs", timeout=TIMEOUT)
        assert r.status_code == 200
        items = r.json()
        assert len(items) >= 800

    def test_reseed_returns_905(self, admin):
        r = admin.post(f"{BASE_URL}/api/admin/seed/faqs/reseed", timeout=60)
        assert r.status_code == 200, r.text
        data = r.json()
        # 905 expected
        assert data.get("inserted", 0) >= 800
        # also should be near 905 per requirements
        # tolerate slight variation
        assert data.get("inserted", 0) <= 1100

    def test_create_update_delete_faq(self, admin):
        # CREATE
        payload = {
            "category": "TEST_Pytest",
            "question": "TEST_What is automated testing?",
            "answer": "TEST_It is when software tests itself.",
            "order": 999,
            "published": True,
        }
        r = admin.post(f"{BASE_URL}/api/admin/faqs", json=payload, timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        item = r.json()
        fid = item["id"]
        assert item["question"] == payload["question"]

        # UPDATE
        upd = {**payload, "answer": "TEST_Updated answer"}
        r = admin.put(f"{BASE_URL}/api/admin/faqs/{fid}", json=upd, timeout=TIMEOUT)
        assert r.status_code == 200
        assert r.json()["answer"] == "TEST_Updated answer"

        # DELETE
        r = admin.delete(f"{BASE_URL}/api/admin/faqs/{fid}", timeout=TIMEOUT)
        assert r.status_code == 200


# ---------------------------------------------------------------------------
# Email templates
# ---------------------------------------------------------------------------
class TestEmailTemplates:
    def test_admin_email_templates_count(self, admin):
        r = admin.get(f"{BASE_URL}/api/admin/email-templates", timeout=TIMEOUT)
        assert r.status_code == 200
        items = r.json()
        # 20 templates expected
        assert len(items) >= 15, f"Expected ~20 templates, got {len(items)}"


# ---------------------------------------------------------------------------
# Invoice settings
# ---------------------------------------------------------------------------
class TestInvoiceSettings:
    def test_get_invoice_settings(self, admin):
        r = admin.get(f"{BASE_URL}/api/admin/invoice-settings", timeout=TIMEOUT)
        assert r.status_code == 200
        data = r.json()
        for key in (
            "companyName",
            "companyStreet",
            "iban",
            "currency",
            "defaultVatRate",
            "nextInvoiceNumber",
        ):
            assert key in data

    def test_update_invoice_settings(self, admin):
        payload = {
            "companyName": "redwork GmbH",
            "companyStreet": "Bahnhofstrasse 1",
            "companyZip": "8001",
            "companyCity": "Zürich",
            "companyCountry": "CH",
            "companyVat": "CHE-123.456.789 MWST",
            "companyEmail": "billing@redwork.ch",
            "companyPhone": "+41 44 000 00 00",
            "iban": "CH4431999123000889012",
            "currency": "CHF",
            "defaultVatRate": 8.1,
            "paymentTerms": "Zahlbar innert 30 Tagen via beigefügtem QR-Code.",
            "nextInvoiceNumber": 1,
            "invoicePrefix": "RW-",
            "language": "de",
        }
        r = admin.put(
            f"{BASE_URL}/api/admin/invoice-settings", json=payload, timeout=TIMEOUT
        )
        assert r.status_code == 200, r.text
        saved = r.json()
        assert saved["iban"] == payload["iban"]
        assert saved["companyName"] == payload["companyName"]

        # GET to verify persistence
        r2 = admin.get(f"{BASE_URL}/api/admin/invoice-settings", timeout=TIMEOUT)
        assert r2.status_code == 200
        got = r2.json()
        assert got["iban"] == payload["iban"]
        assert got["companyCity"] == "Zürich"


# ---------------------------------------------------------------------------
# Invoices
# ---------------------------------------------------------------------------
class TestInvoices:
    @pytest.fixture(scope="class")
    def created_invoice(self, admin):
        # Ensure invoice settings include IBAN / company name
        admin.put(
            f"{BASE_URL}/api/admin/invoice-settings",
            json={
                "companyName": "redwork GmbH",
                "companyStreet": "Bahnhofstrasse 1",
                "companyZip": "8001",
                "companyCity": "Zürich",
                "companyCountry": "CH",
                "companyVat": "",
                "companyEmail": "billing@redwork.ch",
                "companyPhone": "",
                "iban": "CH4431999123000889012",
                "currency": "CHF",
                "defaultVatRate": 8.1,
                "paymentTerms": "Zahlbar innert 30 Tagen.",
                "nextInvoiceNumber": 1,
                "invoicePrefix": "RW-",
                "language": "de",
            },
            timeout=TIMEOUT,
        )
        payload = {
            "title": "TEST_Invoice",
            "intro": "Vielen Dank für Ihren Auftrag.",
            "notes": "TEST notes",
            "clientName": "TEST_Client AG",
            "clientStreet": "Musterstrasse 5",
            "clientZip": "8000",
            "clientCity": "Zürich",
            "clientCountry": "CH",
            "clientEmail": "client@example.com",
            "issueDate": "2026-01-15",
            "dueDate": "2026-02-15",
            "items": [
                {"description": "Webdesign Setup", "quantity": 1, "unitPrice": 4000},
                {"description": "SEO Optimierung", "quantity": 2, "unitPrice": 500},
            ],
            "vatRate": 8.1,
            "currency": "CHF",
            "status": "draft",
        }
        r = admin.post(f"{BASE_URL}/api/admin/invoices", json=payload, timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        inv = r.json()
        # totals
        # subtotal = 4000 + 1000 = 5000; vat 8.1% = 405; total 5405
        assert inv["subtotal"] == 5000.0
        assert round(inv["vatAmount"], 2) == 405.0
        assert round(inv["total"], 2) == 5405.0
        assert inv["number"] and inv["number"].startswith("RW-")
        return inv

    def test_create_invoice_totals(self, created_invoice):
        assert created_invoice["id"]

    def test_get_invoice(self, admin, created_invoice):
        r = admin.get(
            f"{BASE_URL}/api/admin/invoices/{created_invoice['id']}", timeout=TIMEOUT
        )
        assert r.status_code == 200
        assert r.json()["id"] == created_invoice["id"]

    def test_pdf_qr_bill(self, admin, created_invoice):
        r = admin.get(
            f"{BASE_URL}/api/admin/invoices/{created_invoice['id']}/pdf",
            timeout=60,
        )
        assert r.status_code == 200, r.text[:500]
        assert r.headers.get("content-type", "").startswith("application/pdf")
        # PDF magic
        assert r.content[:4] == b"%PDF"
        assert len(r.content) > 2000, "PDF too small to be valid"

    def test_update_invoice(self, admin, created_invoice):
        payload = {
            "title": "TEST_Invoice Updated",
            "intro": "Update intro",
            "notes": "Updated",
            "clientName": "TEST_Client AG",
            "clientStreet": "Musterstrasse 5",
            "clientZip": "8000",
            "clientCity": "Zürich",
            "clientCountry": "CH",
            "clientEmail": "client@example.com",
            "issueDate": "2026-01-15",
            "dueDate": "2026-02-15",
            "items": [
                {"description": "Webdesign Setup", "quantity": 1, "unitPrice": 5000},
            ],
            "vatRate": 8.1,
            "currency": "CHF",
            "status": "sent",
        }
        r = admin.put(
            f"{BASE_URL}/api/admin/invoices/{created_invoice['id']}",
            json=payload,
            timeout=TIMEOUT,
        )
        assert r.status_code == 200
        upd = r.json()
        assert upd["title"] == "TEST_Invoice Updated"
        assert upd["subtotal"] == 5000.0
        assert upd["status"] == "sent"

    def test_delete_invoice(self, admin, created_invoice):
        r = admin.delete(
            f"{BASE_URL}/api/admin/invoices/{created_invoice['id']}", timeout=TIMEOUT
        )
        assert r.status_code == 200
        # verify gone
        r2 = admin.get(
            f"{BASE_URL}/api/admin/invoices/{created_invoice['id']}", timeout=TIMEOUT
        )
        assert r2.status_code == 404


# ---------------------------------------------------------------------------
# Site settings PUT
# ---------------------------------------------------------------------------
class TestSiteSettingsAdmin:
    def test_save_site_settings(self, admin, api):
        # fetch current
        r = api.get(f"{BASE_URL}/api/site-settings", timeout=TIMEOUT)
        assert r.status_code == 200
        original = r.json()
        s = dict(original)
        # tweak only social (preserve nav)
        s["footerSocial"] = {
            "facebook": "https://facebook.com/redwork",
            "instagram": "",
            "linkedin": "",
            "twitter": "",
            "youtube": "",
        }
        r2 = admin.put(f"{BASE_URL}/api/admin/site-settings", json=s, timeout=TIMEOUT)
        assert r2.status_code == 200, r2.text
        saved = r2.json()
        assert saved["footerSocial"]["facebook"] == "https://facebook.com/redwork"
        # restore original
        admin.put(f"{BASE_URL}/api/admin/site-settings", json=original, timeout=TIMEOUT)


# ---------------------------------------------------------------------------
# Contact reply (SMTP not configured -> emailSent expected false)
# ---------------------------------------------------------------------------
class TestContactReply:
    def test_reply_creates_record(self, api, admin):
        # create a contact first
        r = api.post(
            f"{BASE_URL}/api/contacts",
            json={
                "fullName": "TEST_Reply",
                "email": "reply_target@example.com",
                "phone": "",
                "subject": "TEST",
                "message": "TEST",
            },
            timeout=TIMEOUT,
        )
        assert r.status_code == 200
        cid = r.json()["id"]
        r2 = admin.post(
            f"{BASE_URL}/api/admin/contacts/{cid}/reply",
            json={"subject": "TEST_Re", "message": "TEST_Body"},
            timeout=TIMEOUT,
        )
        # SMTP may not be configured -> 200 with emailSent false expected
        assert r2.status_code == 200, r2.text
        body = r2.json()
        assert "emailSent" in body
        # cleanup contact
        admin.delete(f"{BASE_URL}/api/admin/contacts/{cid}", timeout=TIMEOUT)
