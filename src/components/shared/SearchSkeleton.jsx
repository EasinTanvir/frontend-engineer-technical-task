"use client";

export default function SearchSkeleton({ variant = "user", rows }) {
  const count = rows ?? (variant === "user" ? 3 : 2);

  return (
    <div
      className={variant === "user" ? "space-y-2" : "mt-3 space-y-2"}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, index) =>
        variant === "user" ? (
          <div key={index} className="flex items-center gap-3 p-2">
            <div className="size-9 animate-pulse rounded-full bg-line" />
            <div className="space-y-2">
              <div className="h-3 w-28 animate-pulse rounded bg-line" />
              <div className="h-2 w-20 animate-pulse rounded bg-line" />
            </div>
          </div>
        ) : (
          <div
            key={index}
            className="h-10 animate-pulse rounded-control bg-canvas"
          />
        ),
      )}
    </div>
  );
}
