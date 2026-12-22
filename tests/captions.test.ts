import { describe, expect, it } from "vitest";
import { captionAt, parseVtt } from "@/lib/captions";

const VTT = `WEBVTT

1
00:00:00.000 --> 00:00:03.420
Coding agents fix real software
because unit tests tell them when

NOTE a comment

00:03.420 --> 00:05.000 align:center
<i>Q&amp;A</i> &lt;now&gt;

broken --> 00:00:09.000
skipped
`;

describe("captions", () => {
  it("parses cues, ignoring ids, notes, settings, tags and malformed blocks", () => {
    expect(parseVtt(VTT)).toEqual([
      { start: 0, end: 3.42, text: "Coding agents fix real software\nbecause unit tests tell them when" },
      { start: 3.42, end: 5, text: "Q&A <now>" },
    ]);
    expect(parseVtt("\uFEFF" + VTT.replace(/\n/g, "\r\n"))).toHaveLength(2);
    expect(parseVtt("")).toEqual([]);
  });

  it("finds the caption for a time", () => {
    const cues = parseVtt(VTT);
    expect(captionAt(cues, 1)).toContain("Coding agents");
    expect(captionAt(cues, 3.42)).toBe("Q&A <now>");
    expect(captionAt(cues, 6)).toBe("");
  });
});
