"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const SLIDES = [
  {
    image: "/ropero-escolar-hero.png",
    eyebrow: "Ropero escolar",
    title: "Lo que se comparte con amor.",
    body: "Un catálogo de prendas de la comunidad escolar para que cada estudiante encuentre ropa en buen estado y con dignidad.",
    href: "/categoria/mujeres",
    cta: "Explorar catálogo",
    position: "object-center",
  },
  {
    image: "/ropero-mujeres.png",
    eyebrow: "Selección mujer",
    title: "Prendas cuidadas, listas para otra historia.",
    body: "Blusas, vestidos, chaquetas y piezas casuales organizadas para encontrar rápido lo que hace falta.",
    href: "/categoria/mujeres",
    cta: "Ver mujer",
    position: "object-center",
  },
  {
    image: "/ropero-hombres.png",
    eyebrow: "Selección hombre",
    title: "Básicos escolares con buen porte.",
    body: "Camisas, camisetas, pantalones, buzos y zapatos presentados como un catálogo claro y fácil de recorrer.",
    href: "/categoria/hombres",
    cta: "Ver hombre",
    position: "object-center",
  },
  {
    image: "/ropero-ninos.png",
    eyebrow: "Selección niños",
    title: "Pequeñas tallas, grandes comienzos.",
    body: "Uniformes, tenis, morrales y prendas cómodas para acompañar la rutina escolar.",
    href: "/categoria/ninos",
    cta: "Ver niños",
    position: "object-center",
  },
];

export function Hero() {
  const [active, setActive] = useState(0);
  const slide = SLIDES[active];

  function goTo(offset: number) {
    setActive((current) => (current + offset + SLIDES.length) % SLIDES.length);
  }

  return (
    <section className="relative h-[calc(100svh-76px)] min-h-[680px] overflow-hidden border-b border-white bg-black text-white">
      {SLIDES.map((item, index) => (
        <Image
          key={item.image}
          src={item.image}
          alt={item.eyebrow}
          fill
          priority={index === 0}
          loading={index === 0 ? "eager" : "lazy"}
          sizes="100vw"
          className={`h-full w-full object-cover ${item.position} transition-opacity duration-700 ${
            index === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/82 via-black/35 to-black/5" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/20 to-transparent" />

      <button
        type="button"
        aria-label="Anterior"
        onClick={() => goTo(-1)}
        className="absolute left-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-white/45 text-white transition hover:bg-white hover:text-black md:grid"
      >
        <ArrowLeft className="size-6" />
      </button>
      <button
        type="button"
        aria-label="Siguiente"
        onClick={() => goTo(1)}
        className="absolute right-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-white/45 text-white transition hover:bg-white hover:text-black md:grid"
      >
        <ArrowRight className="size-6" />
      </button>

      <div className="container-app relative flex h-full flex-col justify-center py-16">
        <div className="max-w-3xl">
          <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium uppercase tracking-[0.22em] backdrop-blur">
            <Image
              src="/logoMalteria.png"
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-full bg-white object-cover"
            />
            Institución Educativa Maltería
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.36em] text-white/75">
            {slide.eyebrow}
          </p>
          <h1 className="editorial-title mt-5 max-w-3xl text-5xl font-semibold leading-[0.95] text-white sm:text-6xl lg:text-8xl">
            {slide.title}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/82 sm:text-lg">
            {slide.body}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-[var(--radius)] bg-white px-8 text-black hover:bg-white/90"
            >
              <Link href={slide.href}>{slide.cta}</Link>
            </Button>
          </div>
        </div>

        <div className="absolute inset-x-4 bottom-5 flex items-end justify-between gap-4 text-white/85 sm:inset-x-8">
          <div className="hidden items-center gap-2 sm:flex">
            {SLIDES.map((item, index) => (
              <button
                key={item.image}
                type="button"
                aria-label={`Ver slide ${index + 1}`}
                onClick={() => setActive(index)}
                className={`h-1.5 rounded-full transition-all ${
                  index === active ? "w-9 bg-white" : "w-4 bg-white/45"
                }`}
              />
            ))}
          </div>
          <Link
            href="#categorias"
            aria-label="Bajar a categorías"
            className="mx-auto grid size-11 place-items-center rounded-full border border-white/50 bg-white/10 backdrop-blur transition hover:bg-white hover:text-black sm:mx-0"
          >
            <ChevronDown className="size-5" />
          </Link>
          <p className="hidden text-sm font-semibold uppercase tracking-[0.2em] sm:block">
            Capítulo {String(active + 1).padStart(2, "0")}
          </p>
        </div>
      </div>
    </section>
  );
}
