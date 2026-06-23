import { useEffect } from "react";
import { SaveBar, useAppBridge } from "@shopify/app-bridge-react";
import { ContextualSaveBar } from "@shopify/polaris";

const SAVE_BAR_ID = "qdn-save-bar";

type Props = {
  embedded: boolean;
  dirty: boolean;
  saving?: boolean;
  onSave: () => void;
  onDiscard: () => void;
};

/** Embedded apps use the App Bridge save bar (the BFS-blessed pattern). */
function EmbeddedSaveBar({ dirty, saving, onSave, onDiscard }: Omit<Props, "embedded">) {
  const shopify = useAppBridge();
  useEffect(() => {
    if (dirty) shopify.saveBar.show(SAVE_BAR_ID);
    else shopify.saveBar.hide(SAVE_BAR_ID);
  }, [dirty, shopify]);

  return (
    <SaveBar id={SAVE_BAR_ID}>
      <button variant="primary" onClick={onSave}>
        Save
      </button>
      <button onClick={onDiscard}>Discard</button>
    </SaveBar>
  );
}

/** The standalone preview uses Polaris' ContextualSaveBar inside its Frame. */
function PreviewSaveBar({ dirty, saving, onSave, onDiscard }: Omit<Props, "embedded">) {
  if (!dirty) return null;
  return (
    <ContextualSaveBar
      message="Unsaved changes"
      saveAction={{ onAction: onSave, loading: saving, content: "Save" }}
      discardAction={{ onAction: onDiscard, content: "Discard" }}
    />
  );
}

export default function AppSaveBar({ embedded, ...props }: Props) {
  return embedded ? <EmbeddedSaveBar {...props} /> : <PreviewSaveBar {...props} />;
}
