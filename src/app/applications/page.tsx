import { prisma } from "@/lib/prisma";
import { createApplication, deleteApplication, updateStage } from "../actions/applications";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";


export const dynamic = "force-dynamic";

async function getData(userId: string) {
  return prisma.application.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { posting: { include: { company: true } } },
  });
}

export default async function ApplicationsPage() {
  const session = await getSession();
  if (!session) redirect("/api/auth/signin");

  // fetch the DB user for this session email
  const user = await prisma.user.findUnique({
    where: { email: session.user!.email! },
  });

  const apps = user ? await getData(user.id) : [];
  const stages = ["Prospect","Applied","Phone","Technical","Onsite","Offer","Rejected"];

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-semibold">Applications</h1>

      {/* Create form */}
      <form action={createApplication} className="grid grid-cols-1 md:grid-cols-5 gap-3 border p-4 rounded-lg">
        <input name="companyName" placeholder="Company" className="border rounded px-3 py-2 bg-white text-black" required />
        <input name="jobTitle" placeholder="Job title" className="border rounded px-3 py-2 bg-white text-black" required />
        <input name="location" placeholder="Location (optional)" className="border rounded px-3 py-2 bg-white text-black" />
        <select name="stage" className="border rounded px-3 py-2 bg-white text-black">
          {stages.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="bg-black text-white rounded px-4 py-2">Add</button>
      </form>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border rounded-lg bg-white text-black">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3 border">Company</th>
              <th className="p-3 border">Title</th>
              <th className="p-3 border">Stage</th>
              <th className="p-3 border">Created</th>
              <th className="p-3 border w-40">Actions</th>
            </tr>
          </thead>
          <tbody>
            {apps.map(app => (
              <tr key={app.id} className="odd:bg-white even:bg-gray-50">
                <td className="p-3 border">{app.posting.company.name}</td>
                <td className="p-3 border">{app.posting.title}</td>
                <td className="p-3 border">
                  <form
                    action={async (formData) => {
                      "use server";
                      await updateStage(app.id, String(formData.get("stage")));
                    }}
                  >
                    <select name="stage" defaultValue={app.stage} className="border rounded px-2 py-1">
                      {stages.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button className="ml-2 text-sm underline text-blue-600">Update</button>
                  </form>
                </td>
                <td className="p-3 border">{new Date(app.createdAt).toLocaleDateString()}</td>
                <td className="p-3 border">
                  <form action={async () => { "use server"; await deleteApplication(app.id); }}>
                    <button className="text-red-600 underline">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
            {apps.length === 0 && (
              <tr>
                <td className="p-3 border italic text-gray-500" colSpan={5}>
                  No applications yet — add one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
