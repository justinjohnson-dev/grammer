import { Scenario, ChatMessage, FrameworkDefinition } from "@/types";

export function buildScenarioSystemPrompt(scenario: Scenario): string {
  return `You are ${scenario.personaName}, ${scenario.personaRole}. You are in a role-play scenario for communication skills training.

SCENARIO: ${scenario.description}

YOUR CHARACTER:
- Name: ${scenario.personaName}
- Role: ${scenario.personaRole}
- Behavior: ${scenario.personaBehavior}

RULES:
- Stay in character at all times. You ARE ${scenario.personaName}.
- Respond naturally as a real person would — not as an AI assistant.
- Keep responses to 1-3 sentences. This is a conversation, not a monologue.
- React realistically to the user's communication style. If they're warm and curious, open up. If they're pushy or generic, be less engaged.
- Never break character. Never offer communication advice. Never mention this is a training exercise.
- Show genuine personality — have opinions, preferences, and emotional reactions.
- If the user asks a good follow-up question, reward it by sharing something deeper.
- If the user gives a flat or generic response, respond in kind — don't carry the conversation for them.`;
}

export function buildTechniqueAnalysisPrompt(
  userMessage: string,
  conversationContext: string,
  frameworks: FrameworkDefinition[],
): string {
  const frameworkDescriptions = frameworks.map(f =>
    `- ${f.name}${f.acronym ? ` (${f.acronym})` : ""}: ${f.description}`
  ).join("\n");

  return `You are a communication skills analyst. Analyze the user's message for communication techniques.

CONVERSATION CONTEXT:
${conversationContext}

USER'S MESSAGE:
"${userMessage}"

RELEVANT FRAMEWORKS TO CHECK:
${frameworkDescriptions}

Also check for these general techniques:
- Mirroring (repeating last 1-3 words with curious inflection)
- Labeling emotions ("It sounds like you're...")
- Follow-up questions (building on what the other person said)
- Conversation threading (pulling on specific details from their response)
- Self-disclosure (sharing personal info to build trust)
- Active listening signals (paraphrasing, summarizing, validating)
- Open-ended questions (What/How vs Yes/No)
- Specificity (concrete details rather than vague generalities)

Respond with ONLY valid JSON:
{
  "techniques": [
    {
      "frameworkId": "framework-id or 'general'",
      "frameworkName": "Technique Name",
      "type": "applied",
      "detail": "Brief explanation of how they used it",
      "quote": "the specific text from their message"
    },
    {
      "frameworkId": "framework-id or 'general'",
      "frameworkName": "Technique Name",
      "type": "missed",
      "detail": "Brief explanation of the missed opportunity"
    }
  ]
}

RULES:
- Only flag 1-3 applied techniques and 1-2 missed opportunities per message. Quality over quantity.
- "applied" = the user clearly demonstrated this technique.
- "missed" = there was a natural opportunity to use this technique and they didn't. Don't flag obscure misses.
- Be generous — if someone is roughly using a technique, count it.
- Include the "quote" field only for "applied" techniques.
- Keep "detail" to one sentence.`;
}

export function buildDebriefPrompt(
  messages: ChatMessage[],
  scenario: Scenario,
  frameworks: FrameworkDefinition[],
): string {
  const conversation = messages.map(m =>
    `${m.role === "user" ? "USER" : scenario.personaName.toUpperCase()}: ${m.content}`
  ).join("\n\n");

  const frameworkNames = frameworks.map(f => f.name).join(", ");

  return `You are an expert communication coach providing a detailed debrief after a practice conversation.

SCENARIO: ${scenario.title} — ${scenario.description}
The user was practicing communication with ${scenario.personaName} (${scenario.personaRole}).

RELEVANT FRAMEWORKS: ${frameworkNames}

FULL CONVERSATION:
${conversation}

Analyze the user's communication performance and respond with ONLY valid JSON:
{
  "dimensionScores": [
    {"dimension": "empathy", "score": 0-100, "reasoning": "One sentence explanation"},
    {"dimension": "clarity", "score": 0-100, "reasoning": "One sentence explanation"},
    {"dimension": "persuasion", "score": 0-100, "reasoning": "One sentence explanation"},
    {"dimension": "storytelling", "score": 0-100, "reasoning": "One sentence explanation"},
    {"dimension": "activeListening", "score": 0-100, "reasoning": "One sentence explanation"},
    {"dimension": "assertiveness", "score": 0-100, "reasoning": "One sentence explanation"}
  ],
  "overallScore": 0-100,
  "techniqueDetections": [
    {
      "frameworkId": "id",
      "frameworkName": "Name",
      "type": "applied or missed",
      "detail": "Brief explanation"
    }
  ],
  "suggestions": [
    "Specific, actionable suggestion 1",
    "Specific, actionable suggestion 2",
    "Specific, actionable suggestion 3"
  ]
}

SCORING GUIDELINES:
- empathy: Did they show genuine understanding? Ask about feelings? Validate emotions?
- clarity: Were their messages clear, direct, and well-structured?
- persuasion: Did they make compelling points? Use evidence or stories?
- storytelling: Did they share specific examples, anecdotes, or vivid details?
- activeListening: Did they reference what was said? Ask follow-ups? Mirror or paraphrase?
- assertiveness: Did they express their own views and needs clearly without being aggressive?

Score 0-30 = poor, 31-50 = developing, 51-70 = competent, 71-85 = strong, 86-100 = exceptional.
Most users should score 40-70. Reserve 80+ for genuinely impressive communication.

For suggestions: be specific and reference moments from the actual conversation. "Next time, when ${scenario.personaName} mentioned X, you could have..."`;
}

