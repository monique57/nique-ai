"""Collect ACTUAL live Nique predictions from localhost, preserving each raw response.
This does NOT call a demo button and does NOT contain a Gemini API key.
Usage: py collect_nique_predictions.py --limit 3
       py collect_nique_predictions.py --limit 30
Run `node server.js` in another terminal before using this script.
"""
import argparse,csv,json,re,time
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import URLError,HTTPError
ROOT=Path(__file__).resolve().parent
DATA=ROOT/'data'/'nique_pilot_180_dialogues.csv'
OUT=ROOT/'results'/'nique_live_predictions.csv'
LOG=ROOT/'results'/'nique_live_raw.jsonl'
OUT.parent.mkdir(exist_ok=True)
CLASSES=['calm','defensive','sarcastic','frustrated','supportive','apologetic']
# Predeclared mapping; do NOT tune against gold test labels.
PATTERNS={
 'sarcastic':r'\bsarcas(?:m|tic)\b|\bmocking\b|ironic|alaycı|iğneleyici',
 'frustrated':r'frustrat|exasperat|irritat|annoyed|agitat|gergin|bıkkın|hayal kırıklığı',
 'defensive':r'defensive|self.justif|guarded|savunma|savunmac',
 'apologetic':r'apolog|remorse|regretful|contrite|özür|pişman',
 'supportive':r'support|empath|comfort|encourag|reassur|nurtur|destekleyici|anlayışlı',
 'calm':r'\bcalm\b|neutral|composed|matter.of.fact|measured|sakin|tarafsız|işbirlikçi|cooperativ'
}
def normalize(s):
    val=(s or '').lower().strip()
    hits=[k for k,p in PATTERNS.items() if re.search(p,val,re.I)]
    return hits[0] if len(hits)==1 else 'UNMAPPED'

def load_existing():
    if not OUT.exists():return []
    with OUT.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))

p=argparse.ArgumentParser()
p.add_argument('--limit',type=int,default=3,help='Max dialogues to request in this run (default 3)')
p.add_argument('--url',default='http://localhost:3000/analyze')
args=p.parse_args()
with DATA.open(encoding='utf-8-sig',newline='') as f:
 test=[r for r in csv.DictReader(f) if r['split']=='test']
old=load_existing();done={r['dialogue_id'] for r in old}
todo=[r for r in test if r['dialogue_id'] not in done][:args.limit]

for r in todo:
    chat=f"{r['speaker_a']}: {r['utterance_a']}\n{r['speaker_b']}: {r['utterance_b']}"
    payload=json.dumps({'chat':chat}).encode('utf-8')
    req=Request(args.url,data=payload,headers={'Content-Type':'application/json'},method='POST')
    start=time.monotonic()
    try:
        with urlopen(req,timeout=110) as resp: d=json.loads(resp.read().decode('utf-8'))
        if len(d.get('speakers',[]))!=2:raise ValueError('Response does not contain exactly two speakers')
        speakers=d['speakers']
        if [s['name'].strip().casefold() for s in speakers]!=[r['speaker_a'].casefold(),r['speaker_b'].casefold()]:
            raise ValueError('Speaker names/order do not match; record excluded for manual review')
        row={'dialogue_id':r['dialogue_id'],'gold_a':r['tone_a'],'gold_b':r['tone_b'],
             'raw_tone_a':speakers[0].get('tone',''),'raw_tone_b':speakers[1].get('tone',''),
             'pred_a':normalize(speakers[0].get('tone','')),'pred_b':normalize(speakers[1].get('tone','')),
             'model_used':d.get('modelUsed','not reported'),'seconds':round(time.monotonic()-start,2)}
        old.append(row);done.add(r['dialogue_id'])
        with LOG.open('a',encoding='utf-8') as f:
            f.write(json.dumps({'dialogue_id':r['dialogue_id'],'request_text':chat,'server_response':d},ensure_ascii=False)+'\n')
        print('SUCCESS',r['dialogue_id'],'tone labels:',row['pred_a'],row['pred_b'])
    except (HTTPError,URLError,TimeoutError,ValueError,KeyError, json.JSONDecodeError) as e:
        print('FAILED',r['dialogue_id'],type(e).__name__,str(e)[:200])
        print('Stopping without inventing a result. Restart this command to resume.')
        break

if old:
    with OUT.open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(old[0]));w.writeheader();w.writerows(old)
print('Saved',len(old),'of',len(test),'live test conversations. Raw responses:',LOG)
