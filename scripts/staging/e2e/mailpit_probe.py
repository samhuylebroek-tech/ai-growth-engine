"""Local capture proof, not an authentication E2E test. Never sends to an external SMTP host."""
import json
import smtplib
import uuid
import urllib.request
from email.message import EmailMessage


def main():
    subject = 'UPNOVA LOCAL CAPTURE SELF-CHECK ' + str(uuid.uuid4())
    # This address belongs to the pre-existing QA fixtures; Mailpit independently checks
    # its exact recipient allowlist loaded from explicitly marked staging accounts.
    message = EmailMessage()
    message['From'] = 'capture-check@example.invalid'
    message['To'] = 'qa-admin@staging.example.com'
    message['Subject'] = subject
    message.set_content('Fictitious local capture probe. This is not a confirmation or recovery email.')
    with smtplib.SMTP('127.0.0.1', 1025, timeout=10) as smtp:
        smtp.send_message(message)
        try:
            smtp.sendmail('capture-check@example.invalid', ['not-a-qa-account@example.invalid'], message.as_string())
        except smtplib.SMTPRecipientsRefused:
            rejected = True
        else:
            raise AssertionError('Mailpit accepted a non-QA recipient')
    with urllib.request.urlopen('http://127.0.0.1:8025/api/v1/messages', timeout=10) as response:
        data = json.load(response)
    assert any(m['Subject'] == subject for m in data['messages']), 'Local message missing from capture inbox'
    print(json.dumps({'local_smtp_capture': 'passed', 'non_qa_recipient_rejected': rejected,
                      'external_sends': 0, 'auth_emails_tested': False,
                      'cleanup': 'Only a fictitious local capture message was added; no existing data removed.'}))


if __name__ == '__main__':
    main()
