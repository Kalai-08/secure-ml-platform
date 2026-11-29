VALID = {
    "mean_radius": 22,
    "mean_texture": 25,
    "mean_perimeter": 150,
    "mean_area": 1500,
}


def register(client, email, password="StrongPass123"):
    return client.post("/auth/register", json={"email": email, "password": password})


def login_header(client, email, password="StrongPass123"):
    r = client.post("/auth/login", data={"username": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def setup_users(client):
    admin = register(client, "a@example.com").json()
    viewer = register(client, "b@example.com").json()
    return admin, viewer


def test_first_account_is_admin_second_is_viewer(client):
    admin, viewer = setup_users(client)
    assert admin["role"] == "admin"
    assert viewer["role"] == "viewer"


def test_admin_can_change_role(client):
    _, viewer = setup_users(client)
    h = login_header(client, "a@example.com")
    r = client.patch(f"/admin/users/{viewer['id']}/role", json={"role": "analyst"}, headers=h)
    assert r.status_code == 200
    assert r.json()["role"] == "analyst"


def test_role_change_takes_effect_immediately(client):
    _, viewer = setup_users(client)
    admin_h = login_header(client, "a@example.com")
    viewer_h = login_header(client, "b@example.com")
    assert client.post("/predict", json=VALID, headers=viewer_h).status_code == 403
    client.patch(f"/admin/users/{viewer['id']}/role", json={"role": "analyst"}, headers=admin_h)
    assert client.post("/predict", json=VALID, headers=viewer_h).status_code == 200


def test_non_admin_cannot_change_role(client):
    admin, viewer = setup_users(client)
    viewer_h = login_header(client, "b@example.com")
    r = client.patch(f"/admin/users/{admin['id']}/role", json={"role": "viewer"}, headers=viewer_h)
    assert r.status_code == 403


def test_admin_cannot_change_own_role(client):
    admin, _ = setup_users(client)
    h = login_header(client, "a@example.com")
    r = client.patch(f"/admin/users/{admin['id']}/role", json={"role": "viewer"}, headers=h)
    assert r.status_code == 400


def test_change_role_unknown_user(client):
    setup_users(client)
    h = login_header(client, "a@example.com")
    r = client.patch("/admin/users/9999/role", json={"role": "analyst"}, headers=h)
    assert r.status_code == 404


def test_change_role_invalid_value(client):
    _, viewer = setup_users(client)
    h = login_header(client, "a@example.com")
    r = client.patch(f"/admin/users/{viewer['id']}/role", json={"role": "superadmin"}, headers=h)
    assert r.status_code == 422