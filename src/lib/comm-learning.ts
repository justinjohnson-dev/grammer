export interface LearningSection {
  id: string;
  title: string;
  emoji: string;
  description: string;
  topics: LearningTopic[];
}

export interface LearningTopic {
  id: string;
  title: string;
  subtitle?: string;
  content: string; // markdown-like plain text with bold markers
  keyTakeaway: string;
  relatedFramework?: string; // links to a drillable framework ID
  source?: string;
}

export const LEARNING_SECTIONS: LearningSection[] = [
  {
    id: "casual-conversation",
    title: "Small Talk & Conversation",
    emoji: "💬",
    description: "Never run out of things to say. Master the art of starting, sustaining, and exiting conversations naturally.",
    topics: [
      {
        id: "ford-method",
        title: "The FORD Method",
        subtitle: "Four reliable conversation lanes",
        content: `FORD stands for Family, Occupation, Recreation, and Dreams — four universal topic categories that prevent awkward silences while keeping conversation natural.

Start with the safest category for your context: Occupation at work events, Recreation at social gatherings. Gradually move toward deeper territory (Dreams) as rapport builds.

Family — "How did you meet your spouse?" or "What are your kids up to?" (Exercise caution — never ask when someone is getting married or having children.)

Occupation — "How did you end up in that field?" or "What's the most interesting project you're working on?"

Recreation — Nearly impossible to mishandle: "What do you do for fun?" or "Seen any good shows lately?"

Dreams — Creates the deepest connection but requires existing rapport: "If you could do anything for a living, what would it be?"

Critical principle: FORD is a compass, not a checklist. Transition naturally using what the other person says. If someone mentions they're an engineer, bridge to Recreation: "That must keep your brain busy — what do you do to unwind?"

A variation called HEFE (Hobbies, Entertainment, Food, Environment) works when FORD feels too personal for casual workplace chat.`,
        keyTakeaway: "Use FORD as a compass to navigate conversations — start safe, go deeper as rapport builds.",
        relatedFramework: "ford",
        source: "Multiple communication researchers",
      },
      {
        id: "are-method",
        title: "The ARE Method",
        subtitle: "The three-step conversation starter that always works",
        content: `Developed by Dr. Carol Fleming, ARE — Anchor, Reveal, Encourage — is the most reliable framework for initiating conversation with anyone.

Anchor to your shared reality with a simple observation: "The music here is great tonight" or "That keynote was fascinating." These don't need to be clever — Dr. Fleming calls them "friendly noises."

Reveal something personal that connects to your anchor: "I've been trying to get into this event for three semesters." This builds trust and gives the other person something to respond to.

Encourage their participation with an open-ended question: "Did you have a hard time getting in too?"

After the initial ARE cycle, alternate between questions, statements, and self-disclosure to build the conversation naturally.`,
        keyTakeaway: "Anchor to something shared, reveal something about yourself, then encourage them to join in.",
        relatedFramework: "are",
        source: "Dr. Carol Fleming",
      },
      {
        id: "conversation-threading",
        title: "Conversation Threading",
        subtitle: "Turn one topic into infinite directions",
        content: `This is the single most important technique for never running out of things to say. Every sentence someone speaks contains multiple "threads" — keywords or topics you can pull on.

When someone says "I bought tires at the Goodyear station with my wife on Saturday," you have at least four threads: tires, Goodyear, wife, Saturday. Choose whichever interests you most.

The key is to load your own responses with threads so the other person has material too. Instead of "My weekend was fine," say "My weekend was great — I went hiking and celebrated my niece's birthday," which offers two fresh threads.

Replace autopilot questions with thread-rich alternatives:
• Instead of "How are you?" → "What are you excited about lately?"
• Instead of "How was your weekend?" → "What was the highlight of your weekend?"

Words like "excited," "highlight," and "favorite" prime better energy and elicit richer responses.`,
        keyTakeaway: "Every sentence contains multiple threads to pull on — and load your own responses with threads too.",
      },
      {
        id: "active-listening",
        title: "Six Active Listening Techniques",
        subtitle: "From FBI negotiation and therapeutic practice",
        content: `These techniques, drawn from FBI hostage negotiation and therapy, transform everyday conversation:

Mirroring — Repeat the last 1–3 words with a curious, upward inflection, then go silent. "Exhausting trip to Tokyo?" This signals deep engagement and prompts elaboration.

Paraphrasing — Restate their meaning in your words: "So it sounds like you're feeling unsure about how to handle things at work?" This proves comprehension, not just hearing.

Labeling — Name the emotion you observe: "It sounds like you're frustrated" or "You seem really excited about this." Brain-scanning research shows labeling emotions causes people to calm down within 45–90 seconds.

Minimal encouragers — "Mm-hmm," "Right," "Go on," "And then what?" — keep someone talking without interrupting.

Summarizing — Wrap up everything they said, including emotions. Chris Voss's goal: get them to say "That's right" — this signals you've truly understood.

Strategic silence — Pause 2–3 seconds before responding. This draws attention to your reply and shows genuine consideration.

Layer them together: Mirror → Pause → Label → Paraphrase → Summarize. This is what Voss calls tactical empathy.`,
        keyTakeaway: "Mirroring, labeling, and strategic silence are devastatingly simple yet powerful listening tools.",
        source: "Chris Voss, therapeutic practice",
      },
      {
        id: "opening-sustaining-exiting",
        title: "Opening, Sustaining & Exiting Conversations",
        subtitle: "The full lifecycle of any interaction",
        content: `Opening with strangers works best with situational openers — low-risk comments about shared environment. The SOFTEN method makes you approachable: Smile, Open posture, Forward lean, Touch (handshake), Eye contact, Nodding.

Sustaining requires the 2-question rule: never ask more than two consecutive questions without offering a personal statement, story, or opinion. This prevents "interview mode." Mix questions, statements, and self-disclosure in roughly equal measure.

The "Yes, and..." improv technique keeps conversations building: accept what someone says (Yes) and add to it (And) rather than redirecting or blocking.

Exiting gracefully:
• Bookend technique (Vanessa Van Edwards) — set expectations at the start: "I only have about 10 minutes, but I'd love to hear about your project."
• Connector Exit — introduce them to someone else before stepping away.
• Simple phrases: "I've really enjoyed this — let's continue another time."`,
        keyTakeaway: "Use the 2-question rule to avoid interview mode, and always exit gracefully with a bookend or connector.",
        source: "Vanessa Van Edwards, Patrick King",
      },
    ],
  },
  {
    id: "public-speaking",
    title: "Public Speaking & Stage Presence",
    emoji: "🎤",
    description: "Structure presentations, tell unforgettable stories, and command any stage with confidence.",
    topics: [
      {
        id: "speech-structures",
        title: "Five Speech Structures",
        subtitle: "Organize any presentation",
        content: `Monroe's Motivated Sequence — The gold standard for persuasion: (1) Attention — hook with a story or startling stat; (2) Need — establish the problem; (3) Satisfaction — present your solution; (4) Visualization — paint life after the solution; (5) Action — give one specific thing they can do.

Rule of Three — The brain prefers triadic patterns: "Life, liberty, and the pursuit of happiness." Structure around three points, use three examples, summarize with three takeaways.

PREP Method — Point-Reason-Example-Point. Ideal for impromptu speaking. State your position, justify it, illustrate it, restate it. Even if interrupted after one sentence, your message has landed.

Problem-Solution-Benefit — For business contexts: define the challenge with data, present your approach, quantify the outcome.

What–So What–Now What — For status updates: describe facts, explain why they matter, define next steps.`,
        keyTakeaway: "Monroe's Sequence for persuasion, PREP for impromptu, Rule of Three for memorability.",
        relatedFramework: "monroes-sequence",
      },
      {
        id: "storytelling-frameworks",
        title: "Storytelling Frameworks",
        subtitle: "Make presentations unforgettable",
        content: `The Pixar Story Spine: "Once upon a time... Every day... Until one day... Because of that... Because of that... Until finally... And ever since then..." Each "because of that" creates escalating consequences that build tension.

Nancy Duarte's Sparkline — Alternates between "what is" (current painful reality) and "what could be" (envisioned better future). This oscillation creates emotional tension and desire for change. Reverse-engineered from MLK's "I Have a Dream" and Steve Jobs launches.

The Hero's Journey for presentations makes a critical inversion: the audience is the hero, not the speaker. You are the guide (Yoda), not the protagonist (Luke). Establish their reality, present the challenge, acknowledge hesitations, position your solution as the tool, show transformation.

A Stanford MBA student reordered his pitch deck to follow the Sparkline structure — without creating new slides — and started getting term sheets from VCs.`,
        keyTakeaway: "The audience is always the hero. You are the guide. Use escalating consequences to build tension.",
      },
      {
        id: "ted-talk-secrets",
        title: "What Makes TED Speakers Extraordinary",
        subtitle: "Lessons from analyzing 500+ talks",
        content: `Carmine Gallo analyzed 500+ TED Talks and found nine secrets in three categories:

Emotional foundation: Speak with genuine passion (neurologically contagious via mirror neurons). Master storytelling — 65% of top TED talks are primarily stories. Practice until delivery appears conversational.

Novelty factor: Teach something genuinely new (the brain craves novelty, triggering dopamine). Deliver at least one "jaw-dropping moment" — Bill Gates releasing mosquitoes during his malaria talk. Use humor through anecdotes, not prepared jokes.

Memorability: Stick to 18 minutes (cognitive overload prevents idea transmission beyond this). Engage multiple senses. Stay authentically in your lane.

Bryan Stevenson opened with his grandmother's story — no slides, no visuals — and received the longest standing ovation in TED history plus $1 million in donations.

Top-rated TED talks generate one audience laugh every 3–4 minutes. Most popular speakers used 465 hand gestures in 18 minutes versus 272 for the least popular.`,
        keyTakeaway: "65% of top TED talks are primarily stories. 18 minutes max. One jaw-dropping moment per talk.",
        source: "Carmine Gallo, Talk Like TED",
      },
      {
        id: "vocal-foundations",
        title: "Vinh Giang's Five Vocal Foundations",
        subtitle: "Your voice is not your natural voice — it's your habitual voice",
        content: `Communication coach Vinh Giang identifies five foundations that every great speaker modulates:

Rate of speech — Fast conveys excitement, slow creates gravity. The variation between them holds attention.

Volume — Most people speak too quietly. The shift from loud to soft (or vice versa) captures attention — getting softer draws people in as they lean forward to listen.

Pitch/melody — Most people use only 2–3 notes. Giang's metaphor: "A piano song can make you feel sad, happy, or inspired — with no words. It's the melody."

Tonality — Accessed through facial expressions — the face unlocks the voice. Allow more emotion through your face and "authenticity radiates."

The pause — The most underused tool. Pauses give audiences time to process, give speakers time to think, and make simple statements sound profound.

His diagnostic principle: "Any speaker you deem to not be great is simply not modulating one of these five things. They get stuck in defaults."`,
        keyTakeaway: "Great speakers modulate rate, volume, pitch, tonality, and pauses. Getting stuck in defaults = boring.",
        source: "Vinh Giang",
      },
      {
        id: "giang-321",
        title: "Vinh Giang's 3-2-1 Anti-Rambling Framework",
        subtitle: "Three instant scaffolds for when you're put on the spot",
        content: `When put on the spot, most people ramble because their brain has no structure to grab. Giang's 3-2-1 framework gives you three instant scaffolds — pick whichever fits the moment:

3 = Three Steps — Break any topic into a sequential process. If someone asks about travel: "Plan it, book it, go." If asked about launching a product: "Research, build, ship." Sequencing forces clarity.

2 = Two Types — Identify two categories or variations. For travel: "There's regional travel and international travel." For leadership: "There's leading by example and leading by vision." Dichotomies create instant depth.

1 = One Thing — Name the single most important idea. For travel: "The one thing I'll say is — it's magnificent." For any topic: distill to the essence.

You don't use all three in one answer. You pick the structure that fits the question and the moment. The framework works for Q&As, social media responses, podcast interviews, or any situation where you need to sound organized without preparation time.`,
        keyTakeaway: "When put on the spot, pick one scaffold: break it into 3 steps, 2 types, or 1 essential thing.",
        source: "Vinh Giang",
      },
      {
        id: "giang-para",
        title: "Vinh Giang's P.A.R.A. Method",
        subtitle: "Concise conversational communication — depth without length",
        content: `Most people don't ramble in speeches — they ramble in conversations. Giang identifies three rambling archetypes: The Detail Addict (overwhelms with minutiae nobody asked for), The Historian (recounts everything chronologically from the very beginning), and The Looper (repeats the same point in different words, hoping it lands harder each time).

His P.A.R.A. method "creates depth without length":

P = Point — Start with your belief or statement. Say what you actually think, clearly and quickly. No preamble, no wind-up.

A = Action — Share what you did because of that belief. This proves you're not just philosophizing — you acted.

R = Result — Share what happened. This is the payoff for the listener — the proof.

A = Ask — Stop talking and throw the ball back by asking a question. This prevents monologuing and keeps the conversation collaborative.

Example: "I think cold outreach is underrated (Point). I spent three months sending personalized video messages to prospects (Action). My response rate went from 2% to 18% (Result). Have you experimented with anything like that? (Ask)."

The method forces you to be concise and generous — you contribute substance, then make space for the other person.`,
        keyTakeaway: "Point, Action, Result, Ask. Contribute substance then make space. Avoid being a Detail Addict, Historian, or Looper.",
        source: "Vinh Giang",
      },
      {
        id: "giang-archetypes",
        title: "Vinh Giang's Four Vocal Archetypes",
        subtitle: "Motivator, Educator, Coach, Friend — shift between them",
        content: `Beyond the five vocal foundations (the technical engine), Giang teaches that great communicators shift between four distinct vocal personas:

The Motivator (think Tony Robbins) — High-intensity, energizing delivery that drives action. Useful for rallying a team, closing a pitch, or creating urgency.

The Educator (think Sir Ken Robinson) — Thoughtful, accessible delivery that prioritizes clarity. Useful for explaining complex ideas, teaching, or presenting data.

The Coach — Directive, supportive delivery focused on helping others improve. Useful for one-on-ones, mentoring, and feedback conversations.

The Friend (think Brene Brown) — Warm, conversational delivery that builds intimacy and trust. Useful for vulnerable moments, difficult conversations, and deepening relationships.

The goal is not to pick one archetype and live there — most people default to one and never leave. Giang's practice: shift between archetypes within a single conversation, sometimes within 3-5 minute intervals, based on context, audience, and message.

All four archetypes rely on the five vocal foundations as their underlying controls.`,
        keyTakeaway: "Most people default to one vocal archetype. Great communicators shift between all four within a single conversation.",
        source: "Vinh Giang",
      },
      {
        id: "giang-storytelling",
        title: "Reporting vs. Reliving (V.A.K.S.)",
        subtitle: "The line between forgettable and magnetic storytelling",
        content: `Giang draws a sharp line between two modes of storytelling:

Reporting is flat, Wikipedia-style recounting: "Last night I went on stage. I was nervous. Then I gave my talk." It communicates facts but creates no experience.

Reliving is immersive, present-tense delivery: "I'm standing behind the curtain. I can feel the heat of the spotlights. My hands are shaking so hard my notes are rattling." It transports the listener into the moment.

To move from reporting to reliving, use the V.A.K.S. framework:

V = Visual — Paint descriptive imagery ("My palms were so sweaty the paper in my hands began to wrinkle").

A = Auditory — Use dialogue and voice variation, playing the characters in your story.

K = Kinesthetic — Describe and embody physical sensations (if your hands were shaking, let them shake as you tell it).

S = Smell/Sensory — Ground the moment with sensory details that trigger memory and emotion.

Three techniques make reliving work: speak in present tense ("I am" not "I was"), speak in forward motion (let the story unfold as if you don't know the ending), and use the physical space — move, gesture, let your body and voice match the story's energy.

His three core ingredients of a great story: (1) Be specific — use the five senses plus emotion to activate mirror neurons. (2) Relive, don't report — present tense, embodied delivery. (3) Share the meaning — use the bridge phrase: "The reason I'm telling you this is because..." This transforms a story from entertainment into a gift the audience can use.`,
        keyTakeaway: "Relive stories in present tense with V.A.K.S. sensory details. End with 'The reason I'm telling you this is because...'",
        source: "Vinh Giang",
      },
      {
        id: "giang-body-language",
        title: "Power Sphere & Satir's Five Gestures",
        subtitle: "Vinh Giang on commanding space with your body",
        content: `The Power Sphere (from body language expert Mark Bowden, frequently taught by Giang): All hand gestures should occur in the zone between your belly button and your eyes. Gesturing within this sphere conveys authority and engagement. Gesturing below it — hands hanging at your sides, fidgeting near your waist — signals you're playing small. Gesturing above it can appear frantic or aggressive. The sphere is your home base.

Virginia Satir's five foundational hand gestures, which Giang integrates into his teaching:

1. Placator — Palms up, shows openness: "I have no weapons, I come in peace."

2. Leveler — Hands facing down, conveys control and authority: "Let me bring this back to earth."

3. Blamer — Pointing finger, strong emphasis and direction. Soften it by pointing with all fingers together instead of a single index finger.

4. Computer — One arm tucked, other hand at chin: signals you are processing and thinking. Combine with a head tilt for maximum effect.

5. Distractor — A clap followed by a shooing motion: an auditory and visual pattern break used to regain attention when energy drops.`,
        keyTakeaway: "Keep gestures in the Power Sphere (belly button to eyes). Use Satir's 5 gestures intentionally, not accidentally.",
        source: "Vinh Giang, Mark Bowden, Virginia Satir",
      },
      {
        id: "giang-hlb",
        title: "High-Low-Buffalo",
        subtitle: "The theatre game that skips small talk entirely",
        content: `Borrowed from the world of theatre, this game skips small talk entirely. Each person shares three things:

High — Something going great in your life right now.

Low — Something challenging you're going through.

Buffalo — Something interesting, quirky, or unexpected about you.

Between two people this instantly creates six conversational threads. It humanizes both parties and signals that vulnerability is allowed from the start.

This is perfect for team check-ins, first meetings where you want to go beyond surface level, or any time you want to build genuine connection fast.`,
        keyTakeaway: "Share a High, a Low, and a Buffalo. Six instant threads. Vulnerability signaled from the start.",
        source: "Vinh Giang (from theatre tradition)",
      },
      {
        id: "giang-philosophy",
        title: "Communication as Magic",
        subtitle: "Vinh Giang's core philosophy and the path to mastery",
        content: `Giang's central metaphor, born from his career as a professional magician: "Magic creates an illusion that makes tricks feel impossibly complex, but when the illusion is revealed, the process is actually quite simple. Communication is the same."

Magic taught him that the real power was never in the illusion itself — it was in communication, perception, and influence. A magician controls where you look, what you feel, and what you believe. A great communicator does the same.

His philosophy rests on a key insight about perception: "People don't see you through their eyes — they see you through YOUR eyes. As you improve the way you see yourself, it improves the way others see you."

The vocal image: The assumptions people form about you shift from visual to vocal the moment you speak. "A 10/10 technician with 3/10 communication skills will be perceived as 3/10."

His four stages of communication mastery: (1) Unconscious incompetence — you don't know what you don't know. (2) Conscious incompetence — you become aware of your gaps. (3) Conscious competence — you're improving but have to think about every modulation. (4) Unconscious competence — it becomes second nature.

His record-and-review process: Record a 5-minute impromptu speech, then do three review passes. Auditory review (sound only — note rate, volume, pausing). Visual review (muted — observe gestures, posture, fidgeting). Transcription review (read it — find filler words, rambling, trailing off). He recommends a 12-week plan: one vocal foundation per week.

Key quotes: "It's not their responsibility to see the brilliance that exists within you. It's your responsibility to learn how to shine your light brightly." And: "You're only as good as you can communicate. To me, this is where the potential lies."`,
        keyTakeaway: "A 10/10 technician with 3/10 communication = perceived as 3/10. Record yourself, review 3 ways, improve weekly.",
        source: "Vinh Giang",
      },
      {
        id: "stage-fright",
        title: "Conquering Stage Fright",
        subtitle: "Science-backed reframing that actually works",
        content: `Harvard professor Alison Wood Brooks overturned conventional wisdom about performance anxiety.

Key finding: 84.9% of people advise anxious speakers to "calm down," but this is wrong. Anxiety and excitement are both high-arousal states with identical physiology. Shifting from high arousal to low arousal is physiologically difficult. But shifting from anxiety to excitement only requires a cognitive reframe — same arousal, different label.

In her studies, singers who said "I am excited" out loud scored 81% versus 69% for "I am anxious" and 53% for "I am calm."

The application is disarmingly simple: before performing, say out loud "I am excited."

Complement with box breathing (inhale 4 counts, hold 4, exhale 4, hold 4), arriving early to familiarize yourself with the space, and holding an expansive posture backstage for two minutes.

Remember Giang's advice: "Focus on serving the audience rather than performing for them."`,
        keyTakeaway: "Don't calm down — get excited. Say 'I am excited' out loud. Same physiology, different label.",
        source: "Alison Wood Brooks, Harvard",
      },
      {
        id: "openings-closings",
        title: "Openings & Closings That Stick",
        subtitle: "The peak-end rule means these moments matter most",
        content: `The peak-end rule (Kahneman) reveals that people judge experiences based on the most intense moment and the ending. Your opening and closing carry disproportionate weight.

Five strongest openings: A brief personal story (under 90 seconds), a startling statistic interpreted for significance, a provocative question, a bold contrarian statement, or strategic silence (3–5 seconds before your first word).

Five strongest closings: A callback to your opening with new meaning, a specific call to action ("Open your calendar and block 30 minutes"), a vision of the future, a challenging question, or a powerful story.

Critical rule: If you take Q&A, do it before your prepared closing — never let Q&A be your final moment.

What never to do: Trail off ("So, yeah... that's about it"), apologize ("Sorry I'm nervous"), or open with "Hi, my name is..." — this wastes the most valuable real estate of any presentation.`,
        keyTakeaway: "People remember your opening and closing most. Never open with 'Hi, my name is...' Never close with Q&A.",
        source: "Daniel Kahneman, peak-end rule",
      },
    ],
  },
  {
    id: "professional",
    title: "Professional Communication",
    emoji: "💼",
    description: "Negotiate, persuade, give feedback, and lead with executive presence.",
    topics: [
      {
        id: "negotiation",
        title: "Negotiation as Emotional Discipline",
        subtitle: "Chris Voss's FBI-tested system",
        content: `Former FBI lead international kidnapping negotiator Chris Voss treats negotiation as fundamentally emotional. His system rests on tactical empathy — understanding the other person's feelings to increase influence. Not agreement — strategic understanding.

Mirroring — Repeat last 1–3 words with curious inflection, wait 4 seconds of silence. When they say "We don't have the budget," respond: "...the budget?" Then silence. They'll elaborate.

Labeling — "It seems like you're concerned about the deadline." Use "It seems like" or "It sounds like," never "I think you feel."

Calibrated questions — "How" and "What" questions put problem-solving on them: "How am I supposed to do that?" shifts from confrontation to collaboration.

Accusation audit — Before a difficult ask, voice every negative they might think: "You're probably thinking this proposal is way over budget..." Voicing negatives drains their power.

Late-night FM DJ voice — Calm, slow, downward-inflecting tone that signals authority without aggression.

Critical distinction: "That's right" = genuine understanding. "You're right" = dismissal.`,
        keyTakeaway: "'That's right' means you've understood them. 'You're right' means they're dismissing you.",
        source: "Chris Voss, Never Split the Difference",
      },
      {
        id: "state-method",
        title: "The STATE Method",
        subtitle: "For conversations where stakes run high",
        content: `From Crucial Conversations — for situations with high stakes, strong emotions, and differing opinions.

The central concept is the Pool of Shared Meaning — getting all relevant information into the open.

Share your facts — Start with objective observations: "I noticed you've been late by 20 minutes every day this week."

Tell your story — Share interpretation tentatively: "I'm beginning to wonder if the timeline isn't a priority."

Ask for others' paths — Genuinely invite their perspective: "How do you see things?"

Talk tentatively — "I'm wondering if..." not "It's obvious that..."

Encourage testing — "I'd love to hear your perspective, even if it differs from mine."

Two prerequisites: Start with Heart (what do I really want for myself, the other person, and this relationship?) and Master My Stories (recognize when you're casting yourself as Victim, them as Villain, and yourself as Helpless).`,
        keyTakeaway: "Start with observable facts, not your story. Ask 'What do I really want?' before diving in.",
        relatedFramework: "state",
        source: "Patterson et al., Crucial Conversations",
      },
      {
        id: "cialdini-principles",
        title: "Cialdini's Seven Principles of Influence",
        subtitle: "Why people say yes",
        content: `Robert Cialdini's research reveals seven psychological mechanisms that drive compliance:

Reciprocity — People feel obliged to return favors. Give first, give unexpectedly.

Commitment & Consistency — Once someone commits (even verbally), they want to follow through. Get small "yeses" before big asks.

Social Proof — When uncertain, we follow the crowd: "80% of the team has already adopted this."

Authority — We trust credible experts. Have others introduce your credentials rather than self-promoting.

Liking — We say yes to people we like, driven by similarity, compliments, and cooperation.

Scarcity — Less = more desirable, especially things that become scarce.

Unity (added 2016) — Shared identity ("one of us") drives compliance more powerfully than mere liking.

Supporting techniques: Foot-in-the-door (small agreement makes people 76% more likely to agree to a larger request). Door-in-the-face (outrageous request makes moderate request seem reasonable). Using the word "because" with any reason increased compliance from 60% to 93%.`,
        keyTakeaway: "Get small yeses first. Give before you ask. The word 'because' increases compliance dramatically.",
        source: "Robert Cialdini, Influence",
      },
      {
        id: "feedback",
        title: "Feedback That Changes Behavior",
        subtitle: "SBI + Radical Candor",
        content: `The SBI model anchors feedback to specifics: Situation ("During yesterday's client call"), Behavior ("you interrupted the client several times"), Impact ("which visibly frustrated them").

Kim Scott's Radical Candor plots feedback on two axes: Care Personally × Challenge Directly.

Radical Candor (high care + high challenge) = kind AND clear.
Ruinous Empathy (high care + low challenge) = too nice to tell hard truths. THE MOST COMMON FAILURE.
Obnoxious Aggression = honest but cruel.
Manipulative Insincerity = neither caring nor honest.

Order of operations: Solicit feedback first (model vulnerability), give specific praise, then give kind and immediate criticism.

Marshall Goldsmith's feed-forward: Focus entirely on the future. "What's one suggestion for what I could do better going forward?"`,
        keyTakeaway: "Ruinous empathy (being too nice) is the most common feedback failure. Care personally AND challenge directly.",
        relatedFramework: "sbi",
        source: "Kim Scott, Center for Creative Leadership",
      },
      {
        id: "executive-presence",
        title: "Executive Presence",
        subtitle: "Strategic silence is the most underused leadership tool",
        content: `Executive presence rests on three pillars:

Downward inflection — End statements authoritatively, not as questions. Don't "uptalk."

Elimination of fillers — Replace "um" and "like" with deliberate pauses. A pause where a filler would be makes you sound 10x more confident.

Concise, direct language — Replace "I think maybe we could possibly consider..." with "I recommend we..."

Strategic silence is the superpower:
• 2-second pause before answering a challenging question = thoughtfulness
• Pause after a key point = 30% better retention
• Silence after asking a question = space that others will fill
• Pausing instead of reacting to provocation = composure that commands respect`,
        keyTakeaway: "Replace fillers with pauses. End statements with downward inflection. Silence is your superpower.",
      },
    ],
  },
  {
    id: "deep-connection",
    title: "Deep Connection",
    emoji: "❤️",
    description: "Build genuine rapport, practice vulnerability, and master the art of making people feel truly seen.",
    topics: [
      {
        id: "rapport-building",
        title: "Building Rapport",
        subtitle: "Warmth, similarity, and small favors",
        content: `The Stereotype Content Model reveals that warmth and competence account for over 80% of variance in social perceptions — and warmth is always assessed first. In any first interaction, prioritize warmth signals before demonstrating competence.

The Benjamin Franklin Effect: Asking someone for a small favor makes them like you MORE, not less. Cognitive dissonance — when someone does you a favor, their brain decides they must like you. Franklin borrowed a rare book from a rival legislator, and "our friendship continued to his death."

Practical application: Ask for advice, book recommendations, or expertise. This works better than doing favors for people.

Mirroring and matching — Subtly adopting someone's body language, speech patterns, and energy level builds unconscious rapport. Duke research found extraverts were more likable because they were better at mimicking others' body language.`,
        keyTakeaway: "Ask for a small favor — it makes people like you more. Always lead with warmth over competence.",
        source: "Benjamin Franklin, Fiske et al.",
      },
      {
        id: "vulnerability",
        title: "Vulnerability is Connection's Birthplace",
        subtitle: "Brené Brown's two decades of research",
        content: `"Vulnerability is the birthplace of innovation, creativity, and change." Defined as uncertainty, risk, and emotional exposure — vulnerability is not weakness. It's the prerequisite for genuine connection.

The vulnerability loop drives relationship deepening: one person shares something personal, the other reciprocates, the cycle escalates gradually, building trust.

Arthur Aron's 36 Questions That Lead to Love: pairs of strangers doing escalating self-disclosure for 45 minutes reported significantly greater closeness than control groups. One couple married six months later.

But Brown draws a sharp line: "Oversharing is not vulnerability. It often results in disconnection, distrust, and disengagement."

Appropriate vulnerability means sharing with people who have earned the right to hear your story. Self-check: "Why am I sharing this? What outcome am I hoping for? Does this serve the relationship?"`,
        keyTakeaway: "Vulnerability deepens connection — but oversharing is not vulnerability. Share with those who've earned it.",
        source: "Brené Brown",
      },
      {
        id: "follow-up-questions",
        title: "Follow-Up Questions",
        subtitle: "The single strongest predictor of likability",
        content: `Harvard researchers found that people who ask more questions — particularly follow-up questions — are significantly better liked. In speed dating data, those who asked more follow-ups were more likely to get second dates.

The mechanism is interpersonal responsiveness — question-asking signals listening, understanding, validation, and care.

Critical: The likability boost comes specifically from follow-up questions, not introductory or topic-switching questions.

Common blind spot: "Despite the persistent effects of asking questions, people do not anticipate that question-asking increases interpersonal liking." Most people mistakenly focus on self-promotion.

Brooks's simple advice: "Think to yourself, 'I need to ask at least five questions in this conversation.' It's easy to do and requires almost no preparation."

Use "What" and "How" rather than "Why" — the latter triggers defensiveness by implying judgment.`,
        keyTakeaway: "Set a goal: ask at least five follow-up questions per conversation. People drastically underestimate the power of this.",
        source: "Karen Huang, Alison Wood Brooks, Harvard",
      },
      {
        id: "nonverbal-communication",
        title: "Reading Nonverbal Communication",
        subtitle: "The truth about the '93% is nonverbal' myth",
        content: `Mehrabian's 7-38-55 rule is the most misquoted finding in communication. The claim "93% of communication is nonverbal" is FALSE. What he actually found: when verbal and nonverbal signals about feelings are incongruent, people trust tone (38%) and face (55%) over words (7%). Only applies to emotional communication with conflicting signals.

Proper application: When someone says "I'm fine" but their tone and body suggest otherwise, trust the nonverbal.

Paul Ekman's seven universal microexpressions: happiness, sadness, anger, fear, disgust, surprise, contempt — involuntary expressions lasting 1/25 to 1/5 of a second.

Read body language in clusters, never from a single gesture. Crossed arms alone means nothing. Crossed arms + averted gaze + leaning away = discomfort.

Always establish a baseline first (someone's normal patterns), then watch for deviations.

Edward Hall's proxemics — four distance zones: intimate (0–18"), personal (18"–4'), social (4'–12'), public (12'+).`,
        keyTakeaway: "The '93% nonverbal' stat is wrong. Read body language in clusters, not single gestures. Establish baselines.",
        source: "Albert Mehrabian, Paul Ekman",
      },
    ],
  },
  {
    id: "science",
    title: "The Science of Communication",
    emoji: "🧠",
    description: "Why these techniques work — charisma research, neural coupling, and the psychology of first impressions.",
    topics: [
      {
        id: "charisma",
        title: "Charisma is a Learnable Skill",
        subtitle: "Presence + Power + Warmth",
        content: `Olivia Fox Cabane decomposes charisma into presence + power + warmth — all learnable.

Presence = moment-to-moment awareness, being fully with the person.
Power = the perception you can affect the world.
Warmth = goodwill toward others.

Power without warmth = cold/arrogant. Warmth without power = eager to please. You need both.

Professor Antonakis proved it's trainable: MBA students trained for just 5 hours in 12 Charismatic Leadership Tactics were rated up to 60% higher on charisma six weeks later.

75% of the tactics are verbal — content matters more than most people assume.

Four charisma styles: Focus (makes people feel heard), Visionary (inspires belief), Kindness (makes people feel accepted), Authority (power signals).

Quick charisma boost: Lower voice intonation at end of sentences, reduce how often you nod, pause 2 full seconds before speaking.

Key insight: "Get the internal state right, and the right behaviors pour forth automatically."`,
        keyTakeaway: "Charisma = presence + power + warmth. 75% of charismatic tactics are verbal. It's trainable in 5 hours.",
        source: "Olivia Fox Cabane, John Antonakis",
      },
      {
        id: "neural-coupling",
        title: "Stories Physically Synchronize Brains",
        subtitle: "fMRI proof that stories create shared experience",
        content: `Uri Hasson at Princeton used fMRI to record brain activity during storytelling. His finding: during successful communication, the speaker's brain activity is mirrored in the listener's brain, with some regions showing predictive responses.

"I'm reactivating neural patterns using words. Those same patterns emerge in your brain, as if you had been with me."

Paul Zak's neuroeconomics research: Narratives with a dramatic arc trigger cortisol (commands attention) and oxytocin (generates empathy). Participants who watched character-driven narratives showed increased oxytocin, greater empathy, and voluntarily gave money to strangers afterward.

"Flat" narratives with no dramatic arc produced no oxytocin, no cortisol, and no empathy.

A 2021 PNAS study found storytelling to hospitalized children actually increased oxytocin and decreased cortisol and pain scores.

Green and Brock's Transportation Theory: "transported" individuals adopt story-consistent beliefs, generate fewer counterarguments, and show emotional responses that persist and even strengthen over time.`,
        keyTakeaway: "Stories literally synchronize brains and release bonding chemicals. Flat facts produce nothing.",
        source: "Uri Hasson (Princeton), Paul Zak",
      },
      {
        id: "first-impressions",
        title: "First Impressions Form in Seconds",
        subtitle: "Thin-slicing, halo effects, and the peak-end rule",
        content: `Nalini Ambady's thin-slicing research: Students viewing silent 30-second clips of teachers rated them nearly identically to students with a full semester of exposure. Even 2-second clips showed no significant accuracy decrease.

The halo effect (Thorndike, 1920): One positive attribute creates assumption of other positive attributes. First impressions create a "halo" coloring all subsequent perceptions.

The pratfall effect (Aronson): For people already perceived as competent, a small blunder (spilling coffee) actually increases likability by making them more human. The same blunder decreases attractiveness for those who haven't established competence first.

Kahneman's peak-end rule: People judge interactions based on the most intense emotional moment and the final moment. Ending every conversation on a high note isn't just nice — it's how memory literally works.`,
        keyTakeaway: "People judge you in 2 seconds. Once competence is established, small blunders make you more likable.",
        source: "Nalini Ambady, Daniel Kahneman, Elliot Aronson",
      },
    ],
  },
  {
    id: "conflict-comfort",
    title: "Conflict & Comfort",
    emoji: "⚖️",
    description: "Navigate tough conversations, resolve conflicts, and be present when someone needs you most.",
    topics: [
      {
        id: "nvc-deep-dive",
        title: "Nonviolent Communication",
        subtitle: "Marshall Rosenberg's four-step framework for conflict",
        content: `Used in workplaces, therapy, and international conflict zones. Four components:

Observation (without evaluation): "I noticed you interrupted me three times" — not "You always interrupt me." Think like a video camera.

Feeling (emotions, not disguised judgments): "I feel frustrated" is a feeling. "I feel manipulated" is a hidden accusation.

Need (universal human needs): Connect feelings to needs. "I feel frustrated because I need to be heard." Needs are universal — connection, autonomy, meaning, safety.

Request (specific, positive, doable): "Would you be willing to tell me what you heard me say?" Requests, not demands — "no" must be acceptable.

Rosenberg's metaphor: Giraffe language (the animal with the largest heart — speaks from empathy) vs. Jackal language (close to the ground, quick to judge).

"The most transformative NVC skill: separating observation from evaluation. I call it the highest form of human intelligence."`,
        keyTakeaway: "Separate observation from evaluation. Express feelings, not accusations. Make requests, not demands.",
        relatedFramework: "nvc",
        source: "Marshall Rosenberg",
      },
      {
        id: "conflict-resolution-approach",
        title: "Conflict Resolution Blueprint",
        subtitle: "Preparation, initiation, and de-escalation",
        content: `Preparation: If emotionally flooded, wait. Identify your actual need (respect, connection, autonomy) versus your strategy (the specific demand). Per Rosenberg: needs are never in conflict — only strategies are.

Initiate with intention: "I'd like to talk about something on my mind. My goal isn't to blame — I want us to understand each other and find something that works for both of us."

CLARA method for de-escalation: Center yourself, Listen for feelings and needs, Affirm what matters to them, Respond with open questions, Act on agreed-upon next steps.

Key language shifts:
• Replace "but" with "and" — "I hear your frustration, AND I'd like to share my experience too."
• Replace "Why did you..." with "What led to..." (less accusatory)
• Replace "You always..." with "I noticed that in the last three meetings..."

Remember: Understanding does not equal agreement. You can understand someone's perspective without conceding your own.`,
        keyTakeaway: "Needs are never in conflict — only strategies are. Replace 'but' with 'and.' Understanding ≠ agreement.",
        relatedFramework: "clara",
        source: "Rosenberg, Patterson et al.",
      },
      {
        id: "comforting-others",
        title: "Comforting Someone in Distress",
        subtitle: "Your role is to be present, not to fix",
        content: `The single most important principle: Your role is to be present, not to fix.

Ask the golden question: "Do you want advice, or do you just need to vent?"

Then listen fully — phone away, eye contact, reflecting back. Validate emotions: "That sounds really hard" or "Your feelings make complete sense."

Hold space by being comfortable with silence — pauses are when their most important processing happens.

What to say: "I'm so sorry you're going through this." "I don't have the right words, but I want you to know I care." "You don't have to be strong right now."

What NEVER to say:
• "Everything happens for a reason" → instead: "This doesn't make sense and I'm sorry"
• "Just stay positive" → instead: "It's OK to not be OK right now"
• "At least you still have..." → instead: "I can see how much this hurts"
• "I know exactly how you feel" → instead: "I can't fully understand, but I'm here"

Follow up in 1–2 days. Don't disappear after one conversation. Grief is ongoing.`,
        keyTakeaway: "Ask 'Do you want advice or do you need to vent?' Then just be present. Never say 'everything happens for a reason.'",
        source: "Brené Brown",
      },
    ],
  },
  {
    id: "universal-principles",
    title: "The 10 Universal Principles",
    emoji: "🌟",
    description: "The principles that unify every framework, every researcher, and every master communicator.",
    topics: [
      {
        id: "ten-principles",
        title: "Ten Principles That Unify Everything",
        subtitle: "Across every book, researcher, and framework",
        content: `1. Empathy is the master skill. Carnegie calls it genuine interest. Voss calls it tactical empathy. Rosenberg calls it empathic listening. The best communicators in every domain lead with understanding.

2. Listening always beats talking. Harvard research, FBI practice, and therapeutic evidence all converge on this.

3. Internal state drives external behavior. Get the inside right and the outside follows automatically.

4. Safety enables dialogue. People only open up when they feel safe — mutual purpose, no judgment.

5. Stories are the universal currency. Narratives are more persuasive, memorable, and connecting than any other form.

6. Specificity beats generality. Concrete details build credibility and memorability.

7. The body speaks before the mouth. Nonverbal signals shape perception before a single word is spoken.

8. Go first and go positive. The person who initiates warmth sets the trajectory for the entire interaction.

9. Names and personalization signal that someone matters. A person's name is "the sweetest sound in any language."

10. Practice is non-negotiable. No amount of knowledge substitutes for repetition. Every conversation is a rep.

The gap between knowing these principles and embodying them is closed only through practice. Start tomorrow with one technique.`,
        keyTakeaway: "Empathy first, listen more than you talk, lead with warmth, tell stories, be specific, and practice relentlessly.",
      },
    ],
  },
];
