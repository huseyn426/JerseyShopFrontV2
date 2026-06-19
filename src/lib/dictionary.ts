import az from "@/dictionaries/az.json";
import ru from "@/dictionaries/ru.json";
import en from "@/dictionaries/en.json";

const dictionaries = { az, ru, en };

export type Dictionary = typeof az;

export function getDictionary(locale: string): Dictionary {
  const normalized = (locale === "ru" || locale === "en" ? locale : "az") as keyof typeof dictionaries;
  return dictionaries[normalized];
}
