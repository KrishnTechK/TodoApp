from notifications.templates import  message_map

def extract_user_info(*, api_type: str, data: dict, request=None):
    """
    Returns (username, email, notification_message)
    """

    # ADMIN CREATE USER
    if api_type == "ADMIN_CREATE_USER" and request:
        admin = getattr(request.state, "user", None)

        admin_username = getattr(admin, "username", "System Admin")
        admin_email = getattr(admin, "email", "N/A")

        new_username = data.get("username", "unknown")
        new_email = data.get("email", "N/A")

        notification = (
            f"{admin_username} ({admin_email}) "
            f"created user {new_username} with email {new_email}"
        )

        return admin_username, admin_email, notification

    username = (
        data.get("username")
        or data.get("user_name")
    )

    email = (
        data.get("email_id")
        or data.get("email")
        or "N/A"
    )

    template = message_map.get(api_type, "User action performed")

    notification = template.format(
        username=username,
        email=email
    )

    return username, email, notification
