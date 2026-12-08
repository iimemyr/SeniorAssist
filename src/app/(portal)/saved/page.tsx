"use client";

import { Search, Star } from "lucide-react";
import { useSavedServices, useServices } from "@/lib/portalData";
import { portalLinks } from "@/lib/site";
import { EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { ServiceCard, ServiceGrid } from "@/components/portal/ServiceCard";

export default function SavedPage() {
  const services = useServices();
  const { saved, isSaved, toggle } = useSavedServices();
  const savedServices = services.data.filter((item) => saved.includes(item.id));

  return (
    <>
      <PageHeader title="Saved services" description="Services you saved on this device, so you can find them again quickly." />
      {services.loading ? (
        <ServiceGrid>{[0, 1].map((key) => <div key={key} className="h-72 animate-pulse rounded-3xl bg-surface-tint" />)}</ServiceGrid>
      ) : savedServices.length === 0 ? (
        <EmptyState icon={<Star aria-hidden className="size-8" />} title="No saved services yet"
          action={<LinkButton href={portalLinks.services} icon={<Search aria-hidden className="size-5" />}>Find a service</LinkButton>}>
          Press “Save” on any service to keep it here.
        </EmptyState>
      ) : (
        <ServiceGrid>
          {savedServices.map((item) => <ServiceCard key={item.id} item={item} saved={isSaved(item.id)} onToggleSave={() => toggle(item.id)} />)}
        </ServiceGrid>
      )}
    </>
  );
}
