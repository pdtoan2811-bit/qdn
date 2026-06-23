import type { LoaderFunctionArgs } from "@remix-run/node";
import { useParams } from "@remix-run/react";
import { authenticate } from "../shopify.server";
import RuleEditorView from "../components/RuleEditorView";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function RuleEditor() {
  const { id } = useParams();
  return <RuleEditorView id={id || "new"} basePath="/app" />;
}
