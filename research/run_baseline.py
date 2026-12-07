"""Run reproducible pilot baseline; no Gemini or API key required.
Usage: py -m pip install -r requirements.txt && py run_baseline.py
"""
import csv, json
from pathlib import Path
from collections import Counter
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (accuracy_score, precision_recall_fscore_support, classification_report,
                             confusion_matrix, roc_auc_score, ConfusionMatrixDisplay)

ROOT=Path(__file__).resolve().parent
DATA=ROOT/'data'/'nique_pilot_180_dialogues.csv'
OUT=ROOT/'results'; FIG=ROOT/'figures'
OUT.mkdir(exist_ok=True); FIG.mkdir(exist_ok=True)
CLASSES=['calm','defensive','sarcastic','frustrated','supportive','apologetic']

with DATA.open(encoding='utf-8-sig',newline='') as f: dialogues=list(csv.DictReader(f))

# Critically: both speakers from a given scenario remain in the same partition.
assert len({r['scenario_id'] for r in dialogues})==30
splits={p:{r['scenario_id'] for r in dialogues if r['split']==p} for p in ('train','validation','test')}
assert not(splits['train']&splits['test'] or splits['train']&splits['validation'] or splits['validation']&splits['test'])

def make_examples(split):
    examples=[]
    for r in dialogues:
        if r['split']!=split: continue
        for target,other in [('a','b'),('b','a')]:
            # Identical context available to both systems, with target indicated.
            text=f"TARGET SPEAKER: {r['utterance_'+target]}\nOTHER SPEAKER: {r['utterance_'+other]}"
            examples.append({'text':text, 'gold':r['tone_'+target], 'dialogue_id':r['dialogue_id'], 'speaker':target})
    return examples

train,val,test=[make_examples(p) for p in ('train','validation','test')]
xtr=[r['text'] for r in train]; ytr=[r['gold'] for r in train]
xval=[r['text'] for r in val]; yval=[r['gold'] for r in val]
xte=[r['text'] for r in test]; yte=[r['gold'] for r in test]

# Fit vectorizer only on train. Choose C using validation, never test.
choice=None
for c in (0.1,1,5):
    m=make_pipeline(TfidfVectorizer(lowercase=True,ngram_range=(1,2),sublinear_tf=True,min_df=1),
                    LogisticRegression(C=c,max_iter=3000,random_state=42))
    m.fit(xtr,ytr)
    pred=m.predict(xval)
    f1=precision_recall_fscore_support(yval,pred,labels=CLASSES,zero_division=0,average='macro')[2]
    if choice is None or f1>choice[0]: choice=(f1,c)
_,chosen_c=choice

# After tuning, refit on train+validation. Test remains untouched.
model=make_pipeline(TfidfVectorizer(lowercase=True,ngram_range=(1,2),sublinear_tf=True,min_df=1),
                    LogisticRegression(C=chosen_c,max_iter=3000,random_state=42))
model.fit(xtr+xval,ytr+yval)
pred=model.predict(xte)
proba=model.predict_proba(xte)
labels=list(model[-1].classes_)
acc=accuracy_score(yte,pred)
p_macro,r_macro,f_macro,_=precision_recall_fscore_support(yte,pred,average='macro',zero_division=0)
p_weight,r_weight,f_weight,_=precision_recall_fscore_support(yte,pred,average='weighted',zero_division=0)
try:
    roc=roc_auc_score(yte,proba,labels=labels,multi_class='ovr',average='macro')
except ValueError: roc=None
cm=confusion_matrix(yte,pred,labels=CLASSES)
result={'experiment':'TF-IDF + Logistic Regression (synthetic pilot)','status':'completed_locally',
        'dataset_dialogues':len(dialogues),'train_dialogues':120,'validation_dialogues':30,'test_dialogues':30,
        'test_speaker_examples':len(test), 'class_labels':CLASSES,'selected_C':chosen_c,'ngram_range':[1,2],
        'accuracy':round(float(acc),4),'precision_macro':round(float(p_macro),4),
        'recall_macro':round(float(r_macro),4),'f1_macro':round(float(f_macro),4),
        'precision_weighted':round(float(p_weight),4),'recall_weighted':round(float(r_weight),4),
        'f1_weighted':round(float(f_weight),4), 'roc_auc_macro_ovr':None if roc is None else round(float(roc),4),
        'warning':'Synthetic, template-assisted, provisionally labeled text. Lexical shortcuts likely. Not a reliable estimate of real-world performance.'}
(OUT/'baseline_metrics.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
(OUT/'baseline_classification_report.txt').write_text(classification_report(yte,pred,labels=CLASSES,zero_division=0),encoding='utf-8')
with (OUT/'baseline_test_predictions.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=['dialogue_id','speaker','gold','predicted']);writer.writeheader()
    for ex,pr in zip(test,pred):writer.writerow({'dialogue_id':ex['dialogue_id'],'speaker':ex['speaker'],'gold':ex['gold'],'predicted':pr})
fig,ax=plt.subplots(figsize=(7.2,6.1))
ConfusionMatrixDisplay(confusion_matrix=cm,display_labels=CLASSES).plot(ax=ax,cmap='Greys',colorbar=False,xticks_rotation=35)
ax.set_title('TF-IDF + Logistic Regression | Synthetic pilot (n=60)')
fig.tight_layout();fig.savefig(FIG/'baseline_confusion_matrix.png',dpi=180);plt.close(fig)
fig,ax=plt.subplots(figsize=(8,4.5))
counts=Counter(x for d in dialogues for x in [d['tone_a'],d['tone_b']])
ax.bar(CLASSES,[counts[x] for x in CLASSES]);ax.set_ylim(0,72)
ax.set_title('Provisional tone labels across all 360 speaker turns')
ax.set_ylabel('Number of labels');ax.tick_params(axis='x',rotation=25)
fig.tight_layout();fig.savefig(FIG/'dataset_class_distribution.png',dpi=180);plt.close(fig)
print('PILOT BASELINE: generated data is synthetic, labels NOT independently validated')
print(json.dumps(result,indent=2))
print('\nClassification report:\n',classification_report(yte,pred,labels=CLASSES,zero_division=0))
