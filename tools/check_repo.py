#!/usr/bin/env python3
"""Conservative repository publishing guard. Zero network requests; stdlib only."""
from pathlib import Path
import re,sys
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
errors=[];warnings=[];scanned=0
if not (root/'server.js').is_file(): errors.append('server.js absent')
if not (root/'public/index.html').is_file(): errors.append('public/index.html absent')
if not (root/'.gitignore').is_file(): errors.append('.gitignore absent')
if not (root/'.env.example').is_file(): errors.append('.env.example absent')
SENSITIVE=re.compile(r'AIza[0-9A-Za-z_\-]{30,}|(?i:sk-(?:proj-)?[A-Za-z0-9_\-]{28,})')
ASSIGN=re.compile(r'(?i)\b(?:GEMINI_API_KEY|GOOGLE_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY)\s*[:=]\s*[\'\"]?([^\s\'\"#;,}]+)')
ALLOWED=('.md','.js','.html','.css','.json','.jsonl','.py','.txt','.yml','.yaml','.csv','.ps1','.svg')
for path in root.rglob('*'):
    if not path.is_file(): continue
    rel=path.relative_to(root)
    if '.git' in rel.parts: continue
    if any(x in rel.parts for x in ('node_modules','__pycache__')): errors.append(f'Excluded directory present: {rel}')
    if path.name=='.env' or (path.name.startswith('.env.') and path.name!='.env.example'):
        errors.append(f'Secret config file is present: {rel}')
    if path.suffix.lower() in ('.pem','.p12','.pfx','.key'):
        errors.append(f'Credential file extension: {rel}')
    if path.suffix.lower() not in ALLOWED and path.name!='.env.example': continue
    try: text=path.read_text(encoding='utf-8-sig')
    except (UnicodeDecodeError,OSError): continue
    scanned+=1
    if SENSITIVE.search(text): errors.append(f'Potential key/token pattern: {rel}')
    for m in ASSIGN.finditer(text):
        val=m.group(1)
        if not re.search(r'(?i)PASTE|YOUR|REPLACE|EXAMPLE|DUMMY|TEST|process\.env|os\.environ|<|\$|\{',val):
            errors.append(f'Potential hard-coded credential assignment: {rel}')
    if path.suffix.lower()=='.csv' and 'human_qualitative_review' in text:
        warnings.append(f'Misleading human-review label: {rel}')
for f in sorted(set(warnings)): print('WARNING:',f)
if errors:
    print('\nBLOCKED — DO NOT COMMIT OR PUSH:')
    for e in sorted(set(errors)): print(' -',e)
    sys.exit(1)
print(f'PASS: basic file and secret-pattern checks passed ({scanned} readable files).')
print('This is NOT a comprehensive credential or personal-data security audit. Review staged files manually.')
