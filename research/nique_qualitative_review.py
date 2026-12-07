#!/usr/bin/env python3
"""NIQUE qualitative evaluation from previously saved Gemini responses.

Use in the existing nique_research_pack folder. Standard library only.
  py nique_qualitative_review.py --prepare
  py nique_qualitative_review.py --summarize
Does not call Gemini, change the server, overwrite raw model data, or assign human scores.
"""
import argparse
import csv
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / 'data' / 'nique_pilot_180_dialogues.csv'
RAW = ROOT / 'results' / 'nique_live_raw.jsonl'
REVIEW = ROOT / 'results' / 'nique_qualitative_review.csv'
AUDIT = ROOT / 'results' / 'nique_evidence_audit.csv'
SUMMARY = ROOT / 'results' / 'nique_qualitative_review_summary.json'
SCORING = [
    'score_summary', 'score_speaker_attribution', 'score_evidence',
    'score_fairness', 'score_suggestions', 'score_uncertainty'
]
FIELDS = [
    'dialogue_id', 'conversation', 'speaker_a', 'speaker_b',
    'summary', 'speaker_a_tone', 'speaker_a_evidence',
    'speaker_a_evaluation', 'speaker_a_suggestion',
    'speaker_b_tone', 'speaker_b_evidence',
    'speaker_b_evaluation', 'speaker_b_suggestion',
    'overall', 'next_steps', 'automatic_evidence_a', 'automatic_evidence_b',
    *SCORING, 'reviewer_notes', 'reviewer_id'
]
AUDIT_FIELDS = [
    'dialogue_id', 'speaker', 'quoted_evidence', 'exact_in_speaker_text',
    'evidence_status', 'source_utterance'
]


def load_csv(path):
    if not path.is_file():
        raise FileNotFoundError(f'Missing file: {path}')
    with path.open('r', encoding='utf-8-sig', newline='') as fp:
        return list(csv.DictReader(fp))


def excel_safe(text):
    """Prevent formula evaluation when opening generated CSV in Excel."""
    s = str(text if text is not None else '')
    if s.lstrip().startswith(('=', '+', '-', '@')):
        return "'" + s
    return s


