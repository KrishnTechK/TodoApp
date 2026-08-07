import smtplib
from email.message import EmailMessage

EMAIL = "krhnku@gmail.com"
PASSWORD = "osvpptdhzmcylnau"

def send_email(to: str , subject: str, body):
    msg = EmailMessage()
    msg["From"] = EMAIL
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(body)

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(EMAIL, PASSWORD)
        server.send_message(msg)
