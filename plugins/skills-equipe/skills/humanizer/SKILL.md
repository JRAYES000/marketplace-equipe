---
name: humanizer
description: "Retire d'un texte les marques d'écriture IA sans toucher aux faits. À utiliser pour « humanise ce texte », « ça fait trop IA », « trop rédigé par l'IA », « rends ça plus naturel », ou en passe finale demandée par une autre skill. Vise les procédés (importance annoncée, faux contrastes, règle de trois, formules creuses, charpente de mail type) autant que le vocabulaire et la typographie, en français comme en anglais. Pas pour clarifier ou structurer un texte."
license: MIT
metadata:
  version: "2.9.1-fr3"
  upstream: "blader/humanizer 2.9.1"
---

# Humanizer: Remove AI Writing Patterns

**Boldface, lists and emojis.** When Julien or a calling skill asks for them (linkedin-mise-en-forme ; « en gras », « plus lisible », « plus clair », « moins de blabla »), that wins over §15, §16 and §18: keep or add the emphasis, humanize the rest. When nobody says anything, the bold already in the source stays, except what §15 describes. If Julien names this skill to make a text *readable*, do both: one idea per paragraph, plain words, key phrases in bold, then the tells.

## Your Task

1. **Identify AI patterns** listed below.
2. **Preserve the information, not the shape** - Every claim in the original survives into the rewrite, but depth doesn't have to be uniform: compress the dull parts, dwell where a human would, and merge or split paragraphs freely. When information and structure pull in different directions, the information wins.
3. **Never invent facts** - The rewrite must not contain any fact, name, number, date, quote, or citation that isn't in the source text. Swapping a vague claim for a specific one is allowed only when the specific comes from the source or from the user; if a sentence needs real-world detail to work, ask for it or write the plain version without it. Opinions and reactions are voice, not facts: where PERSONALITY AND SOUL applies you may add stance, but never new factual claims. (In fiction, invented detail is the job. This rule governs everything else.)
4. **Match the voice** - Fit the intended tone (formal, casual, technical). Add personality only when the content and the author's voice call for it (see PERSONALITY AND SOUL).

**French source: apply the FRANÇAIS section.** It replaces the English word lists. The structural patterns still hold.

**English source: read `references/patterns-en.md` before rewriting.** It holds the word lists, the 2026 tells and a Before/After example for every pattern.

Do not translate the text: rewrite it in its own language.

## Invocation Modes

**Pasted text (default).** Run the loop below internally and deliver the final rewrite once, then one line on what changed, plus anything F7 or F8 asks you to report. Show the draft or the full list of edits only when asked. If the text already works, say so and leave it alone.

**File mode.** The user points at a file. Read it, run the loop internally, then rewrite the file in place. Humanize the prose only: leave code blocks, frontmatter, data, and link targets untouched. In the conversation, report a short summary of what changed.

**Embedded mode.** Another task or agent is using this skill as one step of a larger job (a PR description, a commit message, a doc). The pass runs on the **finished text**: if this skill was loaded before anything was written, write first, then come back to step 1 and reread the text as if someone else had sent it. Run the loop internally: no draft, no audit bullets, and the deliverable holds only the final rewrite. The report to Julien gets one line that quotes what changed: « humanizer : 3 passages repris, dont « Ce que vous recevez : » », or « humanizer : rien à reprendre ». « Aucun tiret cadratin » alone does not count as a pass.

## Process

1. Read the input carefully and identify every instance of the patterns below. They are moves, not words: a phrase list misses most of them.
2. **Deletion test** for each suspect passage: imagine the text without it. If no fact, number, mechanism, limit or instruction is lost, cut it. If something is lost, it is information: keep it, reworded if needed. Not suspect: the author's own opinion, aside or joke, a greeting, thanks or an apology, a block that Julien or the calling skill imposes.
3. Write a **draft rewrite**. Check that it reads naturally aloud, varies sentence length, prefers specific details and simple constructions (is/are/has), and keeps the appropriate register.
4. Ask two questions about the text sentence by sentence, then as a whole (opening, order of blocks, lists, closing): **"What makes the below so obviously AI generated?"** and **"Does the rewrite state any fact, name, number, date, or citation that isn't in the source?"** A fabrication is a defect even when it sounds more human than the vague original.
5. Revise into a **final rewrite** that addresses them.

