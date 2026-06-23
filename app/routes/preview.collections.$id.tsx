import { useParams } from "@remix-run/react";
import CollectionDetailView from "../components/CollectionDetailView";
export default function PreviewCollectionDetail() {
  const { id } = useParams();
  return <CollectionDetailView id={id || ""} basePath="/preview" />;
}
