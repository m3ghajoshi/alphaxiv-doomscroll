export type Cue = { start: number; end: number; text: string };

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
  "&lrm;": "",
  "&rlm;": "",
};

/** "00:01:02.500" or "01:02.500" to seconds, or null if malformed. */
function parseTimestamp(value: string): number | null {
  const match = value.match(/^(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})$/);
  if (!match) return null;
  const [, hours = "0", minutes, seconds, millis] = match;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds) + Number(millis) / 1000;
}

/** Parses the cues of a WebVTT file. Styling, positions and malformed blocks are ignored. */
export function parseVtt(source: string): Cue[] {
  const cues: Cue[] = [];
  for (const block of source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split(/\n{2,}/)) {
    const lines = block.split("\n");
    const timing = lines.findIndex((line) => line.includes("-->"));
    if (timing === -1) continue;
    const [from = "", to = ""] = lines[timing]!.split("-->");
    const start = parseTimestamp(from.trim());
    const end = parseTimestamp(to.trim().split(/\s+/)[0] ?? "");
    const text = lines
      .slice(timing + 1)
      .join("\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&(?:amp|lt|gt|nbsp|lrm|rlm);/g, (entity) => ENTITIES[entity] ?? entity)
      .trim();
    if (start === null || end === null || end <= start || !text) continue;
    cues.push({ start, end, text });
  }
  return cues;
}

/** The caption text to show at a time, or "" between cues. */
export function captionAt(cues: readonly Cue[], time: number): string {
  return cues
    .filter((cue) => time >= cue.start && time < cue.end)
    .map((cue) => cue.text)
    .join("\n");
}
