"""Inspect all saved Nique tone labels without changing any predictions.

Place this file beside compare_results.py in nique_research_pack.
Run: py audit_nique_labels.py

Outputs results/nique_label_audit.csv and results/nique_label_audit_summary.json.
Uses only the Python standard library; does not contact Gemini.
"""
import csv
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'results' / 'nique_live_predictions.csv'
DETAILS = ROOT / 'results' / 'nique_label_audit.csv'
SUMMARY = ROOT / 'results' / 'nique_label_audit_summary.json'

# A read-only audit of the ORIGINAL predeclared mapping used in collection.
# Do not edit the collector mapping based on the gold test labels.
PATTERNS = {
 'sarcastic':r'\bsarcas(?:m|tic)\b|\bmocking\b|ironic|alaycı|iğneleyici',
 'frustrated':r'frustrat|exasperat|irritat|annoyed|agitat|gergin|bıkkın|hayal kırıklığı',
 'defensive':r'defensive|self.justif|guarded|savunma|savunmac',
 'apologetic':r'apolog|remorse|regretful|contrite|özür|pişman',
 'supportive':r'support|empath|comfort|encourag|reassur|nurtur|destekleyici|anlayışlı',
 'calm':r'\bcalm\b|neutral|composed|matter.of.fact|measured|sakin|tarafsız|işbirlikçi|cooperativ'
}

if not SOURCE.exists():
    raise SystemExit(f'Missing {SOURCE}; run the collector first.')

with SOURCE.open(encoding='utf-8-sig', newline='') as f:
    rows = list(csv.DictReader(f))

required = ['dialogue_id','gold_a','gold_b','raw_tone_a','raw_tone_b','pred_a','pred_b']
if not rows or any(k not in rows[0] for k in required):
    raise SystemExit(f'CSV missing required columns: {required}')

counts = Counter()
by_class = Counter()
unmapped_phrases = Counter()
records = []

for row in rows:
    for side in ('a','b'):
        raw = row['raw_tone_'+side]
        gold = row['gold_'+side]
        pred = row['pred_'+side]
        matches = [c for c, pat in PATTERNS.items() if re.search(pat, (raw or '').lower().strip(), re.I)]
        if pred == 'UNMAPPED':
            reason = 'multiple categories' if len(matches)>1 else ('no matching category' if not matches else 'mapping inconsistency')
            counts['unmapped'] += 1
            counts[reason] += 1
            unmapped_phrases[raw] += 1
        else:
            reason = 'correct' if pred==gold else 'mapped incorrect'
            counts['mapped'] += 1
            counts[reason] += 1
        by_class[gold] += 1
        records.append({
            'dialogue_id':row['dialogue_id'], 'speaker':side.upper(),
            'gold_provisional':gold, 'returned_tone':raw, 'predicted':pred,
            'matching_categories':' | '.join(matches) if matches else '-',
            'reason':reason})

with DETAILS.open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(records[0]));w.writeheader();w.writerows(records)

summary={
    'dialogues':len(rows),'speaker_predictions':len(records),
    'mapped':counts['mapped'], 'unmapped':counts['unmapped'],
    'no_matching_category':counts['no matching category'],
    'multiple_matching_categories':counts['multiple categories'],
    'mapping_inconsistency':counts['mapping inconsistency'],
    'mapped_correct':counts['correct'],
    'mapped_incorrect':counts['mapped incorrect'],
    'gold_class_distribution':dict(by_class),
    'unmapped_phrases':dict(unmapped_phrases.most_common()),
    'warning':'Read-only audit; labels are synthetic and provisional. Do not tune a mapping on held-out test labels.'
}
SUMMARY.write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')

print(json.dumps({k:v for k,v in summary.items() if k not in ('gold_class_distribution','unmapped_phrases','warning')},indent=2))
print('\nUnmapped tone phrases and frequency:')
for phrase,n in unmapped_phrases.most_common():
    print(f'  {n:2} × {phrase}')
print('\nSaved a read-only audit:')
print(' ',DETAILS)
print(' ',SUMMARY)
