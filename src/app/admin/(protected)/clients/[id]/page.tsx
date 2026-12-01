"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useToast } from "@/components/admin/ToastContext";
import { ArrowLeft, Send, Save } from "lucide-react";

export default function AdminClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();

  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [commNote, setCommNote] = useState("");
  const [linkedProjectInput, setLinkedProjectInput] = useState("");
  const [activationUrl, setActivationUrl] = useState("");
  const [inviting, setInviting] = useState(false);

  const loadClient = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/clients/${id}`);
      const json = await res.json();
      if (json.success) {
        setClient(json.data);
        setLinkedProjectInput((json.data.linkedProjects || []).join(", "));
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadClient();
  }, [loadClient]);

  const handleUpdate = async (patch: Record<string, any>) => {
    const res = await fetch(`/api/admin/clients/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (json.success) {
      setClient(json.data);
      showToast("Client record updated");
    } else showToast(json.error || "Update failed", "error");
  };

  const handleAddCommNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commNote.trim()) return;
    await handleUpdate({ addCommunicationNote: commNote.trim() });
    setCommNote("");
  };

  if (loading) return <div className="p-12 text-center text-xs text-[#8B96A5]">Loading client...</div>;
  if (!client) return <div className="p-12 text-center text-xs text-red-400">Client not found.</div>;

  const inputCls =
    "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/admin/clients")}
            className="p-2 rounded-xl bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-[#F5F7FA]">{client.name}</h1>
            <p className="text-xs text-[#8B96A5]">
              {client.company} • Client since {new Date(client.clientSince || client.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <select
          value={client.status}
          onChange={(e) => handleUpdate({ status: e.target.value })}
          className="px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-bold text-[#FF6B2C]"
        >
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#FF6B2C]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-xs">
          <div className="font-bold text-[#FF6B2C] uppercase tracking-wider">Client Portal Invitation & Access</div>
          <div className="text-[#8B96A5]">
            Account Status: <strong className="text-white uppercase">{client.accountStatus || "pending_invitation"}</strong>
            {client.lastLogin ? ` • Last Login: ${new Date(client.lastLogin).toLocaleString()}` : " • Not yet signed in"}
          </div>
          {activationUrl && (
            <div className="mt-1 p-2 rounded bg-[#08090D] border border-[#242C38] font-mono text-[11px] text-emerald-300 break-all">
              Activation Link: {activationUrl}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={inviting}
            onClick={async () => {
              setInviting(true);
              const res = await fetch("/api/admin/invitations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userType: "client", targetId: id }),
              });
              const j = await res.json();
              setInviting(false);
              if (j.success) {
                setActivationUrl(j.data.activationUrl);
                showToast(j.message);
                loadClient();
              } else showToast(j.error || "Failed", "error");
            }}
            className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
          >
            {client.accountStatus === "invited" ? "Resend Invitation" : "Send Portal Invitation"}
          </button>
          <button
            type="button"
            onClick={async () => {
              await fetch(`/api/admin/invitations?userType=client&targetId=${id}`, { method: "DELETE" });
              setActivationUrl("");
              showToast("Invitation revoked");
              loadClient();
            }}
            className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-red-400"
          >
            Revoke Invite
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
            Profile & Linked Projects
          </h2>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[#8B96A5]">Email:</span>{" "}
              <strong className="text-[#F5F7FA]">{client.email}</strong>
            </div>
            <div>
              <span className="text-[#8B96A5]">Phone:</span>{" "}
              <strong className="text-[#F5F7FA]">{client.phone || "—"}</strong>
            </div>
            <div>
              <span className="text-[#8B96A5]">Client Type:</span>{" "}
              <strong className="text-[#FF9B45] capitalize">{client.clientType}</strong>
            </div>
            <div>
              <label className="block text-[11px] text-[#8B96A5] mb-1">
                Linked Project Slugs (comma separated)
              </label>
              <div className="flex gap-2">
                <input
                  value={linkedProjectInput}
                  onChange={(e) => setLinkedProjectInput(e.target.value)}
                  className={inputCls}
                />
                <button
                  onClick={() =>
                    handleUpdate({
                      linkedProjects: linkedProjectInput
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div>
              <span className="text-[#8B96A5]">Linked Enquiries:</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {(client.linkedEnquiries || []).map((enqId: string) => (
                  <span key={enqId} className="px-2 py-0.5 rounded-md bg-white/5 font-mono text-[11px] text-[#FF6B2C]">
                    {enqId}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
            Communication & Internal Notes
          </h2>
          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {(client.communicationNotes || []).map((n: any, i: number) => (
              <div key={i} className="p-3 rounded-xl bg-[#08090D] border border-[#242C38] text-xs">
                <div className="text-[#F5F7FA]">{n.note}</div>
                <div className="text-[10px] text-[#8B96A5] mt-1">
                  {n.author} • {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddCommNote} className="flex gap-2">
            <input
              value={commNote}
              onChange={(e) => setCommNote(e.target.value)}
              placeholder="Log client call / update..."
              className={inputCls}
            />
            <button type="submit" className="px-3.5 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
