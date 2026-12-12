from datetime import datetime, timedelta, timezone


def future_iso(days: int = 10) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def past_iso(days: int = 5) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()


def test_admin_can_create_event(client, admin_token):
    res = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "EVT-ROCK-01",
            "name": "Rock Night Live",
            "venue": "Madison Square",
            "category": "concert",
            "date_and_time": future_iso(15),
            "ticket_price": 75.50,
            "seats_available": 100,
        },
    )
    assert res.status_code == 201
    data = res.json()
    assert data["event_code"] == "EVT-ROCK-01"
    assert data["name"] == "Rock Night Live"
    assert float(data["ticket_price"]) == 75.50
    assert data["seats_available"] == 100


def test_non_admin_cannot_create_event(client, user_token):
    res = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {user_token}"},
        json={
            "event_code": "EVT-USER-01",
            "name": "Unauthorized Event",
            "venue": "Local Hall",
            "category": "conference",
            "date_and_time": future_iso(10),
            "ticket_price": 20.0,
            "seats_available": 50,
        },
    )
    assert res.status_code == 403


def test_duplicate_event_code_rejected(client, admin_token):
    payload = {
        "event_code": "EVT-DUP-01",
        "name": "First Event",
        "venue": "Hall A",
        "category": "conference",
        "date_and_time": future_iso(10),
        "ticket_price": 50.0,
        "seats_available": 50,
    }
    first = client.post("/api/events", headers={"Authorization": f"Bearer {admin_token}"}, json=payload)
    assert first.status_code == 201

    second = client.post("/api/events", headers={"Authorization": f"Bearer {admin_token}"}, json=payload)
    assert second.status_code == 409


def test_list_upcoming_events_excludes_past_events(client, admin_token):
    client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "EVT-PAST",
            "name": "Past Show",
            "venue": "Old Hall",
            "category": "theatre",
            "date_and_time": past_iso(2),
            "ticket_price": 30.0,
            "seats_available": 20,
        },
    )
    client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "EVT-FUTURE",
            "name": "Future Show",
            "venue": "New Hall",
            "category": "theatre",
            "date_and_time": future_iso(5),
            "ticket_price": 45.0,
            "seats_available": 80,
        },
    )

    res = client.get("/api/events")
    assert res.status_code == 200
    events = res.json()
    codes = [e["event_code"] for e in events]
    assert "EVT-FUTURE" in codes
    assert "EVT-PAST" not in codes


def test_search_events_by_filters(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    client.post(
        "/api/events",
        headers=headers,
        json={
            "event_code": "EVT-JAZZ",
            "name": "Midnight Jazz",
            "venue": "Blue Note",
            "category": "concert",
            "date_and_time": future_iso(7),
            "ticket_price": 60.0,
            "seats_available": 40,
        },
    )
    client.post(
        "/api/events",
        headers=headers,
        json={
            "event_code": "EVT-TECH",
            "name": "AI Summit",
            "venue": "Convention Center",
            "category": "conference",
            "date_and_time": future_iso(20),
            "ticket_price": 199.0,
            "seats_available": 200,
        },
    )

    res_cat = client.get("/api/events/search?category=concert")
    assert res_cat.status_code == 200
    assert len(res_cat.json()) == 1
    assert res_cat.json()[0]["event_code"] == "EVT-JAZZ"

    res_price = client.get("/api/events/search?min_price=100&max_price=250")
    assert res_price.status_code == 200
    assert len(res_price.json()) == 1
    assert res_price.json()[0]["event_code"] == "EVT-TECH"

    res_venue = client.get("/api/events/search?venue=blue")
    assert res_venue.status_code == 200
    assert len(res_venue.json()) == 1
    assert res_venue.json()[0]["event_code"] == "EVT-JAZZ"


def test_admin_update_event_and_duplicate_code_check(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    e1 = client.post(
        "/api/events",
        headers=headers,
        json={
            "event_code": "EVT-001",
            "name": "Event One",
            "venue": "Venue 1",
            "category": "sports",
            "date_and_time": future_iso(10),
            "ticket_price": 40.0,
            "seats_available": 50,
        },
    ).json()
    e2 = client.post(
        "/api/events",
        headers=headers,
        json={
            "event_code": "EVT-002",
            "name": "Event Two",
            "venue": "Venue 2",
            "category": "sports",
            "date_and_time": future_iso(12),
            "ticket_price": 55.0,
            "seats_available": 60,
        },
    ).json()

    conflict = client.put(
        f"/api/events/{e2['id']}",
        headers=headers,
        json={"event_code": "EVT-001"},
    )
    assert conflict.status_code == 409

    updated = client.put(
        f"/api/events/{e1['id']}",
        headers=headers,
        json={"name": "Event One Updated", "ticket_price": 49.99},
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Event One Updated"
    assert float(updated.json()["ticket_price"]) == 49.99


def test_admin_delete_event(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    created = client.post(
        "/api/events",
        headers=headers,
        json={
            "event_code": "EVT-DEL",
            "name": "To Delete",
            "venue": "Nowhere",
            "category": "theatre",
            "date_and_time": future_iso(8),
            "ticket_price": 25.0,
            "seats_available": 10,
        },
    ).json()

    del_res = client.delete(f"/api/events/{created['id']}", headers=headers)
    assert del_res.status_code == 204
