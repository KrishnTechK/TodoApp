from datetime import datetime

def create_notification(
    admin_email: str,
    action: str,
    target: str | None = None
):
    return {
        "admin_email": admin_email,
        "action": action,
        "target": target,
        "created_at": datetime.utcnow(),
        "is_read": False
    }
