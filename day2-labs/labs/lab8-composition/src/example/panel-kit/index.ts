/**
 * panel-kit: the PUBLIC entry. Consumers import from here and nowhere else
 * (ESLint no-restricted-imports blocks "panel-kit/<file>").
 *
 * Public and stable: these components, their prop types and SearchFieldHandle.
 * Internal (free to change): PanelContext, useControllableState, file names, CSS class names.
 */
import './panel-kit.css';
import '@shared/ui/tokens.css';

export { Panel, type PanelProps } from './Panel';
export { Disclosure, type DisclosureProps, type OpenState } from './Disclosure';
export { SearchField, type SearchFieldHandle, type SearchFieldProps } from './SearchField';
export type { Density } from './PanelContext';
