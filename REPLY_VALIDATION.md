
# Multilingual Reply Validation Report

## 1. Objective

The objective of reply validation is to assess whether the helpdesk generates understandable, relevant and professional customer support replies in the customer's language and script.

The evaluation focuses on:

- Hindi
- Hinglish
- Bangla
- Banglish

## 2. Model

Model: Qwen2.5 7B

Inference provider: Ollama

Replies are generated using the ticket classification and recent customer conversation.

Internal support notes are excluded from the model context.

## 3. Evaluation Methodology

Twenty customer support scenarios were prepared across four language forms.

| Language Form | Scenarios |
|---|---:|
| Hindi | 5 |
| Hinglish | 5 |
| Bangla | 5 |
| Banglish | 5 |
| Total | 20 |

Each language form includes scenarios involving:

- Billing
- Technical issues
- Security incidents
- Account issues
- General enquiries

The initial replies were reviewed using AI-assisted linguistic and qualitative evaluation.

### Review Criteria

- Correct language and script.
- Grammar and sentence structure.
- Professional and respectful tone.
- Relevance to the customer issue.
- Safety and absence of unsupported claims.

Each criterion was assessed on a five-point scale during the qualitative review.

The resulting scores are subjective AI-assisted assessments rather than independently verified linguistic measurements.

## 4. Native-Speaker Validation Limitation

As a native Telugu speaker, I could not arrange a Hindi or Bangla-speaking reviewer within the assessment timeframe.

Instead, I conducted an AI-assisted evaluation of 20 generated replies, checking language, grammar, tone, relevance and safety.

The findings were used to refine the reply generation process.

Native-speaker validation remains incomplete. The AI-assisted review is not presented as a substitute for independent linguistic validation.

## 5. Initial Findings

The baseline evaluation identified several issues:

- Awkward sentence construction.
- Mixed or incorrect language usage.
- Incomplete sentences.
- Inconsistent professional tone.
- Unsupported claims about refunds or account actions.
- Unverified support availability information.
- Poor Roman Bangla wording.
- Inconsistent security guidance.

Banglish replies were particularly difficult for the initial model configuration.

## 6. Improvements Implemented

### Language-Specific Instructions

Separate language profiles were introduced for English, Hindi, Hinglish, Bangla and Banglish.

The model receives instructions to use the correct language and script.

### Category-Specific Guidance

The generation prompt includes guidance based on the ticket category.

Security-related replies focus on appropriate account protection and recovery steps.

The model is instructed not to request passwords, OTPs or other sensitive credentials.

### Output Validation

Generated replies are checked for:

- Minimum and maximum length.
- Expected writing script.
- Basic sentence completion.
- Invalid characters.
- Selected inappropriate expressions.
- Selected unsupported claims.
- Obvious language inconsistencies.

Unicode script properties are used to reduce incorrect script validation caused by shared punctuation.

These checks are heuristic and cannot guarantee semantic or grammatical correctness.

### Regeneration

If a generated reply fails validation, the application attempts regeneration with stricter instructions.

The model is allowed up to two generation attempts.

### Template Fallback

A fallback mechanism was introduced to maintain draft availability when:

- Ollama is unavailable.
- Model generation fails.
- Generated replies repeatedly fail validation.

The application includes 25 predefined templates covering five language forms and five support categories.

Fallback replies remain editable.

The interface identifies whether a draft originated from the LLM or a fallback template.

The templates were prepared with AI assistance and have not been independently reviewed by native speakers.

## 7. Intermediate Qualitative Review

The baseline and an intermediate improved generation version were assessed using the five review criteria.

| Language Form | Baseline Score | Intermediate Improved Score |
|---|---:|---:|
| Hindi | 52.80% | 80.00% |
| Hinglish | 63.20% | 71.20% |
| Bangla | 56.80% | 84.00% |
| Banglish | 33.60% | 52.00% |
| Overall | 51.60% | 71.80% |

These scores indicate improvements in the AI-assisted qualitative assessment.

They are not formal language accuracy measurements.

Some scenario wording changed between evaluation versions, so the comparison should be interpreted as a development indicator rather than a controlled benchmark.

