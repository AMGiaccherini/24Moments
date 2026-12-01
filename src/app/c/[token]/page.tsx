import type { Metadata } from "next";
import { RecipientView } from "@/components/RecipientView";

export const metadata: Metadata = {
  title: "Il tuo calendario dell'Avvento",
  description: "Un calendario dell'Avvento preparato con amore per te.",
  openGraph: {
    title: "Il tuo calendario dell'Avvento",
    description: "Un calendario dell'Avvento preparato con amore per te.",
    images: ["/icon.png"],
  },
};

export default async function RecipientPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <RecipientView token={token} />;
}
