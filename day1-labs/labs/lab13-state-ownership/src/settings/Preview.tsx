import { PREVIEW_ITEMS } from '../data';
import { formatDate } from './types';
import { useSettings } from './useSettings';

/** No props: Preview reads the settings from context. */
export function Preview() {
  const { state } = useSettings();
  return (
    <ul>
      {PREVIEW_ITEMS.slice(0, state.limit).map((item) => (
        <li key={item.id}>
          {item.title} · <code>{formatDate(item.iso, state.timezone, state.dateFormat)}</code>
        </li>
      ))}
    </ul>
  );
}
