# Nique — AI Conversation Clarity

Nique analyzes **two-speaker conversations** using a pretrained Gemini language model. It generates neutral summaries, speaker-specific tone descriptions, supporting quotations, fair assessments, and constructive suggestions. The interface supports English/Turkish, an expressive illustrated guide, and a clearly labeled offline demonstration.

> **Academic project (pilot study).** Tone is an interpretation of language, not proof of someone's emotional state or intentions. Nique is not a legal, psychological, or relationship arbiter.

## Screenshots and demo

Run the app locally and show it in your presentation. No live deployed instance is supplied with this repository. Screenshots should be taken from the final tested app rather than older design concepts.

## Getting started (Node.js 20+)

```powershell
# In this repository directory
npm install
Copy-Item .env.example .env
notepad .env
node server.js
```

Edit `.env` to insert **your own** Gemini API key and model names supported by your account. Do not put the key in the frontend or commit `.env`. Visit <http://localhost:3000>.

If `package-lock.json` is present and compatible, `npm ci` can be used instead of `npm install`.

The server performs live Gemini requests. You can run `py tools/smoke_test.py` to test the local health endpoint and `py tools/smoke_test.py --live` to send one fictional live request. A temporarily overloaded model may produce a 503 response. The example/demo mode is **pre-generated**, not a live Gemini evaluation.

## Application workflow

1. Paste a conversation attributed to two named speakers.
2. Choose analysis language (auto / English / Turkish) and submit.
3. Review the summary, both speaker assessments, verbatim evidence, and suggested rewrites.
4. Optionally save conversation history in this browser; exporting a PDF uses the browser print dialog.

**Privacy:** Live text is transmitted to the configured Gemini API. Browser history may use localStorage and is not encrypted. Do not submit confidential real-life conversations.

## Research and results

The `/research` folder contains a **synthetic, template-assisted pilot** with 180 conversations (360 speaker examples), split into 120 training / 30 validation / 30 test dialogues by scenario. The test set contains 30 conversations and 60 speaker predictions.

| Evaluation measure | TF-IDF + Logistic Regression | Gemini/Nique free-text pipeline |
|---|---:|---:|
| Accuracy (pilot) | 95.00% | 66.67% |
| Macro F1 | 94.90% | 75.82% |
| Mapping coverage | N/A (fixed vocabulary) | 66.67% |
| ROC-AUC | 0.9983 | Not calculated (no class probabilities) |

On the 60 test speaker predictions, 40 Nique outputs mapped to exactly one tone category and matched the **provisional synthetic** labels; 10 matched multiple categories and 10 matched none. Unmapped results were counted as wrong. These figures measure the defined evaluation pipelines, **not real-world accuracy**, and free-text labels vs fixed labels are not a model-isolated comparison.

A separate **AI-assisted (not independent human)** qualitative review of 30 outputs produced 329/360 (mean **10.97/12**). Its weakest criterion was uncertainty handling (1.4/2). The quotation-matching audit found 92 excerpts in the input text, but an exact match does **not** establish that the inference was warranted.

Independent blinded human tone-label validation was **not completed** at the time of this release. The literature matrix contains 25 academic publications; full-text verification and critical appraisal of every source is still outstanding.

### Reproducing the baseline

```powershell
cd research
py -m pip install -r requirements.txt
py run_baseline.py
```

### Recalculating Nique scores from saved predictions

```powershell
cd research
py compare_results.py
py audit_nique_labels.py
py nique_qualitative_review.py --summarize
```

The **live** collector calls your running local server and therefore uses the configured API key *only on your own machine*. It will incur actual API usage and should not be rerun just to reproduce already saved results.

## Technical stack

- Frontend: HTML, CSS, JavaScript.
- Backend: Node.js, Express.
- AI: pretrained Gemini model via API (not trained from scratch).
- Baseline experiment: Python, scikit-learn, TF-IDF, Logistic Regression.

## Limitations and publication status

This is a reproducible **pilot**, not a clinically or psychologically validated emotion detector. Synthetic data may contain repeated lexical cues. AI-assisted qualitative scores are subjective, and model IDs/configuration should be reported from the original run logs rather than inferred.

No source-code license has been selected automatically; contributors should not assume permission to redistribute external material. The project author should review asset rights before choosing a license.
