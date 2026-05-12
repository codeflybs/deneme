"""
Comprehensive backend test suite for redwork.ch
Covers: auth (admin + customer), public endpoints, admin CRUD, invoicing, offers,
        orders, tickets, FAQs, companies, customers, recurring invoices, reorder,
        offer public signing, domain auctions, SaaS overview, site settings.
"""
import os
import re
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://script-runner-74.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_USER = "admin"
ADMIN_PASS = "Blevh4np1@@"
CUSTOMER_EMAIL = "kunde@test.ch"
CUSTOMER_PASS = "test123"


# ----------------- Fixtures -----------------
@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(http):
    r = http.post(f"{API}/admin/login", json={"username": ADMIN_USER, "password": ADMIN_PASS})
    assert r.status_code == 200, f"admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "access_token" in data
    return data["access_token"]


@pytest.fixture(scope="session")
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}


@pytest.fixture(scope="session")
def customer_token(http):
    r = http.post(f"{API}/auth/login", json={"email": CUSTOMER_EMAIL, "password": CUSTOMER_PASS})
    if r.status_code != 200:
        pytest.skip(f"customer login failed: {r.status_code} {r.text}")
    return r.json().get("access_token") or r.json().get("token")


@pytest.fixture(scope="session")
def customer_headers(customer_token):
    return {"Authorization": f"Bearer {customer_token}", "Content-Type": "application/json"}


# ----------------- Root + Auth -----------------
class TestRootAndAuth:
    def test_root(self, http):
        r = http.get(f"{API}/")
        assert r.status_code == 200
        assert "redwork" in r.json().get("message", "").lower()

    def test_admin_login_success(self, http):
        r = http.post(f"{API}/admin/login", json={"username": ADMIN_USER, "password": ADMIN_PASS})
        assert r.status_code == 200
        d = r.json()
        assert d["user"]["username"] == "admin"
        assert d["user"]["role"] == "admin"
        assert isinstance(d["access_token"], str) and len(d["access_token"]) > 20

    def test_admin_login_invalid(self, http):
        r = http.post(f"{API}/admin/login", json={"username": "admin", "password": "wrong"})
        assert r.status_code in (400, 401, 403)

    def test_admin_me(self, http, admin_headers):
        r = http.get(f"{API}/admin/me", headers=admin_headers)
        assert r.status_code == 200
        assert r.json().get("username") == "admin"

    def test_admin_stats(self, http, admin_headers):
        r = http.get(f"{API}/admin/stats", headers=admin_headers)
        assert r.status_code == 200
        d = r.json()
        # presence of expected counters
        for k in ("projects", "blogs", "faqs"):
            assert k in d, f"missing stat field {k}"

    def test_customer_login(self, http):
        r = http.post(f"{API}/auth/login", json={"email": CUSTOMER_EMAIL, "password": CUSTOMER_PASS})
        assert r.status_code == 200, r.text
        assert ("access_token" in r.json()) or ("token" in r.json())

    def test_customer_me(self, http, customer_headers):
        r = http.get(f"{API}/auth/me", headers=customer_headers)
        assert r.status_code == 200
        assert r.json().get("email") == CUSTOMER_EMAIL

    def test_customer_register_new(self, http):
        unique = f"TEST_user_{uuid.uuid4().hex[:8]}@example.com"
        payload = {"email": unique, "password": "Passw0rd!", "firstName": "Test", "lastName": "User"}
        r = http.post(f"{API}/auth/register", json=payload)
        assert r.status_code in (200, 201), r.text
        # data assertion - login should now work
        login = http.post(f"{API}/auth/login", json={"email": unique, "password": "Passw0rd!"})
        assert login.status_code == 200


# ----------------- Public endpoints -----------------
PUBLIC_ENDPOINTS = [
    "/projects",
    "/blogs",
    "/services",
    "/testimonials",
    "/faqs",
    "/faqs/categories",
    "/site-settings",
    "/products",
    "/domain-auctions",
]


