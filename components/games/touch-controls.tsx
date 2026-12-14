"use client";
type Direction = "up" | "down" | "left" | "right";
interface TouchActionButton {
  code: string;
  label: string;
}
interface TouchControlsProps {
  onDirectionStart: (dir: Direction) => void;
  onDirectionEnd: (dir: Direction) => void;
  onActionStart?: (code: string) => void;
  onActionEnd?: (code: string) => void;
  actionButtons?: TouchActionButton[];
  disabledDirections?: Direction[];
}
const DIRECTIONS: { dir: Direction; className: string; path: string }[] = [
  { dir: "up", className: "touch-dpad-btn-up", path: "M12 4 L20 16 L4 16 Z" },
  {
    dir: "right",
    className: "touch-dpad-btn-right",
    path: "M8 4 L20 12 L8 20 Z",
  },
  {
    dir: "down",
    className: "touch-dpad-btn-down",
    path: "M4 8 L20 8 L12 20 Z",
  },
  {
    dir: "left",
    className: "touch-dpad-btn-left",
    path: "M16 4 L16 20 L4 12 Z",
  },
];
export function TouchControls({
  onDirectionStart,
  onDirectionEnd,
  onActionStart,
  onActionEnd,
  actionButtons = [],
  disabledDirections = [],
}: TouchControlsProps) {
  return (
    <div className="touch-controls">
      <div className="touch-gp" role="group" aria-label="Controles táctiles">
        <div className="touch-gp-col">
          <div className="touch-dpad">
            {DIRECTIONS.map(({ dir, className, path }) => {
              const disabled = disabledDirections.includes(dir);
              return (
                <button
                  key={dir}
                  type="button"
                  aria-label={dir}
                  className={`touch-dpad-btn ${className}`}
                  disabled={disabled}
                  onPointerDown={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                    onDirectionStart(dir);
                  }}
                  onPointerUp={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                    onDirectionEnd(dir);
                  }}
                  onPointerCancel={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                    onDirectionEnd(dir);
                  }}
                >
                  <svg
                    className="touch-dpad-arrow"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d={path} fill="currentColor" />
                  </svg>
                </button>
              );
            })}
            <div className="touch-dpad-hub" aria-hidden="true">
              <span className="touch-dpad-hub-gem" />
            </div>
          </div>
        </div>
        {actionButtons.length > 0 && (
          <div className="touch-gp-col">
            <div className="touch-action-buttons">
              {actionButtons.map(({ code, label }, index) => (
                <button
                  key={code}
                  type="button"
                  className={`touch-action-btn ${index === 0 ? "touch-action-btn-a" : "touch-action-btn-b"}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onActionStart?.(code);
                  }}
                  onPointerUp={(e) => {
                    e.preventDefault();
                    onActionEnd?.(code);
                  }}
                  onPointerCancel={(e) => {
                    e.preventDefault();
                    onActionEnd?.(code);
                  }}
                >
                  <span className="touch-action-ring" aria-hidden="true" />
                  <span className="touch-action-label">{label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
