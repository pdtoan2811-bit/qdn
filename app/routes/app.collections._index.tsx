import type { LoaderFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import CollectionsView from "../components/CollectionsView";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function Collections() {
  return <CollectionsView basePath="/app" />;
}
