"""Scan Git-visible source without printing matched credential contents."""
import pathlib
import re
import subprocess
import sys

paths = subprocess.check_output(['git', 'ls-files', '--cached', '--others', '--exclude-standard', '-z']).decode().split('\0')
patterns = {
    'private key': r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
    'GitHub token': r'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b',
    'provider key': r'\b(?:sb_secret_[A-Za-z0-9_-]{20,}|re_[A-Za-z0-9_-]{24,}|AKIA[A-Z0-9]{16})\b',
    'JWT credential': r'\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b',
    'secret assignment': r'(?:SUPABASE_SERVICE_ROLE_KEY|RESEND_API_KEY|SMTP_APP_PASSWORD|LOCAL_ADMIN_PASSWORD|LOCAL_SESSION_SECRET|VERCEL_TOKEN|GITHUB_TOKEN)[ \t]*=[ \t]*[\x22\x27]?[A-Za-z0-9_-]{20,}',
    'SMTP app password assignment': r'SMTP_APP_PASSWORD[ \t]*=[ \t]*[\x22\x27]?[a-z]{16}\b',
    'credential in URL': r'https?://[^\s/:]+:[^\s/@]+@',
}
failures = []
for name in sorted(set(paths)):
    if not name:
        continue
    path = pathlib.Path(name)
    if not path.is_file():
        continue
    if path.name.startswith('.env') and path.name != '.env.example':
        failures.append((name, 'environment file'))
        continue
    try:
        value = path.read_text()
    except (UnicodeError, OSError):
        continue
    # Explicit disposable unit fixtures, not usable account credentials.
    if name == 'tests/core.test.ts':
        value = value.replace('a-test-secret-that-is-at-least-32-characters-long', 'fixture').replace('private-test-password', 'fixture')
    for label, pattern in patterns.items():
        if re.search(pattern, value):
            failures.append((name, label))
if failures:
    for name, label in failures:
        print(f'REVIEW REQUIRED: {name}: {label}')
    sys.exit(1)
print(f'Secret scan passed for {len(set(paths)) - 1} Git-visible paths; matched contents are never printed.')
