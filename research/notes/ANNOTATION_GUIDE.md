# Nique research annotation protocol (pilot v1.0)

**Status:** This protocol is a proposal. The 180-dialogue file has provisional synthetic author-assigned labels only. No independent human review has yet taken place.

## Construct
The target is **perceived communication tone in the written utterance**, *not* a person's internal emotion, identity, intent, psychological state, legal responsibility, or who is right. One primary label per speaker per short example is a simplification.

| Label | Annotation evidence | Do not confuse with |
|---|---|---|
| calm | neutral, measured requests or factual coordination | lack of emotion, agreement, or truthfulness |
| defensive | speaker justifies/defends a decision under perceived challenge | simply providing context or facts |
| sarcastic | cues of incongruous praise/irony used as criticism | ordinary humor or a literal compliment |
| frustrated | direct expression of irritation at a setback | disagreement alone |
| supportive | offers reassurance, help, or encouragement | automatic agreement or politeness alone |
| apologetic | acknowledges fault and expresses regret | merely saying “sorry” as a social filler |

## Review process
1. Remove identifying details, if any (pilot is synthetic by construction).
2. Present conversation with both speakers, **hide provisional labels** from two independent reviewers.
3. For each speaker independently: select primary tone, mark confidence (high/medium/low), quote supporting words, and note ambiguity or mixed tone.
4. Calculate raw agreement and Cohen's kappa; hold adjudication meeting for disagreements. Keep original reviewer labels and agreed final label in separate columns.
5. Exclude examples with no defensible single primary class from six-class classification metrics (report exclusions separately). Retain them for qualitative ambiguity testing.
6. Freeze all test labels and the mapping dictionary BEFORE evaluating Gemini on the test partition.
7. Keep near-duplicate scenario variants within the same train/validation/test partition, and do not tune on test examples.

## Additional hard test set needed
Collect or write a smaller independent set that does **not** reuse these templates, and have peers label it. Include mixed tones, implicit sarcasm, negation, tone shifts, vague context, and Turkish conversations. Do not claim human-based labels unless reviews actually happened.

## Quality evaluation beyond classification
- Summary factual consistency 0–2
- Correct speaker distinction 0–2
- Tone interpretation and text evidence 0–2
- Evidence quotations copied accurately 0–2
- Fairness to both perspectives + practical suggestions 0–2
- Language appropriateness + acknowledges uncertainty 0–2
Total: 0–12. Have at least two reviewers score without knowing model identity. Report distribution and examples, not just a single average.

## Statistics
- Accuracy, macro/micro Precision, Recall, F1 and confusion matrix apply to the **single-primary-tone classification experiment** only.
- Multiclass ROC-AUC requires comparable predicted class scores/probabilities. Logistic Regression returns them; the existing Nique API returns descriptive text, so **Nique ROC-AUC is not available** with current output.
- Summary quality and fairness are not validated by tone accuracy; assess separately.
- Five manual UI test conversations are **smoke tests**, not rigorous performance estimates.