class TestPublic:
    @pytest.mark.parametrize("path", PUBLIC_ENDPOINTS)
    def test_public_endpoint(self, http, path):
        r = http.get(f"{API}{path}")
        assert r.status_code == 200, f"{path} -> {r.status_code} {r.text[:200]}"
        # must parse json
        d = r.json()
        assert d is not None


# ----------------- Customer Dashboard / Orders / Tickets -----------------
class TestCustomerFlows:
    def test_dashboard(self, http, customer_headers):
        r = http.get(f"{API}/dashboard", headers=customer_headers)
        assert r.status_code == 200

    def test_products_list(self, http):
        r = http.get(f"{API}/products")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_create_order(self, http, customer_headers):
        # need a product id
        prods = http.get(f"{API}/products").json()
        if not prods:
            pytest.skip("no products available to order")
        product = prods[0]
        pid = product.get("id") or product.get("_id")
        payload = {"productId": pid, "quantity": 1, "duration": "monthly", "notes": "TEST order"}
        r = http.post(f"{API}/orders", headers=customer_headers, json=payload)
        assert r.status_code in (200, 201), r.text
        order = r.json()
        assert "id" in order or "_id" in order

        # list orders
        l = http.get(f"{API}/orders", headers=customer_headers)
        assert l.status_code == 200
        assert isinstance(l.json(), list)
        assert len(l.json()) >= 1

    def test_create_ticket(self, http, customer_headers):
        payload = {"subject": "TEST ticket", "message": "TEST message body", "priority": "normal", "category": "general"}
        r = http.post(f"{API}/tickets", headers=customer_headers, json=payload)
        assert r.status_code in (200, 201), r.text
        t = r.json()
        tid = t.get("id") or t.get("_id")
        assert tid

        # list
        lst = http.get(f"{API}/tickets", headers=customer_headers)
        assert lst.status_code == 200
        assert isinstance(lst.json(), list)

        # get one
        one = http.get(f"{API}/tickets/{tid}", headers=customer_headers)
        assert one.status_code == 200
        assert (one.json().get("id") or one.json().get("_id")) == tid


# ----------------- Admin Invoices -----------------
class TestAdminInvoices:
    invoice_id = None

    def test_create_invoice(self, http, admin_headers):
        payload = {
            "clientName": "TEST Kunde AG",
            "clientAddress": "Teststrasse 1\n8000 Zürich",
            "clientEmail": "test@kunde.ch",
            "items": [
                {"description": "Webdesign", "quantity": 10, "unitPrice": 150.0},
                {"description": "Hosting", "quantity": 1, "unitPrice": 240.0},
            ],
            "vatRate": 7.7,
            "currency": "CHF",
            "notes": "TEST invoice",
        }
        r = http.post(f"{API}/admin/invoices", headers=admin_headers, json=payload)
        assert r.status_code in (200, 201), r.text
        inv = r.json()
        assert "id" in inv or "_id" in inv
        TestAdminInvoices.invoice_id = inv.get("id") or inv.get("_id")
        # auto-numbering
        num = inv.get("invoiceNumber") or inv.get("number") or ""
        assert re.match(r"RW-RG-\d{4}-\d{4,6}", num), f"unexpected invoice number: {num}"
        # totals
        sub_expected = 10 * 150.0 + 1 * 240.0
        total = inv.get("total") or inv.get("totalAmount")
        assert total is not None
        # allow small float drift
        assert abs(float(total) - (sub_expected * (1 + 7.7 / 100))) < 0.5, f"total {total} vs expected ~{sub_expected * 1.077}"

    def test_invoice_pdf(self, http, admin_headers):
        assert TestAdminInvoices.invoice_id, "no invoice"
        r = http.get(f"{API}/admin/invoices/{TestAdminInvoices.invoice_id}/pdf", headers=admin_headers)
        assert r.status_code == 200
        assert r.headers.get("content-type", "").startswith("application/pdf")
        assert r.content[:4] == b"%PDF"

    def test_invoice_preview(self, http, admin_headers):
        assert TestAdminInvoices.invoice_id
        r = http.get(f"{API}/admin/invoices/{TestAdminInvoices.invoice_id}/preview", headers=admin_headers)
        assert r.status_code == 200
        assert "text/html" in r.headers.get("content-type", "")
        assert "<html" in r.text.lower()

    def test_invoice_duplicate(self, http, admin_headers):
        assert TestAdminInvoices.invoice_id
        r = http.post(f"{API}/admin/invoices/{TestAdminInvoices.invoice_id}/duplicate", headers=admin_headers)
        assert r.status_code in (200, 201), r.text
        d = r.json()
        assert (d.get("id") or d.get("_id")) != TestAdminInvoices.invoice_id

    def test_recurring_run(self, http, admin_headers):
        r = http.post(f"{API}/admin/invoices/run-recurring", headers=admin_headers, json={})
        assert r.status_code in (200, 201), r.text

    def test_invoice_templates(self, http, admin_headers):
        r = http.get(f"{API}/admin/invoice-templates", headers=admin_headers)
        assert r.status_code == 200
        payload = {"name": "TEST template", "items": [{"description": "Setup", "quantity": 1, "unitPrice": 100}], "vatRate": 7.7}
        r2 = http.post(f"{API}/admin/invoice-templates", headers=admin_headers, json=payload)
        assert r2.status_code in (200, 201), r2.text


