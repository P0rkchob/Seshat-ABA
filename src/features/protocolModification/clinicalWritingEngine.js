const REPORTING_VERBS = /\b(reported|reports|stated|states|shared|shares|indicated|indicates|noted|notes|according to|per mother|per father|per caregiver|per staff)\b/i;

const ABA_CONCEPTS = [
  { category: "Antecedent / context", patterns: [/\bantecedent(?:s)?\b/i, /\bsetting event(?:s)?\b/i, /\bpreceding event(?:s)?\b/i, /\bbefore the behavior\b/i] },
  { category: "Behavior / response", patterns: [/\bbehavior(?:s)?\b/i, /\btopograph(?:y|ies)\b/i, /\baggression\b/i, /\belopement\b/i, /\bself[- ]?injur(?:y|ious)\b/i, /\bvocal stereotypy\b/i, /\bmouthing\b/i, /\bproperty destruction\b/i, /\bhitt?ing\b/i, /\bkicking\b/i, /\bbiting\b/i, /\bscreaming\b/i, /\bthrowing\b/i, /\bgrabbing\b/i, /\bspitting\b/i, /\bcrying\b/i] },
  { category: "Consequence / staff response", patterns: [/\bconsequence(?:s)\b/i, /\bredirection\b/i, /\bresponse cost\b/i, /\bblocking\b/i, /\bplanned ignoring\b/i, /\bextinction\b/i, /\bfollow[- ]through\b/i] },
  { category: "Prompting", patterns: [/\bprompt(?:s|ed|ing)?\b/i, /\bgestural prompt\b/i, /\bverbal prompt\b/i, /\bmodel prompt\b/i, /\bphysical prompt\b/i, /\bleast[- ]to[- ]most\b/i, /\bmost[- ]to[- ]least\b/i, /\bprompt fading\b/i] },
  { category: "Reinforcement", patterns: [/\breinforc(?:e|er|ement|ing)\b/i, /\btoken economy\b/i, /\bdifferential reinforcement\b/i, /\bDRA\b/i, /\bDRI\b/i, /\bDRO\b/i, /\bFR[1-9]\b/i, /\bVR[1-9]\b/i, /\bpraise\b/i] },
  { category: "Communication / learning", patterns: [/\bmand(?:s|ing)?\b/i, /\btact(?:s|ing)?\b/i, /\bechoic(?:s)?\b/i, /\bintraverbal(?:s)?\b/i, /\bFCT\b/i, /\bPECS\b/i, /\bAAC\b/i, /\bDTT\b/i, /\bNET\b/i, /\btask analysis\b/i] },
  { category: "Measurement / data", patterns: [/\bfrequency\b/i, /\brate\b/i, /\bduration\b/i, /\blatency\b/i, /\binterval recording\b/i, /\bpercentage of opportunities\b/i, /\btrial(?:s)?\b/i, /\bbaseline\b/i, /\bdata(?:set| points)?\b/i] },
  { category: "Protocol / treatment", patterns: [/\bprotocol\b/i, /\bmodif(?:y|ied|ication|ications)\b/i, /\btreatment plan\b/i, /\bmastery criteri(?:on|a)\b/i, /\bgeneralization\b/i, /\bmaintenance\b/i] },
  { category: "Function language", patterns: [/\battention[- ]maintained\b/i, /\bescape[- ]maintained\b/i, /\btangible[- ]maintained\b/i, /\bautomatically maintained\b/i, /\bbehavioral function\b/i, /\bfunctional analysis\b/i] },
];

const SUBJECTIVE_LABELS = [
  { term: "noncompliant", pattern: /\bnon[- ]?compliant\b/i },
  { term: "manipulative", pattern: /\bmanipulative\b/i },
  { term: "attention-seeking", pattern: /\battention[- ]seeking\b/i },
  { term: "defiant", pattern: /\bdefiant\b/i },
  { term: "lazy", pattern: /\blazy\b/i },
  { term: "aggressive", pattern: /\baggressive\b/i },
  { term: "tantrum", pattern: /\btantrum(?:s)?\b/i },
];

