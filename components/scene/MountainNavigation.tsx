import type { CSSProperties, RefObject } from "react";
import { CATEGORIES, type CategoryId, type Point } from "@/lib/scene-config";

export function MountainNavigation({ navRef, onSelect, disabled }: {
  navRef: RefObject<HTMLElement | null>;
  onSelect: (id: CategoryId, origin: Point) => void;
  disabled: boolean;
}) {
  return (
    <nav className="mountain-navigation" aria-label="Explore my universe" ref={navRef}>
      {CATEGORIES.map(category => (
        <button
          className="mountain-gateway"
          key={category.id}
          data-category={category.id}
          disabled={disabled}
          style={{ "--label-lift": `${category.lift}px` } as CSSProperties}
          onClick={event => {
            event.currentTarget.dataset.selected = "true";
            const point = event.currentTarget.querySelector<HTMLElement>(".peak-marker")!.getBoundingClientRect();
            onSelect(category.id, { x: point.left + point.width / 2, y: point.top + point.height / 2 });
          }}
        >
          <span className="gateway-label">{category.label}</span>
          <span className="gateway-leader" />
          <span className="peak-marker"><span /></span>
        </button>
      ))}
    </nav>
  );
}
