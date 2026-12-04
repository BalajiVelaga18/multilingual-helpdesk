
# Classification Accuracy Report

## 1. Objective

The objective of this evaluation is to measure the multilingual classification performance of the helpdesk across English, Hindi, Bangla, Hinglish and Banglish.

The evaluation covers:

- Language detection
- Script detection
- Category classification
- Urgency classification

## 2. Model and Classification Approach

Model: Qwen2.5 7B

Inference provider: Ollama

The classification pipeline combines:

- Prompt-based LLM classification.
- Unicode-based script detection.
- Structured JSON output validation.
- Roman Hindi language refinement.
- Rule-based critical security incident detection.

The system returns language, script, category, urgency and confidence values.

## 3. Dataset

The evaluation dataset contains 600 synthetic labelled customer support tickets.

| Language Form | Language Code | Script | Samples |
|---|---|---|---:|
| English | en | Latin | 120 |
| Hindi | hi | Devanagari | 120 |
| Bangla | bn | Bengali | 120 |
| Hinglish | hi | Latin | 120 |
| Banglish | bn | Latin | 120 |
| Total | | | 600 |

### Category Distribution

| Category | Samples |
|---|---:|
| Billing | 120 |
| Technical | 120 |
| Security Incident | 120 |
| Account | 120 |
| Other | 120 |
| Total | 600 |

### Urgency Labels

- Low
- Medium
- High
- Critical

Dataset location:

data/synthetic_tickets.json

The dataset is synthetic and was used during development and prompt refinement.

It has not been independently validated by native speakers.

## 4. Evaluation Methodology

Each ticket's subject and message were passed through the classification pipeline.

Predicted labels were compared with the corresponding expected dataset labels.

Accuracy was calculated separately for each classification field:

Accuracy = (Correct Predictions / Total Samples) × 100

The complete evaluation included all 600 tickets.

The evaluation recorded raw model pipeline predictions and predictions after the security override.

The reported category and urgency results reflect the classification pipeline with the security override applied.

## 5. Baseline Evaluation

| Language Form | Language | Script | Category | Urgency |
|---|---:|---:|---:|---:|
| English | 100% | 100% | 90.00% | 55.00% |
| Hindi | 100% | 100% | 80.83% | 50.00% |
| Bangla | 100% | 100% | 79.17% | 49.17% |
| Hinglish | 100% | 100% | 75.83% | 59.17% |
| Banglish | 97.50% | 100% | 79.17% | 45.00% |
| Overall | 99.50% | 100% | 81.00% | 51.67% |

The baseline performed well in language and script detection but showed weaknesses in category and urgency classification.

## 6. Improved Prompt Evaluation

The classification prompt was refined with clearer category definitions, urgency guidelines and multilingual examples.

An intermediate 50-ticket development sample was used to assess prompt changes before running another full evaluation.

### Full 600-Ticket Results

| Language Form | Language | Script | Category | Urgency |
|---|---:|---:|---:|---:|
| English | 100% | 100% | 95.00% | 75.00% |
| Hindi | 100% | 100% | 90.00% | 80.00% |
| Bangla | 100% | 100% | 92.50% | 73.33% |
| Hinglish | 80.83% | 100% | 95.00% | 75.00% |
| Banglish | 100% | 100% | 87.50% | 63.33% |
| Overall | 96.17% | 100% | 92.00% | 73.33% |

### Comparison

| Metric | Baseline | Improved Prompt | Change |
|---|---:|---:|---:|
| Language | 99.50% | 96.17% | -3.33 pp |
| Script | 100% | 100% | 0 pp |
| Category | 81.00% | 92.00% | +11.00 pp |
| Urgency | 51.67% | 73.33% | +21.66 pp |

pp means percentage points.

The improved prompt substantially increased category and urgency accuracy.

However, 23 Hinglish tickets were incorrectly classified as English.

## 7. Roman Hindi Language Refinement

A language refinement step was introduced to identify Roman Hindi grammatical markers and common Hindi phrases.

The refinement applies when the initial prediction identifies Latin-script text as English.

The existing predictions from the full evaluation were processed using this additional refinement.

