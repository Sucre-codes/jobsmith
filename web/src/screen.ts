let label = "";

export function setScreenLabel(next: string): void {
  label = next;
}

export function getScreenLabel(): string {
  return label;
}