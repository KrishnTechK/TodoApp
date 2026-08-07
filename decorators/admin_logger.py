from functools import wraps
from fastapi import Request
from datetime import datetime
from notifications.extractor import extract_user_info
from database.mongo.database import notifications_collection


def api_logger(func):

    @wraps(func)
    async def wrapper(*args, **kwargs):

        # Extract Request object
        request = None
        for arg in args:
            if isinstance(arg, Request):
                request = arg
                break

        if request is None:
            request = kwargs.get("request")

        # Original API call 
        response = await func(*args, **kwargs)

        if not isinstance(response, dict):
            return response

        api_type = response.get("api_type")
        data = response.get("data", {})

        if not api_type:
            return response

        api_type = api_type.upper()

        # Username, email, message 
        username, email, notification = extract_user_info(
            api_type=api_type,
            data=data,
            request=request
        )

        # DB notification save
        notifications_collection.insert_one({
            "api_type": api_type,
            "username": username,
            "email": email,
            "notification": notification,
            "created_at": datetime.utcnow(),
            "is_read": False
        })

        response.pop("api_type", None)
        response.pop("data", None)

        return response

    return wrapper
