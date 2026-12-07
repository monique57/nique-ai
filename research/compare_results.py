"""Evaluate actual Nique predictions without silently ignoring unrecognized tone phrases.
Usage: py compare_results.py
"""
import csv,json
from pathlib import Path
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix
ROOT=Path(__file__).resolve().parent
P=ROOT/'results'/'nique_live_predictions.csv'
if not P.exists():
    raise SystemExit('No live Gemini predictions yet. Run collect_nique_predictions.py first.')
with P.open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
CLASSES=['calm','defensive','sarcastic','frustrated','supportive','apologetic']
gold=[x for r in rows for x in (r['gold_a'],r['gold_b'])]
pred=[x for r in rows for x in (r['pred_a'],r['pred_b'])]
valid=sum(x in CLASSES for x in pred)
p,r,f,_=precision_recall_fscore_support(gold,pred,labels=CLASSES,average='macro',zero_division=0)
result={'system':'Live Nique / Gemini','evaluation_type':'partial' if len(rows)<30 else 'complete',
        'dialogues_evaluated':len(rows),'speaker_samples':len(gold),
        'mapping_coverage':round(valid/len(pred),4),
        'accuracy_including_unmapped_as_wrong':round(accuracy_score(gold,pred),4),
        'precision_macro':round(p,4),'recall_macro':round(r,4),'f1_macro':round(f,4),
        'roc_auc_macro_ovr':None,
        'note':'Nique currently returns descriptive free-text tone phrases, not calibrated class probabilities; ROC-AUC is not valid for this system. UNMAPPED labels count as mistakes. Partial runs must not be compared as if they used the full test set.'}
(ROOT/'results'/'nique_live_metrics.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result,indent=2))