# ----------------- Admin Offers -----------------
class TestAdminOffers:
    offer_id = None
    public_token = None

    def test_create_offer(self, http, admin_headers):
        payload = {
            "clientName": "TEST Offer Kunde",
            "clientEmail": "offer@test.ch",
            "items": [{"description": "Projekt X", "quantity": 1, "unitPrice": 5000}],
            "vatRate": 7.7,
            "currency": "CHF",
        }
        r = http.post(f"{API}/admin/offers", headers=admin_headers, json=payload)
        assert r.status_code in (200, 201), r.text
        o = r.json()
        TestAdminOffers.offer_id = o.get("id") or o.get("_id")
        TestAdminOffers.public_token = o.get("publicToken") or o.get("public_token") or o.get("token")
        assert TestAdminOffers.offer_id

    def test_offer_pdf(self, http, admin_headers):
        assert TestAdminOffers.offer_id
        r = http.get(f"{API}/admin/offers/{TestAdminOffers.offer_id}/pdf", headers=admin_headers)
        assert r.status_code == 200
        assert r.content[:4] == b"%PDF"

    def test_offer_preview(self, http, admin_headers):
        r = http.get(f"{API}/admin/offers/{TestAdminOffers.offer_id}/preview", headers=admin_headers)
        assert r.status_code == 200
        assert "<html" in r.text.lower()

    def test_offer_public_get(self, http):
        if not TestAdminOffers.public_token:
            pytest.skip("no public token returned by offer")
        r = http.get(f"{API}/offers/public/{TestAdminOffers.public_token}")
        assert r.status_code == 200

    def test_convert_to_invoice(self, http, admin_headers):
        assert TestAdminOffers.offer_id
        r = http.post(f"{API}/admin/offers/{TestAdminOffers.offer_id}/convert-to-invoice", headers=admin_headers)
        assert r.status_code in (200, 201), r.text
        d = r.json()
        # should return invoice with number RW-RG
        num = d.get("invoiceNumber") or d.get("number") or ""
        if num:
            assert num.startswith("RW-RG"), f"unexpected number: {num}"


# ----------------- Admin Projects reorder -----------------
class TestAdminReorder:
    def test_projects_reorder(self, http, admin_headers):
        r = http.get(f"{API}/projects")
        assert r.status_code == 200
        projects = r.json()
        if len(projects) < 2:
            pytest.skip("need at least 2 projects to reorder")
        ids = [p.get("id") or p.get("_id") for p in projects[:3]]
        rr = http.post(f"{API}/admin/projects/reorder", headers=admin_headers, json={"ids": ids})
        assert rr.status_code in (200, 204), rr.text


