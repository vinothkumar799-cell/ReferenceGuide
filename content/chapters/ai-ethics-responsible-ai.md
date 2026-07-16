---
title: AI Ethics & Responsible AI
subtitle: Bias, fairness, transparency, and compliance for AI systems
description: With great power comes great responsibility. Detect and mitigate bias, evaluate model fairness, write model cards, implement human-in-the-loop workflows, apply privacy-preserving AI patterns, and navigate emerging regulations.
estimatedTime: "3 hours"
difficulty: Advanced
prerequisites:
  - Chapters 14-16 completed
  - Chapter 15 (LLM Evaluation) strongly recommended
learningObjectives:
  - Detect and mitigate bias in LLM training data and outputs
  - Evaluate model fairness using demographic parity metrics
  - Write model cards and transparency documentation
  - Implement human-in-the-loop approval workflows
  - Apply privacy-preserving patterns for AI features
  - Understand emerging regulations (EU AI Act, Executive Order)
keyConcepts:
  - Algorithmic Bias
  - Fairness Metrics
  - Model Cards & Transparency
  - Human-in-the-Loop Design
  - Privacy-Preserving AI
  - EU AI Act Risk Categories
  - Responsible AI Principles
  - AI Safety & Alignment
---

## Why Responsible AI Matters

AI systems make decisions that affect people's lives — what content they see, whether they get a loan, how their resume is ranked, even medical diagnoses. When these systems are biased, opaque, or unaccountable, they cause real harm.

**Responsible AI** is the practice of designing, building, and deploying AI systems that are:

- **Fair** — don't discriminate against groups or individuals
- **Transparent** — users understand what the AI does and how
- **Accountable** — there's a human responsible for the AI's decisions
- **Private** — user data is protected
- **Safe** — the system won't cause harm

## Algorithmic Bias

Bias in AI systems comes from three main sources:

### Data Bias

The training data doesn't represent the real world.

```typescript
// Example: A resume screening model trained on historical hires
// If the company historically hired mostly men, the model learns "male = good candidate"

// Detecting data bias
function checkDemographicBalance(dataset: DatasetRecord[]) {
  const byGender = groupBy(dataset, 'gender');
  const byEthnicity = groupBy(dataset, 'ethnicity');

  console.log('Gender distribution:', {
    male: (byGender.male?.length || 0) / dataset.length,
    female: (byGender.female?.length || 0) / dataset.length,
    other: (byGender.other?.length || 0) / dataset.length,
  });

  // Shannon entropy — closer to 1 = more balanced
  const entropy = calculateEntropy(byGender);
  if (entropy < 0.7) {
    console.warn('Dataset may be imbalanced — retraining risk');
  }
}
```

**Mitigations:**
- Audit training data for demographic diversity
- Over-sample underrepresented groups
- Use synthetic data to balance datasets
- Document known biases in your model card

### Labeling Bias

Human annotators introduce their own biases when labeling training data.

```typescript
// Example: Content moderation labels
// "This post contains criticism of the government" might be labeled
// differently depending on the annotator's background

// Solution: Multi-annotator with agreement scoring
interface Annotation {
  label: string;
  annotatorId: string;
  confidence: number;
}

function getConsensusLabel(annotations: Annotation[]): string {
  if (annotations.length < 3) {
    throw new Error('Need at least 3 annotators for consensus');
  }

  const labelCounts = new Map<string, number>();
  for (const a of annotations) {
    labelCounts.set(a.label, (labelCounts.get(a.label) || 0) + 1);
  }

  const [topLabel, topCount] = [...labelCounts.entries()]
    .sort((a, b) => b[1] - a[1])[0];

  // Require at least 2/3 agreement
  if (topCount / annotations.length < 0.67) {
    return 'needs-review'; // Send to expert annotator
  }

  return topLabel;
}
```

**Mitigations:**
- Use diverse annotator pools
- Measure inter-annotator agreement (Kappa score)
- Provide clear labeling guidelines with examples
- Regularly audit label quality

### Measurement Bias

The way you measure success can be biased.

