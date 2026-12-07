"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, qs } from "@/lib/api";
import { formatWhen, roleLabel, todayInput } from "@/lib/format";
import { canViewReports, type Page, type Role } from "@/lib/models";
import { useSession } from "@/components/session";
import { Button, Card, DataTable, Notice, PageHeader, Pager, fieldClass } from "@/components/ui";

type Activity = {
  id: string;
  actorName: string;
  actorRole: Role | null;
  method: string;
  path: string;
  action: string;
  createdAt: string;
};

export default function HistoryPage() {
  const { user } = useSession();
  const viewer = user ? canViewReports(user.role) : false;
  const [rows, setRows] = useState<Page<Activity> | null>(null);
  const [from, setFrom] = useState(todayInput());
  const [to, setTo] = useState(todayInput());
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  function load(nextPage = page, nextFrom = from, nextTo = to) {
    setError("");
    api<Page<Activity>>(`/activity${qs({ page: nextPage, pageSize: 30, from: nextFrom, to: nextTo })}`)
      .then(setRows)
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load the history"));
  }

  useEffect(() => {
    if (!viewer) return;
    load(1, todayInput(), todayInput());
    // The first view is today. Later dates go through the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewer]);

  function onFilter(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    load(1);
  }

  if (user && !viewer) {
    return (
      <div>
        <PageHeader title="History" description="Who changed what in the shop." />
        <Notice>History is for managers and investors.</Notice>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="History" description="Sign-ins and changes by cashiers, managers, and investors. Viewing a report is not listed." />
      <Card>
        <form className="mb-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={onFilter}>
          <input className={fieldClass} type="date" value={from} aria-label="From" onChange={(event) => setFrom(event.target.value)} />
          <input className={fieldClass} type="date" value={to} aria-label="To" onChange={(event) => setTo(event.target.value)} />
          <Button type="submit" tone="paper">Apply dates</Button>
        </form>
        {error ? <Notice>{error}</Notice> : null}
        {rows ? <p className="mb-3 text-sm text-muted">{rows.meta.total} actions</p> : null}
        <DataTable
          rows={rows?.data ?? []}
          rowKey={(row) => row.id}
          loading={rows === null && !error}
          empty="No actions in this range."
          columns={[
            { key: "when", label: "When", render: (row) => formatWhen(row.createdAt) },
            { key: "who", label: "Who", render: (row) => row.actorName },
            { key: "role", label: "Role", render: (row) => (row.actorRole ? roleLabel(row.actorRole) : "—") },
            { key: "action", label: "Action", render: (row) => row.action },
          ]}
        />
        {rows ? (
          <Pager
            meta={rows.meta}
            onPage={(next) => {
              setPage(next);
              load(next);
            }}
          />
        ) : null}
      </Card>
    </div>
  );
}