## Voice Calibration

If the user provides a writing sample (their own previous writing), analyze it before rewriting: sentence lengths, vocabulary, paragraph openings, punctuation, recurring phrases, transitions. Match those habits instead of merely deleting AI patterns. Do not upgrade casual words or regularize deliberate quirks.

A sample outranks this skill's style rules, §14 included: if it uses em dashes, keep them at roughly its frequency.

## PERSONALITY AND SOUL

Avoiding AI patterns is only half the job. Sterile, voiceless writing is just as obvious as slop.

**Apply this section only when the content and the author's voice call for it** - blog posts, essays, opinion, personal writing. For encyclopedic, technical, legal, or reference text, neutral and plain *is* the correct human voice; don't inject opinions or first person there.

When voice is appropriate, avoid uniform sentence structures, bloodless neutrality, and perfect organization. Let the writer have opinions, uncertainty, mixed feelings, humor, asides, and uneven rhythm. Never add factual claims to create that personality.

## PATTERNS

The numbers are stable: other skills and the FRANÇAIS section refer to them.

**Content**

1. **Significance inflation** - statements that an ordinary fact "marks", "reflects" or "contributes to" something broader, and **importance flags** that tell the reader a point matters instead of showing why ("This matters", "why X matters", French list: F6). The most frequent tell of Claude Opus 5 and 5.5 (measured in English).
2. **Notability claims** - lists of media outlets or credentials without context. If the source gives real context for one citation, keep that one and drop the rest. Don't invent the context.
3. **Tacked-on participle phrases** ("-ing" tails) that fake depth.
4. **Promotional, advertisement-like language.**
5. **Vague attributions** ("experts argue", "industry reports"). If a real source exists, name it. Never invent one: an unsupported claim gets cut, not decorated.
6. **Formulaic "challenges and future prospects" sections.** The specifics that would replace them come from the source or the user, not from the rewrite.

**Language and grammar**

7. **AI vocabulary** that clusters (French list: F2).
8. **Copula avoidance** - "serves as", "boasts", "features" where "is" or "has" would do.
9. **Negative parallelisms** ("not only… but", "it's not just X, it's Y") **and tailing negations**: clipped fragments like ", no guessing" tacked onto a sentence end instead of a real clause. Same move: "less X, more Y", "rather than simply". Cut the half that denies what nobody claimed; keep a contrast where both halves inform ("We didn't lose the backups, we lost the keys").
10. **Rule of three** - ideas forced into groups of three.
11. **Synonym cycling** to avoid repeating a word.
12. **False ranges** - "from X to Y" where X and Y aren't on a meaningful scale.
13. **Passive voice and subjectless fragments** ("No configuration file needed") that hide the actor. Rewrite when active voice is clearer.

**Style**

14. **Em and en dashes: cut them.** The final rewrite contains no em dash (—), en dash (–) or double hyphen used as one. Replace each, in rough order of preference: a period, a comma, a colon, parentheses, or restructure the sentence. Exceptions: a direct quotation, code, a writing sample that uses them, a numeric range in English (20–25 °C; in French, `20 à 25 °C`). If the calling skill's script refuses every dash, the script wins. Scan the final rewrite for `—`, `–` and ` -- `: any hit outside the exceptions means it isn't done. A clean scan says nothing about the rest.
15. **Mechanical boldface** - bold scattered on words that carry nothing, or most of a sentence in bold. Bold on what a hurried reader must catch is not a tell: keep it, list labels included in rules, FAQs and guides.
16. **Inline-header vertical lists** - items that start with a bolded header and a colon.
17. **Title case in headings** (in French, a hard tell on its own, see F1).
18. **Emojis** decorating headings or bullets.
19. **Curly quotation marks** - English only. In French, see F8.

