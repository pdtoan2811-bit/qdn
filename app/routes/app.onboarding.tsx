import type { LoaderFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import OnboardingView from "../components/OnboardingView";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function Onboarding() {
  return <OnboardingView basePath="/app" />;
}
