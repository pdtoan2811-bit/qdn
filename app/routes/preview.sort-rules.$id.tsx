import { useParams } from "@remix-run/react";
import RuleEditorView from "../components/RuleEditorView";
export default function PreviewRuleEditor() {
  const { id } = useParams();
  return <RuleEditorView id={id || "new"} basePath="/preview" />;
}
