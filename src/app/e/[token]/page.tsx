import { EditorView } from "@/components/EditorView";

export default async function EditorPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <EditorView token={token} />;
}