| Language Form | Before Refinement | After Refinement |
|---|---:|---:|
| English | 100% | 100% |
| Hindi | 100% | 100% |
| Bangla | 100% | 100% |
| Hinglish | 80.83% | 100% |
| Banglish | 100% | 100% |
| Overall | 96.17% | 100% |

The refinement corrected all 23 previously misclassified Hinglish samples in the saved evaluation results.

This was an offline evaluation using existing predictions, not a new full-model inference run.

## 8. Final Consolidated Results

| Language Form | Samples | Language After Offline Refinement | Script | Category | Urgency |
|---|---:|---:|---:|---:|---:|
| English | 120 | 100% | 100% | 95.00% | 75.00% |
| Hindi | 120 | 100% | 100% | 90.00% | 80.00% |
| Bangla | 120 | 100% | 100% | 92.50% | 73.33% |
| Hinglish | 120 | 100% | 100% | 95.00% | 75.00% |
| Banglish | 120 | 100% | 100% | 87.50% | 63.33% |
| Overall | 600 | 100% | 100% | 92.00% | 73.33% |

The language column reflects offline refinement.

Script, category and urgency results are retained from the improved prompt evaluation.

The measured full-model language accuracy before refinement was 96.17%, exceeding the assignment's overall 95% language detection threshold on the synthetic dataset.

## 9. Fresh Multilingual Evaluation

To provide an additional check, 20 newly written tickets were evaluated through the updated classification pipeline.

| Language Form | Samples | Language | Script | Category |
|---|---:|---:|---:|---:|
| English | 4 | 100% | 100% | 100% |
| Hindi | 4 | 100% | 100% | 100% |
| Bangla | 4 | 100% | 100% | 100% |
| Hinglish | 4 | 100% | 100% | 100% |
| Banglish | 4 | 100% | 100% | 100% |
| Overall | 20 | 100% | 100% | 100% |

All 20 samples were correctly classified for language, script and category.

The fresh evaluation did not measure urgency or include security incident scenarios.

The sample size is too small to establish reliable real-world accuracy.

## 10. Critical Security Incident Handling

A deterministic security override handles recognised hacking, ransomware and related security incident expressions.

When triggered, the override assigns:

- Category: security_incident
- Urgency: critical
- Queue: Security

Critical security incidents bypass the normal routing confidence threshold.

Automated tests cover English, Hindi and Bangla hacking expressions, ransomware and normal non-security tickets.

This improves reliability for recognised security expressions but does not guarantee detection of every possible security incident.

## 11. Reproducing the Evaluation

Ensure Ollama is running and Qwen2.5 7B is available.

From the backend directory:

### Complete Dataset Evaluation

```bash
node src/utils/evaluateClassification.js
```

### Offline Language Refinement

```bash
node src/utils/evaluateLanguage.js
```

### Fresh Evaluation

```bash
node src/utils/evaluateFresh.js
```

### Automated Tests

```bash
npm test
```

Full evaluation took approximately 22.48 minutes during the improved prompt run.

Execution time and predictions may vary depending on hardware, model version and inference behaviour.

Evaluation commands may overwrite existing result files.

## 12. Evaluation Evidence

The evaluation data and results are stored in the data directory.

- synthetic_tickets.json
- evaluation_baseline.json
- evaluation_sample.json
- evaluation_results.json
- language_refinement_results.json
- fresh_evaluation_results.json

## 13. Limitations

- The main dataset is synthetic.
- Prompt refinement used the existing development dataset.
- Language refinement was evaluated using saved predictions.
- The complete dataset was not rerun after adding language refinement.
- The fresh evaluation contains only 20 samples.
- Native-speaker validation was not completed.
- Urgency classification remains less accurate than language and category classification.
- Confidence scores are not statistically calibrated.
- Performance may vary on unfamiliar dialects, spelling variations and mixed-language messages.

## 14. Conclusion

The evaluation demonstrates that the multilingual classification pipeline can identify supported languages and classify customer support tickets across the five language forms.

The improved full evaluation achieved:

- Language accuracy: 96.17%
- Script accuracy: 100%
- Category accuracy: 92.00%
- Urgency accuracy: 73.33%

Offline language refinement increased language accuracy to 100% on the saved predictions.

The results support the feasibility of multilingual automatic ticket routing while highlighting the need for further real-world evaluation, particularly for urgency classification and unfamiliar romanised text.
