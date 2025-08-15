# email_utils.py
import aiosmtplib
from email.message import EmailMessage
import os
from dotenv import load_dotenv

load_dotenv()

async def send_email_with_attachments(to_email: str, subject: str, body: str, file_paths: list):
    message = EmailMessage()
    message["From"] = os.getenv("EMAIL_USER")
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(body)

    
    for file_path in file_paths:
        try:
            with open(file_path, "rb") as f:
                file_data = f.read()
                file_name = os.path.basename(file_path)
            message.add_attachment(file_data, maintype="application", subtype="octet-stream", filename=file_name)
        except FileNotFoundError:
            print(f"[Email] File not found, skipping: {file_path}")

    smtp_settings = {
        "hostname": "smtp.gmail.com",
        "port": 587,
        "username": os.getenv("EMAIL_USER"),
        "password": os.getenv("EMAIL_PASS"),
        "start_tls": True,
    }

    await aiosmtplib.send(message, **smtp_settings)