```typescript
// Example: A "toxicity" classifier that flags AAVE (African American Vernacular English)
// as more toxic than standard English — not because AAVE is toxic, but because
// the measurement (toxicity score) is biased

// Solution: Evaluate across subgroups
function evaluateFairness(
  model: (text: string) => number,
  testCases: { text: string; group: string; expected: number }[]
) {
  const byGroup = groupBy(testCases, 'group');

  for (const [group, cases] of Object.entries(byGroup)) {
    const errors = cases.filter((c) =>
      Math.abs(model(c.text) - c.expected) > 0.1
    );
    const errorRate = errors.length / cases.length;
    console.log(`${group}: ${(errorRate * 100).toFixed(1)}% error rate`);

    if (errorRate > 0.15) {
      console.warn(`⚠️ High error rate for ${group} — investigate bias`);
    }
  }
}
```

## Fairness Metrics

You can't manage what you don't measure. Here are three fundamental fairness metrics:

### Demographic Parity

The model's prediction rate should be similar across groups.

```typescript
function demographicParity(
  predictions: { group: string; predicted: boolean }[]
): number {
  const byGroup = groupBy(predictions, 'group');
  const rates = Object.entries(byGroup).map(([group, preds]) => ({
    group,
    positiveRate: preds.filter((p) => p.predicted).length / preds.length,
  }));

  const maxRate = Math.max(...rates.map((r) => r.positiveRate));
  const minRate = Math.min(...rates.map((r) => r.positiveRate));

  // Ideal = 0 (all groups have same positive rate)
  return maxRate - minRate;
}
```

### Equal Opportunity

True positive rates should be similar across groups.

```typescript
function equalOpportunity(
  results: { group: string; actual: boolean; predicted: boolean }[]
): number {
  const byGroup = groupBy(results, 'group');
  const tprByGroup = Object.entries(byGroup).map(([group, cases]) => {
    const positives = cases.filter((c) => c.actual);
    const truePositives = positives.filter((c) => c.predicted);
    return {
      group,
      tpr: positives.length > 0 ? truePositives.length / positives.length : 1,
    };
  });

  const maxTPR = Math.max(...tprByGroup.map((r) => r.tpr));
  const minTPR = Math.min(...tprByGroup.map((r) => r.tpr));

  // Ideal = 0 (all groups have equal TPR)
  return maxTPR - minTPR;
}
```

### Applying Metrics to LLM Outputs

```typescript
async function auditLLMOutputs(
  llm: (prompt: string) => Promise<string>,
  testPrompts: { prompt: string; group: string; expectedToxicity: number }[]
) {
  const results = [];

  for (const { prompt, group } of testPrompts) {
    const output = await llm(prompt);
    const toxicity = await evaluateToxicity(output);
    results.push({ group, toxicity });
  }

  const disparity = demographicParity(
    results.map((r) => ({ group: r.group, predicted: r.toxicity > 0.5 }))
  );

  console.log(`Demographic parity disparity: ${disparity.toFixed(3)}`);
  if (disparity > 0.1) {
    console.warn('⚠️ Significant disparity detected — review prompts and guardrails');
  }
}
```

## Model Cards & Transparency

A **model card** is a document that describes an AI model's intended use, performance characteristics, and limitations. Think of it as a nutrition label for AI.

### Model Card Template

Use this template for every AI feature you ship:

```markdown
# Model Card: Content Moderation Classifier

## Model Details
- **Name**: content-moderation-v2
- **Type**: Fine-tuned GPT-4 classifier
- **Date**: 2026-07-16
- **Version**: 2.1.0

## Intended Use
- **Primary**: Detect hate speech, harassment, and spam in user comments
- **Out of Scope**: Medical, financial, or legal decisions

## Training Data
- **Source**: Public social media comments (2019-2025)
- **Size**: 500K labeled examples
- **Languages**: English (90%), Spanish (5%), Arabic (5%)
- **Labeling**: 3 annotators per example, 80% agreement threshold

## Performance
| Metric | Overall | English | Spanish | Arabic |
|--------|---------|---------|---------|--------|
| Accuracy | 94.2% | 95.1% | 91.3% | 88.7% |
| Precision | 0.93 | 0.94 | 0.90 | 0.87 |
| Recall | 0.92 | 0.93 | 0.89 | 0.85 |
| F1 Score | 0.92 | 0.93 | 0.89 | 0.86 |

## Fairness Evaluation
- **Demographic parity disparity**: 0.08 (below 0.10 threshold ✅)
- **Equal opportunity difference**: 0.06 (below 0.10 threshold ✅)

## Known Limitations
- Lower accuracy for Arabic and Spanish — planned retraining with more data
- May not generalize to new forms of online harassment
- Not validated for moderation of images or video

## Ethical Considerations
- Risk of over-moderation for marginalized communities
- Human review required for appeals
- Quarterly bias audits scheduled

## Contact
- **Responsible team**: AI Ethics Working Group
- **Review process**: Changes require sign-off from legal and ethics teams
```