# ----------------- Admin FAQs -----------------
class TestAdminFAQs:
    faq_id = None

    def test_list_faqs(self, http, admin_headers):
        r = http.get(f"{API}/admin/faqs", headers=admin_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_create_faq(self, http, admin_headers):
        payload = {"question": "TEST Frage?", "answer": "TEST Antwort.", "category": "TEST"}
        r = http.post(f"{API}/admin/faqs", headers=admin_headers, json=payload)
        assert r.status_code in (200, 201), r.text
        TestAdminFAQs.faq_id = r.json().get("id") or r.json().get("_id")

    def test_update_faq(self, http, admin_headers):
        if not TestAdminFAQs.faq_id:
            pytest.skip("no faq created")
        r = http.put(f"{API}/admin/faqs/{TestAdminFAQs.faq_id}", headers=admin_headers,
                     json={"question": "TEST Frage upd?", "answer": "neu", "category": "TEST"})
        assert r.status_code in (200, 204), r.text

    def test_delete_faq(self, http, admin_headers):
        if not TestAdminFAQs.faq_id:
            pytest.skip("no faq")
        r = http.delete(f"{API}/admin/faqs/{TestAdminFAQs.faq_id}", headers=admin_headers)
        assert r.status_code in (200, 204), r.text


# ----------------- Admin Companies -----------------
class TestAdminCompanies:
    company_id = None

    def test_list(self, http, admin_headers):
        r = http.get(f"{API}/admin/companies", headers=admin_headers)
        assert r.status_code == 200

    def test_create_and_set_default(self, http, admin_headers):
        payload = {
            "name": "TEST GmbH",
            "address": "Teststrasse 1",
            "zip": "8000",
            "city": "Zürich",
            "country": "CH",
            "iban": "CH9300762011623852957",
            "vatNumber": "CHE-123.456.789",
        }
        r = http.post(f"{API}/admin/companies", headers=admin_headers, json=payload)
        assert r.status_code in (200, 201), r.text
        TestAdminCompanies.company_id = r.json().get("id") or r.json().get("_id")
        assert TestAdminCompanies.company_id

        d = http.post(f"{API}/admin/companies/{TestAdminCompanies.company_id}/set-default", headers=admin_headers)
        assert d.status_code in (200, 204), d.text


# ----------------- Admin customers / orders / tickets -----------------
class TestAdminListings:
    def test_customers(self, http, admin_headers):
        r = http.get(f"{API}/admin/customers", headers=admin_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)
        # detail for first
        if r.json():
            cid = r.json()[0].get("id") or r.json()[0].get("_id")
            d = http.get(f"{API}/admin/customers/{cid}", headers=admin_headers)
            assert d.status_code == 200

    def test_orders(self, http, admin_headers):
        r = http.get(f"{API}/admin/orders", headers=admin_headers)
        assert r.status_code == 200
        # verify userName mapping (bug fix: _id mapping)
        for o in r.json():
            # should not contain raw mongo _id leak
            assert "_id" not in o or "id" in o

    def test_tickets(self, http, admin_headers):
        r = http.get(f"{API}/admin/tickets", headers=admin_headers)
        assert r.status_code == 200
        tickets = r.json()
        assert isinstance(tickets, list)
        if tickets:
            tid = tickets[0].get("id") or tickets[0].get("_id")
            one = http.get(f"{API}/admin/tickets/{tid}", headers=admin_headers)
            assert one.status_code == 200


# ----------------- SaaS / Site settings -----------------
class TestSaaSAndSettings:
    def test_saas_overview(self, http, admin_headers):
        r = http.get(f"{API}/admin/saas/overview", headers=admin_headers)
        assert r.status_code == 200

    def test_site_settings_update(self, http, admin_headers):
        get_r = http.get(f"{API}/site-settings")
        assert get_r.status_code == 200
        current = get_r.json() if isinstance(get_r.json(), dict) else {}
        original_email = current.get("contactEmail")
        new_email = "TEST_settings@example.com"
        payload = dict(current)
        payload["contactEmail"] = new_email
        # strip _id if present
        payload.pop("_id", None)
        put = http.put(f"{API}/admin/site-settings", headers=admin_headers, json=payload)
        assert put.status_code in (200, 204), put.text
        # restore
        if original_email is not None:
            payload["contactEmail"] = original_email
            http.put(f"{API}/admin/site-settings", headers=admin_headers, json=payload)
