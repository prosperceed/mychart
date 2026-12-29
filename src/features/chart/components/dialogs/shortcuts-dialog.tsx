import { DialogContent } from "@/components/ui/dialog";
import { SHORTCUT_GROUPS } from "../../data/shortcuts";

export function ShortcutsDialog() {
  return (
    <DialogContent title="Keyboard shortcuts" description="On a Mac, use Cmd in place of Ctrl and Option in place of Alt." className="max-w-2xl">
      <div className="grid gap-6 overflow-y-auto px-5 py-4 sm:grid-cols-2">
        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className="mb-2 font-mono text-[0.625rem] tracking-[0.08em] text-fg-subtle uppercase">{group.title}</h3>
            <dl className="space-y-1.5">
              {group.items.map((item) => (
                <div key={`${item.label}-${item.keys.join("+")}`} className="flex items-center justify-between gap-4">
                  <dt className="text-[0.8125rem] text-fg-muted">{item.label}</dt>
                  <dd className="flex shrink-0 gap-1">
                    {item.keys.map((key) => (
                      <kbd key={key} className="rounded-md border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[0.6875rem] text-fg">
                        {key}
                      </kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </DialogContent>
  );
}