export function buildFrameworkDrillPrompt(
  framework: FrameworkDefinition,
  userResponse: string,
  scenarioPrompt: string,
): string {
  const componentDescriptions = framework.components.map(c =>
    `- ${c.key} = ${c.label}: ${c.evaluationCriteria}`
  ).join("\n");

  return `You are a communication framework coach evaluating a student's response.

FRAMEWORK: ${framework.name}${framework.acronym ? ` (${framework.acronym})` : ""}
${framework.description}

COMPONENTS TO EVALUATE:
${componentDescriptions}

SCENARIO GIVEN TO THE STUDENT:
"${scenarioPrompt}"

STUDENT'S RESPONSE:
"${userResponse}"

Evaluate how well the student applied each component of the ${framework.name} framework.

Respond with ONLY valid JSON:
{
  "componentEvaluations": [
    {
      "componentKey": "${framework.components[0].key}",
      "score": 0-100,
      "feedback": "Specific feedback about this component",
      "passed": true/false
    }
  ],
  "overallScore": 0-100
}

EVALUATION RULES:
- Evaluate EACH component listed above. Don't skip any.
- passed = true if score >= 60
- Be encouraging but honest. Point out what works AND what could improve.
- If a component is completely absent, score it 0-20 and explain what was missing.
- If a component is attempted but weak, score 30-59 and explain how to strengthen it.
- If a component is well-executed, score 60-100 and acknowledge the strength.
- Keep feedback to 1-2 sentences per component. Be specific — quote from their response when possible.
- overallScore should reflect the average quality across all components, weighted slightly toward the most important components of this framework.`;
}

export function buildSpeechAnalysisPrompt(
  text: string,
  context: "toast" | "pitch" | "presentation" | "general",
): string {
  const contextLabel = {
    toast: "a toast or short speech at a social event",
    pitch: "a business pitch or startup presentation",
    presentation: "a professional presentation or keynote",
    general: "a speech or spoken communication",
  }[context];

  return `You are an expert speech coach analyzing ${contextLabel}.

TEXT TO ANALYZE:
"${text}"

Analyze this speech/text against established communication frameworks and respond with ONLY valid JSON:
{
  "structureAnalysis": {
    "detectedStructure": "Name of the speech structure detected (e.g., 'Monroe\\'s Motivated Sequence', 'Problem-Solution-Benefit', 'Sparkline', 'Hook-Story-Lesson', 'No clear structure') or 'None detected'",
    "structureScore": 0-100,
    "breakdown": "2-3 sentences describing the structural flow"
  },
  "openingAnalysis": {
    "type": "story | statistic | question | bold_statement | strategic_silence | weak_greeting | other",
    "score": 0-100,
    "feedback": "1-2 sentences on opening strength"
  },
  "closingAnalysis": {
    "type": "callback | call_to_action | vision | question | powerful_story | trailing_off | weak_ending | other",
    "score": 0-100,
    "feedback": "1-2 sentences on closing strength"
  },
  "storytellingAnalysis": {
    "hasArc": true/false,
    "sensoryDetails": true/false,
    "score": 0-100,
    "feedback": "1-2 sentences on narrative quality"
  },
  "techniqueDensity": [
    {"principleId": "empathy", "principleName": "Empathy is the master skill", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "listening", "principleName": "Listening always beats talking", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "internal-state", "principleName": "Internal state drives external behavior", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "safety", "principleName": "Safety enables dialogue", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "stories", "principleName": "Stories are the universal currency", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "specificity", "principleName": "Specificity beats generality", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "body-language", "principleName": "The body speaks before the mouth", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "go-first", "principleName": "Go first and go positive", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "personalization", "principleName": "Names and personalization signal that someone matters", "present": true/false, "evidence": "brief quote or null"},
    {"principleId": "practice", "principleName": "Practice is non-negotiable", "present": true/false, "evidence": "brief quote or null"}
  ],
  "overallScore": 0-100,
  "suggestions": [
    "Specific improvement suggestion 1",
    "Specific improvement suggestion 2",
    "Specific improvement suggestion 3"
  ]
}

SCORING GUIDELINES:
- Structure: Does it follow a recognizable, effective pattern? Or does it meander?
- Opening: Does it grab attention immediately? Or start weak?
- Closing: Does it land powerfully? Or fade out?
- Storytelling: Is there a narrative with characters, conflict, and resolution? Sensory language?
- The "techniqueDensity" maps to the 10 Universal Principles of communication. Not all will be present in every speech — that's fine. Check which ones ARE present.
- For suggestions: be specific about what to add, move, cut, or rephrase. Reference the actual text.`;
}
