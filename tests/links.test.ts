import { expect, test } from "vitest";
import { read, link, empty } from "../src/greeting";
const origin = "https://example.org";
for (const to of [
  "Michael",
  "José & Family",
  "李明",
  "محمد",
  "Anne-Marie O’Connor",
  "ജോസഫ്",
])
  test("Round trip " + to, () => {
    const g = { to, from: "Jo + Mary", message: "Peace #1\nLove & joy" };
    expect(read(new URL(link(g, origin)))).toEqual(g);
  });
test("legacy query", () =>
  expect(read(new URL(origin + "/?to=John+Doe")).to).toBe("John Doe"));
for (const value of [
  "#to=%E0%A4",
  "#to=a&to=b",
  "#v=2&to=A",
  "#to=" + "a".repeat(61),
  "",
])
  test("Invalid or missing " + value, () =>
    expect(read(new URL(origin + "/" + value))).toEqual(empty),
  );
test("length limit", () =>
  expect(() =>
    link({ to: "A", from: "B", message: "安".repeat(300) }, origin),
  ).toThrow());
