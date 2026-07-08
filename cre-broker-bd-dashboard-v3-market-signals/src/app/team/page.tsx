import { createUser } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";

export default async function TeamPage() {
  const [users, leases] = await Promise.all([
    prisma.user.findMany({ orderBy: { name: "asc" } }),
    prisma.lease.findMany({ include: { company: true }, orderBy: { expirationDate: "asc" } })
  ]);

  return (
    <>
      <PageHeader
        title="Team"
        description="Prototype brokerage/team ownership and permission structure."
      />
      <section className="panel section-pad stack">
        <div>
          <h2>Add Team Member</h2>
          <p className="subtle">
            Authentication is not enabled yet, but broker ownership and role structure are represented here.
          </p>
        </div>
        <form action={createUser} className="form-grid">
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" required />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required />
          </div>
          <div className="field">
            <label htmlFor="role">Role</label>
            <select id="role" name="role" defaultValue="broker">
              <option value="broker">Broker</option>
              <option value="associate">Associate</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="field">
            <button className="button" type="submit">
              Add Member
            </button>
          </div>
        </form>
      </section>
      <div className="grid top-gap">
        {users.map((user) => {
          const ownedLeases = leases.filter((lease) => lease.ownerName === user.name);
          return (
            <article className="card" key={user.id}>
              <h2>{user.name}</h2>
              <div className="subtle">{user.email}</div>
              <span className="badge">{user.role}</span>
              <div className="mini-list">
                <strong>{ownedLeases.length} owned leases</strong>
                {ownedLeases.slice(0, 5).map((lease) => (
                  <div className="mini-item" key={lease.id}>
                    {lease.company.name}
                    <div className="subtle">{lease.property}</div>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
