import { de } from "date-fns/locale";
import { format, formatDistanceToNow } from "date-fns";

export function formatRelative(value: Date): string {
  return formatDistanceToNow(value, {
    locale: de,
    addSuffix: true,
  });
}

export function formatAbsolute(value: Date): string {
  return format(value, "dd.MM.yyyy HH:mm", { locale: de });
}
