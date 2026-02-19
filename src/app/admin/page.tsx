import { AlertTriangle, CheckCircle2, Lock } from "lucide-react";

import {
  loginAdminAction,
  logoutAdminAction,
  updateSourceAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAdminAuthenticated } from "@/server/admin-auth";
import { db } from "@/server/db";

type SearchParams = Record<string, string | string[] | undefined>;

const STATUS_MESSAGES: Record<string, string> = {
  logged_in: "Admin-Anmeldung erfolgreich.",
  logged_out: "Abgemeldet.",
  source_updated: "Quelle aktualisiert.",
};

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "Ungültiges Passwort.",
  unauthorized: "Nicht autorisiert.",
  invalid_source_data: "Ungültige Eingabedaten.",
  update_failed: "Aktualisierung fehlgeschlagen.",
};

export const dynamic = "force-dynamic";

export default async function AdminPage(props: {
  searchParams: SearchParams | Promise<SearchParams>;
}) {
  const searchParams = await Promise.resolve(props.searchParams);
  const okCode = single(searchParams.ok);
  const errorCode = single(searchParams.error);

  const [authed, sources] = await Promise.all([
    isAdminAuthenticated(),
    db.source.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  if (!authed) {
    return (
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="size-5" /> Admin Login
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {errorCode && ERROR_MESSAGES[errorCode] ? (
              <p className="text-sm text-red-600">{ERROR_MESSAGES[errorCode]}</p>
            ) : null}
            <form action={loginAdminAction} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="password">Passwort</Label>
                <Input id="password" name="password" type="password" required />
              </div>
              <Button type="submit" className="w-full">
                Einloggen
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin</h1>
          <p className="text-muted-foreground text-sm">
            Quellen verwalten und Ingestion-Einstellungen anpassen.
          </p>
        </div>
        <form action={logoutAdminAction}>
          <Button variant="outline">Logout</Button>
        </form>
      </section>

      {okCode && STATUS_MESSAGES[okCode] ? (
        <p className="flex items-center gap-2 text-sm text-emerald-600">
          <CheckCircle2 className="size-4" /> {STATUS_MESSAGES[okCode]}
        </p>
      ) : null}

      {errorCode && ERROR_MESSAGES[errorCode] ? (
        <p className="flex items-center gap-2 text-sm text-red-600">
          <AlertTriangle className="size-4" /> {ERROR_MESSAGES[errorCode]}
        </p>
      ) : null}

      <div className="space-y-4">
        {sources.map((source) => {
          const categories = parseStringArray(source.categories).join(", ");

          return (
            <Card key={source.id} className="bg-white/85 dark:bg-slate-950/45">
              <CardHeader>
                <CardTitle className="text-lg">{source.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={updateSourceAction} className="grid gap-4">
                  <input type="hidden" name="sourceId" value={source.id} />

                  <div className="grid gap-2 md:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor={`feed-${source.id}`}>Feed URL</Label>
                      <Input
                        id={`feed-${source.id}`}
                        name="feedUrl"
                        defaultValue={source.feedUrl}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`interval-${source.id}`}>Intervall (Minuten)</Label>
                      <Input
                        id={`interval-${source.id}`}
                        name="fetchIntervalMinutes"
                        type="number"
                        min={5}
                        max={1440}
                        defaultValue={source.fetchIntervalMinutes}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor={`comment-pattern-${source.id}`}>
                      Kommentar URL Pattern (optional)
                    </Label>
                    <Input
                      id={`comment-pattern-${source.id}`}
                      name="commentUrlPattern"
                      defaultValue={source.commentUrlPattern ?? ""}
                      placeholder="z.B. {url}#comments"
                    />
                  </div>

                  <div className="text-muted-foreground text-xs">Kategorien: {categories}</div>

                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="enabled" defaultChecked={source.enabled} />
                      Aktiv
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="hasComments"
                        defaultChecked={source.hasComments}
                      />
                      Kommentare unterstützt
                    </label>
                  </div>

                  <div>
                    <Button type="submit" size="sm">
                      Speichern
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ingestion Endpoint</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <p className="text-muted-foreground">
            Cron-ready Endpoint: <code>POST /api/ingest</code> mit Header
            <code> Authorization: Bearer &lt;INGEST_TOKEN&gt;</code>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseStringArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}
