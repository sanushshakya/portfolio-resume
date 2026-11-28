import React from "react";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  id,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-14 md:mb-20">
      <p className="pill mb-6">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2
        id={id}
        className="display text-[clamp(2.25rem,6vw,5.25rem)] !leading-[1]"
      >
        {title}
      </h2>
      {intro && (
        <p className="mt-6 max-w-2xl text-base text-muted-foreground md:text-lg">
          {intro}
        </p>
      )}
    </div>
  );
}
