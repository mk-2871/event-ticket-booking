from datetime import datetime, timedelta, timezone


def future_iso(days: int = 10) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def past_iso(days: int = 3) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()


def create_sample_event(client, admin_token, seats=10, price=50.0, when=None, code="EVT-BOOK-1"):
    res = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": code,
            "name": "Sample Concert",
            "venue": "Grand Arena",
            "category": "concert",
            "date_and_time": when or future_iso(10),
            "ticket_price": price,
            "seats_available": seats,
        },
    )
    assert res.status_code == 201
    return res.json()


def test_book_tickets_success_and_decrements_seats(client, admin_token, user_token):
    event = create_sample_event(client, admin_token, seats=10, price=40.0)
    res = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 3},
    )
    assert res.status_code == 201
    booking = res.json()
    assert booking["tickets_count"] == 3
    assert float(booking["total_price"]) == 120.0
    assert booking["status"] == "confirmed"
    assert booking["event"]["seats_available"] == 7


def test_book_tickets_invalid_quantity_rejected(client, admin_token, user_token):
    event = create_sample_event(client, admin_token, seats=5, price=30.0)

    zero_res = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 0},
    )
    assert zero_res.status_code == 422

    over_res = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 6},
    )
    assert over_res.status_code == 400


def test_book_past_event_rejected(client, admin_token, user_token):
    event = create_sample_event(client, admin_token, seats=10, when=past_iso(2), code="EVT-PAST-BK")
    res = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 1},
    )
    assert res.status_code == 400
    assert "past" in res.json()["detail"].lower()


def test_booking_snapshots_ticket_price(client, admin_token, user_token):
    event = create_sample_event(client, admin_token, seats=10, price=50.0, code="EVT-SNAP")
    book_res = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )
    assert book_res.status_code == 201
    assert float(book_res.json()["total_price"]) == 100.0

    # Admin updates ticket price
    client.put(
        f"/api/events/{event['id']}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"ticket_price": 90.0},
    )

    my_bookings = client.get("/api/bookings/me", headers={"Authorization": f"Bearer {user_token}"})
    assert my_bookings.status_code == 200
    assert float(my_bookings.json()[0]["total_price"]) == 100.0


def test_admin_add_seats(client, admin_token, user_token):
    event = create_sample_event(client, admin_token, seats=2, code="EVT-SEATS")

    non_admin = client.post(
        f"/api/events/{event['id']}/add-seats",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"seats": 5},
    )
    assert non_admin.status_code == 403

    admin_res = client.post(
        f"/api/events/{event['id']}/add-seats",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"seats": 5},
    )
    assert admin_res.status_code == 200
    assert admin_res.json()["seats_available"] == 7


def test_cancel_booking_restores_seats_and_prevents_double_cancel(client, admin_token, user_token):
    event = create_sample_event(client, admin_token, seats=10, code="EVT-CANCEL")
    book_res = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 4},
    )
    booking_id = book_res.json()["id"]

    cancel_res = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "cancelled"
    assert cancel_res.json()["event"]["seats_available"] == 10

    double_cancel = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert double_cancel.status_code == 400


def test_cancel_booking_by_another_user_forbidden(client, admin_token, user_token):
    event = create_sample_event(client, admin_token, seats=10, code="EVT-OWNER")
    book_res = client.post(
        f"/api/events/{event['id']}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )
    booking_id = book_res.json()["id"]

    # Register & login second user
    client.post(
        "/api/auth/register",
        json={"email": "other@example.com", "name": "Other", "password": "Password123!"},
    )
    other_token = client.post(
        "/api/auth/login",
        json={"email": "other@example.com", "password": "Password123!"},
    ).json()["access_token"]

    res = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {other_token}"},
    )
    assert res.status_code == 403