Further changes were introduced after this review to address inappropriate wording, incomplete sentences and Banglish language problems.

The intermediate quality scores do not represent an independent evaluation of the final generation version.

## 8. Final Generation Evaluation

The final reply generation pipeline was evaluated using 20 scenarios.

| Metric | Result |
|---|---:|
| Total scenarios | 20 |
| LLM-generated drafts | 19 |
| Fallback template drafts | 1 |
| Failed drafts | 0 |
| LLM generation rate | 95% |
| Draft availability rate | 100% |

### Per-Language Results

| Language Form | Scenarios | LLM Drafts | Template Drafts | Failed |
|---|---:|---:|---:|---:|
| Hindi | 5 | 5 | 0 | 0 |
| Hinglish | 5 | 5 | 0 | 0 |
| Bangla | 5 | 5 | 0 | 0 |
| Banglish | 5 | 4 | 1 | 0 |
| Total | 20 | 19 | 1 | 0 |

The Banglish security scenario used a fallback template after the generated drafts failed validation.

The final evaluation completed in approximately 2.95 minutes on the development laptop.

Draft availability indicates that the system returned a usable editable text field. It does not establish that every draft was linguistically correct or safe without review.

The final generated replies have not undergone a separate complete qualitative scoring review.

## 9. Model Outage Test

The Ollama endpoint was temporarily configured to an unavailable local address to simulate model failure.

Five Banglish scenarios were tested.

| Metric | Result |
|---|---:|
| Scenarios | 5 |
| LLM drafts | 0 |
| Template drafts | 5 |
| Failed drafts | 0 |
| Draft availability | 100% |

The fallback mechanism successfully returned an editable draft for each tested scenario.

The original Ollama configuration was restored after testing.

## 10. Example Generated Reply

Customer issue:

Mera account hack ho gaya hai.

Example generated reply:

Humein aapke account ki security ko lekar chinta hai. Agar aap access kar pa rahe hain, toh password change karein aur two-factor authentication enable karein. Access nahi mil raha hai toh account recovery option use karein.

The reply acknowledges the security concern and provides relevant recovery guidance without claiming that account changes have already been performed.

An agent can improve the response by adding a warning not to share passwords or OTPs.

## 11. Agent Review Workflow

1. Open a customer ticket.
2. Generate a reply.
3. Check the displayed draft source.
4. Review the language, relevance and factual accuracy.
5. Edit the reply when necessary.
6. Send the reviewed reply.

The application does not automatically send AI-generated responses.

The final reply is stored in the ticket conversation.

## 12. Reproducing the Evaluation

Ensure Ollama is running and the configured model is available.

From the backend directory:

```bash
node src/utils/evaluateReplies.js
```

To evaluate only Banglish scenarios:

```bash
node src/utils/evaluateReplies.js Banglish
```

The scripts save evaluation results in the data directory.

Rerunning an evaluation may overwrite its corresponding output file.

## 13. Evaluation Evidence

- data/reply_validation_baseline.json
- data/reply_validation_v3.json
- data/reply_validation_final.json
- data/reply_banglish_final.json

The final evaluation file contains generation outcomes and draft source information.

The Banglish-specific result file records the simulated model outage test.

## 14. Limitations

- Native-speaker validation was not completed.
- The evaluation scenarios are synthetic.
- Qualitative scores were AI-assisted and subjective.
- The final generation version was evaluated for draft availability but did not receive a separate complete qualitative scoring review.
- Automated validation cannot guarantee correct grammar, meaning or safety.
- Romanised language spelling and regional variation may affect generation.
- Fallback templates may require adaptation to specific customer situations.
- Agents must review replies before sending.
- Real external email delivery is outside the project scope.

## 15. Conclusion

The reply generation pipeline was improved through language-specific prompting, category guidance, output validation, regeneration and multilingual fallback templates.

The final evaluation produced drafts for all 20 tested scenarios, including 19 LLM-generated drafts and one fallback template.

The simulated model outage test also confirmed fallback availability for all five tested scenarios.

The system provides a practical AI-assisted drafting workflow while retaining agent control over the final response.

Further native-speaker review and real-world testing are required to establish reliable multilingual reply quality.