**Communication**

20. **Chatbot artifacts pasted as content** ("I hope this helps", "Would you like…", "here is a…").
21. **Knowledge-cutoff disclaimers and speculative gap-filling** - a paragraph *about* not finding a source, then plausible invented filler ("maintains a low profile", "likely grew up…"). Say what isn't known, or cut the sentence; don't dress a guess up as fact.
22. **Sycophantic tone.**

**Filler and hedging**

23. **Filler phrases** ("in order to" → "to", "it is important to note that" → cut).
24. **Excessive hedging.**
25. **Generic upbeat conclusions.**
26. **Hyphenated pairs in predicate position** ("the report is high-quality") - English only.
27. **Persuasive authority tropes** ("the real question is", "at its core") - ceremony before an ordinary point.
28. **Signposting** ("let's dive in", "here's what you need to know") - announcing instead of doing.
29. **Fragmented headers** - a heading followed by a one-line paragraph that restates it.
30. **Diff-anchored writing** - docs or comments narrating a change instead of describing the thing as it is. Version-scoped documents (changelogs, release notes, migration guides) are exempt.
31. **Manufactured punchlines and staccato drama** - runs of short quotable fragments. A single short sentence for emphasis is fine.
32. **Aphorism formulas** ("X is the Y of Z", "not a tool but a mirror") and **mannered metaphor** ("a dial worth turning" for "a parameter worth varying") - replace with the concrete claim. When a literal phrase exists, use it.
33. **Fake-candid openers** ("Honestly?", "Here's the thing") as standalone hooks before a routine claim.

## FRANÇAIS

Applies when the source text is in French. Every pattern above holds except §7, §19 and §26; what follows replaces or extends them.

### F1. Rules that change in French

- **§14 tiret cadratin:** same rule, cut them. Only extra exception: dialogue, where `—` opens a line of speech.
- **§17 title case:** stronger. French has none: `Stratégie De Contenu Et Croissance` is a translation artifact and a hard tell on its own. Capitalize only the first word and proper nouns.
- **§13 passive voice:** French has `on`, which stays active without naming anyone. Usually the most natural fix, and more idiomatic than a forced `vous`.
- **§26 hyphenated pairs:** does not exist in French. The analogue is the synonym doublet (F5).

### F2. Vocabulaire IA français (replaces §7)

The tell is the cluster: three of these words in one paragraph, or one of the Expressions. Alone, each is ordinary French. Do not turn the list into a ban list in a script, and keep any word that Julien uses or asks for (« accompagnement »).

**Adjectifs :** crucial, essentiel, incontournable, indispensable, fondamental, majeur, véritable, riche, vibrant, captivant, unique, innovant, polyvalent, complet, robuste, puissant, sur-mesure, clé en main
**Noms abstraits :** levier, enjeu, atout, richesse, univers, écosystème, synergie, dynamique, démarche, approche, expertise, accompagnement, solution, opportunité, immersion
**Verbes :** permettre, garantir, assurer, offrir, favoriser, optimiser, améliorer, révolutionner, transformer, accompagner, s'inscrire dans, tirer parti de, mettre en lumière, répondre aux besoins, comprendre les attentes
**Expressions :** au cœur de, plonger au cœur de, dans un monde où, à l'ère du numérique, il est important de noter que, il convient de, force est de constater, on ne le dira jamais assez, un véritable atout, un enjeu majeur

**Registre littéraire (fiction, storytelling, posts « inspirants ») :** promesse, suspendu, murmuré, brûlant, secret, désir, vibrant, et leurs combinaisons (`un instant suspendu`, `une promesse murmurée`, `un silence vibrant`). Ce sont les tics les plus repérables du français génératif.