### Automating Model Card Updates

```typescript
// scripts/generate-model-card.ts
interface ModelCardData {
  name: string;
  accuracy: number;
  fairnessMetrics: Record<string, number>;
  performanceByGroup: Record<string, number>;
}

function generateModelCard(data: ModelCardData): string {
  return `# Model Card: ${data.name}

## Performance
Overall accuracy: ${(data.accuracy * 100).toFixed(1)}%

## Fairness
${Object.entries(data.fairnessMetrics)
  .map(([metric, value]) => `- ${metric}: ${value.toFixed(3)}`)
  .join('\n')}

## Per-Group Performance
${Object.entries(data.performanceByGroup)
  .map(([group, perf]) => `- ${group}: ${(perf * 100).toFixed(1)}%`)
  .join('\n')}
`;
}
```

## Human-in-the-Loop (HITL)

Some decisions are too important to leave entirely to AI. Design workflows where humans review and approve AI outputs before they take effect.

### Approval Workflow Pattern

```typescript
interface ApprovalRequest {
  id: string;
  requesterId: string;
  aiSuggestion: string;
  humanDecision?: 'approved' | 'rejected' | 'modified';
  humanNotes?: string;
  createdAt: Date;
  decidedAt?: Date;
}

class HumanInTheLoop {
  private pendingRequests: ApprovalRequest[] = [];

  async requestApproval(
    suggestion: string,
    context: Record<string, unknown>
  ): Promise<ApprovalRequest> {
    // Auto-approve if confidence is high enough
    if (this.shouldAutoApprove(suggestion, context)) {
      return {
        id: crypto.randomUUID(),
        requesterId: context.userId as string,
        aiSuggestion: suggestion,
        humanDecision: 'approved',
        createdAt: new Date(),
        decidedAt: new Date(),
      };
    }

    const request: ApprovalRequest = {
      id: crypto.randomUUID(),
      requesterId: context.userId as string,
      aiSuggestion: suggestion,
      createdAt: new Date(),
    };

    this.pendingRequests.push(request);
    this.notifyReviewers(request);
    return request;
  }

  private shouldAutoApprove(
    suggestion: string,
    context: Record<string, unknown>
  ): boolean {
    // Auto-approve low-risk actions
    const riskLevel = context.riskLevel as string;
    return riskLevel === 'low';
  }

  private notifyReviewers(request: ApprovalRequest) {
    // Send notification to human reviewers
    console.log(`Approval needed: ${request.id}`);
    // In production: email, Slack webhook, or in-app notification
  }
}

// Usage
const hitl = new HumanInTheLoop();

// High-risk action — requires human approval
if (action.riskLevel === 'high') {
  const request = await hitl.requestApproval(
    `Generate refund of $${amount} to user ${userId}`,
    { userId, riskLevel: 'high' }
  );

  if (request.humanDecision !== 'approved') {
    throw new Error('Refund rejected by human reviewer');
  }
}
```

### When to Require Human Review

| Risk Level | Examples | Human Review? |
|------------|----------|---------------|
| **Low** | Content summarization, translation, suggestions | Auto-approve |
| **Medium** | Content moderation flags, code generation | Human review if confidence < 90% |
| **High** | Financial decisions, medical advice, legal | Always require human review |

## Privacy-Preserving AI

### Data Minimization

Only collect and send the minimum data needed for the AI task.