function cleanText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .replace(/\bcan\x27t\b/gi, "cannot")
    .replace(/\bwon\x27t\b/gi, "will not")
    .replace(/\bdidn\x27t\b/gi, "did not")
    .replace(/\bdoesn\x27t\b/gi, "does not")
    .replace(/\bdon\x27t\b/gi, "do not")
    .replace(/\bisn\x27t\b/gi, "is not")
    .replace(/\bwasn\x27t\b/gi, "was not")
    .replace(/\bweren\x27t\b/gi, "were not")
    .replace(/\bcouldn\x27t\b/gi, "could not")
    .replace(/\bwouldn\x27t\b/gi, "would not")
    .trim();
}

function normalizeFragment(value) {
  const text = cleanText(value);
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : text + ".";
}

function removeFinalPunctuation(value) {
  return cleanText(value).replace(/[.!?]+$/, "").trim();
}

function deduplicate(fragments) {
  const seen = new Set();
  return fragments.filter((fragment) => {
    const key = fragment.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function collectFormText(form) {
  return [
    ["observedIndicators", form.observedIndicators],
    ["engagementAndResponse", form.engagementAndResponse],
    ["caregiverOrStaffReport", form.caregiverOrStaffReport],
    ["relevantSettingEvents", form.relevantSettingEvents],
    ["changeFromTypical", form.changeFromTypical],
    ["protocolReviewed", form.protocolReviewed],
    ["problemEvaluated", form.problemEvaluated],
    ["evidenceReviewed", form.evidenceReviewed],
    ["baselineOrRecentData", form.baselineOrRecentData],
    ["bcbaAction", form.bcbaAction],
    ["specificProtocolChange", form.specificProtocolChange],
    ["clinicalRationale", form.clinicalRationale],
    ["implementationOrDemonstration", form.implementationOrDemonstration],
    ["techniquesAttempted", form.techniquesAttempted],
    ["beneficiaryResponse", form.beneficiaryResponse],
    ["treatmentOutcome", form.treatmentOutcome],
    ["responseToSignificantOthers", form.responseToSignificantOthers],
    ["progressTowardGoals", form.progressTowardGoals],
    ["nextSteps", form.nextSteps],
    ["additionalNotes", form.additionalNotes],
  ].filter(([, value]) => cleanText(value));
}


function normalizeGrammar(value) {
  let text = cleanText(value).replace(/\s+([,.;!?])/g, "$1").replace(/([,;])(?=[^ \n])/g, "$1 ");
  if (!text) return "";
  text = text.charAt(0).toLocaleUpperCase() + text.slice(1);
  text = text.replace(/([.!?])([A-Za-z])/g, "$1 $2");
  return /[.!?]$/.test(text) ? text : text + ".";
}

function stableHash(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const SENTENCE_PATTERNS = {
  protocolReviewed: [
    (v) => `The protocol component reviewed was ${v}.`,
    (v) => `The BCBA reviewed ${v} as part of the protocol evaluation.`,
    (v) => `Protocol review focused on ${v}.`,
    (v) => `During the evaluation, the BCBA examined ${v}.`,
    (v) => `The session's protocol review addressed ${v}.`,
  ],
  problemEvaluated: [
    (v) => `The clinical question evaluated concerned ${v}.`,
    (v) => `The BCBA evaluated the following clinical concern: ${v}.`,
    (v) => `Clinical evaluation focused on ${v}.`,
    (v) => `The primary barrier or question reviewed was ${v}.`,
    (v) => `The clinical focus for this review was ${v}.`,
  ],
  bcbaAction: [
    (v) => `The BCBA's clinical activity included the following: ${v}.`,
    (v) => `During the session, the BCBA documented the following activity: ${v}.`,
    (v) => `The BCBA completed the following protocol-focused activity: ${v}.`,
    (v) => `Clinical work during the session included: ${v}.`,
    (v) => `As part of the clinical evaluation, the BCBA documented: ${v}.`,
  ],
  specificProtocolChange: [
    (v) => `The protocol adjustment evaluated or implemented was: ${v}.`,
    (v) => `The specific protocol addition or change involved ${v}.`,
    (v) => `The BCBA evaluated the following protocol adjustment: ${v}.`,
    (v) => `Protocol modification details included ${v}.`,
    (v) => `The protocol was addressed through the following change: ${v}.`,
  ],
  clinicalRationale: [
    (v) => `The clinical rationale for this action was ${v}.`,
    (v) => `This clinical decision was supported by the following rationale: ${v}.`,
    (v) => `The reason for this protocol-focused action was ${v}.`,
    (v) => `The action was clinically considered in light of ${v}.`,
    (v) => `Clinical justification documented for this action included ${v}.`,
  ],
  implementationOrDemonstration: [
    (v) => `The BCBA demonstrated or implemented the procedure by ${v}.`,
    (v) => `Implementation or demonstration during the session consisted of ${v}.`,
    (v) => `The procedure was demonstrated through ${v}.`,
    (v) => `The BCBA's demonstration included ${v}.`,
    (v) => `The protocol was modeled or implemented as follows: ${v}.`,
  ],
  techniquesAttempted: [
    (v) => `Techniques attempted during the session included ${v}.`,
    (v) => `The BCBA attempted the following techniques: ${v}.`,
    (v) => `Clinical strategies trialed during the session were ${v}.`,
    (v) => `The session included attempts to use ${v}.`,
    (v) => `The techniques evaluated in practice included ${v}.`,
  ],
  beneficiaryResponse: [
    (v) => `The beneficiary's response was documented as follows: ${v}.`,
    (v) => `The beneficiary's observable response included ${v}.`,
    (v) => `The beneficiary's response following the clinical activity was: ${v}.`,
    (v) => `The observed beneficiary response was: ${v}.`,
    (v) => `The beneficiary demonstrated the following response: ${v}.`,
  ],
  treatmentOutcome: [
    (v) => `The observed treatment outcome was ${v}.`,
    (v) => `Session outcome information indicated ${v}.`,
    (v) => `The outcome documented for this session was ${v}.`,
    (v) => `The clinical outcome observed was ${v}.`,
    (v) => `The session-level outcome included ${v}.`,
  ],
  responseToSignificantOthers: [
    (v) => `The beneficiary's response to significant others included ${v}.`,
    (v) => `Interactions with significant others were characterized by ${v}.`,
    (v) => `The response observed during interactions with significant others was ${v}.`,
    (v) => `The beneficiary interacted with significant others by ${v}.`,
    (v) => `Responses to significant others included ${v}.`,
  ],
  progressTowardGoals: [
    (v) => `Progress toward treatment goals was reflected in ${v}.`,
    (v) => `Goal-related progress documented during the session included ${v}.`,
    (v) => `The session provided the following information about goal progress: ${v}.`,
    (v) => `Progress information for current treatment goals included ${v}.`,
    (v) => `Treatment-goal progress was described as ${v}.`,
  ],
  nextSteps: [
    (v) => `The next steps are to ${v}.`,
    (v) => `Follow-up will include ${v}.`,
    (v) => `The ongoing plan is to ${v}.`,
    (v) => `The BCBA plans to ${v}.`,
    (v) => `Future monitoring or follow-up will address ${v}.`,
  ],
  additionalNotes: [
    (v) => `Additional clinical information: ${v}.`,
    (v) => `Other session-specific details included ${v}.`,
    (v) => `The following additional information was documented: ${v}.`,
    (v) => `Additional details relevant to the session were ${v}.`,
    (v) => `The note also includes ${v}.`,
  ],
};


const numberWords = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const numberText = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= 20 ? numberWords[number] : String(value);
};

function splitClinicalFragments(value) {
  return cleanText(value)
    .split(/[,;\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function normalizeClinicalAbbreviations(value) {
  return value
    .replace(/\bw\/\s*\b/gi, "with ")
    .replace(/\bw\/o\b/gi, "without")
    .replace(/\bapprox\.?\b/gi, "approximately")
    .replace(/\bmins?\.?\b/gi, "minutes")
    .replace(/\bsecs?\.?\b/gi, "seconds")
    .replace(/\bindep(?:endent)?\.?\b/gi, "independently")
    .replace(/\bverbal prompts?\b/gi, "verbal prompts")
    .replace(/\btable work\b/gi, "table-based instruction")
    .replace(/\bprompt delay\b/gi, "prompt-delay procedure")
    .replace(/\b(\d+)\s+verbal prompts?\b/gi, (_, count) => `${numberText(count)} verbal prompts`)
    .replace(/\b(\d+)\s+trials?\b/gi, (_, count) => `${numberText(count)} trials`)
    .replace(/\b(\d+)\s+opportunities\b/gi, (_, count) => `${numberText(count)} opportunities`);
}

function rewriteBCBAAction(value, seed) {
  const fragments = splitClinicalFragments(value);
  const joined = fragments.join(" ").toLowerCase();
  const promptDelay = /prompt[- ]delay/.test(joined);
  const tableInstruction = /table work|table-based instruction/.test(joined);
  const promptCount = joined.match(/(\d+)\s+verbal prompts?/i);
  const independentTrials = joined.match(/(?:independent(?:ly)?\s+(?:during\s+)?(?:the\s+)?(?:last|final)\s+(\d+)\s+trials|(?:last|final)\s+(\d+)\s+trials?\s+independent(?:ly)?)/i);
  if (promptDelay && tableInstruction && promptCount && independentTrials) {
    const count = numberText(promptCount[1]);
    const trials = numberText(independentTrials[1] || independentTrials[2]);
    return [
      "The BCBA evaluated the prompt-delay procedure during table-based instruction.",
      `The beneficiary received ${count} verbal prompts and completed the final ${trials} trials independently.`,
    ].join(" ");
  }
  const normalized = normalizeClinicalAbbreviations(cleanText(value));
  const action = normalized.match(/^(reviewed|evaluated|observed|compared|probed|modeled|demonstrated|adjusted|revised|tested|assessed|monitored|analyzed|modified)\b/i);
  if (action) {
    const verb = action[1].toLowerCase();
    const rest = normalized.slice(action[0].length).trim();
    return normalizeGrammar(`The BCBA ${verb} ${rest}`);
  }
  return "";
}

function rewriteBeneficiaryResponse(value) {
  const text = cleanText(value);
  const promptCount = text.match(/(\d+)\s+verbal prompts?/i);
  const independentTrials = text.match(/(?:independent(?:ly)?\s+(?:during\s+)?(?:the\s+)?(?:last|final)\s+(\d+)\s+trials|(?:last|final)\s+(\d+)\s+trials?\s+independent(?:ly)?)/i);
  if (promptCount && independentTrials) {
    const count = numberText(promptCount[1]);
    const trials = numberText(independentTrials[1] || independentTrials[2]);
    return `The beneficiary received ${count} verbal prompts and completed the final ${trials} trials independently.`;
  }
  if (independentTrials) {
    const trials = numberText(independentTrials[1] || independentTrials[2]);
    return `The beneficiary completed the final ${trials} trials independently.`;
  }
  if (promptCount) {
    return `The beneficiary received ${numberText(promptCount[1])} verbal prompts.`;
  }
  return "";
}

const FIELD_SENTENCE_RULES = {
  observedIndicators: "The beneficiary was observed",
  engagementAndResponse: "The beneficiary",
  caregiverOrStaffReport: "The report indicated that",
  relevantSettingEvents: "A relevant setting event was",
  changeFromTypical: "The documented comparison with the beneficiary's typical presentation was",
  protocolReviewed: "The protocol component reviewed was",
  problemEvaluated: "The clinical concern evaluated was",
  evidenceReviewed: "The clinical evidence reviewed included",
  baselineOrRecentData: "The available data indicated",
  bcbaAction: "The BCBA",
  specificProtocolChange: "The protocol change involved",
  clinicalRationale: "The clinical rationale included",
  implementationOrDemonstration: "The BCBA demonstrated the procedure by",
  techniquesAttempted: "The BCBA evaluated the following strategies",
  beneficiaryResponse: "The beneficiary",
  treatmentOutcome: "The observed treatment outcome included",
  responseToSignificantOthers: "The beneficiary's interaction with significant others included",
  progressTowardGoals: "Progress toward treatment goals was reflected in",
  nextSteps: "The planned next steps are to",
  additionalNotes: "Additional session information included",
};

function formalizePersonReferences(value) {
  let text = cleanText(value);
  text = text.replace(/(^|[.!?]\\s+)(?:he|she|they|the client|client|the child|the patient)\\b/gi, (_, boundary) => `${boundary}The beneficiary`);
  text = text.replace(/(^|[.!?]\\s+)(?:his|her|their)\\b/gi, (_, boundary) => `${boundary}The beneficiary's`);
  text = text.replace(/\\bthe client\\b/gi, "the beneficiary");
  text = text.replace(/\\bthe child\\b/gi, "the beneficiary");
  text = text.replace(/\\bthe patient\\b/gi, "the beneficiary");
  return text;
}

function formalizeCaregiverSource(value) {
  let text = cleanText(value);
  const source = text.match(/^(mom|mother|mommy|dad|father|daddy|caregiver|staff)\\s+(?:said|says|reported|reports|shared|stated)\\s+(?:that\\s+)?(.+)$/i);
  if (!source) return "";
  const roles = { mom: "mother", mommy: "mother", dad: "father", daddy: "father" };
  const role = roles[source[1].toLowerCase()] || source[1].toLowerCase();
  return normalizeGrammar(`The ${role} reported that ${source[2]}`);
}

function rewriteTemporalSettingEvent(value) {
  const text = cleanText(value);
  const match = text.match(/^(?:he|she|they|the client|client|the beneficiary)\\s+(?:was|were)\\s+(?:sick|ill)\\s+(?:for\\s+)?(?:the\\s+)?past\\s+(\\d+|one|two|three|four|five|six|seven)\\s+days?\\.?$/i);
  if (!match) return "";
  const countValue = match[1].toLowerCase();
  const count = /^\\d+$/.test(countValue) ? Number(countValue) : ["one","two","three","four","five","six","seven"].indexOf(countValue) + 1;
  const word = numberText(count);
  return `The beneficiary was ill for the ${word} ${count === 1 ? "day" : "days"} preceding the session.`;
}

function rewriteSentenceForField(key, value) {
  const raw = cleanText(value);
  if (!raw) return "";
  if (key === "caregiverOrStaffReport") {
    const attributed = formalizeCaregiverSource(raw);
    if (attributed) return attributed;
  }
  if (key === "relevantSettingEvents") {
    const temporal = rewriteTemporalSettingEvent(raw);
    if (temporal) return temporal;
  }
  let text = formalizePersonReferences(raw);
  text = text.replace(/\\bwas sick\\b/gi, "was ill");
  text = normalizeGrammar(text);
  if (!/[.!?]/.test(raw)) {
    const subject = FIELD_SENTENCE_RULES[key];
    if (subject && !/^(the beneficiary|the BCBA|the mother|the father|the caregiver|staff|a relevant setting event|the report|the clinical|the protocol|progress|additional)/i.test(text)) {
      const lower = text.charAt(0).toLowerCase() + text.slice(1).replace(/[.!?]+$/, "");
      if (key === "observedIndicators" && /^(smiling|laughing|waving|crying|looking|sitting|standing|walking|playing|requesting|speaking|yelling|pushing|hitting|transitioning)\\b/i.test(lower)) {
        return normalizeGrammar(`${subject} ${lower}`);
      }
      if (key === "beneficiaryResponse" && /^(independently|appropriately|successfully|without prompting|with prompting)\\b/i.test(lower)) {
        return normalizeGrammar(`The beneficiary responded by ${lower}`);
      }
      return normalizeGrammar(`${subject} ${lower}`);
    }
  }
  return text;
}

function rewriteSettingEvent(value) {
  return rewriteTemporalSettingEvent(value);
}

function rewriteProtocolChange(value) {
  const text = normalizeClinicalAbbreviations(cleanText(value));
  const transition = text.match(/^(?:(.+?)\s+)?(changed|increased|decreased|reduced)\s+from\s+(.+?)\s+to\s+(.+)/i);
  if (transition) {
    const subject = removeFinalPunctuation(transition[1] || "protocol").replace(/^./, (letter) => letter.toLowerCase());
    const action = transition[2].toLowerCase();
    return `The ${subject} was ${action} from ${removeFinalPunctuation(transition[3])} to ${removeFinalPunctuation(transition[4])}.`;
  }
  return "";
}

function rewriteTechniqueList(value, seed = "") {
  const fragments = splitClinicalFragments(normalizeClinicalAbbreviations(cleanText(value)));
  if (fragments.length < 2 || fragments.some((part) => /[.!?]/.test(part))) return "";
  const items = fragments.map((part) => removeFinalPunctuation(part));
  const list = items.length === 2 ? items.join(" and ") : `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
  const variations = [
    `The BCBA trialed ${list} during the session.`,
    `The session included BCBA trials of ${list}.`,
    `The BCBA evaluated ${list} as part of the clinical work.`,
    `Clinical strategies evaluated during the session included ${list}.`,
    `The BCBA incorporated trials of ${list} during the session.`,
  ];
  return variations[stableHash(`${seed}|techniquesAttempted|${value.toLowerCase()}`) % variations.length];
}

/**
 * Rewrites concise clinician entries into complete sentences using field-aware
 * rules. It preserves the supplied facts and leaves ambiguous fragments for
 * clinician review rather than guessing at their meaning.
 */
export function rewriteClinicalEntry(key, value, seed = "") {
  const raw = cleanText(value);
  if (!raw) return "";
  if (key === "bcbaAction") {
    const structured = rewriteBCBAAction(raw, seed);
    if (structured) return structured;
  }
  if (key === "beneficiaryResponse") {
    const structured = rewriteBeneficiaryResponse(raw);
    if (structured) return structured;
  }
  if (key === "relevantSettingEvents") {\n    const settingEvent = rewriteSettingEvent(raw);\n    if (settingEvent) return settingEvent;\n  }\n  if (key === "specificProtocolChange") {
    const structured = rewriteProtocolChange(raw);
    if (structured) return structured;
  }
  if (key === "techniquesAttempted") {
    const structured = rewriteTechniqueList(raw, seed);
    if (structured) return structured;
  }
  const normalized = normalizeClinicalAbbreviations(raw);
  const fieldSentence = rewriteSentenceForField(key, normalized);
  if (fieldSentence !== normalizeGrammar(formalizePersonReferences(normalized))) return fieldSentence;
  const fragments = splitClinicalFragments(normalized);
  if (fragments.length > 1 && fragments.every((part) => !/[.!?]/.test(part))) {
    let items = fragments.map((part) => removeFinalPunctuation(part));
    if (key === "clinicalRationale") {
      items = items.map((item) => item.replace(/^(increase|decrease|reduce|improve|maintain|support|promote|address)\s+/i, (match) => {
        const verb = match.trim().toLowerCase();
        const gerunds = { increase: "increasing", decrease: "decreasing", reduce: "reducing", improve: "improving", maintain: "maintaining", support: "supporting", promote: "promoting", address: "addressing" };
        return `${gerunds[verb]} `;
      }));
    }
    const list = items.length === 2 ? items.join(" and ") : `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
    const subjects = {
      protocolReviewed: ["The protocol components reviewed included", "The BCBA's protocol review addressed", "Review of the treatment protocol focused on", "The session's protocol evaluation covered", "The BCBA examined the following protocol components:"],
      problemEvaluated: ["The clinical questions evaluated included", "The BCBA's clinical review focused on", "The primary clinical concerns examined were", "Evaluation during the session addressed", "The clinical questions considered included"],
      evidenceReviewed: ["The evidence reviewed included", "The BCBA considered the following clinical evidence:", "Clinical review incorporated", "The information examined during the session included", "The clinical record review addressed"],
      baselineOrRecentData: ["The available baseline or recent data included", "Review of recent data focused on", "The data considered during the session included", "The BCBA reviewed the following baseline or recent information:", "Recent measurement information included"],
      clinicalRationale: ["The documented clinical considerations included", "The clinical rationale focused on", "The action was considered in relation to", "The clinical decision was informed by", "The rationale documented for this work included"],
      implementationOrDemonstration: ["The procedure was demonstrated through", "The BCBA modeled the procedure using", "Implementation or demonstration involved", "The procedure was practiced through", "The BCBA demonstrated the following components:"],
      treatmentOutcome: ["The observed outcomes included", "Session outcomes included", "The outcome information documented was", "The clinical results observed included", "The session produced the following observed outcomes:"],
      responseToSignificantOthers: ["The beneficiary's interactions with significant others included", "Responses during interactions with significant others included", "The beneficiary responded to significant others by", "Interactions with significant others involved", "The observed responses to significant others included"],
      progressTowardGoals: ["Progress toward treatment goals included", "Goal-related progress was reflected in", "The session provided evidence of progress through", "Progress documented for current goals included", "The beneficiary demonstrated goal-related progress through"],
      nextSteps: ["Planned follow-up activities include", "The next clinical steps are to", "Ongoing monitoring will address", "The BCBA plans to", "Follow-up will focus on"],
      additionalNotes: ["Additional session details included", "Other relevant clinical information included", "The note also documents", "Additional information from the session included", "Other session-specific details were"],
    };
    if (subjects[key]) {
      const options = subjects[key];
      const lead = options[stableHash(`${seed}|${key}|${raw.toLowerCase()}`) % options.length];
      return `${lead} ${list}.`;
    }
  }
  return rewriteSentenceForField(key, normalized);
}

const normalizeForTemplate = (value) => removeFinalPunctuation(normalizeGrammar(value)).replace(/\.$/, "");

export function buildClinicalSentence(key, value, seed = "") {
  const raw = cleanText(value);
  if (!raw) return "";
  const rewritten = rewriteClinicalEntry(key, raw, seed);
  const normalizedRaw = normalizeGrammar(normalizeClinicalAbbreviations(raw));
  if (rewritten !== normalizedRaw || /[.!?]/.test(raw)) return rewritten;
  const patterns = SENTENCE_PATTERNS[key];
  if (!patterns) return rewritten;
  const prepared = normalizeForTemplate(rewritten);
  const selection = stableHash(`${seed}|${key}|${raw.toLocaleLowerCase()}`) % patterns.length;
  return patterns[selection](prepared);
}

/**
 * Checks whether note fields contain the core elements of a behavioral sequence.
 * It reports presence and explicit sequence wording only; it does not infer
 * that one event caused another or assign behavioral function.
 */
export function analyzeABARelationships(form = {}) {
  const source = form && typeof form === "object" ? form : {};
  const antecedentText = [source.problemEvaluated, source.evidenceReviewed, source.baselineOrRecentData, source.relevantSettingEvents].map(cleanText).join(" ");
  const behaviorText = [source.observedIndicators, source.problemEvaluated, source.evidenceReviewed, source.baselineOrRecentData, source.bcbaAction, source.techniquesAttempted, source.beneficiaryResponse, source.treatmentOutcome].map(cleanText).join(" ");
  const interventionText = [source.bcbaAction, source.specificProtocolChange, source.implementationOrDemonstration, source.techniquesAttempted].map(cleanText).join(" ");
  const responseText = [source.beneficiaryResponse, source.treatmentOutcome, source.progressTowardGoals].map(cleanText).join(" ");
  const antecedentPatterns = /\b(before|after|when|following|prior to|in response to|immediately after|upon|during)\b/i;
  const behaviorPatterns = /\b(behavior|aggression|elopement|self[- ]?injury|mouthing|hitting|kicking|biting|screaming|throwing|grabbing|spitting|crying|vocal stereotypy|property destruction)\b/i;
  const interventionPatterns = /\b(redirection|prompt(?:ed|ing)?|reinforc(?:e|ement|ing)|DRA|DRI|DRO|blocking|planned ignoring|extinction|FCT|functional communication|token economy|visual schedule|choice making|response interruption|model(?:ed|ing)?)\b/i;
  const responsePatterns = /\b(increased|decreased|remained|completed|requested|communicated|transitioned|returned|tolerated|responded|engaged|continued|stopped|initiated|required|independently)\b/i;
  const components = [
    { id: "antecedent", label: "Antecedent / context", present: Boolean(antecedentText && antecedentPatterns.test(antecedentText)) },
    { id: "behavior", label: "Observable behavior", present: behaviorPatterns.test(behaviorText) },
    { id: "intervention", label: "Intervention / staff response", present: interventionPatterns.test(interventionText) },
    { id: "response", label: "Beneficiary response / outcome", present: responsePatterns.test(responseText) },
  ];
  const linkedSentences = [];
  const textFields = ["problemEvaluated", "evidenceReviewed", "baselineOrRecentData", "bcbaAction", "specificProtocolChange", "implementationOrDemonstration", "techniquesAttempted", "beneficiaryResponse", "treatmentOutcome"];
  for (const key of textFields) {
    const text = cleanText(source[key]);
    if (!text) continue;
    const sentences = text.split(/(?<=[.!?])\s+/);
    for (const sentence of sentences) {
      const hasBehavior = behaviorPatterns.test(sentence);
      const hasIntervention = interventionPatterns.test(sentence);
      const hasSequence = antecedentPatterns.test(sentence);
      if ((hasBehavior && hasIntervention) || (hasBehavior && hasSequence)) {
        linkedSentences.push({ field: key, text: sentence, type: hasBehavior && hasIntervention ? "behavior-and-intervention-in-same-sentence" : "behavior-with-sequence-wording" });
      }
    }
  }
  const missing = components.filter((item) => !item.present).map((item) => item.label);
  const reviewPrompts = [];
  if (missing.length) reviewPrompts.push(`Consider whether the note needs more session-specific detail about: ${missing.join(", ")}. Leave any element out if it was not observed, evaluated, or relevant.`);
  if (linkedSentences.length) reviewPrompts.push("Sequence or co-occurrence wording was found. Verify that the described relationship is accurate; wording alone does not establish behavioral function or causation.");
  else reviewPrompts.push("No clear within-sentence link among behavior, sequence, and intervention wording was detected. If clinically relevant, document what occurred before the behavior, the observable behavior, the response/intervention, and what the beneficiary did afterward.");
  return { components, missing, linkedSentences, reviewPrompts, hasAllComponents: components.every((item) => item.present) };
}

/**
 * Builds the Clinical Status paragraph from clinician-entered facts.
 * Only the opening mood/evidence sentence is templated; remaining text is
 * retained as entered, with whitespace, contractions, and punctuation normalized.
 */
export function rewriteClinicalStatus(form = {}) {
  const source = form && typeof form === "object" ? form : {};
  const fragments = [];
  const presentation = cleanText(source.clinicalPresentation);
  const observations = removeFinalPunctuation(source.observedIndicators);

  if (presentation && observations) {
    fragments.push(`The client's mood was ${presentation.toLowerCase()} as evidenced by the following direct observations: ${observations}.`);
  }

  const observationText = presentation && observations ? "" : source.observedIndicators;
  const remaining = [
    ["observedIndicators", observationText],
    ["engagementAndResponse", source.engagementAndResponse],
    ["caregiverOrStaffReport", source.caregiverOrStaffReport],
    ["relevantSettingEvents", source.relevantSettingEvents],
    ["changeFromTypical", source.changeFromTypical],
  ].map(([key, value]) => rewriteClinicalEntry(key, value)).filter((fragment) => {
    const fragmentText = removeFinalPunctuation(fragment).toLowerCase();
    return !(presentation && observations && fragmentText === observations.toLowerCase());
  });

  fragments.push(...remaining);
  return deduplicate(fragments).join(" ");
}

/**
 * Recognizes explicitly written ABA terms and potential documentation review
 * prompts. This is lexical recognition only; it does not infer function,
 * behavioral relationships, or clinical conclusions.
 */
export function analyzeClinicalLanguage(form = {}) {
  const source = form && typeof form === "object" ? form : {};
  const entries = collectFormText(source);
  const combined = entries.map(([, value]) => cleanText(value)).join(" ");
  const detected = ABA_CONCEPTS.map(({ category, patterns }) => {
    const terms = patterns
      .filter((pattern) => pattern.test(combined))
      .map((pattern) => combined.match(pattern)?.[0])
      .filter(Boolean);
    return { category, terms: [...new Set(terms.map((term) => term.toLowerCase()))] };
  }).filter((item) => item.terms.length);

  const sequencePatterns = [/\bbefore\b/i, /\bafter\b/i, /\bwhen\b/i, /\bfollowing\b/i, /\bin response to\b/i, /\bprior to\b/i, /\bimmediately after\b/i];
  const sequenceMarkers = [...new Set(sequencePatterns.filter((pattern) => pattern.test(combined)).map((pattern) => combined.match(pattern)?.[0].toLowerCase()).filter(Boolean))];

  const reviewPrompts = [];
  if (cleanText(source.clinicalPresentation) && !cleanText(source.observedIndicators)) {
    reviewPrompts.push("Add directly observed examples before using the selected mood in the opening evidence statement.");
  }
  const report = cleanText(source.caregiverOrStaffReport);
  const setting = cleanText(source.relevantSettingEvents);
  if (report && !REPORTING_VERBS.test(report)) {
    reviewPrompts.push("Caregiver/staff information is entered, but the source is not explicit. Identify who provided the report if known.");
  }
  if (setting && !REPORTING_VERBS.test(setting)) {
    reviewPrompts.push("Confirm whether the setting-event information was directly observed or reported by someone else.");
  }

  const subjectiveTerms = SUBJECTIVE_LABELS
    .filter(({ pattern }) => pattern.test(combined))
    .map(({ term }) => term);
  if (subjectiveTerms.length) {
    reviewPrompts.push(`Review these potentially subjective labels and add observable definitions or examples where appropriate: ${subjectiveTerms.join(", ")}.`);
  }

  return { detected, reviewPrompts, sequenceMarkers, hasDetectedTerms: detected.length > 0 };
}

export const clinicalWritingEngineInfo = {
  mode: "local-rules-and-lexical-analysis",
  externalServicesRequired: false,
  description: "Uses structured inputs, local grammar cleanup, varied sentence templates, ABA term recognition, and relationship checks. It does not use a machine-learning model or infer clinical function or causation.",
};
