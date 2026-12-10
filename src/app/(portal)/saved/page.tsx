"use client";

import { Search, Star } from "lucide-react";
import { useSavedServices, useServices } from "@/lib/portalData";
import { portalLinks } from "@/lib/site";
import { EmptyState, LinkButton, PageHeader, Loading } from "@/components/ui";
import { ServiceCard, ServiceGrid } from "@/components/portal/ServiceCard";

export default function SavedPage() {
  const services = useServices();
  const { saved, isSaved, toggle, inAccount } = useSavedServices();
  const savedServices = services.data.filter((item) => saved.includes(item.id));

  return (
    <>
      <PageHeader title="Saved services" description={inAccount
        ? "Services you saved, kept with your account so you can find them again on any device."
        : "Services you saved on this device, so you can find them again quickly. Log in to keep them with your account."} />
      {services.loading ? (
        <Loading label="Loading your saved services…" count={2} height="h-72" layout="grid" />
      ) : savedServices.length === 0 ? (
        <EmptyState icon={<Star aria-hidden className="size-8" />} title="No saved services yet"
          action={<LinkButton href={portalLinks.services} icon={<Search aria-hidden className="size-5" />}>Find a service</LinkButton>}>
          Press “Save” on any service to keep it here.
        </EmptyState>
      ) : (
        <ServiceGrid>
          {savedServices.map((item) => <ServiceCard key={item.id} headingLevel="h2" item={item} saved={isSaved(item.id)} onToggleSave={() => toggle(item.id)} />)}
        </ServiceGrid>
      )}
    </>
  );
}
