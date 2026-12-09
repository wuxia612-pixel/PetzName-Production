"use client";

import { useEffect, useState } from "react";
import { isFestiveSeason } from "@/lib/generator-options";
import type { PetImage } from "@/lib/pet-images";
import { PetPhoto } from "./PetPhoto";

/**
 * Puppy resting its paws on the generator's top edge, plus a kitten at the side
 * on wide screens. During the festive season (isFestiveSeason) the scarf version
 * replaces the puppy after mount; its peek animation hides the swap.
 */
export function HeroStage({ children, dog, festiveDog, cat }: { children: React.ReactNode; dog: PetImage; festiveDog: PetImage; cat: PetImage }) {
  const [festive, setFestive] = useState(false);
  useEffect(() => setFestive(isFestiveSeason(new Date())), []);
  const image = festive ? festiveDog : dog;

  return <div className="hero-stage">
    <PetPhoto key={image.name} className={`hero-pet hero-pet--dog${festive ? " hero-pet--festive" : ""}`} image={image} width={260} sizes="(max-width: 560px) 170px, (max-width: 920px) 230px, 260px" priority />
    {children}
    <PetPhoto className="hero-pet hero-pet--cat" image={cat} width={104} />
  </div>;
}