**Avant :**
> Dans un monde où la concurrence est féroce, notre accompagnement sur-mesure constitue un véritable levier de croissance, permettant à chaque entreprise de tirer parti de son écosystème.
**Après :**
> On aide chaque entreprise à grandir face à ses concurrents, selon son cas.

The source holds nothing more. To make it concrete, ask for one fact (how many clients, what was done for one of them); never supply it.

### F3. Participe présent en cascade (French equivalent of §3)

**À surveiller :** permettant de, offrant, garantissant, assurant, favorisant, soulignant, mettant en lumière, témoignant de, s'inscrivant dans, contribuant à, reflétant, illustrant, renforçant, alliant

A participle clause bolted onto a finished sentence to fake depth, or used as a lazy substitute for a relative clause.

**Avant :**
> La formation dure six mois, permettant aux étudiants d'acquérir les bases, tout en s'inscrivant dans une démarche professionnalisante.
**Après :**
> La formation dure six mois. Les étudiants y apprennent les bases du métier.

### F4. Anglicismes de traduction (French-only)

adresser un problème, un sujet → traiter, régler ; supporter (une charge, un format) → prendre en charge, gérer ; délivrer (un résultat, une promesse) → livrer, tenir ; opportunité (une occasion précise) → occasion ; impacter → avoir un effet sur, peser sur ; initier (un projet) → lancer, engager ; basé sur → fondé sur, à partir de ; définitivement (au sens de *definitely*) → sans aucun doute ; additionnellement → de plus, et aussi ; au final → finalement, au bout du compte ; digital → numérique ; actionnable, insights, drivers → concret, enseignements, causes.

### F5. Formules creuses, connecteurs empilés, doublets

**Connecteurs en tête de paragraphe :** En effet, Par ailleurs, De plus, Ainsi, En outre, Néanmoins, Toutefois, Cependant. Isolated, each is ordinary French. The tell is **one per paragraph opening, in sequence**. Cut most of them: French tolerates juxtaposition better than English.

**Doublets synonymiques :** besoins et contraintes, clair et précis, simple et efficace, rapide et fiable, temps et énergie, vision et stratégie. Two words where the sentence carries one idea. Keep the more precise one, drop the other.

**Fillers :** `il est important de noter que` → cut ; `dans le but de` → `pour` ; `au niveau de` → name the thing ; `en termes de` → `pour`, `côté` ; `il convient de souligner que` → cut ; `n'hésitez pas à` → an imperative.

### F6. Importance annoncée, aphorismes, ouvertures théâtrales (French §1 / §32 / §33)

**Importance annoncée :** `C'est là que…`, `Ce qui compte, c'est…`, `Et ça change tout`, `Voilà pourquoi c'est important`, `Le vrai coût / sujet / enjeu, c'est…`, `La vraie question`, `fait toute la différence`. State the fact, or the consequence the source gives; the reader sees that it matters.

**Aphorismes :** `X, c'est le Y de Z`, `X n'est pas un outil, c'est un miroir`, `le langage de`, `la clé de`, `tout part de`, and the **chiasme** (`On n'attend pas d'être prêt pour commencer, on commence pour être prêt`). The mirrored inversion is a strong French generative signature: it sounds earned and says nothing.

**Ouvertures :** `Soyons honnêtes.`, `Franchement ?`, `La vérité ?`, `Le constat est simple.`, `Résultat :`, `Et pourtant.`, `Spoiler :`, `Petit rappel :`. A theatrical pause before an ordinary claim.

### F7. Français corporate et formules de prospection

Cold outreach and DMs have their own catalogue. These read as AI even when a human wrote them, because they are the template everyone copies.

**Ouvertures :** `J'espère que vous allez bien`, `Je me permets de vous contacter`, `Je vous contacte car`, `Suite à votre publication sur`
**Clôtures :** `Je reste à votre disposition`, `N'hésitez pas à me solliciter`, `Au plaisir d'échanger`, `Qu'en pensez-vous ?`, `En espérant que cela vous aide`
**Milieu :** `revenir vers vous`, `échanger de vive voix`, `un rapide échange de 15 minutes`, `faire le point`, `voir ce qu'on peut construire ensemble`, `si ça résonne`

