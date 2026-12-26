import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";

const icons = {
  external: ArrowUpRight,
  down: ArrowDown,
  explore: ArrowDownRight,
  up: ArrowUp,
  plus: Plus,
  reset: RotateCcw,
  close: X,
};

export function ActionIcon({
  name = "external",
}: {
  name?: keyof typeof icons;
}) {
  const Icon = icons[name];
  return <Icon className="action-icon" aria-hidden="true" strokeWidth={1.6} />;
}
