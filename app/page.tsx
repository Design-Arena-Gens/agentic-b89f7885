import dynamic from "next/dynamic";

const BusinessControlStudio = dynamic(
  () => import("@/components/business-control-studio").then(module => ({ default: module.BusinessControlStudio })),
  { ssr: false }
);

export default function Page() {
  return <BusinessControlStudio />;
}
