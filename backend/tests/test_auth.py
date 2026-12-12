def test_register_user_success(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "alice@example.com",
            "name": "Alice",
            "password": "StrongPassword123!",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "alice@example.com"
    assert data["name"] == "Alice"
    assert data["role"] == "user"
    assert "id" in data
    assert "password" not in data
    assert "hashed_password" not in data


def test_register_duplicate_email_fails(client):
    payload = {
        "email": "alice@example.com",
        "name": "Alice",
        "password": "StrongPassword123!",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post("/api/auth/register", json=payload)
    assert second.status_code == 409
    assert "already registered" in second.json()["detail"].lower()


def test_register_invalid_email_fails(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "not-an-email",
            "name": "Alice",
            "password": "StrongPassword123!",
        },
    )
    assert response.status_code == 422


def test_login_success_returns_jwt_and_user_profile(client):
    client.post(
        "/api/auth/register",
        json={
            "email": "bob@example.com",
            "name": "Bob",
            "password": "SecretPassword1!",
        },
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "bob@example.com", "password": "SecretPassword1!"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "bob@example.com"
    assert data["user"]["name"] == "Bob"
    assert data["user"]["role"] == "user"
    assert "id" in data["user"]


def test_login_wrong_password_fails(client):
    client.post(
        "/api/auth/register",
        json={
            "email": "bob@example.com",
            "name": "Bob",
            "password": "SecretPassword1!",
        },
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "bob@example.com", "password": "WrongPassword!"},
    )
    assert response.status_code == 401
