import type { LoaderFunctionArgs } from "@remix-run/node";
import { useParams } from "@remix-run/react";
import { authenticate } from "../shopify.server";
import CollectionDetailView from "../components/CollectionDetailView";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function CollectionDetail() {
  const { id } = useParams();
  return <CollectionDetailView id={id || ""} basePath="/app" />;
}
