"""
Iteration 4 backend tests for redwork.ch
Focus:
  - /api/auth/profile-status
  - POST /api/orders gating on profile completeness (400 with German msg)
  - PUT /api/auth/profile with street/zip/city/country/phone persistence
  - PATCH /api/admin/orders/{id} with JSON body {status}
  - PATCH /api/admin/tickets/{id} with JSON body {status}
  - GET /api/admin/me, /api/admin/stats sanity
  - GET /api/domain-auctions
"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://script-runner-74.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_USER = os.environ.get("TEST_ADMIN_USER", "admin")
ADMIN_PASS = os.environ.get("TEST_ADMIN_PASSWORD", "Blevh4np1@@")
TEST_USER_PASSWORD = os.environ.get("TEST_USER_PASSWORD", "Passw0rd!")


@pytest.fixture(scope="module")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_headers(http):
    r = http.post(f"{API}/admin/login", json={"username": ADMIN_USER, "password": ADMIN_PASS})
    assert r.status_code == 200, f"admin login failed: {r.status_code} {r.text}"
    return {"Authorization": f"Bearer {r.json()['access_token']}", "Content-Type": "application/json"}


@pytest.fixture(scope="module")
def new_customer(http):
    """Create a NEW customer (no address) per iteration request."""
    email = f"TEST_iter4_{uuid.uuid4().hex[:8]}@example.com"
    password = TEST_USER_PASSWORD
    r = http.post(f"{API}/auth/register", json={
        "email": email, "password": password,
        "firstName": "Iter4", "lastName": "Tester",
    })
    assert r.status_code in (200, 201), r.text
    body = r.json()
    token = body.get("access_token") or body.get("token")
    if not token:
        lr = http.post(f"{API}/auth/login", json={"email": email, "password": password})
        assert lr.status_code == 200
        token = lr.json().get("access_token") or lr.json().get("token")
    assert token
    return {"email": email, "password": password, "token": token,
            "headers": {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}}


# 1. profile-status endpoint
class TestProfileStatus:
    def test_profile_status_incomplete(self, http, new_customer):
        r = http.get(f"{API}/auth/profile-status", headers=new_customer["headers"])
        assert r.status_code == 200, r.text
        data = r.json()
        assert "complete" in data
        assert isinstance(data.get("missing", []), list)
        # New user without address should be incomplete
        assert data["complete"] is False, f"Expected incomplete, got: {data}"
        # Missing list should contain address fields (strings or dicts)
        flat = " ".join(
            (m if isinstance(m, str) else " ".join(str(v) for v in m.values()))
            for m in data["missing"]
        ).lower()
        assert any(k in flat for k in ("street", "zip", "city", "phone", "strasse", "plz", "stadt", "telefon")), \
            f"missing list does not contain address fields: {data['missing']}"

    def test_profile_status_no_auth(self, http):
        r = http.get(f"{API}/auth/profile-status")
        assert r.status_code in (401, 403)


# 2. order creation without complete profile -> 400 with German message
class TestOrderGating:
    def test_order_blocked_when_profile_incomplete(self, http, new_customer):
        prods = http.get(f"{API}/products").json()
        if not prods:
            pytest.skip("no products available")
        pid = prods[0].get("id") or prods[0].get("_id")
        r = http.post(f"{API}/orders", headers=new_customer["headers"],
                      json={"productId": pid, "quantity": 1, "duration": "monthly", "notes": "TEST iter4 gate"})
        assert r.status_code == 400, f"expected 400 got {r.status_code}: {r.text}"
        msg = r.text.lower()
        # German message about completing the profile
        assert any(k in msg for k in ("profil", "vervollständig", "adresse", "complete")), \
            f"unexpected error message: {r.text}"


# 3. PUT /auth/profile with address fields, then GET /auth/me, then order should succeed
class TestProfileUpdateAndOrder:
    def test_update_profile_with_address(self, http, new_customer):
        payload = {
            "firstName": "Iter4",
            "lastName": "Tester",
            "phone": "+41 79 123 45 67",
            "street": "Teststrasse 1",
            "zip": "8000",
            "city": "Zürich",
            "country": "CH",
            "company": "TEST GmbH",
        }
        r = http.put(f"{API}/auth/profile", headers=new_customer["headers"], json=payload)
        assert r.status_code in (200, 204), r.text

        me = http.get(f"{API}/auth/me", headers=new_customer["headers"])
        assert me.status_code == 200
        u = me.json()
        # New fields persisted
        assert u.get("street") == "Teststrasse 1", f"street not persisted: {u}"
        assert u.get("zip") == "8000"
        assert u.get("city") == "Zürich"
        assert u.get("country") == "CH"
        assert u.get("phone") == "+41 79 123 45 67"
        assert u.get("profileComplete") is True, f"profileComplete not true: {u}"

    def test_profile_status_after_update(self, http, new_customer):
        r = http.get(f"{API}/auth/profile-status", headers=new_customer["headers"])
        assert r.status_code == 200
        data = r.json()
        assert data.get("complete") is True, f"profile-status not complete: {data}"

    def test_order_succeeds_when_profile_complete(self, http, new_customer):
        prods = http.get(f"{API}/products").json()
        if not prods:
            pytest.skip("no products")
        pid = prods[0].get("id") or prods[0].get("_id")
        r = http.post(f"{API}/orders", headers=new_customer["headers"],
                      json={"productId": pid, "quantity": 1, "duration": "monthly", "notes": "TEST iter4 success"})
        assert r.status_code in (200, 201), f"expected success, got {r.status_code}: {r.text}"
        order = r.json()
        order_id = order.get("id") or order.get("_id")
        assert order_id
        # save for later admin status patch test
        TestOrderGating.last_order_id = order_id


# 4. PATCH /api/admin/orders/{id} status with JSON body
ADMIN_STATUS_VALUES = ["pending", "paid", "active", "cancelled", "declined", "expired", "in_progress"]


class TestAdminOrderStatus:
    def _get_one_order_id(self, http, admin_headers):
        r = http.get(f"{API}/admin/orders", headers=admin_headers)
        assert r.status_code == 200
        orders = r.json()
        if not orders:
            pytest.skip("no orders exist")
        return orders[0].get("id") or orders[0].get("_id")

    @pytest.mark.parametrize("status", ADMIN_STATUS_VALUES)
    def test_patch_order_status_json_body(self, http, admin_headers, status):
        oid = self._get_one_order_id(http, admin_headers)
        r = http.patch(f"{API}/admin/orders/{oid}", headers=admin_headers, json={"status": status})
        assert r.status_code == 200, f"PATCH status={status}: {r.status_code} {r.text}"
        data = r.json()
        assert data.get("ok") is True or data.get("status") == status, f"unexpected response: {data}"
        assert data.get("status") == status

    def test_patch_order_status_invalid(self, http, admin_headers):
        oid = self._get_one_order_id(http, admin_headers)
        r = http.patch(f"{API}/admin/orders/{oid}", headers=admin_headers, json={"status": "totally_invalid"})
        assert r.status_code == 400, f"expected 400 for invalid status, got {r.status_code}: {r.text}"


# 5. PATCH /api/admin/tickets/{id} with JSON body
class TestAdminTicketStatus:
    def test_patch_ticket_status_json_body(self, http, admin_headers):
        r = http.get(f"{API}/admin/tickets", headers=admin_headers)
        assert r.status_code == 200
        tickets = r.json()
        if not tickets:
            pytest.skip("no tickets")
        tid = tickets[0].get("id") or tickets[0].get("_id")
        r2 = http.patch(f"{API}/admin/tickets/{tid}", headers=admin_headers, json={"status": "answered"})
        assert r2.status_code == 200, f"PATCH ticket: {r2.status_code} {r2.text}"
        assert r2.json().get("status") == "answered" or r2.json().get("ok") is True


# 6. Regression sanity
class TestRegression:
    def test_admin_stats(self, http, admin_headers):
        r = http.get(f"{API}/admin/stats", headers=admin_headers)
        assert r.status_code == 200

    def test_domain_auctions_public(self, http):
        r = http.get(f"{API}/domain-auctions")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_site_settings(self, http):
        r = http.get(f"{API}/site-settings")
        assert r.status_code == 200

    def test_faqs_list(self, http):
        r = http.get(f"{API}/faqs")
        assert r.status_code == 200
        assert isinstance(r.json(), list)
