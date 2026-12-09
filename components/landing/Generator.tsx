"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Turnstile } from "./Turnstile";
import { PetPhoto } from "./PetPhoto";
import { PET_AVATARS } from "@/lib/pet-images";
import {
  COAT_OPTIONS, EMPTY_TRAITS, INTEREST_OPTIONS, LENGTH_OPTIONS, NAMING_STYLES, PERSONALITY_AXES, SEASONAL_STYLES, SIZE_OPTIONS,
  personalityWord, type PersonalityAxis, type PetTraits,
} from "@/lib/generator-options";
import { useNamingSession, type GeneratedName, type PetType } from "./NamingSession";

export type Result = GeneratedName;
export type { PetType };

const everydayStyles = NAMING_STYLES.filter((style) => !SEASONAL_STYLES[style]);
const STORY_LIMIT = 1200;
const MAX_COATS = 2;
const MAX_INTERESTS = 3;

const PETS: { id: PetType; label: string }[] = [
  { id: "dog", label: "Dog" },
  { id: "cat", label: "Cat" },
  { id: "other", label: "Other" },
];
const GENDERS = [{ id: "Male", label: "Boy" }, { id: "Female", label: "Girl" }, { id: "Neutral", label: "Not sure / either" }];
const STEPS = [
  { title: "The basics", hint: "Who are we naming?" },
  { title: "Looks & personality", hint: "All optional. Each detail makes the names more personal." },
  { title: "Name style", hint: "How should the name feel?" },
  { title: "Your story", hint: "Optional, but this is where the best names come from." },
] as const;
const STORY_PROMPTS = [
  { label: "How you met", text: "How we met: " },
  { label: "A funny habit", text: "A funny habit: " },
  { label: "Favourite toy or treat", text: "Favourite toy or treat: " },
  { label: "Where you live", text: "Where we live: " },
  { label: "A name you love", text: "Names we already like: " },
];

type GeneratorProps = {
  /** Starting pet type, e.g. "cat" on cat name guides. */
  initialPet?: PetType;
  /** Starting styles. Seasonal styles are dropped when out of season. */
  initialStyles?: string[];
};

