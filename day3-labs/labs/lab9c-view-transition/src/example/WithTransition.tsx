import { Intro } from '@shared/ui/LabInfo';
import { AnimatedCatalog } from './AnimatedCatalog';

export function WithTransition() {
  return (
    <>
      <Intro kind="with" title="The photo travels, the page follows">
        Open a product: the photo grows into place and the page slides forward. Go back: it slides the other way, because the update has a
        different <code>addTransitionType</code>.
      </Intro>
      <AnimatedCatalog />
    </>
  );
}
