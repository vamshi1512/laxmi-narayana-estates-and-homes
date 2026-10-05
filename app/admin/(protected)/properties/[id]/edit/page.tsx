import { notFound } from "next/navigation";
import { properties } from "@/lib/store";
import { PropertyEditor } from "@/components/admin";
export default async function Edit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    p = (await properties(true)).find((x) => x.id === id);
  if (!p) notFound();
  return (
    <>
      <div className="admin-heading">
        <h1>Edit property</h1>
        <p>{p.name}</p>
      </div>
      <PropertyEditor initial={p} />
    </>
  );
}