export function Generator({ initialPet = "dog", initialStyles = ["Cute"] }: GeneratorProps) {
  const session = useNamingSession();
  const defaultStyles = initialStyles.filter((style) => everydayStyles.includes(style as typeof everydayStyles[number]));
  const [step, setStep] = useState(0);
  const [pet, setPet] = useState<PetType>(initialPet);
  const [gender, setGender] = useState("Neutral");
  const [litter, setLitter] = useState(false);
  const [traits, setTraits] = useState<PetTraits>(EMPTY_TRAITS);
  const [selectedStyles, setStyles] = useState(defaultStyles.length ? defaultStyles : ["Cute"]);
  const [story, setStory] = useState("");
  const storyRef = useRef<HTMLTextAreaElement>(null);
  // Seasonal styles depend on the visitor's date, so add them after hydration.
  const [styles, setAvailableStyles] = useState<string[]>(everydayStyles);
  useEffect(() => {
    const now = new Date();
    const seasonal = NAMING_STYLES.filter((style) => SEASONAL_STYLES[style]?.(now));
    if (!seasonal.length) return;
    setAvailableStyles([...seasonal, ...everydayStyles]);
    const seasonalDefaults = initialStyles.filter((style) => seasonal.includes(style as typeof seasonal[number]));
    if (seasonalDefaults.length) setStyles((current) => defaultStyles.length ? Array.from(new Set([...seasonalDefaults, ...current])) : seasonalDefaults);
    // initialStyles is static for each page, so this only runs once after hydration.
  }, []);

  const { loading, status, verificationGranted, setTurnstileToken, turnstileResetSignal } = session;
  const update = (patch: Partial<PetTraits> | ((current: PetTraits) => Partial<PetTraits>)) => setTraits((current) => ({ ...current, ...(typeof patch === "function" ? patch(current) : patch) }));
  const toggleIn = <T,>(list: T[], value: T, max: number) => list.includes(value) ? list.filter((item) => item !== value) : list.length >= max ? list : [...list, value];
  const submit = () => session.generate({ petType: pet, gender, styles: selectedStyles, litter, story, traits });
  const reset = () => { setStep(0); setPet(initialPet); setGender("Neutral"); setLitter(false); setTraits(EMPTY_TRAITS); setStory(""); setStyles(defaultStyles.length ? defaultStyles : ["Cute"]); };
  const addPrompt = (text: string) => {
    const next = (story.trim() ? `${story.trimEnd()}\n${text}` : text).slice(0, STORY_LIMIT);
    setStory(next);
    // Put the cursor right after the prompt so visitors can keep typing.
    requestAnimationFrame(() => { storyRef.current?.focus(); storyRef.current?.setSelectionRange(next.length, next.length); });
  };
  const isLast = step === STEPS.length - 1;
  const filled = [traits.coats.length > 0, Boolean(traits.size), Object.values(traits.personality).some(Boolean), traits.interests.length > 0, Boolean(traits.startsWith), story.trim().length > 0].filter(Boolean).length;

  return <section className="generator" id="generator" aria-label="Pet name generator">
    <div className="generator__head">
      <div><strong>Tell us about your pet</strong><span>Four quick steps. Skip anything you like and generate whenever you&apos;re ready.</span></div>
      <ol className="generator-steps">
        {STEPS.map((item, index) => <li key={item.title}>
          <button type="button" className="generator-steps__item" aria-current={step === index ? "step" : undefined} data-done={index < step || undefined} onClick={() => setStep(index)}>
            <span className="generator-steps__num" aria-hidden="true">{index + 1}</span><span className="generator-steps__label">{item.title}</span>
          </button>
        </li>)}
      </ol>
    </div>

    <form className="generator__body" onSubmit={(e) => { e.preventDefault(); if (isLast) void submit(); else setStep(step + 1); }}>
      <div className="generator-step__intro">
        <div><b>{STEPS[step].title}</b><span>{STEPS[step].hint}</span></div>
        <button type="button" className="generator__reset" onClick={reset}>Start over</button>
      </div>

      {step === 0 && <>
        <Choice label="Pet type">
          {PETS.map((item) => <Chip key={item.id} className="chip--tile" selected={pet === item.id} onClick={() => setPet(item.id)}><PetPhoto className="chip__avatar" image={PET_AVATARS[item.id]} width={48} priority />{item.label}</Chip>)}
        </Choice>
        {pet === "other" && <label className="field"><span className="label-row"><b>What kind of pet?</b><small>Optional</small></span>
          <input className="input" value={traits.species ?? ""} maxLength={40} onChange={(e) => update({ species: e.target.value })} placeholder="e.g. rabbit, parrot, guinea pig, gecko" />
        </label>}
        <Choice label="Naming for"><Chip selected={!litter} onClick={() => setLitter(false)}>One pet</Chip><Chip selected={litter} onClick={() => setLitter(true)}>A litter or siblings</Chip></Choice>
        <Choice label="Gender">{GENDERS.map((item) => <Chip key={item.id} selected={gender === item.id} onClick={() => setGender(item.id)}>{item.label}</Chip>)}</Choice>
      </>}

      {step === 1 && <>
        <Choice label="Coat or colour" hint={`Up to ${MAX_COATS}`}>
          {COAT_OPTIONS.map((coat) => <Chip key={coat.id} selected={traits.coats.includes(coat.id)} onClick={() => update((t) => ({ coats: toggleIn(t.coats, coat.id, MAX_COATS) }))}>
            <span className="coat-dot" style={{ background: coat.swatch }} aria-hidden="true" />{coat.label}
          </Chip>)}
        </Choice>
        <Choice label="Size">{SIZE_OPTIONS.map((size) => <Chip key={size} selected={traits.size === size} onClick={() => update({ size: traits.size === size ? undefined : size })}>{size}</Chip>)}</Choice>
        <fieldset className="field"><legend className="label-row"><b>Personality</b><small>Drag toward what fits</small></legend>
          <div className="trait-sliders">
            {PERSONALITY_AXES.map((axis) => <TraitSlider key={axis.id} axis={axis.id} left={axis.left} right={axis.right} value={traits.personality[axis.id] ?? 0}
              onChange={(value) => update((t) => ({ personality: { ...t.personality, [axis.id]: value } }))} />)}
          </div>
        </fieldset>
      </>}

      {step === 2 && <>
        <Choice label="Naming style" hint="Choose one or more">{styles.map((style) => <Chip key={style} selected={selectedStyles.includes(style)} onClick={() => setStyles((current) => current.includes(style) ? current.filter((item) => item !== style) : [...current, style])}>{style}</Chip>)}</Choice>
        <Choice label="Name length">{LENGTH_OPTIONS.map((option) => <Chip key={option.id} selected={traits.length === option.id} onClick={() => update({ length: option.id })}>{option.label}</Chip>)}</Choice>
        <Choice label="Borrow from your interests" hint={`Up to ${MAX_INTERESTS}`}>{INTEREST_OPTIONS.map((interest) => <Chip key={interest} selected={traits.interests.includes(interest)} onClick={() => update((t) => ({ interests: toggleIn(t.interests, interest, MAX_INTERESTS) }))}>{interest}</Chip>)}</Choice>
        <label className="field field--inline"><span className="label-row"><b>Starts with a letter</b><small>Optional</small></span>
          <input className="input input--letter" value={traits.startsWith ?? ""} maxLength={1} aria-label="First letter of the name" placeholder="Any"
            onChange={(e) => update({ startsWith: e.target.value.replace(/[^a-z]/gi, "").toUpperCase() || undefined })} />
        </label>
      </>}

      {step === 3 && <label className="field"><span className="label-row"><b>Anything that makes your pet one of a kind</b><small>{story.length}/{STORY_LIMIT}</small></span>
        <span className="chips chips--prompts">{STORY_PROMPTS.map((prompt) => <Chip key={prompt.label} onClick={() => addPrompt(prompt.text)}>+ {prompt.label}</Chip>)}</span>
        <textarea ref={storyRef} className="input story-input" value={story} maxLength={STORY_LIMIT} onChange={(e) => setStory(e.target.value)}
          placeholder="e.g. We adopted her on a rainy day in October. She steals socks and sleeps in the laundry basket." />
      </label>}

      <ProfileSummary pet={pet} gender={gender} litter={litter} traits={traits} styles={selectedStyles} />

      {!verificationGranted && <Turnstile onTokenChange={setTurnstileToken} resetSignal={turnstileResetSignal} />}
      <div className="form-actions generator__actions">
        {step > 0 && <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}>← Back</Button>}
        {!isLast && <Button type="submit" variant="secondary">Next: {STEPS[step + 1].title}</Button>}
        <Button type={isLast ? "submit" : "button"} disabled={loading} onClick={isLast ? undefined : () => void submit()}>
          {loading && <span className="spinner" />}{loading ? "Generating names..." : isLast ? "Generate 6 names" : "Generate now"}
        </Button>
      </div>
      <p className="status" role="status" aria-live="polite">{loading || session.round > 0 ? status : filled ? `${filled} detail${filled === 1 ? "" : "s"} added. More detail means more personal names.` : status}</p>
    </form>
  </section>;
}

