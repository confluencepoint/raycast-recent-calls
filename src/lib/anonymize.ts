import type { CallItem } from "./view-model";

const SAMPLE_NAMES = [
  "Emma Carter",
  "Liam Novak",
  "Olivia Bennett",
  "Noah Fischer",
  "Ava Morgan",
  "Lucas Meyer",
  "Mia Jensen",
  "Ethan Brooks",
  "Sofia Keller",
  "Leo Sanders",
  "Nora Hayes",
  "Max Berger",
];

const URL_SCHEME = /^(tel:\/\/|facetime-audio:|facetime:)/;

/**
 * Replaces names, numbers and email addresses with sample data, for screenshots without private data.
 * The same number always gets the same sample person. Label, count, direction and date stay.
 * The sample numbers are in the range +1 555 0100 to +1 555 0199, which is reserved for fiction.
 */
export function anonymizeItems(items: CallItem[]): CallItem[] {
  const people = new Map<string, { name: string; number: string }>();
  return items.map((item, index) => {
    let person = people.get(item.number);
    if (!person) {
      const position = people.size;
      person = {
        name: SAMPLE_NAMES[position % SAMPLE_NAMES.length],
        number: `+1 555 01${String(position % 100).padStart(2, "0")}`,
      };
      people.set(item.number, person);
    }
    const scheme = item.url.match(URL_SCHEME)?.[1] ?? "tel://";
    // The number is always the last part of the tooltip, see `buildItem` in view-model.ts.
    const tooltipParts = item.tooltip.split(" · ").slice(0, -1);
    return {
      ...item,
      id: `sample-${index}`,
      title: person.name,
      tooltip: [...tooltipParts, person.number].join(" · "),
      number: person.number,
      url: scheme + person.number.replace(/\s+/g, ""),
    };
  });
}