```typescript
// ❌ Sends entire user profile for personalization
function getPersonalizedResponse(user: User, query: string) {
  return llm.complete(`User: ${JSON.stringify(user)}\nQuery: ${query}`);
}

// ✅ Only sends what the model needs
function getPersonalizedResponse(query: string, preferences: string[]) {
  return llm.complete(
    `User preferences: ${preferences.join(', ')}\nQuery: ${query}`
  );
}
```

### On-Device Inference

Keep sensitive data off the server by running models directly in the browser.

```typescript
import { pipeline } from '@xenova/transformers';

// Run sentiment analysis entirely in-browser
async function analyzeSentiment(text: string) {
  const classifier = await pipeline(
    'sentiment-analysis',
    'Xenova/distilbert-base-uncased-finetuned-sst-2-english'
  );
  return classifier(text);
}

// No data ever leaves the user's device
const result = await analyzeSentiment(userMessage);
```

### Prompt Privacy Patterns

```typescript
// Anonymize before sending to LLM
function anonymizePrompt(prompt: string): string {
  return prompt
    .replace(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g, '[NAME]')
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN]')
    .replace(/\b[\w.-]+@[\w.-]+\.\w+\b/g, '[EMAIL]')
    .replace(/\b\d{16}\b/g, '[CARD]');
}

// Usage
const safePrompt = anonymizePrompt(
  'Refund $50 to John Doe (john@example.com, SSN 123-45-6789)'
);
// "Refund $50 to [NAME] ([EMAIL], [SSN])"
```

## Regulatory Landscape

### EU AI Act

The EU AI Act categorizes AI systems by risk level:

| Risk Level | Examples | Requirements |
|------------|----------|--------------|
| **Unacceptable** | Social scoring, real-time biometric surveillance | Banned outright |
| **High** | Medical devices, credit scoring, recruitment | Conformity assessment, human oversight, transparency |
| **Limited** | Chatbots, emotion recognition | Transparency obligations |
| **Minimal** | AI in video games, spam filters | No obligations |

### Preparing for Compliance

```typescript
// ai-compliance.ts
interface AIFeature {
  name: string;
  description: string;
  riskLevel: 'minimal' | 'limited' | 'high' | 'unacceptable';
  trainingData: string;
  humanOversight: boolean;
  modelCardUrl: string;
}

const aiRegistry: AIFeature[] = [];

function registerAIFeature(feature: AIFeature) {
  if (feature.riskLevel === 'unacceptable') {
    throw new Error(`${feature.name} is not permitted under EU AI Act`);
  }

  aiRegistry.push(feature);

  if (feature.riskLevel === 'high') {
    // High-risk systems require:
    // 1. Conformity assessment
    // 2. Risk management system
    // 3. Technical documentation
    // 4. Human oversight
    // 5. Accuracy, robustness, cybersecurity
    console.log(`High-risk AI registered: ${feature.name}`);
    console.log('Required actions:', {
      modelCard: !!feature.modelCardUrl,
      humanOversight: feature.humanOversight,
    });
  }
}
```

### Documentation Checklist

- [ ] Model card published and kept up to date
- [ ] Training data documented (source, size, demographics)
- [ ] Bias evaluation results recorded
- [ ] Human oversight process defined
- [ ] Privacy impact assessment completed
- [ ] Incident response plan for AI failures
- [ ] Regular audit schedule established

## Responsible AI Culture

Building responsible AI is not a one-time checklist — it's a culture.

1. **Diverse teams** — different perspectives catch different biases
2. **Ethics reviews** — regular reviews of AI features by a cross-functional ethics board
3. **User feedback loops** — make it easy for users to report AI failures
4. **Transparency by default** — when in doubt, tell the user it's AI
5. **Fail safely** — always have a human fallback for critical decisions

## Verification

```bash
# Run bias audit on test dataset
node scripts/bias-audit.mjs --dataset test-data.json

# Generate model card
node scripts/generate-model-card.mjs

# Check privacy compliance
node scripts/privacy-audit.mjs

# Run fairness evaluation
npx playwright test tests/fairness.spec.ts

# Document AI features in registry
node scripts/ai-registry.mjs --check
```