def write_csv(path, fields, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('w', encoding='utf-8-sig', newline='') as fp:
        writer = csv.DictWriter(fp, fieldnames=fields, extrasaction='ignore')
        writer.writeheader()
        for row in rows:
            writer.writerow({key: excel_safe(row.get(key, '')) for key in fields})


def load_raw():
    if not RAW.is_file():
        raise FileNotFoundError(f'Missing raw responses: {RAW}')
    entries = {}
    duplicates = 0
    with RAW.open('r', encoding='utf-8') as fp:
        for line_no, line in enumerate(fp, start=1):
            if not line.strip():
                continue
            try:
                rec = json.loads(line)
            except json.JSONDecodeError as exc:
                raise ValueError(f'Invalid JSON in raw log line {line_no}: {exc}') from exc
            did = rec.get('dialogue_id')
            if not did or not isinstance(rec.get('server_response'), dict):
                raise ValueError(f'Unexpected raw record at line {line_no}: missing ID or response')
            if did in entries:
                duplicates += 1
            entries[did] = rec
    return entries, duplicates


def speaker_quotes(speaker):
    values = speaker.get('evidence', [])
    if not isinstance(values, list):
        return []
    return [q for q in values if isinstance(q, str) and q.strip()]


def review_prepare():
    dataset = {r['dialogue_id']: r for r in load_csv(DATA) if r.get('split') == 'test'}
    raw, duplicates = load_raw()
    missing_ids = sorted(set(dataset) - set(raw))
    unknown_ids = sorted(set(raw) - set(dataset))
    if unknown_ids:
        print('Warning: unexpected raw conversation IDs skipped:', ', '.join(unknown_ids))
    if duplicates:
        print(f'Warning: {duplicates} duplicate raw IDs found; latest entry used.')
    rows, checks = [], []
    for did in sorted(dataset):
        if did not in raw:
            continue
        gold = dataset[did]
        rec = raw[did]
        response = rec['server_response']
        speakers = response.get('speakers', [])
        if not isinstance(speakers, list) or len(speakers) != 2:
            print(f'Warning: skipping {did}, expected 2 speakers')
            continue
        names = (gold['speaker_a'], gold['speaker_b'])
        speaker_entries = []
        statuses = []
        for i, (name, speaker) in enumerate(zip(names, speakers)):
            if not isinstance(speaker, dict) or str(speaker.get('name', '')).strip().casefold() != name.strip().casefold():
                raise ValueError(f'{did}: speaker names/order conflict. Resolve before review.')
            utterance = gold['utterance_a' if i == 0 else 'utterance_b']
            quotes = speaker_quotes(speaker)
            if not quotes:
                checks.append({
                    'dialogue_id':did, 'speaker': name, 'quoted_evidence':'',
                    'exact_in_speaker_text':'NO', 'evidence_status':'MISSING',
                    'source_utterance':utterance
                })
                status = 'MISSING'
            else:
                validity = []
                for q in quotes:
                    valid = q.strip() in utterance
                    validity.append(valid)
                    checks.append({
                        'dialogue_id':did, 'speaker': name, 'quoted_evidence':q,
                        'exact_in_speaker_text':'YES' if valid else 'NO',
                        'evidence_status':'VALID' if valid else 'NOT_EXACT',
                        'source_utterance':utterance
                    })
                status = 'VALID' if all(validity) else 'NOT_EXACT'
            speaker_entries.append(speaker)
            statuses.append(status)
        a, b = speaker_entries
        conversation = rec.get('request_text') or (
            f"{names[0]}: {gold['utterance_a']}\n{names[1]}: {gold['utterance_b']}")
        next_steps = response.get('next_steps', [])
        row = {
            'dialogue_id': did, 'conversation':conversation,
            'speaker_a': names[0], 'speaker_b':names[1],
            'summary':response.get('summary', ''),
            'speaker_a_tone':a.get('tone', ''),
            'speaker_a_evidence':' | '.join(speaker_quotes(a)),
            'speaker_a_evaluation':a.get('evaluation', ''),
            'speaker_a_suggestion':a.get('suggestion', ''),
            'speaker_b_tone':b.get('tone', ''),
            'speaker_b_evidence':' | '.join(speaker_quotes(b)),
            'speaker_b_evaluation':b.get('evaluation', ''),
            'speaker_b_suggestion':b.get('suggestion', ''),
            'overall':response.get('overall', ''),
            'next_steps':' | '.join(map(str,next_steps)) if isinstance(next_steps, list) else '',
            'automatic_evidence_a':statuses[0],
            'automatic_evidence_b':statuses[1],
            'reviewer_notes':'', 'reviewer_id':'',
        }
        row.update({k:'' for k in SCORING})
        rows.append(row)
    if REVIEW.exists():
        print(f'ERROR: Existing review file will NOT be overwritten: {REVIEW}')
        print('Rename/move it if you deliberately want to regenerate it.')
        return 2
    write_csv(REVIEW, FIELDS, rows)
    write_csv(AUDIT, AUDIT_FIELDS, checks)
    counts = Counter(c['evidence_status'] for c in checks)
    print(f'Prepared {len(rows)} conversations of {len(dataset)} expected.')
    print(f'Evidence entries: {dict(counts)}')
    if missing_ids:
        print('Missing raw responses:', ', '.join(missing_ids))
    print('Reviewer sheet:', REVIEW)
    print('Automatic quotation audit:', AUDIT)
    print('No scores have been assigned. Enter six 0–2 ratings for each reviewed conversation.')
    return 0


def review_summarize():
    rows = load_csv(REVIEW)
    if not rows:
        print('No review rows found.'); return 2
    completed = []
    partial = 0
    for r in rows:
        values = [r.get(k, '').strip() for k in SCORING]
        if not any(values):
            continue
        if not all(values):
            partial += 1
            continue
        try:
            parsed = [int(x) for x in values]
        except ValueError as exc:
            raise ValueError(f"{r.get('dialogue_id')}: scores must be integers 0, 1 or 2") from exc
        if any(v not in (0, 1, 2) for v in parsed):
            raise ValueError(f"{r.get('dialogue_id')}: scores must each be 0, 1 or 2")
        completed.append((r, parsed))
    if not completed:
        print(f'No complete reviews yet. {partial} rows have partial scores.')
        return 1
    avg = lambda nums: round(sum(nums) / len(nums), 4)
    result = {
        'evaluation': 'ai_assisted_qualitative_review',
        'conversations_in_sheet':len(rows),
        'fully_scored_conversations':len(completed),
        'partially_scored_conversations':partial,
        'unscored_conversations':len(rows)-len(completed)-partial,
        'mean_total_out_of_12':avg([sum(scores) for _,scores in completed]),
        'criterion_means_out_of_2':{
            k: avg([scores[i] for _,scores in completed]) for i,k in enumerate(SCORING)
        },
        'per_conversation':[
            {'dialogue_id':r['dialogue_id'],'total_out_of_12':sum(scores)}
            for r,scores in completed
        ],
        'limitation': 'Reviewer ratings are subjective and do not replace independent labeling or external validation. Synthetic dataset remains a pilot.'
    }
    with SUMMARY.open('w',encoding='utf-8') as fp:
        json.dump(result,fp,ensure_ascii=False,indent=2)
    print(json.dumps({k:v for k,v in result.items() if k!='per_conversation'},indent=2))
    print('Saved:',SUMMARY)
    return 0


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    action=parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--prepare',action='store_true')
    action.add_argument('--summarize',action='store_true')
    args=parser.parse_args()
    try:
        return review_prepare() if args.prepare else review_summarize()
    except (FileNotFoundError,ValueError,KeyError,PermissionError) as exc:
        print('ERROR:',exc,file=sys.stderr)
        return 2

if __name__=='__main__':
    raise SystemExit(main())
