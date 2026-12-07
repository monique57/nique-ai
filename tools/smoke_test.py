#!/usr/bin/env python3
"""Basic Nique server test. --live sends one fictional conversation to configured Gemini."""
import argparse,json,sys
from urllib.request import Request,urlopen
from urllib.error import HTTPError,URLError
p=argparse.ArgumentParser()
p.add_argument('--url',default='http://localhost:3000')
p.add_argument('--live',action='store_true',help='Make a REAL Gemini API request with synthetic conversation')
a=p.parse_args()
base=a.url.rstrip('/')
try:
    with urlopen(base+'/health',timeout=10) as resp:
        status=json.load(resp)
    print('HEALTH:',status)
    if status.get('status')!='running': raise RuntimeError('Health response does not say running')
    if not status.get('apiKeyConfigured'):
        print('WARNING: Gemini key not configured (expected for a fresh GitHub checkout).')
    if not a.live:
        print('PASS: server responded to /health. Use --live to test Gemini and analysis structure.')
        sys.exit(0)
    chat='Alex: I was worried when the schedule changed without a message.\nSam: I am sorry. I will tell you earlier next time.'
    payload=json.dumps({'chat':chat}).encode('utf-8')
    req=Request(base+'/analyze',payload,{'Content-Type':'application/json'},method='POST')
    with urlopen(req,timeout=130) as resp: analysis=json.load(resp)
    print('Model used:',analysis.get('modelUsed','not reported'))
    print('Summary:',analysis.get('summary'))
    speakers=analysis.get('speakers')
    if not isinstance(speakers,list) or len(speakers)!=2:
        raise RuntimeError('Expected exactly two speaker objects')
    for s in speakers:
        print('Speaker:',s.get('name'),'Tone:',s.get('tone'))
        if not s.get('name') or not s.get('tone'):
            raise RuntimeError('Missing name or tone')
    print('PASS: live analysis returned two speakers. Still review fairness and quotations manually.')
except (HTTPError,URLError,RuntimeError,ValueError) as exc:
    print('FAIL:',str(exc))
    if isinstance(exc,HTTPError):
        print('HTTP status:',exc.code)
        # Do not leak returned payloads/credentials.
    sys.exit(1)