function Choice({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <fieldset className="field"><legend className="label-row"><b>{label}</b>{hint && <small>{hint}</small>}</legend><div className="chips">{children}</div></fieldset>;
}

function TraitSlider({ axis, left, right, value, onChange }: { axis: PersonalityAxis; left: string; right: string; value: number; onChange: (value: number) => void }) {
  const word = personalityWord(axis, value);
  return <label className="trait-slider">
    <span className="trait-slider__ends"><span>{left}</span><b>{word ?? "No preference"}</b><span>{right}</span></span>
    <input type="range" min={-2} max={2} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={`${left} to ${right}`} aria-valuetext={word ?? "No preference"} />
  </label>;
}

/** One-line, live summary of what the AI will receive, so visitors can see their answers add up. */
function ProfileSummary({ pet, gender, litter, traits, styles }: { pet: PetType; gender: string; litter: boolean; traits: PetTraits; styles: string[] }) {
  const coats = traits.coats.map((id) => COAT_OPTIONS.find((coat) => coat.id === id)?.label.toLowerCase().split(" /")[0]).filter(Boolean);
  const personality = PERSONALITY_AXES.map((axis) => personalityWord(axis.id, traits.personality[axis.id] ?? 0)?.toLowerCase()).filter(Boolean);
  const species = pet === "other" ? traits.species?.trim() || "pet" : pet;
  const who = [...personality, ...coats, traits.size?.toLowerCase(), gender === "Male" ? "boy" : gender === "Female" ? "girl" : null, litter ? `${species} siblings` : species].filter(Boolean).join(" ");
  const extras = [styles.length ? styles.join(" + ") : null, traits.length === "short" ? "short" : traits.length === "long" ? "longer with a nickname" : null, traits.startsWith ? `starts with ${traits.startsWith}` : null, traits.interests.length ? `inspired by ${traits.interests.join(", ").toLowerCase()}` : null].filter(Boolean);
  return <p className="profile-summary"><span aria-hidden="true">🐾</span><span>Naming a <b>{who}</b>{extras.length ? <> · {extras.join(" · ")}</> : null}</span></p>;
}
