import type { LoaderFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import SortRulesView from "../components/SortRulesView";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function SortRules() {
  return <SortRulesView basePath="/app" />;
}