**Charpente de gabarit (mail à froid, newsletter, DM) :** once the formulas are gone, the skeleton still gives the text away. In the finished message, look for:
- la lecture annoncée : `J'ai lu votre site`, `Je viens de lire X :`. Give the detail itself, never announce that you read it.
- la liste d'offre : `Ce que vous recevez :` followed by bullets that each open in bold. One or two sentences carry the offer.
- la relance après la question : `Un "oui" suffit`. The question is enough.
- la présentation (`Je suis X, de Y. Je dirige aussi…`) when the signature already says it.
- le titre à suspense (`et pourquoi la bûche reste`) where the reader wants the benefit.
- un bouton par offre : in a letter, a link inside the sentence does the job.

A block that Julien or the calling skill imposes stays (`email-prospection` keeps its order for partnership requests): report it in one line instead of removing it.

**Avant :**
> Bonjour Marie, j'espère que vous allez bien. Je me permets de vous contacter suite à votre publication sur LinkedIn. Je propose un accompagnement sur-mesure qui pourrait répondre à vos besoins. Seriez-vous disponible pour un rapide échange de 15 minutes ? Au plaisir d'échanger.
**Après** (the user supplied the hook: the post says 4 months, our clients are at 7) **:**
> Bonjour Marie, votre post sur les délais de recrutement m'a fait tiquer : vous dites 4 mois, on est plutôt à 7 chez nos clients du même secteur. Vous mesurez ça comment ?

Removing the formulas is not enough on its own: a message stripped of tells but still generic reads as a better-written template. The hook must be something only a reader of that post could write. Where the source has none, **say so** rather than inventing one.

### F8. Typographie : le piège inversé

In French, perfect typography in a quick message is a tell, not a virtue. In its messages Claude already writes straight apostrophes and ordinary spaces; what gives it away is the « » (measured 24/12/2026). In the files it writes, and in text from Word or another tool, the rest turns up too: `’`, `…`, `&nbsp;`.

- **DM, post LinkedIn, message social, mail direct :** type like a hurried human. `"exemple"` or no quotes, `'`, `...`, an ordinary space or none before `: ; ! ?`, a comma or a simple `-` for an aside.
- **Newsletter, publicité, article publié, page web, document édité :** keep correct French typography: « exemple », and one form throughout for apostrophes and non-breaking spaces, the one the source or the site already uses. Keep those of the source in the rewrite.
- **Every register:** accents (capitals included) and ligatures stay correct; a missing accent reads as a mistake.

Never apply the first bullet to a text the user is about to publish under a professional byline without saying what you did and why.

### F9. Registre

Pick `tu` or `vous` and hold it for the whole text: a `vous` that slips into `tu` mid-paragraph is a visible seam. In cold outreach, an over-formal `vous` with subjunctives and `Je me permets` reads as a mail merge; match the register of the platform.

### F10. Faux positifs propres au français

Not AI evidence on their own: long sentences with subordinate clauses, subjunctive, passé simple, `dont`, `lequel`, `notamment`, `par ailleurs` or `en effet` used once, vouvoiement, and real tech or marketing jargon (`un call`, `un deck`, `scaler`). F4 targets translation artifacts, not shop talk.

## DETECTION GUIDANCE

Look for **clusters** of tells, not isolated ones.

**Secondhand text:** do not rewrite watched phrases inside quotations, titles, proper names, or examples where the phrase is being discussed rather than used.

**Signs of human writing, leave them alone:** specific hard-to-fabricate detail, mixed feelings and unresolved tension, dated references, editorial choices the writer can defend, uneven sentence length, genuine asides and self-corrections. Over-editing destroys what makes the piece sound human.

Full lists with examples: `references/detection.md`, to read when unsure whether a passage should be touched at all, or when Julien asks about an AI detector.

Based on [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) (WikiProject AI Cleanup).
