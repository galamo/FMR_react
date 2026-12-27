import { Intro } from '@shared/ui/LabInfo';
import { ChatPanel, useChatSettings } from './ChatDemo';
import { EffectEventChat } from './EffectEventChat';
import { ReconnectingChat } from './ReconnectingChat';
import { StaleChat } from './StaleChat';

export function ReconnectPage() {
  const { settings, controls } = useChatSettings();
  return (
    <>
      <Intro kind="without" title="theme is a dependency: the chat reconnects">
        Tick “Dark messages” a few times. Each click drops the connection and opens a new one, only to change a colour.
      </Intro>
      {controls}
      <ChatPanel title="Reconnecting chat" Chat={ReconnectingChat} settings={settings} />
    </>
  );
}

export function StalePage() {
  const { settings, controls } = useChatSettings();
  return (
    <>
      <Intro kind="without" title="theme is left out: the value goes stale">
        Tick “Dark messages”. The connection stays, but new messages are still light. The Effect remembers the first render.
      </Intro>
      {controls}
      <ChatPanel title="Stale chat" Chat={StaleChat} settings={settings} />
    </>
  );
}

export function EffectEventPage() {
  const { settings, controls } = useChatSettings();
  return (
    <>
      <Intro kind="with" title="useEffectEvent: one connection, latest value">
        Tick “Dark messages”. The next message is dark, and the counter does not move. Change the order: now it reconnects, as it should.
      </Intro>
      {controls}
      <ChatPanel title="Chat with an Effect Event" Chat={EffectEventChat} settings={settings} />
    </>
  );
}

export function ComparePage() {
  const { settings, controls } = useChatSettings();
  return (
    <>
      <Intro kind="info" title="The same settings, three versions">
        Change the theme and watch the counters and the next message. Then change the order.
      </Intro>
      {controls}
      <div className="grid-2">
        <ChatPanel title="In the deps" Chat={ReconnectingChat} settings={settings} />
        <ChatPanel title="Left out of the deps" Chat={StaleChat} settings={settings} />
        <ChatPanel title="useEffectEvent" Chat={EffectEventChat} settings={settings} />
      </div>
    </>
  );
}
